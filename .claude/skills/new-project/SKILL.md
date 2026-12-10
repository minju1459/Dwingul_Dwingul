---
name: new-project
description: projects/ 아래에 새 장난감 앱(NN-이름)을 만든다. 새 아이디어를 시작할 때 쓴다.
argument-hint: "[NN-이름] [한 줄 설명]"
---

# 새 앱 추가

기획이 정해지지 않았으면 `/feature`로 명세부터 만든다. 아래는 뼈대 만드는 순서다.

1. `projects/`의 마지막 번호 다음 번호를 쓴다. 폴더 이름은 `NN-영문-케밥`.
2. 이미 이전을 마친 Next 앱 중 가장 최근 것을 기준으로 뼈대를 복사한다. `package.json`의 버전은 전부 `catalog:`로 둔다. 새 의존성은 먼저 루트 `pnpm-workspace.yaml` catalog에 추가한다.
3. 폴더는 `src/app`, `src/features/<기능>`, `src/shared`로 시작한다.
4. `pnpm install` 후 앱 폴더에서 `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`가 통과하는지 본다.
5. `README.md`를 쓴다: 한 줄 소개, 스크린샷 자리, 실행 방법, 만든 재료. 짧은 한국어로.
6. 루트 README의 갤러리와 "한눈에 보기" 표에 한 줄 추가한다. 스크린샷은 `docs/screens/NN.webp`.
7. 커밋: `feat(NN-이름): 프로젝트 시작`. push는 묻는다.
