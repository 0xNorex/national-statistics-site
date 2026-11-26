import { cpiSeries, cpiCategories, cpiBasket, priceFacts } from "../data/prices.js";
import { sources } from "../data/meta.js";
import { palette } from "../lib/palette.js";
import { num, signed, esc } from "../lib/format.js";
import { lineChart, hBarChart, donutChart } from "../lib/chart.js";
import { pageHead, kpiCard, card, segmented, sourceLine, callout, bindSegmented, bindSelect } from "./components.js";
import { chartWidth, chartHeight } from "./layout.js";
const basketRows = cpiBasket.map((b) => ({
label: b.label,
value: b.share,
display: num(b.share, 2) + "%",
color: palette[b.color],
}));
function cpiChart(mode = "annual") {
const width = chartWidth(2);
const height = chartHeight(width, 0.45, 260, 320);
if (mode === "index") {
return lineChart({
width,
height,
labels: cpiSeries.map((r) => String(r.year)),
series: [{ name: "CPI index", values: cpiSeries.map((r) => r.index), color: palette.amber, area: true, width: 2.6 }],
format: (v) => num(v, 1),
yMin: 96,
yMax: 114,
includeZero: false,
emphasiseLast: true,
endLabels: true,
ariaLabel: "Consumer price index, 2020 = 100",
});
}
return lineChart({
width,
height,
labels: cpiSeries.map((r) => String(r.year)),
series: [
{ name: "All items", values: cpiSeries.map((r) => r.all), color: palette.amber, width: 2.5 },
{ name: "Core (ex-fresh food)", values: cpiSeries.map((r) => r.core), color: palette.rose, width: 1.9, dash: "4 3" },
{ name: "Core-core (ex-food & energy)", values: cpiSeries.map((r) => r.coreCore), color: palette.violet, width: 1.9, dash: "2 3" },
],
format: (v) => signed(v, 1) + "%",
yMin: -1.4,
yMax: 4.4,
includeZero: false,
xTicks: 8,
ariaLabel: "Consumer price inflation, headline and core measures, 2015 to 2025",
});
}
function categoryChart() {
const rows = [...cpiCategories].sort((a, b) => b.rate - a.rate);
const width = chartWidth(2);
return hBarChart({
width,
height: width < 400 ? 300 : 320,
data: rows.map((c) => ({
label: c.name,
short: c.name === "Fuel, light & water" ? "Fuel & utilities" : c.name === "Furniture & household goods" ? "Furniture" : c.name === "Transport & communication" ? "Transport & comms" : c.name === "Culture & recreation" ? "Culture" : c.name,
value: c.rate,
display: num(c.rate, 1) + "%",
color: c.name === "Food" ? palette.rose : palette.indigo,
})),
format: (v) => num(v, 1) + "%",
labelWidth: width < 400 ? 100 : 156,
valueWidth: width < 400 ? 46 : 52,
maxBarHeight: 18,
ariaLabel: "Consumer price inflation by category, 2025",
});
}
const categoryState = { sort: "rate", group: "all" };
function categoryRows(state) {
let rows = cpiCategories.filter((c) => state.group === "all" || c.group === state.group);
const contrib = (c) => (c.weight * c.rate) / 100;
if (state.sort === "rate") rows = [...rows].sort((a, b) => b.rate - a.rate);
else if (state.sort === "weight") rows = [...rows].sort((a, b) => b.weight - a.weight);
else if (state.sort === "contribution") rows = [...rows].sort((a, b) => contrib(b) - contrib(a));
else rows = [...rows].sort((a, b) => a.name.localeCompare(b.name));
return rows;
}
function categoryBody(state) {
const rows = categoryRows(state);
const maxContrib = 1.8;
return rows
.map((c) => {
const contribution = (c.weight * c.rate) / 100;
return `<tr>
<td><strong>${esc(c.name)}</strong></td>
<td class="hide-sm"><span class="region-chip">${esc(c.group)}</span></td>
<td class="align-right">${num(c.weight, 2)}%</td>
<td class="align-right">${num(c.rate, 1)}%</td>
<td class="align-right ${c.rate >= 3.2 ? "negative" : "positive"}">${signed(contribution, 2)} pp</td>
<td style="width:120px"><span class="inline-bar"><span style="width:${Math.min(100, (contribution / maxContrib) * 100)}%"></span></span></td>
</tr>`;
})
.join("");
}
function updateCategories(root, state) {
const body = root.querySelector("#category-body");
if (body) body.innerHTML = categoryBody(state);
const count = root.querySelector("#category-count");
if (count) count.textContent = `${categoryRows(state).length} categories`;
const total = root.querySelector("#category-total");
if (total) {
const sum = categoryRows(state).reduce((acc, c) => acc + (c.weight * c.rate) / 100, 0);
total.textContent = `${num(sum, 2)} pp`;
}
}
export const prices = {
render() {
const kpis = [
{ label: "Headline inflation", value: "3.2", unit: "%", sub: "2025 annual average", tone: "amber" },
{ label: "Core inflation", value: "3.3", unit: "%", sub: "Excludes fresh food", tone: "rose" },
{ label: "Core-core", value: "2.9", unit: "%", sub: "Excludes food and energy", tone: "violet" },
{ label: "Food inflation", value: "6.5", unit: "%", sub: "Rice, vegetables, eating out", tone: "indigo" },
{ label: "CPI index", value: "111.9", unit: "", sub: "2020 average = 100", tone: "teal" },
];
return `
${pageHead({
eyebrow: "Prices & inflation",
title: "Inflation is back, and it is no longer just energy",
lede:
"Japan's consumer price index rose 3.2% in 2025, the fourth consecutive year above the Bank of Japan's 2% target. Food and services have replaced imported fuel as the main driver — and the price level is now 11.9% above its 2020 average.",
meta: ["CPI, 2020 base", "2025 annual average", "Statistics Bureau"],
})}
<section class="kpi-row">${kpis.map(kpiCard).join("")}</section>
<section class="section">
<div class="section-head">
<div>
<p class="eyebrow">The trend</p>
<h2>From deflation to a persistent 3%</h2>
<p class="section-sub">Between 2015 and 2021 inflation averaged close to zero. It jumped in 2022 on energy and food imports, and has stayed above target even as fuel prices eased.</p>
</div>
</div>
<div class="grid grid-2-1">
${card({
title: "Consumer price inflation, 2015–2025",
subtitle: "Annual change, per cent. Core excludes fresh food; core-core also excludes energy.",
action: segmented({ name: "cpi-view", options: [ { value: "annual", label: "Annual change" }, { value: "index", label: "Index level" } ], active: "annual", small: true }),
body: `<div id="cpi-chart">${cpiChart("annual")}</div>
<div class="flex flex-wrap gap-12 mt-12">
<span class="badge badge-amber">Headline 3.2%</span>
<span class="badge badge-rose">Core 3.3%</span>
<span class="badge badge-violet">Core-core 2.9%</span>
</div>`,
foot: `2022 was the first year above 2% since 2014. The 2023 peak and 2025 are both 3.2%. ${sourceLine(["stat-cpi"], sources)}`,
})}
${card({
title: "What is driving prices",
body: `<ul class="stat-list">
<li><span class="stat-label">Goods</span><span class="stat-value">+3.8%</span></li>
<li><span class="stat-label">Services</span><span class="stat-value">+2.4%</span></li>
<li><span class="stat-label">Food</span><span class="stat-value">+6.5%</span></li>
<li><span class="stat-label">Energy</span><span class="stat-value">+1.3%</span></li>
<li><span class="stat-label">Housing</span><span class="stat-value">+0.7%</span></li>
</ul>
${callout({ label: "A broadening pulse", body: "In 2022–23, fuel and imported commodities did most of the work. In 2025, food and labour-intensive services are the bigger contributors — a sign that inflation has become more domestic.", tone: "amber" })}
<p class="note mt-12">Food carries a 26.1% weight in the CPI basket, so a 6.5% rise adds about 1.7 percentage points to headline inflation on its own.</p>`,
foot: `Category rates are 2025 annual averages. ${sourceLine(["stat-cpi"], sources)}`,
})}
</div>
</section>
<section class="section">
<div class="section-head">
<div>
<p class="eyebrow">Categories</p>
<h2>Food is the outlier</h2>
<p class="section-sub">Rice, vegetables and eating out pushed food inflation to 6.5%, more than double the headline rate. Housing and education stayed close to zero.</p>
</div>
</div>
<div class="grid grid-2-1">
${card({
title: "Inflation by category, 2025",
subtitle: "Annual change in prices, per cent.",
body: `<div>${categoryChart()}</div>`,
foot: `Ten major categories of the 2020-base CPI. ${sourceLine(["stat-cpi"], sources)}`,
})}
${card({
title: "The CPI basket",
subtitle: "Share of household spending in the 2020-base index.",
body: `<div class="donut-wrap">
<div>${donutChart({ data: basketRows, size: 220, thickness: 36, centerTop: "2025 index", centerValue: "111.9", centerBottom: "2020 = 100", ariaLabel: "Consumer price index basket weights" })}</div>
<div>${basketRows
.map(
(b) =>
`<div class="flex-between" style="padding:5px 0;border-bottom:1px solid var(--line-soft);font-size:12px"><span><span class="dot" style="display:inline-block;background:${b.color};margin-right:6px"></span>${esc(b.label)}</span><b>${b.display}</b></div>`,
)
.join("")}</div>
</div>
<div class="divider"></div>
<dl class="fact-list">
${priceFacts
.map(
(f) =>
`<div class="fact"><dt>${esc(f.label)}</dt><dd>${esc(f.value)}<small>${esc(f.note)}</small></dd></div>`,
)
.join("")}
</dl>`,
foot: `Weights are fixed for the life of the index and updated every five years. ${sourceLine(["stat-cpi"], sources)}`,
})}
</div>
</section>
<section class="section">
<div class="section-head">
<div>
<p class="eyebrow">Contributions</p>
<h2>Which categories move the headline?</h2>
<p class="section-sub">A category's contribution is its basket weight multiplied by its price change. Food alone contributes about 1.7 of the 3.2 percentage points.</p>
</div>
</div>
${card({
title: "Category weights, inflation and contribution",
subtitle: "2025 annual averages. Contributions are approximate and may not sum exactly to the headline rate.",
body: `<div class="toolbar">
<div class="field">
<label for="category-group">Group</label>
<select id="category-group">
<option value="all">All categories</option>
<option value="Goods">Goods</option>
<option value="Services">Services</option>
<option value="Mixed">Mixed</option>
</select>
</div>
<div class="field">
<label for="category-sort">Sort by</label>
<select id="category-sort">
<option value="rate">Inflation, high to low</option>
<option value="weight">Basket weight, high to low</option>
<option value="contribution">Contribution, high to low</option>
<option value="name">Name, A–Z</option>
</select>
</div>
<div class="spacer"></div>
<p class="note"><span id="category-count">10 categories</span> · total contribution <strong id="category-total">3.17 pp</strong></p>
</div>
<div class="table-wrap">
<table>
<thead><tr>
<th>Category</th>
<th class="hide-sm">Group</th>
<th class="align-right">Weight</th>
<th class="align-right">2025 rate</th>
<th class="align-right">Contribution</th>
<th class="hide-sm"></th>
</tr></thead>
<tbody id="category-body">${categoryBody(categoryState)}</tbody>
</table>
</div>`,
foot: `Contributions are weight × rate ÷ 100. The table covers about 100% of the index. ${sourceLine(["stat-cpi"], sources)}`,
})}
</section>
<section class="section">
<div class="grid grid-2">
${card({
title: "The Bank of Japan's target",
body: `<p class="small">The Bank of Japan has aimed for 2% inflation since 2013. After years of falling short, the CPI has now exceeded that target for four consecutive years — but the Bank has moved cautiously, arguing that much of the earlier rise was imported and temporary.</p>
<div class="divider"></div>
<ul class="stat-list">
<li><span class="stat-label">2015–2021 average inflation</span><span class="stat-value">0.4%</span></li>
<li><span class="stat-label">2022</span><span class="stat-value">2.5%</span></li>
<li><span class="stat-label">2023</span><span class="stat-value">3.2%</span></li>
<li><span class="stat-label">2024</span><span class="stat-value">2.7%</span></li>
<li><span class="stat-label">2025</span><span class="stat-value">3.2%</span></li>
</ul>`,
foot: `Annual averages, all items. ${sourceLine(["stat-cpi"], sources)}`,
})}
${card({
title: "Prices versus pay",
body: `<p class="small">The inflation debate is ultimately about purchasing power. Nominal wages rose 2.2% in 2025, while consumer prices rose 3.2%, leaving real pay lower than a year earlier.</p>
<div class="divider"></div>
<dl class="fact-list">
<div class="fact"><dt>Nominal wage growth, 2025</dt><dd class="positive">+2.2%</dd></div>
<div class="fact"><dt>CPI inflation, 2025</dt><dd class="negative">+3.2%</dd></div>
<div class="fact"><dt>Real wage growth, 2025</dt><dd class="negative">−1.3%</dd></div>
<div class="fact"><dt>Real wage index, 2025</dt><dd>98.0<small>2020 = 100</small></dd></div>
</dl>
${callout({ label: "The squeeze", body: "A tight labour market is finally producing nominal pay rises, but they have not yet outrun prices. Real wages remain below their 2020 level, which helps explain why consumption has been slow to recover.", tone: "rose" })}`,
foot: `Wage data from the Monthly Labour Survey; CPI from the Statistics Bureau. ${sourceLine(["mhlw-wage", "stat-cpi"], sources)}`,
})}
</div>
</section>
`;
},
mount(root) {
bindSegmented(root, "cpi-view", (value) => {
const el = root.querySelector("#cpi-chart");
if (el) el.innerHTML = cpiChart(value);
});
bindSelect(root, "#category-group", (value) => {
categoryState.group = value;
updateCategories(root, categoryState);
});
bindSelect(root, "#category-sort", (value) => {
categoryState.sort = value;
updateCategories(root, categoryState);
});
},
};
