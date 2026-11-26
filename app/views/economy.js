import { gdpSeries, realIndex, sectorShares, expenditure, economyIndicators, gdpMilestones } from "../data/economy.js";
import { sources } from "../data/meta.js";
import { palette } from "../lib/palette.js";
import { num, signed, esc } from "../lib/format.js";
import { lineChart, barChart, donutChart } from "../lib/chart.js";
import {
pageHead,
kpiCard,
card,
segmented,
sourceLine,
callout,
compositionBar,
bindSegmented,
bindSelect,
} from "./components.js";
import { chartWidth, chartHeight } from "./layout.js";
const measureLabel = {
nominal: "Nominal GDP",
real: "Real GDP index",
growth: "Real growth",
perCapita: "GDP per capita",
};
function gdpChart(measure = "nominal") {
const width = chartWidth(2);
const height = chartHeight(width, 0.45, 260, 330);
if (measure === "real") {
return lineChart({
width,
height,
labels: realIndex.map((r) => "FY" + String(r.fy).slice(2)),
series: [{ name: "Real GDP", values: realIndex.map((r) => r.index), color: palette.teal, area: true, width: 2.6 }],
format: (v) => num(v, 0),
yMin: 92,
yMax: 112,
includeZero: false,
emphasiseLast: true,
endLabels: true,
ariaLabel: "Real GDP index, fiscal 2015 to 2024",
});
}
if (measure === "growth") {
return lineChart({
width,
height,
labels: gdpSeries.map((r) => "FY" + String(r.fy).slice(2)),
series: [{ name: "Real growth", values: gdpSeries.map((r) => r.growth), color: palette.rose, width: 2.5 }],
format: (v) => signed(v, 1) + "%",
yMin: -5.2,
yMax: 3,
includeZero: false,
emphasiseLast: true,
endLabels: true,
ariaLabel: "Real GDP growth, fiscal 2015 to 2024",
});
}
if (measure === "perCapita") {
return barChart({
width,
height,
data: gdpSeries.map((r) => ({
label: "FY" + String(r.fy).slice(2),
value: r.perCapita,
display: num(r.perCapita, 2),
color: r.fy === 2024 ? palette.rose : palette.indigo,
})),
format: (v) => "¥" + num(v, 1) + "M",
ariaLabel: "Nominal GDP per capita, fiscal 2015 to 2024",
});
}
return barChart({
width,
height,
data: gdpSeries.map((r) => ({
label: "FY" + String(r.fy).slice(2),
value: r.nominal,
display: num(r.nominal, 1),
color: r.fy === 2024 ? palette.rose : palette.indigo,
})),
format: (v) => "¥" + num(v, 0) + "T",
ariaLabel: "Nominal GDP, fiscal 2015 to 2024",
});
}
const expenditureItems = expenditure.items.map((i) => ({
label: i.label,
share: i.share,
color: palette[i.color],
}));
const sectorGroups = [
{ label: "Primary", value: 1.0, color: "teal" },
{ label: "Secondary", value: 24.4, color: "indigo" },
{ label: "Tertiary", value: 74.7, color: "amber" },
].map((s) => ({ ...s, share: s.value, color: palette[s.color] }));
const industryState = { sort: "share", group: "all" };
function industryRows(state) {
let rows = sectorShares.filter((s) => state.group === "all" || s.group === state.group);
if (state.sort === "share") rows = [...rows].sort((a, b) => b.value - a.value);
else if (state.sort === "change") rows = [...rows].sort((a, b) => b.value - b.y2015 - (a.value - a.y2015));
else rows = [...rows].sort((a, b) => a.name.localeCompare(b.name));
return rows;
}
function industryBody(state) {
const rows = industryRows(state);
return rows
.map((s) => {
const change = s.value - s.y2015;
const color = change >= 0 ? "positive" : "negative";
return `<tr>
<td><strong>${esc(s.name)}</strong></td>
<td class="hide-sm"><span class="region-chip">${esc(s.group)}</span></td>
<td class="align-right hide-sm">${num(s.y2015, 1)}%</td>
<td class="align-right">${num(s.value, 1)}%</td>
<td class="align-right ${color}">${signed(change, 1)} pp</td>
<td style="width:120px"><span class="inline-bar"><span style="width:${(s.value / 20) * 100}%"></span></span></td>
</tr>`;
})
.join("");
}
function updateIndustry(root, state) {
const body = root.querySelector("#industry-body");
if (body) body.innerHTML = industryBody(state);
const count = root.querySelector("#industry-count");
if (count) count.textContent = `${industryRows(state).length} activities`;
}
export const economy = {
render() {
const kpis = [
{ label: "Nominal GDP", value: "617.0", unit: "¥ trillion", sub: "FY2024, +3.8%", tone: "indigo" },
{ label: "Real GDP", value: "557.0", unit: "¥ trillion", sub: "FY2024, chained 2015 prices", tone: "teal" },
{ label: "Real growth", value: "+0.8", unit: "%", sub: "FY2024, after +0.6%", tone: "violet" },
{ label: "GDP per capita", value: "5.00", unit: "¥ million", sub: "≈ US$33,300", tone: "amber" },
{ label: "GDP deflator", value: "+2.9", unit: "%", sub: "FY2024, year on year", tone: "rose" },
];
return `
${pageHead({
eyebrow: "Economy & output",
title: "A ¥617 trillion economy, growing slowly in real terms",
lede:
"Japan is the world's fourth-largest economy. Nominal output reached a record ¥617.0 trillion in fiscal 2024, but after two decades of low inflation the real economy is only 8% larger than in 2015. Services now produce three-quarters of all value added.",
meta: ["Fiscal years, April–March", "FY2024 second preliminary", "Cabinet Office SNA"],
})}
<section class="kpi-row">${kpis.map(kpiCard).join("")}</section>
<section class="section">
<div class="section-head">
<div>
<p class="eyebrow">Output</p>
<h2>Record nominal GDP, modest volume growth</h2>
<p class="section-sub">Most of the rise since 2022 is price, not volume: the GDP deflator has added 2–3% a year while real growth has stayed below 1%.</p>
</div>
</div>
<div class="grid grid-2-1">
${card({
title: "Gross domestic product, FY2015–FY2024",
subtitle: "Fiscal years. Nominal values in ¥ trillion; the real series is an index, FY2015 = 100.",
action: segmented({ name: "gdp-measure", options: [ { value: "nominal", label: "Nominal" }, { value: "real", label: "Real" }, { value: "growth", label: "Growth" }, { value: "perCapita", label: "Per capita" } ], active: "nominal", small: true }),
body: `<div id="gdp-chart">${gdpChart("nominal")}</div>
<div class="flex flex-wrap gap-12 mt-12">
<span class="badge badge-indigo">FY2024 ¥617.0T</span>
<span class="badge badge-teal">Real +0.8%</span>
<span class="badge badge-amber">Per capita ¥5.00M</span>
<span class="badge badge-slate">Deflator +2.9%</span>
</div>`,
foot: `Real GDP is chained to the previous year's prices. Per-capita values use the 1 October population. ${sourceLine(["cao-gdp"], sources)}`,
})}
${card({
title: "Milestones in nominal GDP",
subtitle: "Selected fiscal years, ¥ trillion.",
body: `<ul class="stat-list">
${gdpMilestones
.map(
(m) =>
`<li><span class="stat-label">FY${m.fy} · ${esc(m.label)}</span><span class="stat-value">${num(m.nominal, 1)}</span></li>`,
)
.join("")}
</ul>
${callout({ label: "The price effect", body: "Nominal GDP has risen 11.8% since FY2019, but real GDP has grown only about 4%. The gap is the GDP deflator — a reminder that nominal records can coexist with weak volume growth.", tone: "amber" })}
<p class="note mt-12">The series is not continuous in this table: only selected milestone years are shown.</p>`,
foot: `World ranking fourth, behind the United States, China and Germany. ${sourceLine(["cao-gdp"], sources)}`,
})}
</div>
</section>
<section class="section">
<div class="section-head">
<div>
<p class="eyebrow">Composition</p>
<h2>Three-quarters of output is services</h2>
<p class="section-sub">Manufacturing still accounts for 19% of value added, but information and professional services have gained share since 2015, while construction and finance have lost ground.</p>
</div>
</div>
<div class="grid grid-2">
${card({
title: "Output by broad sector, FY2024",
subtitle: "Share of gross value added at current prices.",
body: `${compositionBar(sectorGroups, { height: 22 })}
<div class="divider"></div>
<ul class="stat-list">
<li><span class="stat-label">Agriculture, forestry & fishing</span><span class="stat-value">1.0%</span></li>
<li><span class="stat-label">Manufacturing</span><span class="stat-value">19.0%</span></li>
<li><span class="stat-label">Construction</span><span class="stat-value">5.3%</span></li>
<li><span class="stat-label">Wholesale & retail</span><span class="stat-value">12.5%</span></li>
<li><span class="stat-label">Real estate</span><span class="stat-value">12.8%</span></li>
<li><span class="stat-label">All services</span><span class="stat-value">74.7%</span></li>
</ul>`,
foot: `Primary 1.0%, secondary 24.4%, tertiary 74.7% of value added. ${sourceLine(["cao-gdp"], sources)}`,
})}
${card({
title: "Demand-side composition, FY2024",
subtitle: "Shares of nominal GDP. Net exports were slightly negative.",
body: `${compositionBar(expenditureItems, { height: 22 })}
<div class="divider"></div>
<ul class="stat-list">
<li><span class="stat-label">Household consumption</span><span class="stat-value">¥335.6T <small>54.4%</small></span></li>
<li><span class="stat-label">Government consumption</span><span class="stat-value">¥127.1T <small>20.6%</small></span></li>
<li><span class="stat-label">Gross capital formation</span><span class="stat-value">¥158.0T <small>25.6%</small></span></li>
<li><span class="stat-label">Net exports</span><span class="stat-value negative">−¥3.7T <small>−0.6%</small></span></li>
</ul>
<p class="note mt-12">${esc(expenditure.note)}</p>`,
foot: `Components may not sum exactly because of rounding. ${sourceLine(["cao-gdp"], sources)}`,
})}
</div>
</section>
<section class="section">
<div class="section-head">
<div>
<p class="eyebrow">Industry detail</p>
<h2>Which activities gained and lost share</h2>
<p class="section-sub">Change in share of gross value added between FY2015 and FY2024, percentage points. Filter by broad sector or re-sort the table.</p>
</div>
</div>
<div class="grid grid-2-1">
${card({
title: "Value added by economic activity",
subtitle: "Shares of total gross value added, FY2015 and FY2024.",
action: "",
body: `<div class="toolbar">
<div class="field">
<label for="industry-group">Broad sector</label>
<select id="industry-group">
<option value="all">All activities</option>
<option value="Primary">Primary</option>
<option value="Secondary">Secondary</option>
<option value="Tertiary">Tertiary</option>
</select>
</div>
<div class="field">
<label for="industry-sort">Sort by</label>
<select id="industry-sort">
<option value="share">FY2024 share, high to low</option>
<option value="change">Change since FY2015</option>
<option value="name">Name, A–Z</option>
</select>
</div>
<div class="spacer"></div>
<p class="note" id="industry-count">16 activities</p>
</div>
<div class="table-wrap" style="max-height:520px">
<table>
<thead><tr>
<th>Activity</th>
<th class="hide-sm">Sector</th>
<th class="align-right hide-sm">FY2015</th>
<th class="align-right">FY2024</th>
<th class="align-right">Change</th>
<th class="hide-sm"></th>
</tr></thead>
<tbody id="industry-body">${industryBody(industryState)}</tbody>
</table>
</div>`,
foot: `Shares may not sum to 100 because of rounding. ${sourceLine(["cao-gdp"], sources)}`,
})}
${card({
title: "What changed",
body: `<div class="headline-stack">
<div class="headline-item"><span class="label">Information & communications</span><span class="value positive">4.7% → 6.2%</span></div>
<div class="headline-item"><span class="label">Professional & technical services</span><span class="value positive">7.5% → 9.2%</span></div>
<div class="headline-item"><span class="label">Health & social care</span><span class="value negative">7.1% → 6.8%</span></div>
<div class="headline-item"><span class="label">Manufacturing</span><span class="value negative">20.2% → 19.0%</span></div>
<div class="headline-item"><span class="label">Construction</span><span class="value negative">6.5% → 5.3%</span></div>
<div class="headline-item"><span class="label">Wholesale & retail</span><span class="value negative">12.6% → 12.5%</span></div>
</div>
${callout({ label: "Structural shift", body: "Digital services and professional work are the clear winners. Manufacturing's share is falling even as its output value rises — a sign that services are growing faster, not that factories are disappearing.", tone: "teal" })}
<div class="divider"></div>
<dl class="fact-list">
<div class="fact"><dt>GDP, FY2024</dt><dd>¥617.0T<small>record nominal</small></dd></div>
<div class="fact"><dt>Real GDP</dt><dd>¥557.0T<small>chained prices</small></dd></div>
<div class="fact"><dt>Deflator</dt><dd>110.8<small>FY2015 = 100</small></dd></div>
<div class="fact"><dt>World rank</dt><dd>4th<small>nominal USD</small></dd></div>
</dl>`,
foot: `Health's share slipped even as care employment rose, because other service activities grew faster. ${sourceLine(["cao-gdp"], sources)}`,
})}
</div>
</section>
<section class="section">
<div class="section-head">
<div>
<p class="eyebrow">Indicators</p>
<h2>The economy in six numbers</h2>
<p class="section-sub">A compact dashboard of output, prices and the public balance sheet.</p>
</div>
</div>
${card({
title: "Selected annual indicators, FY2024",
body: `<div class="table-wrap">
<table>
<thead><tr><th>Indicator</th><th class="align-right">Value</th><th class="align-right">Change</th><th class="hide-sm">Note</th></tr></thead>
<tbody>
${economyIndicators
.map(
(i) =>
`<tr><td><strong>${esc(i.label)}</strong></td><td class="align-right">${esc(i.value)}</td><td class="align-right ${i.positive ? "positive" : "negative"}">${esc(i.change)}</td><td class="hide-sm muted">${i.label === "Government debt" ? "Gross general government debt" : i.label === "Current account" ? "Calendar 2024, balance of payments" : "Fiscal 2024"}</td></tr>`,
)
.join("")}
</tbody>
</table>
</div>`,
foot: `Government debt is on a gross basis and is not directly comparable with net debt measures. ${sourceLine(["cao-gdp"], sources)}`,
})}
</section>
`;
},
mount(root) {
bindSegmented(root, "gdp-measure", (value) => {
const el = root.querySelector("#gdp-chart");
if (el) el.innerHTML = gdpChart(value);
});
bindSelect(root, "#industry-group", (value) => {
industryState.group = value;
updateIndustry(root, industryState);
});
bindSelect(root, "#industry-sort", (value) => {
industryState.sort = value;
updateIndustry(root, industryState);
});
},
};
