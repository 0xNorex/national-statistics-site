export function chartWidth(columns = 1) {
const w = typeof window === "undefined" ? 1280 : window.innerWidth;
const cols = w < 760 ? 1 : columns;
const page = Math.min(1240, w) - (w < 760 ? 36 : 56);
const gap = cols > 1 ? 16 : 0;
const pad = w < 760 ? 30 : 44;
const inner = (page - gap * (cols - 1)) / cols - pad;
return Math.max(280, Math.min(1080, Math.round(inner)));
}
export function chartHeight(width, ratio = 0.36, min = 220, max = 330) {
return Math.max(min, Math.min(max, Math.round(width * ratio)));
}
export function isMobile() {
return typeof window !== "undefined" && window.innerWidth < 760;
}
