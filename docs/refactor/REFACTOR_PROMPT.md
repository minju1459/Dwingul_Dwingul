# 앱 하나 이전 프롬프트

`/refactor-app NN-이름`으로 부르면 이 문서를 따른다. 사람이 직접 붙여 넣어 써도 된다.

---

`projects/NN-이름`을 루트 pnpm workspace로 옮겨줘. 동작과 디자인은 그대로 두고, 도구와 폴더 구조만 바꾼다.

## 0. 시작 전에

- `docs/refactor/progress.json`에서 이 앱이 다음 차례이고 `root.workspace`가 `true`인지 확인한다. 아니면 멈추고 알린다.
- `docs/refactor/AUDIT.md`의 이 앱 항목을 읽는다. 기준선에 있던 린트 에러가 이번에 고칠 대상이다.
- 이전 전 화면을 기억해 둔다. 앱 폴더에서 기존 방식으로 `build`가 되는지 본다.

## 1. 완료 기준 (먼저 합의)

코드를 고치기 전에 이 목록을 그대로 쓸지, 이 앱에 맞게 더하거나 뺄지 정해서 사람에게 보여준다. reviewer도 이 목록으로 검사한다.

- [ ] `package.json`의 모든 버전이 `catalog:`이고, `package-lock.json`이 지워졌다
- [ ] 스크립트 `dev`, `build`, `typecheck`, `lint`, `format`, `test`가 있다
- [ ] ESLint 설정과 의존성이 없고, `pnpm lint`(Biome)가 통과한다
- [ ] `pnpm typecheck`가 통과한다 (strict 유지)
- [ ] `pnpm test`가 통과한다. 순수 로직 테스트가 1개 이상 있다
- [ ] Compiler 위반을 고치느라 바꾼 훅·상태 로직에는 동작 테스트가 있다(`renderHook` + 가짜 타이머 등). 02 리뷰에서 빠졌던 항목
- [ ] 첫 화면 시각 회귀 테스트(Vitest Browser Mode, `toMatchScreenshot`)가 있고 통과한다
- [ ] `pnpm build`가 통과한다
- [ ] `next.config.ts`에 `reactCompiler: true`가 있고, AUDIT의 Compiler 규칙 위반이 고쳐졌다
- [ ] `src/`가 app / features / shared로 나뉘었고 `node scripts/check-architecture.mjs`가 통과한다
- [ ] 쓰지 않는 create-next-app 기본 파일(`public/*.svg` 등)이 없다
- [ ] README의 실행 명령이 새 방식이다

## 2. 순서

1. `package.json`: 이름을 `@dwingul/NN-이름`으로, 버전은 `catalog:`로. catalog에 없는 의존성은 먼저 루트 `pnpm-workspace.yaml`에 추가한다.
2. ESLint 파일(`eslint.config.mjs`)과 `eslint`, `eslint-config-next`를 지운다. `biome.json`은 루트 것을 `extends`로 물려받는다.
3. `tsconfig.json`은 `@dwingul/tsconfig/nextjs.json`을 `extends` 한다. `paths`의 `@/*`는 유지한다.
4. 루트에서 `pnpm install`.
5. `src/components`, `src/lib`, `src/hooks`를 app / features / shared로 나눈다.
   - 화면의 한 덩어리 → `features/<기능>/`
   - 기능을 모르는 유틸, 훅, 타입 → `shared/`
   - `app/page.tsx`는 조립만 한다
6. AUDIT의 Compiler 규칙 위반을 고친다. 렌더 중 ref 접근은 effect나 이벤트 핸들러로, effect 안 동기 setState는 파생 값이나 key 리셋으로 바꾼다. 그다음 `reactCompiler: true`를 켠다.
7. 겹치는 Web Audio·Canvas 코드는 `packages/audio`, `packages/canvas`를 쓴다(없으면 만든다).
8. 테스트를 쓴다. 순수 로직 하나 이상, 첫 화면 스크린샷 하나.
9. README의 실행 방법을 고친다.

## 3. 검증

앱 폴더에서 차례로 돌리고 출력 요약을 사람에게 보여준다. 하나라도 실패하면 커밋하지 않는다.

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm build
node ../../scripts/check-architecture.mjs
```

그다음 `reviewer` 서브에이전트에 diff와 위 완료 기준을 넘겨 버그·회귀만 확인받는다.

## 4. 마무리

- `docs/refactor/progress.json`에서 통과한 항목만 `true`로 바꾼다.
- `docs/refactor/PLAN.md` 체크리스트와 진행 기록에 한 줄 추가한다.
- 커밋: `feat(NN-이름): pnpm 모노레포로 이전`. 작성자 pmj1459. push는 하지 않는다.

## 하지 않는 것

- 기능 추가, 디자인 변경, 문구 변경
- 다른 앱 건드리기 (공용 패키지를 바꿨다면 그 패키지를 쓰는 앱은 다시 빌드만 한다)
- 테스트를 지우거나 건너뛰게 해서 통과시키기
