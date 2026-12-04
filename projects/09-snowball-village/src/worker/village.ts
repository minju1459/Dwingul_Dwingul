import { type Connection, type ConnectionContext, Server, type WSMessage } from "partyserver";
import { isCharacterId, isEmoteId, LAYOUT, ORNAMENT_COLORS, PHRASES, WORLD } from "../shared/constants";
import type { Anim, ClientMsg, Hold, MoveTuple, PlayerPub, ServerMsg, Snowman, Stats, Wish } from "../shared/protocol";
import { cleanName, cleanText, findStackTarget, kstDate, num } from "../shared/rules";

const ANIMS: Anim[] = ["idle", "walk", "run", "sit"];
const HOLDS: Hold[] = ["cocoa", "ball", null];
const SEAT_IDS = new Set(LAYOUT.seats.map((s) => s.id));

/** 연결마다 따로 두는 속도 제한 기록 */
type Limits = {
  lastWish: number;
  lastEmote: number;
  lastPlace: number;
  lastThrow: number;
  lastDrink: number;
};

/**
 * 마을 하나. 같은 이름의 마을에 들어온 사람들은 모두 이 객체 하나에 붙는다.
 * - 위치: 각자 보내면 서버가 0.1초마다 묶어서 모두에게 보낸다.
 * - 자리, 소원, 눈사람, 오늘 코코아 수: 서버가 주인이다.
 * - 소원·눈사람·통계는 Durable Object 저장소에 남아서 다음에 와도 그대로다.
 */
export class Village extends Server<Env> {
  // 0.1초 타이머를 돌리므로 사람이 있는 동안은 깨어 있게 둔다.
  static options = { hibernate: false };

  players = new Map<string, PlayerPub>();
  limits = new Map<string, Limits>();
  dirty = new Set<string>();
  seats: Record<string, string> = {};
  snowmen: Snowman[] = [];
  wishes: Wish[] = [];
  stats: Stats = { cocoa: 0, wishes: 0, snowmen: 0, online: 0, date: kstDate() };
  tick: ReturnType<typeof setInterval> | null = null;

  async onStart() {
    const [snowmen, wishes, stats] = await Promise.all([
      this.ctx.storage.get<Snowman[]>("snowmen"),
      this.ctx.storage.get<Wish[]>("wishes"),
      this.ctx.storage.get<Stats>("stats"),
    ]);
    this.snowmen = snowmen ?? [];
    this.wishes = wishes ?? [];
    if (stats) this.stats = stats;
    this.rollDate();
  }

  /** 한국 날짜가 바뀌면 '오늘 코코아' 수를 새로 센다. */
  rollDate() {
    const today = kstDate();
    if (this.stats.date !== today) this.stats = { ...this.stats, cocoa: 0, date: today };
    this.stats.wishes = this.wishes.length;
    this.stats.snowmen = this.snowmen.filter((s) => s.parts.length >= 2).length;
    this.stats.online = this.players.size;
  }

  send(conn: Connection, msg: ServerMsg) {
    conn.send(JSON.stringify(msg));
  }

  cast(msg: ServerMsg, without?: string[]) {
    this.broadcast(JSON.stringify(msg), without);
  }

  onConnect(conn: Connection, _ctx: ConnectionContext) {
    // 인원이 꽉 찼으면 알려 주고 닫는다.
    if (this.players.size >= WORLD.maxPlayersPerVillage) {
      this.send(conn, { t: "full" });
      conn.close(4000, "full");
    }
    // 실제 입장은 hello를 받은 뒤에 처리한다.
  }

