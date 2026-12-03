import { defineConfig } from "vitest/config";

// 테스트는 순수 로직(src/shared)만 돌리므로 Cloudflare 플러그인 없이 실행한다.
export default defineConfig({
  test: { include: ["src/**/*.test.ts"] },
});
