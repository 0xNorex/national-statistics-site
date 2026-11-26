import { overview } from "./views/overview.js";
import { population } from "./views/population.js";
import { economy } from "./views/economy.js";
import { employment } from "./views/employment.js";
import { prices } from "./views/prices.js";
import { trade } from "./views/trade.js";
import { regions } from "./views/regions.js";
const routes = {
overview,
population,
economy,
employment,
prices,
trade,
regions,
};
const titles = {
overview: "Japan in Numbers — National statistics portal",
population: "Population — Japan in Numbers",
economy: "Economy — Japan in Numbers",
employment: "Employment — Japan in Numbers",
prices: "Prices — Japan in Numbers",
trade: "Trade — Japan in Numbers",
regions: "Regions — Japan in Numbers",
};
const root = document.getElementById("app");
function routeId() {
const raw = window.location.hash.replace(/^#\/?/, "").split("?")[0].trim();
return routes[raw] ? raw : "overview";
}
function setActiveNav(id) {
document.querySelectorAll("[data-nav]").forEach((link) => {
if (link.dataset.nav === id) link.setAttribute("aria-current", "page");
else link.removeAttribute("aria-current");
});
}
function render({ initial = false } = {}) {
const id = routeId();
const view = routes[id];
window.__shotReady = false;
try {
root.innerHTML = view.render();
if (typeof view.mount === "function") view.mount(root);
} catch (error) {
root.innerHTML = `<section class="section"><div class="card"><div class="card-body">
<h2>Something went wrong while drawing this page</h2>
<p class="muted mt-8">${String(error && error.message ? error.message : error)}</p>
<p class="mt-16"><a href="#/overview">Return to the overview</a></p>
</div></div></section>`;
console.error(error);
}
setActiveNav(id);
document.title = titles[id] || titles.overview;
if (!initial) window.scrollTo(0, 0);
requestAnimationFrame(() => {
requestAnimationFrame(() => {
window.__shotReady = true;
window.dispatchEvent(new CustomEvent("app:ready", { detail: { route: id } }));
});
});
}
if (!window.location.hash) {
history.replaceState(null, "", "#/overview");
}
window.addEventListener("hashchange", () => render());
render({ initial: true });
