import { site, releases, sources } from "../data/meta.js";
import { totalPopulation, ageStructure, populationTrendSummary } from "../data/population.js";
import { gdpSeries, realIndex, sectorShares } from "../data/economy.js";
import { labourSeries } from "../data/labour.js";
import { cpiSeries } from "../data/prices.js";
import { tradeSeries } from "../data/trade.js";
import { prefectures } from "../data/index.js";
import { palette } from "../lib/palette.js";
import { num, signed, esc } from "../lib/format.js";
import { lineChart, barChart, donutChart, hBarChart, sparkline } from "../lib/chart.js";
import { kpiCard, card, segmented, legend, sourceLine, callout, bindSegmented } from "./components.js";
import { chartWidth, chartHeight } from "./layout.js";
const GROUP_DEFS = [
{ label: "Manufacturing", color: palette.indigo, members: ["manufacturing"] },
{ label: "Real estate", color: palette.amber, members: ["realestate"] },
{ label: "Wholesale & retail", color: palette.teal, members: ["wholesale"] },
{ label: "Professional & finance", color: palette.rose, members: ["professional", "finance"] },
{ label: "Health & social care", color: palette.violet, members: ["health"] },
{ label: "Information", color: palette.sky, members: ["information"] },
{ label: "Transport & utilities", color: palette.lime, members: ["transport", "utilities"] },
{ label: "Construction", color: palette.clay, members: ["construction"] },
{
label: "Other services",
color: palette.slate,
members: ["agri", "mining", "accommodation", "public", "education", "other"],
},
];
const byId = new Map(sectorShares.map((s) => [s.id, s]));
function sectorGroups(yearKey) {
const rows = GROUP_DEFS.map((g) => {
const raw = g.members.reduce((acc, id) => acc + (byId.get(id)?.[yearKey] ?? 0), 0);
return { label: g.label, raw, color: g.color };
});
const total = rows.reduce((acc, r) => acc + r.raw, 0);
return rows.map((r) => {
const pct = (r.raw / total) * 100;
return { label: r.label, value: pct, display: num(pct, 1) + "%", color: r.color };
});
}
function sectorLegend(rows) {
return `<ul class="legend legend-stack">${rows
.map(
(r) =>
`<li><span class="dot" style="background:${r.color}"></span><span>${esc(r.label)}</span><b>${r.display}</b></li>`,
)
.join("")}</ul>`;
}
function populationChart(from = 2000) {
const rows = totalPopulation.filter((r) => r.year >= Number(from));
const width = chartWidth(1);
const height = chartHeight(width, 0.38, 250, 330);
return lineChart({
width,
height,
labels: rows.map((r) => String(r.year)),
series: [{ name: "Population", values: rows.map((r) => r.pop), color: palette.indigo, area: true, width: 2.6 }],
format: (v) => num(v / 1000, 1) + "M",
yMin: 121000,
yMax: 129500,
includeZero: false,
xTicks: width < 420 ? 5 : 8,
emphasiseLast: true,
endLabels: true,
ariaLabel: "Japan total population, 2000 to 2025",
});
}
function gdpChart(measure = "nominal") {
const width = chartWidth(2);
const height = chartHeight(width, 0.44, 230, 290);
if (measure === "real") {
return lineChart({
width,
height,
labels: realIndex.map((r) => "FY" + String(r.fy).slice(2)),
series: [{ name: "Real GDP index", values: realIndex.map((r) => r.index), color: palette.teal, area: true, width: 2.5 }],
format: (v) => num(v, 0),
yMin: 92,
yMax: 112,
includeZero: false,
xTicks: 10,
emphasiseLast: true,
endLabels: true,
ariaLabel: "Real GDP index, fiscal 2015 to 2024",
});
}
if (measure === "perCapita") {
return barChart({
width,
height,
data: gdpSeries.map((r) => ({ label: "FY" + String(r.fy).slice(2), value: r.perCapita, display: num(r.perCapita, 2) })),
format: (v) => "¥" + num(v, 1) + "M",
ariaLabel: "Nominal GDP per capita, fiscal 2015 to 2024",
});
}
return barChart({
width,
height,
data: gdpSeries.map((r) => ({ label: "FY" + String(r.fy).slice(2), value: r.nominal, display: num(r.nominal, 1) })),
format: (v) => "¥" + num(v, 0) + "T",
ariaLabel: "Nominal GDP, fiscal 2015 to 2024",
});
}
function tradeChart() {
const width = chartWidth(2);
const height = chartHeight(width, 0.42, 240, 300);
return lineChart({
width,
height,
labels: tradeSeries.map((r) => String(r.year)),
series: [
{ name: "Exports", values: tradeSeries.map((r) => r.exports), color: palette.teal, width: 2.4 },
{ name: "Imports", values: tradeSeries.map((r) => r.imports), color: palette.rose, width: 2.4 },
],
format: (v) => "¥" + num(v, 0) + "T",
yMin: 60,
yMax: 126,
includeZero: false,
xTicks: 6,
ariaLabel: "Japan exports and imports, 2015 to 2025",
});
}
function regionsChart() {
const top = [...prefectures].sort((a, b) => b.gdp - a.gdp).slice(0, 10);
const width = chartWidth(2);
return hBarChart({
width,
height: width < 400 ? 240 : 268,
data: top.map((p) => ({
label: p.name,
short: p.name === "Kyushu" ? "Kyushu" : p.name,
value: p.gdp,
display: "¥" + num(p.gdp, 1) + "T",
color: p.code === "13" ? palette.rose : palette.indigo,
})),
format: (v) => "¥" + num(v, 0) + "T",
labelWidth: width < 400 ? 82 : 104,
valueWidth: width < 400 ? 48 : 56,
ariaLabel: "Ten largest prefectural economies by nominal GDP",
});
}
const ageRows = ageStructure.groups.map((g) => ({
label: g.label,
value: g.share,
display: num(g.share, 1) + "%",
color: palette[g.color],
}));
function ageLegend() {
return `<ul class="legend legend-stack">${ageStructure.groups
.map(
(g) =>
`<li><span class="dot" style="background:${palette[g.color]}"></span><span>${esc(g.label)}</span><b>${num(g.share, 1)}%</b></li>`,
)
.join("")}</ul>`;
}
const topRegions = [...prefectures].sort((a, b) => b.pop2025 - a.pop2025).slice(0, 5);
export const overview = {
render() {
const kpis = [
{ label: "Population", value: "122.97", unit: "million", sub: "2025 Census, −2.5% since 2020", tone: "ink", spark: sparkline({ values: totalPopulation.slice(-10).map((r) => r.pop), color: palette.ink }) },
{ label: "Nominal GDP", value: "617.0", unit: "¥ trillion", sub: "FY2024, +3.8% year on year", tone: "indigo", spark: sparkline({ values: gdpSeries.map((r) => r.nominal), color: palette.indigo }) },
{ label: "Real growth", value: "+0.8", unit: "%", sub: "FY2024, after +0.6% in FY2023", tone: "teal" },
{ label: "Unemployment", value: "2.5", unit: "%", sub: "2024 average, 1.76M people", tone: "violet" },
{ label: "CPI inflation", value: "3.2", unit: "%", sub: "2025 annual average, all items", tone: "amber", spark: sparkline({ values: cpiSeries.map((r) => r.all), color: palette.amber }) },
];
return `
<section class="hero">
<div class="hero-copy">
<p class="eyebrow">${esc(site.edition)} · official statistics</p>
<h1>Japan, <em>measured</em><br />in numbers.</h1>
<p class="hero-lede">
A shrinking population, a ¥617 trillion economy and the fastest price growth in three decades.
One portal for the statistics that explain how Japan is changing — from the national accounts to
the smallest prefecture.
</p>
<div class="hero-tags">
<span class="tag">122.97 million people</span>
<span class="tag">47 prefectures</span>
<span class="tag">8 regions</span>
<span class="tag">Data through 2025</span>
</div>
</div>
<div class="hero-seal" aria-hidden="true">
<div class="seal">日本</div>
<p class="seal-caption">統計で読む日本</p>
<p class="seal-sub">Read Japan through its statistics</p>
</div>
</section>
<section class="kpi-row">${kpis.map(kpiCard).join("")}</section>
<section class="section">
<div class="section-head">
<div>
<p class="eyebrow">The big picture</p>
<h2>A country growing older, and smaller</h2>
<p class="section-sub">The 2025 census counted 122.97 million residents, 3.17 million fewer than in 2020. Every prefecture except Tokyo lost people.</p>
</div>
<a class="section-link" href="#/population">Population detail</a>
</div>
<div class="overview-split">
${card({
title: "Total population, 2000–2025",
subtitle: "Millions of residents on 1 October. The 2025 point is a census count.",
action: segmented({ name: "pop-range", options: [ { value: "2000", label: "2000–" }, { value: "2010", label: "2010–" }, { value: "2015", label: "2015–" } ], active: "2000", small: true }),
body: `<div id="pop-chart">${populationChart(2000)}</div>`,
foot: `Peak ${num(populationTrendSummary.peak.pop / 1000, 2)}M in ${populationTrendSummary.peak.year}; −${num(Math.abs(populationTrendSummary.declineSincePeak) / 1000, 2)}M since. ${sourceLine(["stat-pop"], sources)}`,
})}
${card({
title: "Who lives in Japan",
subtitle: "Age structure, 2025. The 65+ share is a record 29.4%.",
body: `<div class="donut-wrap">
<div>${donutChart({ data: ageRows, size: 218, thickness: 34, centerTop: "Total", centerValue: "122.97M", centerBottom: "2025 census", ariaLabel: "Population by age group" })}</div>
<div>${ageLegend()}
<ul class="stat-list mt-12">
<li><span class="stat-label">Aged 75 and over</span><span class="stat-value">21.24M <small>17.2%</small></span></li>
<li><span class="stat-label">Aged 90 and over</span><span class="stat-value">2.12M <small>1.7%</small></span></li>
<li><span class="stat-label">Births, year to Sep 2024</span><span class="stat-value">687k</span></li>
<li><span class="stat-label">Deaths, same period</span><span class="stat-value">1.58M</span></li>
</ul>
</div>
</div>`,
foot: `Natural decrease of 890,000 was only partly offset by net migration of +340,000. ${sourceLine(["stat-pop"], sources)}`,
})}
</div>
</section>
<section class="section">
<div class="section-head">
<div>
<p class="eyebrow">The economy</p>
<h2>Record output, modest real growth</h2>
<p class="section-sub">Nominal GDP reached ¥617.0 trillion in FY2024 as prices rose. In volume terms the economy grew 0.8%, continuing a slow post-pandemic recovery.</p>
</div>
<a class="section-link" href="#/economy">Economy detail</a>
</div>
<div class="grid grid-2">
${card({
title: "Gross domestic product",
subtitle: "Fiscal years, April–March. Values in ¥ trillion unless noted.",
action: segmented({ name: "gdp-measure", options: [ { value: "nominal", label: "Nominal" }, { value: "real", label: "Real index" }, { value: "perCapita", label: "Per capita" } ], active: "nominal", small: true }),
body: `<div id="gdp-chart">${gdpChart("nominal")}</div>
<div class="flex flex-wrap gap-12 mt-12">
<span class="badge badge-indigo">Nominal ¥617.0T</span>
<span class="badge badge-teal">Real +0.8%</span>
<span class="badge badge-amber">Deflator +2.9%</span>
<span class="badge badge-slate">World #4</span>
</div>`,
foot: `Real index on a FY2015 = 100 basis, chained from annual growth rates. ${sourceLine(["cao-gdp"], sources)}`,
})}
${card({
title: "Where value is created",
subtitle: "Share of gross value added by activity. Services account for three-quarters of output.",
action: segmented({ name: "sector-year", options: [ { value: "y2015", label: "FY2015" }, { value: "y2020", label: "FY2020" }, { value: "value", label: "FY2024" } ], active: "value", small: true }),
body: `<div class="donut-wrap" id="sector-wrap">
<div>${donutChart({ data: sectorGroups("value"), size: 214, thickness: 33, centerTop: "Services", centerValue: "74.7%", centerBottom: "of value added", ariaLabel: "GDP by economic activity" })}</div>
<div>${sectorLegend(sectorGroups("value"))}</div>
</div>`,
foot: `Manufacturing's share fell from 20.2% in FY2015 to 19.0%; information and professional services gained. ${sourceLine(["cao-gdp"], sources)}`,
})}
</div>
</section>
<section class="section">
<div class="section-head">
<div>
<p class="eyebrow">Work & prices</p>
<h2>A tight labour market, rising prices</h2>
<p class="section-sub">Unemployment has stayed near 2.5% even as the working-age population falls. Inflation is now driven by food and services rather than imported energy.</p>
</div>
</div>
<div class="grid grid-2">
${card({
title: "Unemployment and the labour force",
subtitle: "Annual averages, 2019–2024. Millions of people and unemployment rate.",
body: `${lineChart({
width: chartWidth(2),
height: chartHeight(chartWidth(2), 0.4, 220, 270),
labels: labourSeries.map((r) => String(r.year)),
series: [
{ name: "Labour force", values: labourSeries.map((r) => r.labourForce), color: palette.indigo, width: 2.3 },
{ name: "Employed", values: labourSeries.map((r) => r.employed), color: palette.teal, width: 2.3 },
],
format: (v) => num(v, 1) + "M",
yMin: 65,
yMax: 72,
includeZero: false,
xTicks: 6,
ariaLabel: "Labour force and employment, 2019 to 2024",
})}
<div class="flex flex-wrap gap-12 mt-8">
<span class="badge badge-indigo">Labour force 69.57M</span>
<span class="badge badge-teal">Employed 67.81M</span>
<span class="badge badge-violet">Unemployment 2.5%</span>
</div>`,
foot: `Participation rate 63.3%; 1.76 million people were unemployed in 2024. ${sourceLine(["stat-labour"], sources)}`,
})}
${card({
title: "Consumer prices",
subtitle: "Annual change in the CPI, all items and core measures, 2015–2025.",
body: `${lineChart({
width: chartWidth(2),
height: chartHeight(chartWidth(2), 0.4, 220, 270),
labels: cpiSeries.map((r) => String(r.year)),
series: [
{ name: "All items", values: cpiSeries.map((r) => r.all), color: palette.amber, width: 2.5 },
{ name: "Core (ex-fresh food)", values: cpiSeries.map((r) => r.core), color: palette.rose, width: 1.8, dash: "4 3" },
],
format: (v) => signed(v, 1) + "%",
yMin: -1.2,
yMax: 4.2,
includeZero: false,
xTicks: 6,
ariaLabel: "Consumer price inflation, 2015 to 2025",
})}
<div class="flex flex-wrap gap-12 mt-8">
<span class="badge badge-amber">Headline 3.2%</span>
<span class="badge badge-rose">Food 6.5%</span>
<span class="badge badge-slate">Index 111.9</span>
</div>`,
foot: `Fourth consecutive year above the Bank of Japan's 2% target. ${sourceLine(["stat-cpi"], sources)}`,
})}
</div>
</section>
<section class="section">
<div class="section-head">
<div>
<p class="eyebrow">Trade</p>
<h2>Imports still outrun exports</h2>
<p class="section-sub">The energy shock of 2022 opened a record ¥20.3 trillion deficit. Lower fuel prices and stronger export values have since halved it.</p>
</div>
<a class="section-link" href="#/trade">Trade detail</a>
</div>
<div class="grid grid-2-1">
${card({
title: "Exports, imports and the balance",
subtitle: "Calendar-year customs values, ¥ trillion. 2025 is provisional.",
body: `<div id="trade-chart">${tradeChart()}</div>`,
foot: `2024: exports ¥107.1T, imports ¥112.4T, balance −¥5.3T. ${sourceLine(["mof-trade"], sources)}`,
})}
${card({
title: "The deficit in context",
body: `<ul class="stat-list">
<li><span class="stat-label">2022 balance</span><span class="stat-value negative">−¥20.3T</span></li>
<li><span class="stat-label">2023 balance</span><span class="stat-value negative">−¥9.5T</span></li>
<li><span class="stat-label">2024 balance</span><span class="stat-value negative">−¥5.3T</span></li>
<li><span class="stat-label">Exports to the US, 2024</span><span class="stat-value">¥21.3T <small>19.9%</small></span></li>
<li><span class="stat-label">Imports from China, 2024</span><span class="stat-value">¥25.3T <small>22.5%</small></span></li>
</ul>
${callout({ label: "Structural shift", body: "Japan still runs a goods deficit, but the income balance from overseas investments keeps the current account in surplus. The trade gap is now concentrated in mineral fuels; machinery and vehicles still run surpluses.", tone: "rose" })}`,
foot: `Customs-cleared values; the balance excludes services. ${sourceLine(["mof-trade"], sources)}`,
})}
</div>
</section>
<section class="section">
<div class="section-head">
<div>
<p class="eyebrow">Regions</p>
<h2>One metropolis, forty-six shrinking prefectures</h2>
<p class="section-sub">Tokyo produces a fifth of national output and is the only prefecture whose population grew between 2020 and 2025.</p>
</div>
<a class="section-link" href="#/regions">All 47 prefectures</a>
</div>
<div class="grid grid-2-1">
${card({
title: "The ten largest prefectural economies",
subtitle: "Nominal GDP, fiscal 2023, ¥ trillion.",
body: `<div id="regions-chart">${regionsChart()}</div>`,
foot: `Tokyo alone produced ¥120.2T, 20.2% of the prefectural total. ${sourceLine(["cao-region"], sources)}`,
})}
${card({
title: "Population concentration",
body: `<ul class="stat-list">
${topRegions
.map(
(p) =>
`<li><span class="stat-label">${esc(p.name)} <span class="muted">${esc(p.kanji)}</span></span><span class="stat-value">${num(p.pop2025 / 1e6, 2)}M <small>${signed(p.popChangePct, 1)}%</small></span></li>`,
)
.join("")}
</ul>
<div class="divider"></div>
<dl class="fact-list">
<div class="fact"><dt>Tokyo share of population</dt><dd>11.6%<small>14.24M of 122.97M</small></dd></div>
<div class="fact"><dt>Highest ageing rate</dt><dd>40.0%<small>Akita, 2025</small></dd></div>
<div class="fact"><dt>Lowest ageing rate</dt><dd>22.8%<small>Tokyo, 2025</small></dd></div>
<div class="fact"><dt>Prefectures losing people</dt><dd>46 of 47<small>2020–2025</small></dd></div>
</dl>`,
foot: `Prefecture population from the 2025 census; ageing rates for 15 September 2025. ${sourceLine(["stat-pop", "mhlw-age"], sources)}`,
})}
</div>
</section>
<section class="section">
<div class="grid grid-2-1">
${card({
title: "Latest releases",
subtitle: "What changed in the data behind this edition.",
body: `<ul class="release-list">
${releases
.map(
(r) =>
`<li class="release"><time datetime="${r.date}">${esc(r.date)}</time><div><h3>${esc(r.title)} <span class="badge badge-slate">${esc(r.tag)}</span></h3><p>${esc(r.body)}</p></div></li>`,
)
.join("")}
</ul>`,
foot: "Release dates reflect the publication cycle of the source agencies; this portal is a static compilation.",
})}
${card({
title: "How this portal is built",
body: `<p class="small">Every number here comes from a published official statistic. Where a figure is derived — a share, a per-capita value or a year-on-year change — the derivation is a single arithmetic step from the source series, not an estimate.</p>
<div class="divider"></div>
<dl class="fact-list">
<div class="fact"><dt>Population</dt><dd>2025 Census<small>Statistics Bureau</small></dd></div>
<div class="fact"><dt>GDP</dt><dd>FY2024<small>Cabinet Office</small></dd></div>
<div class="fact"><dt>Labour</dt><dd>2024<small>Labour Force Survey</small></dd></div>
<div class="fact"><dt>Prices</dt><dd>2025<small>CPI, 2020 base</small></dd></div>
<div class="fact"><dt>Trade</dt><dd>2024<small>Customs statistics</small></dd></div>
<div class="fact"><dt>Prefectures</dt><dd>FY2023<small>Prefectural accounts</small></dd></div>
</dl>
<p class="note mt-12">No cookies, no analytics, no runtime data requests. The entire site is static files and hand-drawn SVG.</p>`,
foot: `Full source links are in the page footer. ${sourceLine(["stat-pop", "cao-gdp", "stat-labour", "stat-cpi", "mof-trade"], sources)}`,
})}
</div>
</section>
`;
},
mount(root) {
bindSegmented(root, "pop-range", (value) => {
const el = root.querySelector("#pop-chart");
if (el) el.innerHTML = populationChart(Number(value));
});
bindSegmented(root, "gdp-measure", (value) => {
const el = root.querySelector("#gdp-chart");
if (el) el.innerHTML = gdpChart(value);
});
bindSegmented(root, "sector-year", (value) => {
const wrap = root.querySelector("#sector-wrap");
if (!wrap) return;
const rows = sectorGroups(value);
const label = value === "value" ? "FY2024" : value === "y2020" ? "FY2020" : "FY2015";
wrap.innerHTML = `<div>${donutChart({ data: rows, size: 214, thickness: 33, centerTop: "Services", centerValue: "74.7%", centerBottom: label, ariaLabel: "GDP by economic activity" })}</div><div>${sectorLegend(rows)}</div>`;
});
},
};
