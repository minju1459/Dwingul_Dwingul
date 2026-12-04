// Cloudflare 바인딩 타입 (wrangler.jsonc와 맞춘다)
declare namespace Cloudflare {
  interface Env {
    Village: DurableObjectNamespace<import("./village").Village>;
  }
}
type Env = Cloudflare.Env;
