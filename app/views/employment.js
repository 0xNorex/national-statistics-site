import { labourSeries, wages, employmentByIndustry, employmentChanges, unemploymentHistory } from "../data/labour.js";
import { sources } from "../data/meta.js";
import { palette } from "../lib/palette.js";
import { num, signed, esc } from "../lib/format.js";
import { lineChart, hBarChart } from "../lib/chart.js";
import { pageHead, kpiCard, card, segmented, sourceLine, callout, bindSegmented } from "./components.js";
import { chartWidth, chartHeight } from "./layout.js";
function labourChart(mode = "levels") {
const width = chartWidth(2);
const height = chartHeight(width, 0.45, 250, 310);
if (mode === "rate") {
return lineChart({
width,
height,
labels: labourSeries.map((r) => String(r.year)),
series: [{ name: "Unemployment rate", values: labourSeries.map((r) => r.rate), color: palette.rose, area: true, width: 2.5 }],
format: (v) => num(v, 1) + "%",
yMin: 0,
yMax: 3.4,
emphasiseLast: true,
endLabels: true,
ariaLabel: "Unemployment rate, 2019 to 2024",
});
}
if (mode === "participation") {
return lineChart({
width,
height,
labels: labourSeries.map((r) => String(r.year)),
series: [{ name: "Participation rate", values: labourSeries.map((r) => r.participation), color: palette.teal, area: true, width: 2.5 }],
format: (v) => num(v, 1) + "%",
yMin: 60,
yMax: 65,
includeZero: false,
emphasiseLast: true,
endLabels: true,
ariaLabel: "Labour force participation rate, 2019 to 2024",
});
}
return lineChart({
width,
height,
labels: labourSeries.map((r) => String(r.year)),
series: [
{ name: "Labour force", values: labourSeries.map((r) => r.labourForce), color: palette.indigo, width: 2.4 },
{ name: "Employed", values: labourSeries.map((r) => r.employed), color: palette.teal, width: 2.4 },
{ name: "Unemployed", values: labourSeries.map((r) => r.unemployed), color: palette.rose, width: 2.2, dash: "4 3" },
],
format: (v) => num(v, 1) + "M",
yMin: 0,
yMax: 74,
emphasiseLast: true,
ariaLabel: "Labour force, employment and unemployment, 2019 to 2024",
});
}
function wageChart(mode = "index") {
const width = chartWidth(2);
const height = chartHeight(width, 0.45, 250, 310);
if (mode === "growth") {
const rows = wages.slice(1).map((w, i) => ({
year: w.year,
nominal: (w.nominalIndex / wages[i].nominalIndex - 1) * 100,
real: (w.realIndex / wages[i].realIndex - 1) * 100,
}));
return lineChart({
width,
height,
labels: rows.map((r) => String(r.year)),
series: [
{ name: "Nominal wages", values: rows.map((r) => r.nominal), color: palette.indigo, width: 2.4 },
{ name: "Real wages", values: rows.map((r) => r.real), color: palette.rose, width: 2.4 },
],
format: (v) => signed(v, 1) + "%",
yMin: -5,
yMax: 6,
includeZero: false,
emphasiseLast: true,
ariaLabel: "Annual change in nominal and real wages, 2020 to 2025",
});
}
return lineChart({
width,
height,
labels: wages.map((r) => String(r.year)),
series: [
{ name: "Nominal wage index", values: wages.map((r) => r.nominalIndex), color: palette.indigo, width: 2.4 },
{ name: "Real wage index", values: wages.map((r) => r.realIndex), color: palette.rose, width: 2.4 },
],
format: (v) => num(v, 0),
yMin: 94,
yMax: 114,
includeZero: false,
emphasiseLast: true,
endLabels: true,
ariaLabel: "Nominal and real wage indices, 2020 = 100",
});
}
function industryChart() {
const rows = [...employmentByIndustry].sort((a, b) => b.value - a.value);
const width = chartWidth(2);
return hBarChart({
width,
height: width < 400 ? 360 : 390,
data: rows.map((r) => ({
label: r.name,
short: r.name === "Professional & technical" ? "Professional" : r.name === "Information & comms" ? "Info & comms" : r.name,
value: r.value,
display: num(r.value, 2) + "M",
color: r.name === "Health & social care" ? palette.amber : palette.indigo,
})),
format: (v) => num(v, 0) + "M",
labelWidth: width < 400 ? 96 : 150,
valueWidth: width < 400 ? 44 : 52,
maxBarHeight: 18,
ariaLabel: "Employment by industry, 2024",
});
}
function changeChart() {
const width = chartWidth(2);
return hBarChart({
width,
height: width < 400 ? 240 : 260,
data: employmentChanges.map((r) => ({
label: r.name,
short: r.name
.replace("Information & comms", "Info & comms")
.replace("Health & social care", "Health & care")
.replace("Accommodation & food", "Hotels & food")
.replace("Agriculture & forestry", "Agriculture")
.replace("Manufacturing", "Manufacturing")
.replace("Construction", "Construction"),
value: r.change,
display: signed(r.change * 1000, 0) + "k",
color: r.change >= 0 ? palette.teal : palette.rose,
})),
format: (v) => signed(v * 1000, 0) + "k",
singleSided: false,
labelWidth: width < 400 ? 92 : 124,
valueWidth: width < 400 ? 52 : 62,
maxBarHeight: 22,
ariaLabel: "Change in employment by industry, 2023 to 2024",
});
}
function historyChart() {
const width = chartWidth(1);
return lineChart({
width,
height: chartHeight(width, 0.36, 250, 320),
labels: unemploymentHistory.map((r) => String(r.year)),
series: [{ name: "Unemployment rate", values: unemploymentHistory.map((r) => r.rate), color: palette.rose, area: true, width: 2.6 }],
format: (v) => num(v, 1) + "%",
yMin: 0,
yMax: 6,
emphasiseLast: true,
endLabels: true,
xTicks: 7,
ariaLabel: "Unemployment rate, 2002 to 2024",
});
}
export const employment = {
render() {
const kpis = [
{ label: "Labour force", value: "69.57", unit: "million", sub: "2024 average", tone: "indigo" },
{ label: "Employed", value: "67.81", unit: "million", sub: "90.3% are employees", tone: "teal" },
{ label: "Unemployment", value: "2.5", unit: "%", sub: "1.76 million people", tone: "rose" },
{ label: "Participation", value: "63.3", unit: "%", sub: "Ages 15 and over", tone: "amber" },
{ label: "Real wages", value: "−1.3", unit: "%", sub: "2025, year on year", tone: "violet" },
];
return `
${pageHead({
eyebrow: "Work & wages",
title: "A tight labour market in a shrinking workforce",
lede:
"Japan's labour force has stayed close to 69.5 million even as the working-age population falls. Unemployment is 2.5%, near its lowest in three decades, and firms report chronic shortages. Yet real wages in 2025 were still below their 2020 level.",
meta: ["Labour Force Survey, 2024", "Monthly Labour Survey, 2025", "Ages 15 and over"],
})}
<section class="kpi-row">${kpis.map(kpiCard).join("")}</section>
<section class="section">
<div class="section-head">
<div>
<p class="eyebrow">Labour market</p>
<h2>Flat supply, low unemployment</h2>
<p class="section-sub">The labour force has grown only 0.7% since 2019, but employment has risen by 310,000 as unemployment fell. Participation among women and older workers has offset the demographic drag.</p>
</div>
</div>
<div class="grid grid-2-1">
${card({
title: "The labour market, 2019–2024",
subtitle: "Annual averages. Levels in millions of people; rates as a share of the relevant population.",
action: segmented({ name: "labour-view", options: [ { value: "levels", label: "Levels" }, { value: "rate", label: "Unemployment" }, { value: "participation", label: "Participation" } ], active: "levels", small: true }),
body: `<div id="labour-chart">${labourChart("levels")}</div>
<div class="flex flex-wrap gap-12 mt-12">
<span class="badge badge-indigo">Labour force 69.57M</span>
<span class="badge badge-teal">Employed 67.81M</span>
<span class="badge badge-rose">Unemployed 1.76M</span>
</div>`,
foot: `Figures are seasonally adjusted annual averages. ${sourceLine(["stat-labour"], sources)}`,
})}
${card({
title: "How tight is the market?",
body: `<ul class="stat-list">
<li><span class="stat-label">Unemployed people</span><span class="stat-value">1.76M</span></li>
<li><span class="stat-label">Youth unemployment (15–24)</span><span class="stat-value">4.2%</span></li>
<li><span class="stat-label">Long-term unemployed</span><span class="stat-value">34.0% <small>of all unemployed</small></span></li>
<li><span class="stat-label">Employees</span><span class="stat-value">61.23M <small>90.3%</small></span></li>
<li><span class="stat-label">Participation, 15+</span><span class="stat-value">63.3%</span></li>
</ul>
${callout({ label: "Why it matters", title: "Shortages, not joblessness", body: "With unemployment near 2.5%, the constraint on growth is the number of available workers rather than demand. That is why participation and migration have become central policy levers.", tone: "teal" })}`,
foot: `Youth and long-term shares are for 2024. ${sourceLine(["stat-labour"], sources)}`,
})}
</div>
</section>
<section class="section">
<div class="section-head">
<div>
<p class="eyebrow">Wages</p>
<h2>Nominal gains, real losses</h2>
<p class="section-sub">Nominal wages rose 11.7% between 2020 and 2025, but consumer prices rose more. The real wage index was 98.0 in 2025 — still 2% below its 2020 level.</p>
</div>
</div>
<div class="grid grid-2-1">
${card({
title: "Nominal and real wages, 2019–2025",
subtitle: "Indices, 2020 = 100. Real wages deflate nominal pay by the CPI.",
action: segmented({ name: "wage-view", options: [ { value: "index", label: "Index" }, { value: "growth", label: "Annual change" } ], active: "index", small: true }),
body: `<div id="wage-chart">${wageChart("index")}</div>
<div class="flex flex-wrap gap-12 mt-12">
<span class="badge badge-indigo">Nominal index 111.7</span>
<span class="badge badge-rose">Real index 98.0</span>
<span class="badge badge-slate">2020 = 100</span>
</div>`,
foot: `Monthly Labour Survey, establishments with five or more employees. ${sourceLine(["mhlw-wage"], sources)}`,
})}
${card({
title: "Pay in 2025",
body: `<dl class="fact-list">
<div class="fact"><dt>Nominal monthly pay</dt><dd>¥355,941<small>+2.2% year on year</small></dd></div>
<div class="fact"><dt>Real monthly pay</dt><dd class="negative">98.0<small>−1.3% year on year</small></dd></div>
<div class="fact"><dt>Male monthly pay</dt><dd>¥373,400<small>full-time</small></dd></div>
<div class="fact"><dt>Female monthly pay</dt><dd>¥285,900<small>full-time</small></dd></div>
</dl>
<div class="divider"></div>
<p class="small">The gender pay gap among full-time employees is <strong>23.4%</strong>. It narrows for younger cohorts but widens sharply after career breaks and promotions into management.</p>
${callout({ label: "The gap that matters", body: "Nominal wage growth of 2.2% is below CPI inflation of 3.2%. Until pay growth exceeds prices for a sustained period, households continue to feel a squeeze even as the labour market stays tight.", tone: "rose" })}`,
foot: `Nominal monthly pay includes scheduled and non-scheduled earnings. ${sourceLine(["mhlw-wage", "stat-cpi"], sources)}`,
})}
</div>
</section>
<section class="section">
<div class="section-head">
<div>
<p class="eyebrow">Industry</p>
<h2>Where Japan works</h2>
<p class="section-sub">Manufacturing and retail still employ the most people, but health and social care is close behind — and adding jobs fastest.</p>
</div>
</div>
<div class="grid grid-2-1">
${card({
title: "Employment by industry, 2024",
subtitle: "Millions of employees and self-employed workers.",
body: `<div>${industryChart()}</div>`,
foot: `The 14 activities shown cover 63.3 million of the 67.8 million employed. ${sourceLine(["stat-labour"], sources)}`,
})}
${card({
title: "Job gains and losses",
subtitle: "Change in employment, 2023 to 2024, thousands.",
body: `<div>${changeChart()}</div>
<div class="divider"></div>
<ul class="stat-list">
${employmentChanges
.map(
(r) =>
`<li><span class="stat-label">${esc(r.name)} <span class="muted">· ${esc(r.note)}</span></span><span class="stat-value ${r.change >= 0 ? "positive" : "negative"}">${signed(r.change * 1000, 0)}k</span></li>`,
)
.join("")}
</ul>`,
foot: `Health and information services added the most jobs; manufacturing and construction shed the most. ${sourceLine(["stat-labour"], sources)}`,
})}
</div>
</section>
<section class="section">
<div class="section-head">
<div>
<p class="eyebrow">History</p>
<h2>From 5.4% to 2.5%</h2>
<p class="section-sub">Unemployment peaked at 5.4% in 2002 and again near 5.1% in 2009. It has stayed below 3% since 2018, including through the pandemic.</p>
</div>
</div>
${card({
title: "Unemployment rate, 2002–2024",
subtitle: "Annual averages, per cent of the labour force.",
body: `<div>${historyChart()}</div>`,
foot: `The 2020–21 rise was smaller than in most advanced economies, reflecting Japan's limited use of lockdowns. ${sourceLine(["stat-labour"], sources)}`,
})}
</section>
`;
},
mount(root) {
bindSegmented(root, "labour-view", (value) => {
const el = root.querySelector("#labour-chart");
if (el) el.innerHTML = labourChart(value);
});
bindSegmented(root, "wage-view", (value) => {
const el = root.querySelector("#wage-chart");
if (el) el.innerHTML = wageChart(value);
});
},
};
