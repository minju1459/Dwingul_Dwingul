import { routePartykitRequest } from "partyserver";

export { Village } from "./village";

/**
 * /parties/village/<마을이름> 으로 들어온 웹소켓을 그 마을의 Durable Object로 보낸다.
 * 나머지 경로(화면 파일)는 Workers Static Assets가 처리한다.
 */
export default {
  async fetch(request, env) {
    const routed = await routePartykitRequest(request, env);
    if (routed) return routed;
    return new Response("Not found", { status: 404 });
  },
} satisfies ExportedHandler<Env>;
