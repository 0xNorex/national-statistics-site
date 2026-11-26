import {
censusSeries,
totalPopulation,
ageStructure,
ageingSeries,
vitalEvents,
populationTrendSummary,
prefecturePopulation,
} from "../data/population.js";
import { prefectures, national } from "../data/index.js";
import { sources } from "../data/meta.js";
import { palette } from "../lib/palette.js";
import { num, signed, esc } from "../lib/format.js";
import { lineChart, barChart, donutChart, hBarChart, scatterChart, sparkline } from "../lib/chart.js";
import {
pageHead,
kpiCard,
card,
segmented,
sourceLine,
callout,
legend,
bindSegmented,
bindSelect,
bindInput,
} from "./components.js";
import { chartWidth, chartHeight } from "./layout.js";
function longChart(mode = "long") {
const width = chartWidth(1);
const height = chartHeight(width, 0.36, 270, 340);
if (mode === "change") {
const rows = totalPopulation.slice(1).map((r, i) => ({
label: String(r.year).slice(2),
value: r.pop - totalPopulation[i].pop,
display: signed(r.pop - totalPopulation[i].pop, 0) + "k",
}));
return barChart({
width,
height,
data: rows,
format: (v) => signed(v, 0) + "k",
showValues: true,
ariaLabel: "Annual change in Japan's population, 2001 to 2025",
});
}
const rows = mode === "recent" ? totalPopulation : censusSeries;
return lineChart({
width,
height,
labels: rows.map((r) => String(r.year)),
series: [{ name: "Population", values: rows.map((r) => r.pop), color: palette.indigo, area: true, width: 2.6 }],
format: (v) => num(v / 1000, 1) + "M",
yMin: mode === "recent" ? 121000 : 78000,
yMax: mode === "recent" ? 129500 : 132000,
includeZero: false,
xTicks: mode === "recent" ? 8 : 8,
emphasiseLast: true,
endLabels: true,
ariaLabel: "Japan population, 1950 to 2025",
});
}
function ageingChart() {
const width = chartWidth(2);
const height = chartHeight(width, 0.42, 230, 290);
return lineChart({
width,
height,
labels: ageingSeries.map((r) => String(r.year)),
series: [
{ name: "65 and over", values: ageingSeries.map((r) => r.share65), color: palette.amber, area: true, width: 2.5 },
{ name: "75 and over", values: ageingSeries.map((r) => r.share75), color: palette.rose, width: 1.9, dash: "4 3" },
],
format: (v) => num(v, 0) + "%",
yMin: 0,
yMax: 34,
xTicks: 6,
emphasiseLast: true,
endLabels: true,
ariaLabel: "Share of population aged 65 and over and 75 and over, 2000 to 2025",
});
}
function changeChart() {
const rows = [...prefectures].sort((a, b) => a.popChangePct - b.popChangePct).slice(0, 12);
const tokyo = prefectures.find((p) => p.code === "13");
if (tokyo && !rows.includes(tokyo)) rows.push(tokyo);
const width = chartWidth(2);
return hBarChart({
width,
height: width < 400 ? 330 : 350,
data: rows.map((p) => ({
label: p.name,
value: p.popChangePct,
display: signed(p.popChangePct, 1) + "%",
color: p.popChangePct >= 0 ? palette.teal : palette.rose,
})),
format: (v) => signed(v, 1) + "%",
singleSided: false,
labelWidth: width < 400 ? 86 : 104,
valueWidth: width < 400 ? 46 : 54,
maxBarHeight: 18,
ariaLabel: "Population change by prefecture, 2020 to 2025",
});
}
function scatter() {
const width = chartWidth(1);
return scatterChart({
width,
height: chartHeight(width, 0.42, 270, 360),
points: prefectures.map((p) => ({
x: p.popChangePct,
y: p.ageing2025,
label: p.name,
r: p.code === "13" ? 6.5 : 4.2,
color: p.code === "13" ? palette.rose : p.code === "05" ? palette.amber : palette.indigo,
annotate: ["13", "05", "47"].includes(p.code),
short: p.name,
})),
xFormat: (v) => signed(v, 0) + "%",
yFormat: (v) => num(v, 0) + "%",
xLabel: "Population change, 2020–2025",
yLabel: "Share aged 65+ (2025)",
ariaLabel: "Population change against ageing rate for all 47 prefectures",
});
}
const ageRows = ageStructure.groups.map((g) => ({
label: g.label,
value: g.share,
display: num(g.share, 1) + "%",
color: palette[g.color],
}));
function prefRows(state) {
const q = state.query.trim().toLowerCase();
let rows = prefectures.filter((p) => {
const matchesRegion = state.region === "all" || p.region === state.region;
const haystack = `${p.name} ${p.kanji} ${p.regionName}`.toLowerCase();
return matchesRegion && (!q || haystack.includes(q));
});
if (state.sort === "pop-desc") rows.sort((a, b) => b.pop2025 - a.pop2025);
else if (state.sort === "change") rows.sort((a, b) => a.popChangePct - b.popChangePct);
else if (state.sort === "ageing") rows.sort((a, b) => b.ageing2025 - a.ageing2025);
else if (state.sort === "density") rows.sort((a, b) => b.density - a.density);
else if (state.sort === "name") rows.sort((a, b) => a.name.localeCompare(b.name));
return rows;
}
function tableBody(state) {
const rows = prefRows(state);
if (!rows.length) return `<tr><td colspan="9" class="empty">No prefecture matches that search.</td></tr>`;
return rows
.map((p, i) => {
const changeClass = p.popChangePct >= 0 ? "positive" : "negative";
const width = Math.min(100, (p.ageing2025 / 40) * 100);
return `<tr>
<td class="align-right muted">${i + 1}</td>
<td><strong>${esc(p.name)}</strong> <span class="muted hide-sm">${esc(p.kanji)}</span></td>
<td class="hide-sm"><span class="region-chip">${esc(p.regionName)}</span></td>
<td class="align-right">${num(p.pop2025)}</td>
<td class="align-right hide-sm">${num(p.pop2020)}</td>
<td class="align-right ${changeClass}">${signed(p.popChange, 0)}</td>
<td class="align-right ${changeClass}">${signed(p.popChangePct, 1)}%</td>
<td class="align-right hide-sm">${num(p.density, 0)}</td>
<td class="align-right"><span class="inline-bar"><span style="width:${width.toFixed(0)}%"></span></span>${num(p.ageing2025, 1)}%</td>
</tr>`;
})
.join("");
}
function updateTable(root, state) {
const body = root.querySelector("#pref-body");
if (body) body.innerHTML = tableBody(state);
const count = root.querySelector("#pref-count");
if (count) count.textContent = `${prefRows(state).length} of 47 prefectures`;
}
export const population = {
render() {
const kpis = [
{ label: "Total population", value: "122.97", unit: "million", sub: "2025 Census, 1 October", tone: "ink", spark: sparkline({ values: totalPopulation.slice(-10).map((r) => r.pop), color: palette.ink }) },
{ label: "Change since 2020", value: "−3.17", unit: "million", sub: "−2.5% in five years", tone: "rose" },
{ label: "Aged 65 and over", value: "29.4", unit: "%", sub: "36.19 million people", tone: "amber" },
{ label: "Births", value: "687", unit: "thousand", sub: "Year to September 2024", tone: "teal" },
{ label: "Net migration", value: "+340", unit: "thousand", sub: "Partly offsets natural decrease", tone: "indigo" },
];
return `
${pageHead({
eyebrow: "Population & society",
title: "A population that is shrinking and ageing",
lede:
"Japan's 2025 census counted 122.97 million residents — 3.17 million fewer than in 2020 and 5.11 million below the 2008 peak. The country has lost about 630,000 people a year on average since 2020, and two in five residents of some prefectures are 65 or older.",
meta: ["2025 Population Census", "Published 20 February 2026", "All 47 prefectures"],
})}
<section class="kpi-row">${kpis.map(kpiCard).join("")}</section>
<section class="section">
<div class="section-head">
<div>
<p class="eyebrow">The long view</p>
<h2>From 83 million to a peak of 128 million</h2>
<p class="section-sub">Japan's population quadrupled in the century after 1850, peaked in 2008, and has fallen every year since 2011.</p>
</div>
</div>
<div class="grid grid-2-1">
${card({
title: "Population, 1950–2025",
subtitle: "Census counts every five years; the 2025 point is the latest census.",
action: segmented({ name: "pop-view", options: [ { value: "long", label: "1950–" }, { value: "recent", label: "2000–" }, { value: "change", label: "Annual change" } ], active: "long", small: true }),
body: `<div id="long-chart">${longChart("long")}</div>`,
foot: `Annual estimates are used between censuses. The 2025 census is not strictly comparable with the 2024 estimate. ${sourceLine(["stat-pop"], sources)}`,
})}
${card({
title: "The arithmetic of decline",
subtitle: `${esc(vitalEvents.period)}. Births, deaths and migration, thousands.`,
body: `<ul class="stat-list">
<li><span class="stat-label">Births</span><span class="stat-value">687k</span></li>
<li><span class="stat-label">Deaths</span><span class="stat-value">1,577k</span></li>
<li><span class="stat-label">Natural change</span><span class="stat-value negative">−890k</span></li>
<li><span class="stat-label">Net migration</span><span class="stat-value positive">+340k</span></li>
<li><span class="stat-label">Total change</span><span class="stat-value negative">−550k</span></li>
</ul>
${callout({ label: "1.3 deaths per birth", body: "Deaths now outnumber births by more than two to one in some prefectures. Net migration fills only about 38% of the natural decrease nationally, and it is heavily concentrated in Tokyo.", tone: "rose" })}
<div class="divider"></div>
<dl class="fact-list">
<div class="fact"><dt>Households</dt><dd>55.4M<small>2020 census</small></dd></div>
<div class="fact"><dt>Average household</dt><dd>2.21<small>people</small></dd></div>
<div class="fact"><dt>Single-person households</dt><dd>38.0%<small>of all households</small></dd></div>
<div class="fact"><dt>Consecutive annual declines</dt><dd>15<small>2011–2025</small></dd></div>
</dl>`,
foot: `Vital statistics for the year to September 2024; migration is net international migration. ${sourceLine(["stat-pop"], sources)}`,
})}
</div>
</section>
<section class="section">
<div class="section-head">
<div>
<p class="eyebrow">Age structure</p>
<h2>Nearly one in three residents is 65 or older</h2>
<p class="section-sub">The 65+ share has risen from 17.4% in 2000 to 29.4% in 2025. The 75+ share has more than doubled over the same period.</p>
</div>
</div>
<div class="grid grid-2">
${card({
title: "Population by age group, 2025",
subtitle: "Shares of the 122.97 million total.",
body: `<div class="donut-wrap">
<div>${donutChart({ data: ageRows, size: 240, thickness: 38, centerTop: "65+ share", centerValue: "29.4%", centerBottom: "record high", ariaLabel: "Population by age group, 2025" })}</div>
<div>${legend(ageRows, "legend-stack")}
<div class="divider"></div>
<ul class="stat-list">
${ageStructure.older
.map(
(o) =>
`<li><span class="stat-label">${esc(o.label)}</span><span class="stat-value">${num(o.million, 2)}M <small>${num(o.share, 1)}%</small></span></li>`,
)
.join("")}
</ul>
</div>
</div>`,
foot: `Women outnumber men among the 65+ population by 20.51M to 15.68M. ${sourceLine(["stat-pop"], sources)}`,
})}
${card({
title: "The ageing curve",
subtitle: "Share of the total population aged 65+ and 75+, 2000–2025.",
body: `<div>${ageingChart()}</div>
<div class="flex flex-wrap gap-12 mt-8">
<span class="badge badge-amber">65+ 29.4%</span>
<span class="badge badge-rose">75+ 17.2%</span>
<span class="badge badge-slate">90+ 2.12M</span>
</div>`,
foot: `The 90+ population passed two million for the first time in 2024. ${sourceLine(["stat-pop", "mhlw-age"], sources)}`,
})}
</div>
</section>
<section class="section">
<div class="section-head">
<div>
<p class="eyebrow">Prefectures</p>
<h2>Tokyo grows while the rest of Japan shrinks</h2>
<p class="section-sub">Only Tokyo added residents between 2020 and 2025. Akita lost 8.1% of its population and has the highest share of residents aged 65+.</p>
</div>
<a class="section-link" href="#/regions">Regional comparison</a>
</div>
<div class="grid grid-2">
${card({
title: "The steepest population declines",
subtitle: "Change between the 2020 and 2025 censuses, per cent. Tokyo shown for contrast.",
body: `<div>${changeChart()}</div>`,
foot: `46 of 47 prefectures lost population. Okinawa was essentially flat at −0.06%. ${sourceLine(["stat-pop"], sources)}`,
})}
${card({
title: "Decline and ageing move together",
subtitle: "Every prefecture plotted by population change and the 2025 share aged 65+.",
body: `<div>${scatter()}</div>`,
foot: `Tokyo is the clear outlier: +1.35% population and a 22.8% ageing rate. Akita combines −8.1% with 40.0%. ${sourceLine(["stat-pop", "mhlw-age"], sources)}`,
})}
</div>
</section>
<section class="section">
<div class="section-head">
<div>
<p class="eyebrow">All 47 prefectures</p>
<h2>Population by prefecture</h2>
<p class="section-sub">Search, filter by region or re-sort the table. Population counts are from the 2025 census; ageing rates are for 15 September 2025.</p>
</div>
</div>
${card({
title: "Prefecture population and ageing",
subtitle: `${esc(prefRows({ query: "", region: "all", sort: "pop-desc" }).length)} prefectures, ranked by the selected sort.`,
body: `<div class="toolbar">
<div class="field field-grow">
<label for="pref-search">Search prefecture</label>
<input id="pref-search" type="search" placeholder="Name, kanji or region…" autocomplete="off" />
</div>
<div class="field">
<label for="pref-region">Region</label>
<select id="pref-region">
<option value="all">All regions</option>
<option value="Hokkaido">Hokkaido</option>
<option value="Tohoku">Tohoku</option>
<option value="Kanto">Kanto</option>
<option value="Chubu">Chubu</option>
<option value="Kansai">Kansai</option>
<option value="Chugoku">Chugoku</option>
<option value="Shikoku">Shikoku</option>
<option value="Kyushu">Kyushu &amp; Okinawa</option>
</select>
</div>
<div class="field">
<label for="pref-sort">Sort by</label>
<select id="pref-sort">
<option value="pop-desc">Population, high to low</option>
<option value="change">Population change, worst first</option>
<option value="ageing">Ageing rate, high to low</option>
<option value="density">Density, high to low</option>
<option value="name">Name, A–Z</option>
</select>
</div>
<div class="spacer"></div>
<p class="note" id="pref-count">47 of 47 prefectures</p>
</div>
<div class="table-wrap">
<table>
<thead><tr>
<th style="width:34px">#</th>
<th>Prefecture</th>
<th class="hide-sm">Region</th>
<th class="align-right">2025</th>
<th class="align-right hide-sm">2020</th>
<th class="align-right">Change</th>
<th class="align-right">%</th>
<th class="align-right hide-sm">Density</th>
<th class="align-right">65+</th>
</tr></thead>
<tbody id="pref-body">${tableBody({ query: "", region: "all", sort: "pop-desc" })}</tbody>
</table>
</div>`,
foot: `Density is residents per km². The 65+ column shows the share aged 65 and over. ${sourceLine(["stat-pop", "mhlw-age"], sources)}`,
})}
</section>
`;
},
mount(root) {
bindSegmented(root, "pop-view", (value) => {
const el = root.querySelector("#long-chart");
if (el) el.innerHTML = longChart(value);
});
const state = { query: "", region: "all", sort: "pop-desc" };
bindInput(root, "#pref-search", (value) => {
state.query = value;
updateTable(root, state);
});
bindSelect(root, "#pref-region", (value) => {
state.region = value;
updateTable(root, state);
});
bindSelect(root, "#pref-sort", (value) => {
state.sort = value;
updateTable(root, state);
});
},
};
