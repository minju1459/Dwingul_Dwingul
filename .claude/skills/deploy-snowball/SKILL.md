---
name: deploy-snowball
description: 09 눈덩이 마을을 Cloudflare Workers에 배포한다. 사람이 직접 호출할 때만 쓴다.
disable-model-invocation: true
---

# 09 배포

배포 중인 서비스라 순서를 지킨다. 하나라도 실패하면 거기서 멈춘다.

1. 작업 트리가 깨끗한지 본다: `git status --short`
2. `projects/09-snowball-village`에서 검증한다.
   ```bash
   pnpm typecheck
   pnpm lint
   pnpm test
   pnpm build
   pnpm exec wrangler deploy --dry-run   # 올리지 않고 번들과 바인딩만 확인
   ```
3. `src/shared/protocol.ts`가 지난 배포 이후 바뀌었다면 사람에게 알린다. 접속 중인 옛 클라이언트와 호환되는지 같이 확인한다.
4. 사람에게 "배포해도 될까요?"라고 묻고, 답을 받은 뒤에만 실행한다.
   ```bash
   pnpm run deploy
   ```
   `pnpm deploy`는 pnpm 내장 명령이라 다른 동작을 한다.
5. 배포 주소 https://snowball-village.minju1459.workers.dev 를 열어 타이틀 화면이 뜨는지 확인하고 결과를 알린다.
