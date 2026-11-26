import { prefecturePopulation } from "./population.js";
import { prefectureProfiles, regionMeta, prefectureGdpYear } from "./regions.js";
import { sum } from "../lib/format.js";
const profileByCode = new Map(prefectureProfiles.map((p) => [p.code, p]));
export const prefectures = prefecturePopulation.map((p) => {
const profile = profileByCode.get(p.code);
const popChange = p.pop2025 - p.pop2020;
const gdp = profile.gdp;
return {
...p,
...profile,
popChange,
popChangePct: (popChange / p.pop2020) * 100,
density: p.pop2025 / profile.area,
gdpPerCapita: (gdp * 1e12) / p.pop2025,
regionName: regionMeta.find((r) => r.id === p.region)?.name || p.region,
};
});
export const national = {
pop2025: sum(prefectures.map((p) => p.pop2025)),
pop2020: sum(prefectures.map((p) => p.pop2020)),
gdp: sum(prefectures.map((p) => p.gdp)),
area: sum(prefectures.map((p) => p.area)),
gdpYear: prefectureGdpYear,
};
national.popChange = national.pop2025 - national.pop2020;
national.popChangePct = (national.popChange / national.pop2020) * 100;
national.density = national.pop2025 / national.area;
national.gdpPerCapita = (national.gdp * 1e12) / national.pop2025;
national.ageing = sum(prefectures.map((p) => p.ageing2025 * p.pop2025)) / national.pop2025;
export const regionAggregates = regionMeta.map((meta) => {
const members = prefectures.filter((p) => p.region === meta.id);
const pop2025 = sum(members.map((p) => p.pop2025));
const pop2020 = sum(members.map((p) => p.pop2020));
const gdp = sum(members.map((p) => p.gdp));
const area = sum(members.map((p) => p.area));
const ageing = sum(members.map((p) => p.ageing2025 * p.pop2025)) / pop2025;
return {
...meta,
members,
count: members.length,
pop2025,
pop2020,
popChange: pop2025 - pop2020,
popChangePct: ((pop2025 - pop2020) / pop2020) * 100,
gdp,
area,
gdpPerCapita: (gdp * 1e12) / pop2025,
density: pop2025 / area,
ageing,
};
});
export const prefectureByCode = new Map(prefectures.map((p) => [p.code, p]));
