import { tradeSeries, partners, products, bilateralBalance, topTradingPartners } from "../data/trade.js";
import { sources } from "../data/meta.js";
import { palette } from "../lib/palette.js";
import { num, signed, esc } from "../lib/format.js";
import { lineChart, hBarChart, donutChart } from "../lib/chart.js";
import { pageHead, kpiCard, card, segmented, sourceLine, callout, bindSegmented, bindSelect } from "./components.js";
import { chartWidth, chartHeight } from "./layout.js";
function tradeChart(mode = "values") {
const width = chartWidth(2);
const height = chartHeight(width, 0.45, 260, 320);
if (mode === "balance") {
return hBarChart({
width,
height: width < 400 ? 320 : 350,
data: tradeSeries.map((r) => ({
label: String(r.year),
value: r.balance,
display: signed(r.balance, 1) + "T",
color: r.balance >= 0 ? palette.teal : palette.rose,
})),
format: (v) => signed(v, 0) + "T",
singleSided: false,
labelWidth: 44,
valueWidth: 46,
maxBarHeight: 18,
ariaLabel: "Japan's goods trade balance, 2015 to 2025",
});
}
return lineChart({
width,
height,
labels: tradeSeries.map((r) => String(r.year)),
series: [
{ name: "Exports", values: tradeSeries.map((r) => r.exports), color: palette.teal, width: 2.5 },
{ name: "Imports", values: tradeSeries.map((r) => r.imports), color: palette.rose, width: 2.5 },
],
format: (v) => "¥" + num(v, 0) + "T",
yMin: 60,
yMax: 126,
includeZero: false,
emphasiseLast: true,
ariaLabel: "Japan's exports and imports, 2015 to 2025",
});
}
function partnerChart(flow = "exports") {
const rows = partners[flow].slice(0, 10);
const width = chartWidth(2);
return hBarChart({
width,
height: width < 400 ? 310 : 330,
data: rows.map((p) => ({
label: p.name,
short: p.name === "United States" ? "United States" : p.name === "South Korea" ? "South Korea" : p.name,
value: p.value,
display: "¥" + num(p.value, 1) + "T",
color: flow === "exports" ? palette.teal : palette.indigo,
})),
format: (v) => "¥" + num(v, 0) + "T",
labelWidth: width < 400 ? 96 : 120,
valueWidth: width < 400 ? 48 : 54,
maxBarHeight: 18,
ariaLabel: `Top ten destinations for Japan's ${flow}`,
});
}
function bilateralChart() {
const rows = [...bilateralBalance].sort((a, b) => b.value - a.value);
const width = chartWidth(2);
return hBarChart({
width,
height: width < 400 ? 320 : 340,
data: rows.map((r) => ({
label: r.name,
value: r.value,
display: signed(r.value, 1) + "T",
color: r.value >= 0 ? palette.teal : palette.rose,
})),
format: (v) => signed(v, 0) + "T",
singleSided: false,
labelWidth: width < 400 ? 92 : 120,
valueWidth: width < 400 ? 50 : 56,
maxBarHeight: 18,
ariaLabel: "Japan's bilateral goods trade balances, 2024",
});
}
function productDonut(flow) {
const items = products[flow].map((p) => ({
label: p.name,
value: p.share,
display: num(p.share, 1) + "%",
color: palette[p.color],
}));
return donutChart({
data: items,
size: 200,
thickness: 32,
centerTop: flow === "exports" ? "Exports" : "Imports",
centerValue: flow === "exports" ? "¥107T" : "¥112T",
centerBottom: "2024",
ariaLabel: `Composition of Japan's ${flow}, 2024`,
});
}
function productLegend(flow) {
return `<ul class="legend legend-stack">${products[flow]
.map(
(p) =>
`<li><span class="dot" style="background:${palette[p.color]}"></span><span>${esc(p.name)}</span><b>${num(p.share, 1)}%</b></li>`,
)
.join("")}</ul>`;
}
const partnerState = { sort: "total" };
function partnerRows(state) {
let rows = [...topTradingPartners].map((p) => ({ ...p, total: p.exports + p.imports }));
if (state.sort === "total") rows.sort((a, b) => b.total - a.total);
else if (state.sort === "exports") rows.sort((a, b) => b.exports - a.exports);
else if (state.sort === "imports") rows.sort((a, b) => b.imports - a.imports);
else if (state.sort === "balance") rows.sort((a, b) => b.balance - a.balance);
else rows.sort((a, b) => a.name.localeCompare(b.name));
return rows;
}
function partnerBody(state) {
return partnerRows(state)
.map((p) => {
const max = 30;
return `<tr>
<td><strong>${esc(p.name)}</strong></td>
<td class="align-right">${num(p.exports, 1)}</td>
<td class="align-right">${num(p.imports, 1)}</td>
<td class="align-right ${p.balance >= 0 ? "positive" : "negative"}">${signed(p.balance, 1)}</td>
<td class="align-right hide-sm">${num(p.total, 1)}</td>
<td class="hide-sm" style="width:120px"><span class="inline-bar"><span style="width:${Math.min(100, (p.total / max) * 100)}%"></span></span></td>
</tr>`;
})
.join("");
}
function updatePartners(root, state) {
const body = root.querySelector("#partner-body");
if (body) body.innerHTML = partnerBody(state);
}
export const trade = {
render() {
const kpis = [
{ label: "Exports", value: "107.1", unit: "¥ trillion", sub: "2024, +6.2%", tone: "teal" },
{ label: "Imports", value: "112.4", unit: "¥ trillion", sub: "2024, +1.8%", tone: "indigo" },
{ label: "Trade balance", value: "−5.3", unit: "¥ trillion", sub: "2024, 44% smaller", tone: "rose" },
{ label: "Exports to GDP", value: "17.4", unit: "%", sub: "2024, goods only", tone: "amber" },
{ label: "Imports from China", value: "22.5", unit: "%", sub: "Largest single source", tone: "violet" },
];
return `
${pageHead({
eyebrow: "Trade & the external account",
title: "A trading nation that imports more than it sells",
lede:
"Japan exported ¥107.1 trillion of goods in 2024 and imported ¥112.4 trillion, leaving a deficit of ¥5.3 trillion. That is less than half the record ¥20.3 trillion gap of 2022, when energy prices peaked — but the country has run a goods surplus only once since 2019.",
meta: ["Calendar year 2024", "Customs-cleared values", "2025 provisional"],
})}
<section class="kpi-row">${kpis.map(kpiCard).join("")}</section>
<section class="section">
<div class="section-head">
<div>
<p class="eyebrow">The balance</p>
<h2>From surplus to a persistent deficit</h2>
<p class="section-sub">Japan ran goods surpluses for most of the postwar period. The 2022 energy shock turned a small surplus into a record deficit; lower fuel prices have since narrowed it.</p>
</div>
</div>
<div class="grid grid-2-1">
${card({
title: "Exports, imports and the balance, 2015–2025",
subtitle: "Calendar-year customs values, ¥ trillion. 2025 is provisional.",
action: segmented({ name: "trade-view", options: [ { value: "values", label: "Values" }, { value: "balance", label: "Balance" } ], active: "values", small: true }),
body: `<div id="trade-chart">${tradeChart("values")}</div>
<div class="flex flex-wrap gap-12 mt-12">
<span class="badge badge-teal">Exports ¥107.1T</span>
<span class="badge badge-indigo">Imports ¥112.4T</span>
<span class="badge badge-rose">Balance −¥5.3T</span>
</div>`,
foot: `The 2025 figures are provisional and may be revised. ${sourceLine(["mof-trade"], sources)}`,
})}
${card({
title: "The 2022 shock, in numbers",
body: `<ul class="stat-list">
<li><span class="stat-label">2020 balance</span><span class="stat-value positive">+¥0.4T</span></li>
<li><span class="stat-label">2021 balance</span><span class="stat-value negative">−¥1.8T</span></li>
<li><span class="stat-label">2022 balance</span><span class="stat-value negative">−¥20.3T</span></li>
<li><span class="stat-label">2023 balance</span><span class="stat-value negative">−¥9.5T</span></li>
<li><span class="stat-label">2024 balance</span><span class="stat-value negative">−¥5.3T</span></li>
</ul>
${callout({ label: "Energy dependence", body: "Japan imports almost all of its oil and gas. When fuel prices doubled in 2022, the import bill rose by ¥30 trillion in a single year — enough to swamp the recovery in exports.", tone: "rose" })}
<div class="divider"></div>
<p class="note">The goods deficit is not the whole story. Japan's income balance from overseas investments was large enough to keep the current account in surplus (¥29.2 trillion in 2024).</p>`,
foot: `Customs basis; the current-account surplus is on a balance-of-payments basis. ${sourceLine(["mof-trade"], sources)}`,
})}
</div>
</section>
<section class="section">
<div class="section-head">
<div>
<p class="eyebrow">Partners</p>
<h2>The US buys, China supplies</h2>
<p class="section-sub">The United States is Japan's largest export market; China is its largest source of imports. The two relationships pull the bilateral balance in opposite directions.</p>
</div>
</div>
<div class="grid grid-2">
${card({
title: "Top trading partners, 2024",
subtitle: "Goods trade, ¥ trillion.",
action: segmented({ name: "partner-flow", options: [ { value: "exports", label: "Exports" }, { value: "imports", label: "Imports" } ], active: "exports", small: true }),
body: `<div id="partner-chart">${partnerChart("exports")}</div>`,
foot: `The top ten destinations account for about 70% of exports. ${sourceLine(["mof-trade"], sources)}`,
})}
${card({
title: "Bilateral balances, 2024",
subtitle: "Exports minus imports, ¥ trillion. Positive means a surplus for Japan.",
body: `<div>${bilateralChart()}</div>`,
foot: `Japan runs its largest surplus with the United States and its largest deficit with China and Australia. ${sourceLine(["mof-trade"], sources)}`,
})}
</div>
</section>
<section class="section">
<div class="section-head">
<div>
<p class="eyebrow">Products</p>
<h2>Cars out, fuel in</h2>
<p class="section-sub">Transport equipment — mostly vehicles — is Japan's largest export category. Mineral fuels are its largest import, followed by electrical machinery and chemicals.</p>
</div>
</div>
<div class="grid grid-2">
${card({
title: "What Japan exports",
subtitle: "Share of export value, 2024.",
body: `<div class="donut-wrap"><div>${productDonut("exports")}</div><div>${productLegend("exports")}</div></div>`,
foot: `Transport equipment includes cars, parts and ships. ${sourceLine(["mof-trade"], sources)}`,
})}
${card({
title: "What Japan imports",
subtitle: "Share of import value, 2024.",
body: `<div class="donut-wrap"><div>${productDonut("imports")}</div><div>${productLegend("imports")}</div></div>`,
foot: `Mineral fuels alone account for nearly a quarter of the import bill. ${sourceLine(["mof-trade"], sources)}`,
})}
</div>
</section>
<section class="section">
<div class="section-head">
<div>
<p class="eyebrow">The detail</p>
<h2>Top partners by two-way trade</h2>
<p class="section-sub">Exports plus imports, ¥ trillion. Re-sort the table to see the largest markets, suppliers or bilateral imbalances.</p>
</div>
</div>
${card({
title: "Japan's ten largest trading relationships, 2024",
subtitle: "Goods only. Totals may not sum because of rounding.",
body: `<div class="toolbar">
<div class="field">
<label for="partner-sort">Sort by</label>
<select id="partner-sort">
<option value="total">Total trade, high to low</option>
<option value="exports">Exports, high to low</option>
<option value="imports">Imports, high to low</option>
<option value="balance">Bilateral balance, high to low</option>
<option value="name">Name, A–Z</option>
</select>
</div>
<div class="spacer"></div>
<p class="note">Values in ¥ trillion</p>
</div>
<div class="table-wrap">
<table>
<thead><tr>
<th>Partner</th>
<th class="align-right">Exports</th>
<th class="align-right">Imports</th>
<th class="align-right">Balance</th>
<th class="align-right hide-sm">Total</th>
<th class="hide-sm"></th>
</tr></thead>
<tbody id="partner-body">${partnerBody(partnerState)}</tbody>
</table>
</div>`,
foot: `Bilateral balances are goods only and exclude services and investment income. ${sourceLine(["mof-trade"], sources)}`,
})}
</section>
`;
},
mount(root) {
bindSegmented(root, "trade-view", (value) => {
const el = root.querySelector("#trade-chart");
if (el) el.innerHTML = tradeChart(value);
});
bindSegmented(root, "partner-flow", (value) => {
const el = root.querySelector("#partner-chart");
if (el) el.innerHTML = partnerChart(value);
});
bindSelect(root, "#partner-sort", (value) => {
partnerState.sort = value;
updatePartners(root, partnerState);
});
},
};
