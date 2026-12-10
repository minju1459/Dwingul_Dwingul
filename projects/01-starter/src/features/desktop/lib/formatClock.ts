/** 작업 표시줄 시계 문자열. 예: "오후 3:07" */
export function formatClock(date: Date) {
  const h = date.getHours();
  const m = date.getMinutes().toString().padStart(2, "0");
  const ampm = h < 12 ? "오전" : "오후";
  const hour12 = ((h + 11) % 12) + 1;
  return `${ampm} ${hour12}:${m}`;
}
