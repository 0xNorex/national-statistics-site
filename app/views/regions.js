import { prefectures, regionAggregates, prefectureByCode, national } from "../data/index.js";
import { regionalFacts, prefectureGdpYear } from "../data/regions.js";
import { sources } from "../data/meta.js";
import { palette } from "../lib/palette.js";
import { num, signed, esc } from "../lib/format.js";
import { hBarChart, scatterChart } from "../lib/chart.js";
import { pageHead, kpiCard, card, sourceLine, callout, legend, bindInput, bindSelect } from "./components.js";
import { chartWidth, chartHeight } from "./layout.js";
const REGION_COLORS = {
Hokkaido: palette.sky,
Tohoku: palette.teal,
Kanto: palette.indigo,
Chubu: palette.amber,
Kansai: palette.rose,
Chugoku: palette.violet,
Shikoku: palette.lime,
Kyushu: palette.clay,
};
function regionCard(r) {
return `<button class="region-card region-${r.color}" type="button" data-region="${esc(r.id)}">
<span class="region-top"><span class="region-kanji">${esc(r.kanji)}</span><span class="badge badge-slate">${r.count} pref.</span></span>
<span class="region-name">${esc(r.name)}</span>
<span class="region-blurb">${esc(r.blurb)}</span>
<span class="region-stats">
<span><b>${num(r.pop2025 / 1e6, 2)}M</b>people</span>
<span><b>¥${num(r.gdp, 1)}T</b>GDP</span>
<span><b>${num(r.ageing, 1)}%</b>65+</span>
</span>
</button>`;
}
function regionGdpChart() {
const rows = [...regionAggregates].sort((a, b) => b.gdp - a.gdp);
const width = chartWidth(2);
return hBarChart({
width,
height: width < 400 ? 250 : 270,
data: rows.map((r) => ({
label: r.name,
value: r.gdp,
display: "¥" + num(r.gdp, 1) + "T",
color: REGION_COLORS[r.id] || palette.indigo,
})),
format: (v) => "¥" + num(v, 0) + "T",
labelWidth: width < 400 ? 88 : 112,
valueWidth: width < 400 ? 48 : 54,
maxBarHeight: 20,
ariaLabel: "Nominal GDP by region, fiscal 2023",
});
}
function regionPopChart() {
const rows = [...regionAggregates].sort((a, b) => b.pop2025 - a.pop2025);
const width = chartWidth(2);
return hBarChart({
width,
height: width < 400 ? 250 : 270,
data: rows.map((r) => ({
label: r.name,
value: r.pop2025 / 1e6,
display: num(r.pop2025 / 1e6, 2) + "M",
color: REGION_COLORS[r.id] || palette.indigo,
})),
format: (v) => num(v, 0) + "M",
labelWidth: width < 400 ? 88 : 112,
valueWidth: width < 400 ? 48 : 54,
maxBarHeight: 20,
ariaLabel: "Population by region, 2025",
});
}
function incomeScatter() {
const width = chartWidth(2);
return scatterChart({
width,
height: chartHeight(width, 0.55, 280, 340),
points: prefectures.map((p) => ({
x: p.gdpPerCapita / 1e6,
y: p.ageing2025,
label: p.name,
r: ["13", "05", "47"].includes(p.code) ? 6.2 : 4,
color: REGION_COLORS[p.region] || palette.indigo,
annotate: ["13", "05", "47"].includes(p.code),
short: p.name,
})),
xFormat: (v) => "¥" + num(v, 1) + "M",
yFormat: (v) => num(v, 0) + "%",
xLabel: "Nominal GDP per capita, FY2023",
yLabel: "Share aged 65+, 2025",
ariaLabel: "GDP per capita against ageing rate for all 47 prefectures",
});
}
function options(selected) {
return prefectures
.map((p) => `<option value="${p.code}" ${p.code === selected ? "selected" : ""}>${esc(p.name)}</option>`)
.join("");
}
function compareBody(codeA, codeB) {
const a = prefectureByCode.get(codeA) || prefectures[0];
const b = prefectureByCode.get(codeB) || prefectures[1];
const ratio = a.gdpPerCapita / b.gdpPerCapita;
const rows = [
{ label: "Population, 2025", a: num(a.pop2025), b: num(b.pop2025) },
{ label: "Change 2020–25", a: signed(a.popChangePct, 1) + "%", b: signed(b.popChangePct, 1) + "%" },
{ label: "Nominal GDP", a: "¥" + num(a.gdp, 1) + "T", b: "¥" + num(b.gdp, 1) + "T" },
{ label: "GDP per capita", a: "¥" + num(a.gdpPerCapita / 1e6, 2) + "M", b: "¥" + num(b.gdpPerCapita / 1e6, 2) + "M" },
{ label: "Ageing rate", a: num(a.ageing2025, 1) + "%", b: num(b.ageing2025, 1) + "%" },
{ label: "Density", a: num(a.density, 0), b: num(b.density, 0) },
{ label: "Area", a: num(a.area) + " km²", b: num(b.area) + " km²" },
{ label: "Region", a: esc(a.regionName), b: esc(b.regionName) },
];
const fold = ratio >= 1 ? ratio : 1 / ratio;
const richer = ratio >= 1 ? a : b;
const poorer = ratio >= 1 ? b : a;
return `
<div class="compare-grid">
<div class="compare-pick"><span>Prefecture A</span><select id="compare-a">${options(a.code)}</select></div>
<div class="compare-pick"><span>Prefecture B</span><select id="compare-b">${options(b.code)}</select></div>
</div>
<div>${rows
.map(
(r) =>
`<div class="compare-row"><span class="val">${r.a}</span><span class="metric">${esc(r.label)}</span><span class="val right">${r.b}</span></div>`,
)
.join("")}</div>
<p class="note mt-12">${esc(richer.name)}'s GDP per capita is <strong>${num(fold, 1)}×</strong> that of ${esc(poorer.name)}. ${esc(a.name)} has ${a.ageing2025 > b.ageing2025 ? "the older" : "the younger"} population, at ${num(a.ageing2025, 1)}% aged 65+ versus ${num(b.ageing2025, 1)}%.</p>`;
}
const tableState = { query: "", region: "all", sort: "pop-desc" };
function tableRows(state) {
const q = state.query.trim().toLowerCase();
let rows = prefectures.filter((p) => {
const regionOk = state.region === "all" || p.region === state.region;
const hay = `${p.name} ${p.kanji} ${p.regionName}`.toLowerCase();
return regionOk && (!q || hay.includes(q));
});
if (state.sort === "pop-desc") rows.sort((a, b) => b.pop2025 - a.pop2025);
else if (state.sort === "gdp") rows.sort((a, b) => b.gdp - a.gdp);
else if (state.sort === "gdp-pc") rows.sort((a, b) => b.gdpPerCapita - a.gdpPerCapita);
else if (state.sort === "ageing") rows.sort((a, b) => b.ageing2025 - a.ageing2025);
else if (state.sort === "change") rows.sort((a, b) => a.popChangePct - b.popChangePct);
else if (state.sort === "density") rows.sort((a, b) => b.density - a.density);
else rows.sort((a, b) => a.name.localeCompare(b.name));
return rows;
}
function tableBody(state) {
const rows = tableRows(state);
if (!rows.length) return `<tr><td colspan="8" class="empty">No prefecture matches that search.</td></tr>`;
return rows
.map((p, i) => {
const changeClass = p.popChangePct >= 0 ? "positive" : "negative";
return `<tr>
<td class="align-right muted">${i + 1}</td>
<td><strong>${esc(p.name)}</strong> <span class="muted hide-sm">${esc(p.kanji)}</span></td>
<td class="hide-sm"><span class="region-chip">${esc(p.regionName)}</span></td>
<td class="align-right">${num(p.pop2025 / 1e6, 2)}M</td>
<td class="align-right hide-sm">¥${num(p.gdp, 1)}T</td>
<td class="align-right">¥${num(p.gdpPerCapita / 1e6, 2)}M</td>
<td class="align-right"><span class="inline-bar"><span style="width:${Math.min(100, (p.ageing2025 / 40) * 100).toFixed(0)}%"></span></span>${num(p.ageing2025, 1)}%</td>
<td class="align-right ${changeClass}">${signed(p.popChangePct, 1)}%</td>
</tr>`;
})
.join("");
}
function updateTable(root, state) {
const body = root.querySelector("#region-body");
if (body) body.innerHTML = tableBody(state);
const count = root.querySelector("#region-count");
if (count) count.textContent = `${tableRows(state).length} of 47 prefectures`;
root.querySelectorAll("[data-region]").forEach((el) => {
el.classList.toggle("is-active", state.region === el.dataset.region);
});
}
export const regions = {
render() {
Object.assign(tableState, { query: "", region: "all", sort: "pop-desc" });
const kpis = [
{ label: "Tokyo's output", value: "120.2", unit: "¥ trillion", sub: "20.2% of all prefectures", tone: "rose" },
{ label: "Kanto's share", value: "39.5", unit: "%", sub: "of prefectural GDP", tone: "indigo" },
{ label: "Highest ageing", value: "40.0", unit: "%", sub: "Akita, 2025", tone: "amber" },
{ label: "Lowest ageing", value: "22.8", unit: "%", sub: "Tokyo, 2025", tone: "teal" },
{ label: "Losing population", value: "46", unit: "of 47", sub: "2020–2025", tone: "violet" },
];
return `
${pageHead({
eyebrow: "Regions & prefectures",
title: "One metropolis, forty-six shrinking prefectures",
lede:
"Tokyo produces a fifth of Japan's output and is the only prefecture whose population grew between 2020 and 2025. The other 46 lost residents. This section compares all 47 prefectures on population, output, density and ageing — and shows how closely the four are linked.",
meta: [`Prefectural GDP, FY${prefectureGdpYear}`, "2025 Census population", "Ageing rates, 15 September 2025"],
})}
<section class="kpi-row">${kpis.map(kpiCard).join("")}</section>
<section class="section">
<div class="section-head">
<div>
<p class="eyebrow">The eight regions</p>
<h2>A archipelago of very different economies</h2>
<p class="section-sub">Click a region to filter the prefecture table below. Kanto alone accounts for 43.5 million people and 39.5% of prefectural output.</p>
</div>
</div>
<div class="grid grid-4">${regionAggregates.map(regionCard).join("")}</div>
</section>
<section class="section">
<div class="section-head">
<div>
<p class="eyebrow">Concentration</p>
<h2>Output and people cluster in the east</h2>
<p class="section-sub">Kanto and Kansai together produce 56% of prefectural GDP. Shikoku, with 3.5 million people, produces less than 3% of output.</p>
</div>
</div>
<div class="grid grid-2">
${card({
title: "Nominal GDP by region",
subtitle: `Fiscal ${prefectureGdpYear}, ¥ trillion. The 47 prefectures sum to ¥${num(national.gdp, 1)}T.`,
body: `<div>${regionGdpChart()}</div>`,
foot: `Tokyo's ¥120.2T is larger than the combined output of Tohoku, Chugoku and Shikoku. ${sourceLine(["cao-region"], sources)}`,
})}
${card({
title: "Population by region",
subtitle: "2025 census, millions of residents.",
body: `<div>${regionPopChart()}</div>`,
foot: `Kanto holds 35.4% of the population and 39.5% of output. ${sourceLine(["stat-pop"], sources)}`,
})}
</div>
</section>
<section class="section">
<div class="section-head">
<div>
<p class="eyebrow">Compare</p>
<h2>Put two prefectures side by side</h2>
<p class="section-sub">Choose any two of the 47 prefectures. The comparison updates population, output, income, density and ageing.</p>
</div>
</div>
<div class="grid grid-2">
${card({
title: "Prefecture comparison",
body: `<div id="compare-body">${compareBody("13", "05")}</div>`,
foot: `Population change compares the 2020 and 2025 censuses. GDP is nominal, fiscal ${prefectureGdpYear}. ${sourceLine(["stat-pop", "cao-region"], sources)}`,
})}
${card({
title: "Income and ageing",
subtitle: "Every prefecture plotted by GDP per capita and the share aged 65+.",
body: `<div>${incomeScatter()}</div>
${legend(
regionAggregates.map((r) => ({ label: r.name, color: REGION_COLORS[r.id] })),
"mt-8",
)}`,
foot: `Rich, young prefectures sit in the lower right; ageing, low-income prefectures in the upper left. ${sourceLine(["cao-region", "mhlw-age"], sources)}`,
})}
</div>
</section>
<section class="section">
<div class="section-head">
<div>
<p class="eyebrow">All 47 prefectures</p>
<h2>The full table</h2>
<p class="section-sub">Search by name, kanji or region, filter with the region cards above, or re-sort by output, income, ageing or population change.</p>
</div>
</div>
${card({
title: "Prefecture indicators",
subtitle: "Population and ageing, 2025; output and income, fiscal " + prefectureGdpYear + ".",
id: "region-table",
body: `<div class="toolbar">
<div class="field field-grow">
<label for="region-search">Search prefecture</label>
<input id="region-search" type="search" placeholder="Name, kanji or region…" autocomplete="off" />
</div>
<div class="field">
<label for="region-filter">Region</label>
<select id="region-filter">
<option value="all">All regions</option>
${regionAggregates
.map((r) => `<option value="${esc(r.id)}">${esc(r.name)}</option>`)
.join("")}
</select>
</div>
<div class="field">
<label for="region-sort">Sort by</label>
<select id="region-sort">
<option value="pop-desc">Population, high to low</option>
<option value="gdp">Nominal GDP, high to low</option>
<option value="gdp-pc">GDP per capita, high to low</option>
<option value="ageing">Ageing rate, high to low</option>
<option value="change">Population change, worst first</option>
<option value="density">Density, high to low</option>
<option value="name">Name, A–Z</option>
</select>
</div>
<div class="spacer"></div>
<p class="note" id="region-count">47 of 47 prefectures</p>
</div>
<div class="table-wrap" style="max-height:560px">
<table>
<thead><tr>
<th style="width:34px">#</th>
<th>Prefecture</th>
<th class="hide-sm">Region</th>
<th class="align-right">Population</th>
<th class="align-right hide-sm">GDP</th>
<th class="align-right">GDP / capita</th>
<th class="align-right">65+</th>
<th class="align-right">Change</th>
</tr></thead>
<tbody id="region-body">${tableBody(tableState)}</tbody>
</table>
</div>`,
foot: `Density is residents per km². GDP per capita uses 2025 census population. ${sourceLine(["stat-pop", "cao-region", "mhlw-age"], sources)}`,
})}
</section>
<section class="section">
<div class="grid grid-2-1">
${card({
title: "Four facts about the map",
body: `<div class="headline-stack">
${regionalFacts
.map(
(f) =>
`<div class="headline-item"><span class="label">${esc(f.label)}<br /><span class="muted">${esc(f.note)}</span></span><span class="value">${esc(f.value)}</span></div>`,
)
.join("")}
</div>`,
foot: `Prefecture figures are official statistics; shares and per-capita values are simple derivations. ${sourceLine(["stat-pop", "cao-region", "mhlw-age"], sources)}`,
})}
${card({
title: "Why concentration matters",
body: `<p class="small">Japan's fiscal system redistributes heavily from Tokyo to rural prefectures, but it has not reversed depopulation. As younger residents move to the capital, the remaining population ages faster, which raises health and care costs just as the tax base shrinks.</p>
${callout({ label: "The policy dilemma", body: "Tokyo's growth is a national asset, but it also drains the regions. The 2025 census shows the gap widening: Tokyo gained 189,000 residents while the rest of the country lost 3.36 million.", tone: "rose" })}
<div class="divider"></div>
<dl class="fact-list">
<div class="fact"><dt>National density</dt><dd>${num(national.density, 0)}<small>people/km²</small></dd></div>
<div class="fact"><dt>Tokyo density</dt><dd>${num(prefectureByCode.get("13").density, 0)}<small>people/km²</small></dd></div>
<div class="fact"><dt>Hokkaido density</dt><dd>${num(prefectureByCode.get("01").density, 1)}<small>people/km²</small></dd></div>
<div class="fact"><dt>National GDP/capita</dt><dd>¥${num(national.gdpPerCapita / 1e6, 2)}M<small>FY${prefectureGdpYear}</small></dd></div>
</dl>`,
foot: `Tokyo's density is 19 times the national average. ${sourceLine(["stat-pop", "cao-region"], sources)}`,
})}
</div>
</section>
`;
},
mount(root) {
const state = tableState;
root.querySelectorAll("[data-region]").forEach((el) => {
el.addEventListener("click", () => {
const region = el.dataset.region;
state.region = state.region === region ? "all" : region;
const select = root.querySelector("#region-filter");
if (select) select.value = state.region;
updateTable(root, state);
const table = root.querySelector("#region-table");
if (table) table.scrollIntoView({ behavior: "smooth", block: "start" });
});
});
bindInput(root, "#region-search", (value) => {
state.query = value;
updateTable(root, state);
});
bindSelect(root, "#region-filter", (value) => {
state.region = value;
updateTable(root, state);
});
bindSelect(root, "#region-sort", (value) => {
state.sort = value;
updateTable(root, state);
});
bindCompare(root);
},
};
function bindCompare(root) {
const a = root.querySelector("#compare-a");
const b = root.querySelector("#compare-b");
if (a) {
a.addEventListener("change", () => {
root.querySelector("#compare-body").innerHTML = compareBody(a.value, b.value);
bindCompare(root);
});
}
if (b) {
b.addEventListener("change", () => {
root.querySelector("#compare-body").innerHTML = compareBody(a.value, b.value);
bindCompare(root);
});
}
}
