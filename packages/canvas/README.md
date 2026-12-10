# @dwingul/canvas

여러 앱(03, 06, 08)에 똑같이 있던 캔버스 준비 코드를 모았다. React 없이 쓴다.

- `sizeCanvas(canvas, ctx, width, height, { maxDpr })`: DPR 맞춤. 그리기 좌표는 CSS 픽셀 그대로
- `startFrameLoop((now, dt) => { ... })`: rAF 루프. 멈추는 함수를 돌려준다. dt는 50ms에서 자른다

그리는 내용(빗방울, 촛불, 왁뿌)은 앱에 남긴다.