  onMessage(conn: Connection, raw: WSMessage) {
    if (typeof raw !== "string" || raw.length > 2000) return;
    let msg: ClientMsg;
    try {
      msg = JSON.parse(raw);
    } catch {
      return;
    }
    const me = this.players.get(conn.id);
    const now = Date.now();

    if (msg.t === "hello") {
      if (me) return;
      const sp = LAYOUT.spawn;
      const p: PlayerPub = {
        id: conn.id,
        name: cleanName(msg.name),
        ch: isCharacterId(msg.ch) ? msg.ch : "bori",
        x: sp.x + (Math.random() - 0.5) * 4,
        z: sp.z + (Math.random() - 0.5) * 3,
        ry: Math.PI,
        anim: "idle",
        hold: null,
        ball: 0,
        seat: null,
      };
      this.players.set(conn.id, p);
      this.limits.set(conn.id, {
        lastWish: 0,
        lastEmote: 0,
        lastPlace: 0,
        lastThrow: 0,
        lastDrink: 0,
      });
      this.rollDate();
      this.send(conn, {
        t: "welcome",
        you: conn.id,
        players: [...this.players.values()],
        snowmen: this.snowmen,
        wishes: this.wishes,
        stats: this.stats,
        seats: this.seats,
      });
      this.cast({ t: "join", p }, [conn.id]);
      this.cast({ t: "stats", stats: this.stats });
      this.startTick();
      return;
    }
    if (!me) return;
    const lim = this.limits.get(conn.id);
    if (!lim) return;

    switch (msg.t) {
      case "move": {
        const R = WORLD.islandRadius + 2;
        me.x = num(msg.x, -R, R, me.x);
        me.z = num(msg.z, -R, R, me.z);
        me.ry = num(msg.ry, -10, 10, me.ry);
        me.anim = ANIMS.includes(msg.anim) ? msg.anim : "idle";
        me.hold = HOLDS.includes(msg.hold) ? msg.hold : null;
        me.ball = num(msg.ball, 0, 2.2, 0);
        this.dirty.add(conn.id);
        return;
      }
      case "emote": {
        if (!isEmoteId(msg.e) || now - lim.lastEmote < 600) return;
        lim.lastEmote = now;
        this.cast({ t: "emote", id: conn.id, e: msg.e });
        return;
      }
      case "say": {
        if (!Number.isInteger(msg.p) || msg.p < 0 || msg.p >= PHRASES.length) return;
        if (now - lim.lastEmote < 600) return;
        lim.lastEmote = now;
        this.cast({ t: "say", id: conn.id, p: msg.p });
        return;
      }
      case "sit": {
        if (!SEAT_IDS.has(msg.seat) || this.seats[msg.seat]) return;
        this.freeSeat(conn.id);
        this.seats[msg.seat] = conn.id;
        me.seat = msg.seat;
        this.cast({ t: "seats", seats: this.seats });
        return;
      }
      case "stand": {
        if (this.freeSeat(conn.id)) this.cast({ t: "seats", seats: this.seats });
        return;
      }
      case "drink": {
        if (now - lim.lastDrink < 4000) return;
        lim.lastDrink = now;
        this.rollDate();
        this.stats.cocoa += 1;
        this.persist("stats");
        this.cast({ t: "stats", stats: this.stats });
        return;
      }
      case "wish": {
        const text = cleanText(msg.text, WORLD.wishMaxLength);
        if (!text || now - lim.lastWish < 15_000) return;
        lim.lastWish = now;
        const w: Wish = {
          id: crypto.randomUUID().slice(0, 8),
          text,
          color: Number.isInteger(msg.color) && msg.color >= 0 && msg.color < ORNAMENT_COLORS.length ? msg.color : 0,
          name: me.name,
          at: now,
        };
        this.wishes.push(w);
        if (this.wishes.length > WORLD.wishLimit) this.wishes.shift();
        this.rollDate();
        this.persist("wishes", "stats");
        this.cast({ t: "wish", w });
        this.cast({ t: "stats", stats: this.stats });
        return;
      }
      case "place": {
        if (now - lim.lastPlace < 800) return;
        lim.lastPlace = now;
        const r = num(msg.r, 0.25, 2.2, 0.3);
        const x = num(msg.x, -WORLD.islandRadius, WORLD.islandRadius);
        const z = num(msg.z, -WORLD.islandRadius, WORLD.islandRadius);
        const idx = findStackTarget(this.snowmen, x, z, r);
        let s: Snowman;
        let removed: string | undefined;
        if (idx >= 0) {
          const old = this.snowmen[idx];
          s = {
            ...old,
            parts: [...old.parts, r],
            by: old.by.includes(me.name) ? old.by : [...old.by, me.name].slice(0, 6),
          };
          this.snowmen[idx] = s;
          if (s.parts.length === 2) this.cast({ t: "notice", text: `⛄ ${me.name} 눈사람 완성!` });
        } else {
          s = { id: crypto.randomUUID().slice(0, 8), x, z, parts: [r], by: [me.name], at: now };
          this.snowmen.push(s);
          if (this.snowmen.length > WORLD.snowmanLimit) removed = this.snowmen.shift()?.id;
        }
        this.rollDate();
        this.persist("snowmen", "stats");
        this.cast({ t: "snowman", s, removed });
        this.cast({ t: "stats", stats: this.stats });
        return;
      }
      case "throw": {
        if (now - lim.lastThrow < 450) return;
        lim.lastThrow = now;
        const len = Math.hypot(msg.dx, msg.dz) || 1;
        this.cast(
          {
            t: "throw",
            id: conn.id,
            x: num(msg.x, -50, 50, me.x),
            z: num(msg.z, -50, 50, me.z),
            dx: num(msg.dx / len, -1, 1),
            dz: num(msg.dz / len, -1, 1),
          },
          [conn.id],
        );
        return;
      }
      case "hit": {
        if (typeof msg.by !== "string" || !this.players.has(msg.by)) return;
        this.cast({ t: "hit", id: conn.id, by: msg.by });
        return;
      }
    }
  }

  freeSeat(id: string): boolean {
    let changed = false;
    for (const [seat, who] of Object.entries(this.seats)) {
      if (who === id) {
        delete this.seats[seat];
        changed = true;
      }
    }
    const p = this.players.get(id);
    if (p) p.seat = null;
    return changed;
  }

  persist(...keys: ("snowmen" | "wishes" | "stats")[]) {
    const entries: Record<string, unknown> = {};
    for (const k of keys) entries[k] = this[k];
    this.ctx.waitUntil(this.ctx.storage.put(entries));
  }

  startTick() {
    if (this.tick) return;
    this.tick = setInterval(() => {
      if (this.dirty.size === 0) return;
      const m: MoveTuple[] = [];
      for (const id of this.dirty) {
        const p = this.players.get(id);
        if (p) m.push([id, round(p.x), round(p.z), round(p.ry), p.anim, p.hold, round(p.ball)]);
      }
      this.dirty.clear();
      this.cast({ t: "moves", m });
    }, WORLD.tickMs);
  }

  onClose(conn: Connection) {
    this.leave(conn.id);
  }

  onError(conn: Connection) {
    this.leave(conn.id);
  }

  leave(id: string) {
    if (!this.players.has(id)) return;
    const seatChanged = this.freeSeat(id);
    this.players.delete(id);
    this.limits.delete(id);
    this.dirty.delete(id);
    this.cast({ t: "leave", id });
    if (seatChanged) this.cast({ t: "seats", seats: this.seats });
    this.rollDate();
    this.cast({ t: "stats", stats: this.stats });
    if (this.players.size === 0 && this.tick) {
      clearInterval(this.tick);
      this.tick = null;
    }
  }
}

const round = (v: number) => Math.round(v * 100) / 100;
