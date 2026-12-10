// 지금까지 부순 횟수. localStorage에 남기고, 화면은 useSyncExternalStore로 읽는다.
// 서버 렌더에서는 0으로 보인다.

const STORAGE_KEY = "wakppu:stats:v1";

type StoredStats = { total: number };

const listeners = new Set<() => void>();

function load(): StoredStats {
  if (typeof window === "undefined") return { total: 0 };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : { total: 0 };
  } catch {
    return { total: 0 };
  }
}

function save(s: StoredStats): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
    return true;
  } catch {
    return false;
  }
}

// localStorage에 못 쓰는 환경(사생활 보호 모드 등)에서는 이 탭 안에서만 센다.
let memoryTotal: number | null = null;

export function subscribeTotal(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getTotal() {
  return memoryTotal ?? load().total;
}

export function getServerTotal() {
  return 0;
}

/** 한 번 부쉈다. 저장하고 구독자에게 알린다. */
export function addBreak() {
  const next = getTotal() + 1;
  if (!save({ total: next })) memoryTotal = next;
  for (const l of listeners) l();
}
