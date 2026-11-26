import { palette } from "./palette.js";
import { esc } from "./format.js";
let uid = 0;
function nextId(prefix) {
uid += 1;
return `${prefix}-${uid}`;
}
function niceStep(span, target) {
const raw = span / Math.max(1, target);
const mag = Math.pow(10, Math.floor(Math.log10(raw)));
const norm = raw / mag;
let mult = 10;
if (norm <= 1) mult = 1;
else if (norm <= 2) mult = 2;
else if (norm <= 2.5) mult = 2.5;
else if (norm <= 5) mult = 5;
return mult * mag;
}
export function tickValues(min, max, target = 5) {
const step = niceStep(max - min || 1, target);
const start = Math.ceil(min / step) * step;
const end = Math.floor(max / step) * step;
const out = [];
for (let v = start; v <= end + step * 1e-6; v += step) {
out.push(Math.round(v * 1e6) / 1e6);
}
return out.length >= 2 ? out : [min, max];
}
function domain(values, { includeZero = true, pad = 0.07, fixedMin, fixedMax } = {}) {
const nums = values.map(Number).filter(Number.isFinite);
let min = fixedMin ?? Math.min(...nums);
let max = fixedMax ?? Math.max(...nums);
if (includeZero) {
min = Math.min(min, 0);
max = Math.max(max, 0);
}
if (fixedMin == null || fixedMax == null) {
const span = max - min || Math.abs(max) || 1;
if (fixedMin == null) min -= span * pad;
if (fixedMax == null) max += span * pad;
if (includeZero) {
min = Math.min(min, 0);
max = Math.max(max, 0);
}
}
return { min, max };
}
function text(x, y, value, opts = {}) {
const anchor = opts.anchor || "middle";
const size = opts.size || 10.5;
const fill = opts.fill || palette.muted;
const weight = opts.weight || 400;
const extra = opts.extra || "";
return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${anchor}" font-size="${size}" font-weight="${weight}" fill="${fill}" ${extra}>${esc(value)}</text>`;
}
export function lineChart(options) {
const width = options.width || 860;
const height = options.height || 320;
const pad = {
top: options.padTop ?? 18,
right: options.padRight ?? 24,
bottom: options.padBottom ?? 36,
left: options.padLeft ?? 60,
};
const labels = options.labels || [];
const series = options.series || [];
const format = options.format || ((v) => String(v));
const showPoints = options.showPoints !== false && labels.length <= 30;
const values = series.flatMap((s) => s.values);
const dom = domain(values, {
includeZero: options.includeZero !== false,
fixedMin: options.yMin,
fixedMax: options.yMax,
pad: options.pad ?? 0.08,
});
const ticks = tickValues(dom.min, dom.max, options.yTicks || 5);
const min = Math.min(dom.min, ticks[0]);
const max = Math.max(dom.max, ticks[ticks.length - 1]);
const innerW = width - pad.left - pad.right;
const innerH = height - pad.top - pad.bottom;
const n = labels.length;
const x = (i) => pad.left + (n <= 1 ? innerW / 2 : (i / (n - 1)) * innerW);
const y = (v) => pad.top + innerH - ((v - min) / (max - min || 1)) * innerH;
const id = nextId("line");
const parts = [];
parts.push(`<svg class="chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(options.ariaLabel || "Line chart")}" preserveAspectRatio="xMidYMid meet">`);
parts.push(`<defs>`);
series.forEach((s, i) => {
if (s.area) {
parts.push(`<linearGradient id="${id}-g${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${s.color}" stop-opacity="0.22"/><stop offset="100%" stop-color="${s.color}" stop-opacity="0.01"/></linearGradient>`);
}
});
parts.push(`</defs>`);
ticks.forEach((t) => {
const yy = y(t);
parts.push(`<line x1="${pad.left}" y1="${yy.toFixed(1)}" x2="${width - pad.right}" y2="${yy.toFixed(1)}" stroke="${t === 0 ? "#cfd2d9" : palette.grid}" stroke-width="1"/>`);
parts.push(text(pad.left - 10, yy + 3.5, format(t), { anchor: "end", size: 10.5 }));
});
if (options.marker && Number.isInteger(options.marker.index)) {
const mx = x(options.marker.index);
parts.push(`<line x1="${mx.toFixed(1)}" y1="${pad.top}" x2="${mx.toFixed(1)}" y2="${pad.top + innerH}" stroke="${palette.rose}" stroke-width="1.2" stroke-dasharray="4 4"/>`);
if (options.marker.label) {
const anchor = mx > width - 130 ? "end" : "start";
parts.push(text(mx + (anchor === "end" ? -8 : 8), pad.top + 11, options.marker.label, { anchor, size: 10, fill: palette.rose, weight: 600 }));
}
}
const every = Math.max(1, Math.ceil(n / (options.xTicks || 10)));
labels.forEach((label, i) => {
if (i % every !== 0 && i !== n - 1) return;
parts.push(text(x(i), height - 14, label, { size: 10.5 }));
});
series.forEach((s, si) => {
const pts = s.values.map((v, i) => [x(i), y(v)]);
if (!pts.length) return;
if (s.area) {
const bottom = y(Math.max(min, 0));
parts.push(`<path d="M ${pts[0][0].toFixed(1)} ${bottom.toFixed(1)} L ${pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" L ")} L ${pts[pts.length - 1][0].toFixed(1)} ${bottom.toFixed(1)} Z" fill="url(#${id}-g${si})"/>`);
}
parts.push(`<path d="M ${pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" L ")}" fill="none" stroke="${s.color}" stroke-width="${s.width || 2.4}" stroke-linejoin="round" stroke-linecap="round" ${s.dash ? `stroke-dasharray="${s.dash}"` : ""}/>`);
if (showPoints) {
pts.forEach((p, i) => {
const emphasised = i === pts.length - 1 && options.emphasiseLast;
parts.push(`<g><circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${emphasised ? 4.6 : 3}" fill="${emphasised ? s.color : "#fff"}" stroke="${s.color}" stroke-width="2"/><circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="11" fill="transparent"><title>${esc(s.name || "Series")} · ${esc(labels[i])}: ${esc(format(s.values[i]))}</title></circle></g>`);
});
}
if (options.endLabels && pts.length) {
const last = pts[pts.length - 1];
parts.push(text(last[0] - 6, last[1] - 9, format(s.values[s.values.length - 1]), { anchor: "end", size: 11, weight: 700, fill: s.color }));
}
});
parts.push(`</svg>`);
return parts.join("");
}
export function barChart(options) {
const width = options.width || 860;
const height = options.height || 300;
const data = options.data || [];
const format = options.format || ((v) => String(v));
const pad = {
top: options.padTop ?? 22,
right: options.padRight ?? 16,
bottom: options.padBottom ?? 40,
left: options.padLeft ?? 58,
};
const values = data.map((d) => d.value);
const dom = domain(values, {
includeZero: true,
fixedMin: options.yMin,
fixedMax: options.yMax,
pad: options.pad ?? 0.1,
});
const ticks = tickValues(dom.min, dom.max, options.yTicks || 5);
const min = Math.min(dom.min, ticks[0]);
const max = Math.max(dom.max, ticks[ticks.length - 1]);
const innerW = width - pad.left - pad.right;
const innerH = height - pad.top - pad.bottom;
const n = data.length;
const slot = innerW / Math.max(1, n);
const barW = Math.min(options.maxBarWidth || 46, slot * 0.62);
const y = (v) => pad.top + innerH - ((v - min) / (max - min || 1)) * innerH;
const zeroY = y(0);
const parts = [];
parts.push(`<svg class="chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(options.ariaLabel || "Bar chart")}" preserveAspectRatio="xMidYMid meet">`);
ticks.forEach((t) => {
const yy = y(t);
parts.push(`<line x1="${pad.left}" y1="${yy.toFixed(1)}" x2="${width - pad.right}" y2="${yy.toFixed(1)}" stroke="${t === 0 ? "#cfd2d9" : palette.grid}" stroke-width="1"/>`);
parts.push(text(pad.left - 10, yy + 3.5, format(t), { anchor: "end", size: 10.5 }));
});
data.forEach((d, i) => {
const cx = pad.left + slot * (i + 0.5);
const value = Number(d.value);
const top = Math.min(y(value), zeroY);
const h = Math.max(1.5, Math.abs(zeroY - y(value)));
const fill = d.color || (value < 0 ? palette.rose : palette.indigo);
parts.push(`<g><rect x="${(cx - barW / 2).toFixed(1)}" y="${top.toFixed(1)}" width="${barW.toFixed(1)}" height="${h.toFixed(1)}" rx="3" fill="${fill}"><title>${esc(d.label)}: ${esc(format(value))}</title></rect>`);
if (options.showValues !== false) {
const labelY = value >= 0 ? top - 7 : top + h + 13;
parts.push(text(cx, labelY, d.display ?? format(value), { size: 10, weight: 600, fill: value < 0 ? palette.rose : palette.ink }));
}
parts.push(`</g>`);
const rotate = options.rotateLabels;
if (rotate) {
parts.push(`<g transform="translate(${cx.toFixed(1)},${(height - 22).toFixed(1)}) rotate(-38)">${text(0, 0, d.label, { anchor: "end", size: 10.5 })}</g>`);
} else {
parts.push(text(cx, height - 16, d.label, { size: 10.5 }));
}
});
parts.push(`</svg>`);
return parts.join("");
}
export function hBarChart(options) {
const width = options.width || 820;
const height = options.height || 340;
const data = options.data || [];
const format = options.format || ((v) => String(v));
const labelWidth = options.labelWidth || 178;
const valueWidth = options.valueWidth || 58;
const pad = { top: 10, right: valueWidth, bottom: 10, left: labelWidth };
const values = data.map((d) => Number(d.value));
const single = options.singleSided ?? values.every((v) => v >= 0);
const max = options.max ?? Math.max(...values, single ? 0 : 0);
const min = options.min ?? Math.min(...values, 0);
const innerW = width - pad.left - pad.right;
const innerH = height - pad.top - pad.bottom;
const n = data.length;
const rowH = innerH / Math.max(1, n);
const barH = Math.min(options.maxBarHeight || 22, rowH * 0.58);
const lo = single ? 0 : min;
const hi = Math.max(max, single ? 0 : 0);
const x = (v) => pad.left + ((v - lo) / (hi - lo || 1)) * innerW;
const zeroX = x(0);
const id = nextId("hbar");
const parts = [];
parts.push(`<svg class="chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(options.ariaLabel || "Horizontal bar chart")}" preserveAspectRatio="xMidYMid meet">`);
if (options.grid !== false) {
tickValues(lo, hi, 4).forEach((t) => {
const xx = x(t);
parts.push(`<line x1="${xx.toFixed(1)}" y1="${pad.top}" x2="${xx.toFixed(1)}" y2="${height - pad.bottom}" stroke="${t === 0 ? "#cfd2d9" : palette.grid}" stroke-width="1"/>`);
parts.push(text(xx, height - 1, format(t), { size: 9.5 }));
});
}
data.forEach((d, i) => {
const value = Number(d.value);
const cy = pad.top + rowH * (i + 0.5);
const x0 = single ? zeroX : Math.min(x(value), zeroX);
const w = Math.max(2, Math.abs(x(value) - zeroX));
const fill = d.color || (value < 0 ? palette.rose : palette.indigo);
parts.push(`<g><rect x="${x0.toFixed(1)}" y="${(cy - barH / 2).toFixed(1)}" width="${w.toFixed(1)}" height="${barH.toFixed(1)}" rx="2.5" fill="${fill}"><title>${esc(d.label)}: ${esc(format(value))}</title></rect>`);
parts.push(text(pad.left - 10, cy + 3.5, d.short || d.label, { anchor: "end", size: 10.5, fill: palette.ink }));
const label = d.display ?? format(value);
if (single) {
parts.push(text(x(value) + (value >= 0 ? 6 : -6), cy + 3.5, label, { anchor: value >= 0 ? "start" : "end", size: 10.5, weight: 600, fill: palette.ink }));
} else {
parts.push(text(value >= 0 ? x(value) + 6 : zeroX + 6, cy + 3.5, label, { anchor: "start", size: 10.5, weight: 600, fill: palette.ink }));
}
parts.push(`</g>`);
});
parts.push(`</svg>`);
return parts.join("");
}
function polar(cx, cy, r, angle) {
return [cx + r * Math.cos(angle), cy + r * Math.sin(angle)];
}
function arcPath(cx, cy, rOuter, rInner, start, end) {
const large = end - start > Math.PI ? 1 : 0;
const [x1, y1] = polar(cx, cy, rOuter, start);
const [x2, y2] = polar(cx, cy, rOuter, end);
const [x3, y3] = polar(cx, cy, rInner, end);
const [x4, y4] = polar(cx, cy, rInner, start);
return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${rOuter} ${rOuter} 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} L ${x3.toFixed(2)} ${y3.toFixed(2)} A ${rInner} ${rInner} 0 ${large} 0 ${x4.toFixed(2)} ${y4.toFixed(2)} Z`;
}
export function donutChart(options) {
const data = (options.data || []).filter((d) => Number(d.value) > 0);
const size = options.size || 250;
const thickness = options.thickness || 38;
const cx = size / 2;
const cy = size / 2;
const rOuter = size / 2 - 4;
const rInner = rOuter - thickness;
const total = data.reduce((acc, d) => acc + Number(d.value), 0) || 1;
const gap = options.gap ?? 0.014;
let angle = -Math.PI / 2;
const parts = [];
parts.push(`<svg class="chart chart-donut" viewBox="0 0 ${size} ${size}" role="img" aria-label="${esc(options.ariaLabel || "Donut chart")}">`);
data.forEach((d) => {
const sweep = (Number(d.value) / total) * Math.PI * 2;
const start = angle + gap / 2;
const end = angle + sweep - gap / 2;
if (end > start) {
parts.push(`<path d="${arcPath(cx, cy, rOuter, rInner, start, end)}" fill="${d.color}"><title>${esc(d.label)}: ${esc(d.display || d.value)}</title></path>`);
}
angle += sweep;
});
if (options.centerTop) {
parts.push(text(cx, cy - 7, options.centerTop, { size: 10, fill: palette.muted, weight: 500 }));
}
if (options.centerValue) {
parts.push(text(cx, cy + 17, options.centerValue, { size: 24, fill: palette.ink, weight: 700 }));
}
if (options.centerBottom) {
parts.push(text(cx, cy + 33, options.centerBottom, { size: 10, fill: palette.muted }));
}
parts.push(`</svg>`);
return parts.join("");
}
export function scatterChart(options) {
const width = options.width || 860;
const height = options.height || 380;
const points = options.points || [];
const pad = { top: 18, right: 26, bottom: 48, left: 64 };
const xs = points.map((p) => p.x);
const ys = points.map((p) => p.y);
const xd = domain(xs, { includeZero: false, pad: 0.09 });
const yd = domain(ys, { includeZero: false, pad: 0.12 });
const xt = tickValues(xd.min, xd.max, 5);
const yt = tickValues(yd.min, yd.max, 5);
const xmin = Math.min(xd.min, xt[0]);
const xmax = Math.max(xd.max, xt[xt.length - 1]);
const ymin = Math.min(yd.min, yt[0]);
const ymax = Math.max(yd.max, yt[yt.length - 1]);
const innerW = width - pad.left - pad.right;
const innerH = height - pad.top - pad.bottom;
const x = (v) => pad.left + ((v - xmin) / (xmax - xmin || 1)) * innerW;
const y = (v) => pad.top + innerH - ((v - ymin) / (ymax - ymin || 1)) * innerH;
const xf = options.xFormat || ((v) => String(v));
const yf = options.yFormat || ((v) => String(v));
const parts = [];
parts.push(`<svg class="chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(options.ariaLabel || "Scatter plot")}" preserveAspectRatio="xMidYMid meet">`);
yt.forEach((t) => {
const yy = y(t);
parts.push(`<line x1="${pad.left}" y1="${yy.toFixed(1)}" x2="${width - pad.right}" y2="${yy.toFixed(1)}" stroke="${palette.grid}"/>`);
parts.push(text(pad.left - 10, yy + 3.5, yf(t), { anchor: "end", size: 10.5 }));
});
xt.forEach((t) => {
const xx = x(t);
parts.push(`<line x1="${xx.toFixed(1)}" y1="${pad.top}" x2="${xx.toFixed(1)}" y2="${pad.top + innerH}" stroke="${palette.grid}"/>`);
parts.push(text(xx, height - 26, xf(t), { size: 10.5 }));
});
points.forEach((p) => {
const r = Math.max(3.5, p.r || 5);
parts.push(`<g><circle cx="${x(p.x).toFixed(1)}" cy="${y(p.y).toFixed(1)}" r="${r}" fill="${p.color || palette.indigo}" fill-opacity="0.72" stroke="#fff" stroke-width="1.4"><title>${esc(p.label)}: ${esc(xf(p.x))}, ${esc(yf(p.y))}</title></circle>`);
if (p.annotate) {
const anchor = x(p.x) > width - 120 ? "end" : "start";
parts.push(text(x(p.x) + (anchor === "end" ? -r - 5 : r + 5), y(p.y) + 3.5, p.short || p.label, { anchor, size: 10, fill: palette.ink, weight: 600 }));
}
parts.push(`</g>`);
});
parts.push(text(pad.left + innerW / 2, height - 6, options.xLabel || "", { size: 10.5 }));
parts.push(`<g transform="translate(12,${pad.top + innerH / 2}) rotate(-90)">${text(0, 0, options.yLabel || "", { size: 10.5 })}</g>`);
parts.push(`</svg>`);
return parts.join("");
}
export function sparkline(options) {
const width = options.width || 120;
const height = options.height || 32;
const values = options.values || [];
const min = Math.min(...values);
const max = Math.max(...values);
const x = (i) => (i / Math.max(1, values.length - 1)) * (width - 2) + 1;
const y = (v) => height - 2 - ((v - min) / (max - min || 1)) * (height - 4);
const d = values.map((v, i) => `${i === 0 ? "M" : "L"} ${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(" ");
return `<svg class="sparkline" viewBox="0 0 ${width} ${height}" aria-hidden="true"><path d="${d}" fill="none" stroke="${options.color || palette.indigo}" stroke-width="1.8" stroke-linecap="round"/></svg>`;
}
