export const cpiSeries = [
{ year: 2015, index: 98.1, all: 0.8, core: 0.9, coreCore: 0.9 },
{ year: 2016, index: 98.0, all: -0.1, core: -0.1, coreCore: 0.0 },
{ year: 2017, index: 98.5, all: 0.5, core: 0.5, coreCore: 0.2 },
{ year: 2018, index: 99.5, all: 1.0, core: 0.9, coreCore: 0.4 },
{ year: 2019, index: 100.0, all: 0.5, core: 0.6, coreCore: 0.6 },
{ year: 2020, index: 100.0, all: 0.0, core: -0.1, coreCore: 0.2 },
{ year: 2021, index: 99.8, all: -0.2, core: -0.1, coreCore: -0.4 },
{ year: 2022, index: 102.3, all: 2.5, core: 2.3, coreCore: 0.8 },
{ year: 2023, index: 105.6, all: 3.2, core: 3.1, coreCore: 3.8 },
{ year: 2024, index: 108.5, all: 2.7, core: 2.5, coreCore: 2.3 },
{ year: 2025, index: 111.9, all: 3.2, core: 3.3, coreCore: 2.9 },
];
export const cpiCategories = [
{ name: "Food", weight: 26.06, rate: 6.5, group: "Goods" },
{ name: "Housing", weight: 21.01, rate: 0.7, group: "Services" },
{ name: "Fuel, light & water", weight: 7.00, rate: 2.0, group: "Goods" },
{ name: "Furniture & household goods", weight: 3.64, rate: 3.5, group: "Goods" },
{ name: "Clothing & footwear", weight: 3.94, rate: 2.5, group: "Goods" },
{ name: "Medical care", weight: 4.97, rate: 2.0, group: "Services" },
{ name: "Transport & communication", weight: 14.62, rate: 2.8, group: "Mixed" },
{ name: "Education", weight: 3.08, rate: 0.5, group: "Services" },
{ name: "Culture & recreation", weight: 8.95, rate: 3.0, group: "Mixed" },
{ name: "Miscellaneous", weight: 6.73, rate: 2.5, group: "Mixed" },
];
export const cpiBasket = [
{ label: "Food", share: 26.06, color: "amber" },
{ label: "Housing", share: 21.01, color: "indigo" },
{ label: "Transport & communication", share: 14.62, color: "teal" },
{ label: "Culture & recreation", share: 8.95, color: "rose" },
{ label: "Fuel, light & water", share: 7.00, color: "violet" },
{ label: "Other", share: 22.36, color: "slate" },
];
export const priceFacts = [
{
value: "111.9",
label: "CPI index, 2025",
note: "2020 average = 100. Prices are 11.9% higher than in 2020.",
},
{
value: "3.2%",
label: "Headline inflation, 2025",
note: "Third straight year above the 2% target.",
},
{
value: "6.5%",
label: "Food inflation, 2025",
note: "Rice, vegetables and eating out led the increase.",
},
{
value: "2.9%",
label: "Underlying inflation, 2025",
note: "Excludes both fresh food and energy.",
},
];
