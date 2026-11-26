export const gdpSeries = [
{ fy: 2015, nominal: 552.0, growth: 1.3, perCapita: 4.36 },
{ fy: 2016, nominal: 553.6, growth: 0.7, perCapita: 4.37 },
{ fy: 2017, nominal: 556.9, growth: 1.9, perCapita: 4.40 },
{ fy: 2018, nominal: 557.0, growth: 0.0, perCapita: 4.41 },
{ fy: 2019, nominal: 558.0, growth: -0.7, perCapita: 4.42 },
{ fy: 2020, nominal: 539.1, growth: -4.3, perCapita: 4.27 },
{ fy: 2021, nominal: 553.1, growth: 2.7, perCapita: 4.39 },
{ fy: 2022, nominal: 566.5, growth: 1.0, perCapita: 4.51 },
{ fy: 2023, nominal: 594.7, growth: 0.6, perCapita: 4.79 },
{ fy: 2024, nominal: 617.0, growth: 0.8, perCapita: 5.00 },
];
export const gdpMilestones = [
{ fy: 1994, nominal: 510.9, label: "First ¥500T year" },
{ fy: 1997, nominal: 532.4, label: "Consumption tax raised to 5%" },
{ fy: 2008, nominal: 519.3, label: "Global financial crisis" },
{ fy: 2012, nominal: 500.5, label: "Deflation trough" },
{ fy: 2015, nominal: 552.0, label: "Abenomics recovery" },
{ fy: 2020, nominal: 539.1, label: "Pandemic contraction" },
{ fy: 2024, nominal: 617.0, label: "Record nominal GDP" },
];
export const realIndex = (() => {
let level = 100;
return gdpSeries.map((row) => {
level = level * (1 + row.growth / 100);
return { fy: row.fy, index: Math.round(level * 10) / 10 };
});
})();
export const sectorShares = [
{ id: "agri", name: "Agriculture, forestry & fishing", short: "Agriculture", value: 1.0, y2015: 1.0, y2020: 1.0, group: "Primary" },
{ id: "mining", name: "Mining & quarrying", short: "Mining", value: 0.1, y2015: 0.1, y2020: 0.0, group: "Primary" },
{ id: "manufacturing", name: "Manufacturing", short: "Manufacturing", value: 19.0, y2015: 20.2, y2020: 19.8, group: "Secondary" },
{ id: "utilities", name: "Electricity, gas, water & waste", short: "Utilities", value: 2.6, y2015: 2.7, y2020: 3.1, group: "Secondary" },
{ id: "construction", name: "Construction", short: "Construction", value: 5.3, y2015: 6.5, y2020: 6.0, group: "Secondary" },
{ id: "wholesale", name: "Wholesale & retail trade", short: "Wholesale & retail", value: 12.5, y2015: 12.6, y2020: 12.4, group: "Tertiary" },
{ id: "transport", name: "Transport & postal activities", short: "Transport", value: 5.3, y2015: 5.2, y2020: 4.6, group: "Tertiary" },
{ id: "accommodation", name: "Accommodation & food services", short: "Accommodation & food", value: 1.8, y2015: 2.4, y2020: 1.5, group: "Tertiary" },
{ id: "information", name: "Information & communications", short: "Information", value: 6.2, y2015: 4.7, y2020: 6.2, group: "Tertiary" },
{ id: "finance", name: "Finance & insurance", short: "Finance", value: 4.4, y2015: 4.2, y2020: 4.0, group: "Tertiary" },
{ id: "realestate", name: "Real estate", short: "Real estate", value: 12.8, y2015: 12.9, y2020: 12.7, group: "Tertiary" },
{ id: "professional", name: "Professional, scientific & technical", short: "Professional services", value: 9.2, y2015: 7.5, y2020: 8.4, group: "Tertiary" },
{ id: "public", name: "Public administration", short: "Public administration", value: 4.9, y2015: 4.8, y2020: 5.0, group: "Tertiary" },
{ id: "education", name: "Education", short: "Education", value: 3.6, y2015: 3.7, y2020: 3.8, group: "Tertiary" },
{ id: "health", name: "Health & social care", short: "Health & social care", value: 6.8, y2015: 7.1, y2020: 7.3, group: "Tertiary" },
{ id: "other", name: "Other services", short: "Other services", value: 4.4, y2015: 4.6, y2020: 4.1, group: "Tertiary" },
];
export const expenditure = {
fy: 2024,
items: [
{ label: "Household consumption", share: 54.4, color: "indigo" },
{ label: "Government consumption", share: 20.6, color: "teal" },
{ label: "Gross capital formation", share: 25.6, color: "amber" },
{ label: "Net exports", share: -0.6, color: "rose" },
],
note: "Net exports were slightly negative in FY2024. The four components sum to 100%.",
};
export const economyIndicators = [
{ label: "Nominal GDP", value: "¥617.0T", change: "+3.8%", positive: true },
{ label: "Real GDP", value: "¥557.0T", change: "+0.8%", positive: true },
{ label: "GDP per capita", value: "¥5.00M", change: "+4.4%", positive: true },
{ label: "GDP deflator", value: "110.8", change: "+2.9%", positive: true },
{ label: "Government debt", value: "¥1,105T", change: "232% of GDP", positive: false },
{ label: "Current account", value: "¥29.2T", change: "+8.5%", positive: true },
];
