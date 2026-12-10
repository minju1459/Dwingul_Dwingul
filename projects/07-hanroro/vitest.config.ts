import { playwright } from "@vitest/browser-playwright";
import { defineConfig } from "vitest/config";

// unit: 순수 로직(*.test.ts), node에서 돈다.
// browser: 화면(*.browser.test.tsx), 설치된 Chrome으로 띄워 스크린샷을 비교한다.
export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    projects: [
      {
        extends: true,
        test: { name: "unit", include: ["src/**/*.test.ts"], environment: "node" },
      },
      {
        extends: true,
        test: {
          name: "browser",
          include: ["src/**/*.browser.test.tsx"],
          browser: {
            enabled: true,
            headless: true,
            provider: playwright({ launchOptions: { channel: "chrome" } }),
            instances: [{ browser: "chromium", viewport: { width: 1024, height: 768 } }],
          },
        },
      },
    ],
  },
});
