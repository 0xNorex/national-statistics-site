const MINUS = "\u2212";
export function esc(value) {
return String(value).replace(/[&<>"']/g, (c) => {
switch (c) {
case "&":
return "&amp;";
case "<":
return "&lt;";
case ">":
return "&gt;";
case '"':
return "&quot;";
case "'":
return "&#39;";
default:
return c;
}
});
}
export function num(value, digits = 0) {
if (!Number.isFinite(Number(value))) return "–";
return Number(value).toLocaleString("en-US", {
minimumFractionDigits: digits,
maximumFractionDigits: digits,
});
}
export function signed(value, digits = 1) {
if (!Number.isFinite(Number(value))) return "–";
const n = Number(value);
const body = num(Math.abs(n), digits);
return n < 0 ? MINUS + body : "+" + body;
}
export function sum(values) {
return values.reduce((acc, v) => acc + Number(v || 0), 0);
}
