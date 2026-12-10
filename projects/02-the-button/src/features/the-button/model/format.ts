/** 마지막으로 눌린 시각. 예: "03:07:09 AM" (24시간 숫자에 AM/PM을 붙이는 원래 표기 그대로) */
export function formatPressTime(d: Date) {
  const h = d.getHours().toString().padStart(2, "0");
  const m = d.getMinutes().toString().padStart(2, "0");
  const s = d.getSeconds().toString().padStart(2, "0");
  const ampm = d.getHours() < 12 ? "AM" : "PM";
  return `${h}:${m}:${s} ${ampm}`;
}
