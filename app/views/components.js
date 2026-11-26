import { esc, num } from "../lib/format.js";
export function badge(text, tone = "slate") {
return `<span class="badge badge-${tone}">${esc(text)}</span>`;
}
export function pageHead({ eyebrow, title, lede, meta = [], actions = "" }) {
return `
<header class="page-head reveal">
<div class="page-head-copy">
<p class="eyebrow">${esc(eyebrow)}</p>
<h1>${title}</h1>
<p class="lede">${lede}</p>
${
meta.length
? `<div class="page-meta">${meta.map((m) => `<span>${m}</span>`).join("")}</div>`
: ""
}
</div>
${actions ? `<div class="page-actions">${actions}</div>` : ""}
</header>`;
}
export function kpiCard({ label, value, unit, sub, tone = "ink", spark = "" }) {
return `
<article class="kpi kpi-${tone}">
<div class="kpi-top"><span class="kpi-label">${esc(label)}</span>${spark}</div>
<div class="kpi-value">${value}${unit ? `<span class="kpi-unit">${esc(unit)}</span>` : ""}</div>
<p class="kpi-sub">${sub}</p>
</article>`;
}
export function card({ title, subtitle = "", body, foot = "", className = "", id = "", action = "" }) {
return `
<section class="card ${className}" ${id ? `id="${id}"` : ""}>
${
title
? `<header class="card-head"><div><h2>${title}</h2>${subtitle ? `<p class="card-sub">${subtitle}</p>` : ""}</div>${action}</header>`
: ""
}
<div class="card-body">${body}</div>
${foot ? `<footer class="card-foot">${foot}</footer>` : ""}
</section>`;
}
export function segmented({ name, options, active, small = false, ariaLabel = "" }) {
return `<div class="segmented ${small ? "segmented-sm" : ""}" role="group" aria-label="${esc(ariaLabel || name)}" data-control="${esc(name)}">
${options
.map(
(o) =>
`<button type="button" data-value="${esc(o.value)}" class="${o.value === active ? "is-active" : ""}">${esc(o.label)}</button>`,
)
.join("")}
</div>`;
}
export function legend(items, className = "") {
return `<ul class="legend ${className}">${items
.map(
(i) =>
`<li><span class="dot" style="background:${i.color}"></span><span>${esc(i.label)}</span>${i.value ? `<b>${i.value}</b>` : ""}</li>`,
)
.join("")}</ul>`;
}
export function sourceLine(ids, sources) {
const list = ids
.map((id) => sources.find((s) => s.id === id))
.filter(Boolean)
.map((s) => `<a href="${s.url}" target="_blank" rel="noopener">${esc(s.org)}</a>`);
const unique = [...new Set(list)];
return `<p class="source-line">Source: ${unique.join(" · ")}</p>`;
}
export function compositionBar(items, { height = 18 } = {}) {
const positive = items.filter((i) => i.share > 0);
const total = positive.reduce((a, b) => a + b.share, 0);
return `<div class="composition" style="--bar-height:${height}px">
<div class="composition-track">
${items
.map((i) => {
const width = (Math.abs(i.share) / total) * 100;
return i.share > 0
? `<span class="composition-seg" style="width:${width.toFixed(2)}%;background:${i.color}" title="${esc(i.label)}: ${num(i.share, 1)}%"></span>`
: `<span class="composition-seg composition-neg" style="width:${width.toFixed(2)}%" title="${esc(i.label)}: ${num(i.share, 1)}%"></span>`;
})
.join("")}
</div>
${legend(items.map((i) => ({ label: i.label, color: i.color, value: num(i.share, 1) + "%" })))}
</div>`;
}
export function callout({ label = "Why it matters", title, body, tone = "indigo" }) {
return `<aside class="callout callout-${tone}">
<p class="callout-label">${esc(label)}</p>
${title ? `<h3>${title}</h3>` : ""}
<p>${body}</p>
</aside>`;
}
export function bindSegmented(root, name, onChange) {
const group = root.querySelector(`[data-control="${name}"]`);
if (!group) return;
group.addEventListener("click", (event) => {
const button = event.target.closest("button[data-value]");
if (!button || button.classList.contains("is-active")) return;
group.querySelectorAll("button").forEach((b) => b.classList.toggle("is-active", b === button));
onChange(button.dataset.value);
});
}
export function bindSelect(root, selector, onChange) {
const el = root.querySelector(selector);
if (!el) return;
el.addEventListener("change", () => onChange(el.value));
}
export function bindInput(root, selector, onChange) {
const el = root.querySelector(selector);
if (!el) return;
el.addEventListener("input", () => onChange(el.value));
}
