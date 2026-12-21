import { renderIcons } from "./icons.js";
import { mountGuides } from "./guide.js?v=7";
import { initResearchDemo } from "./research-demo.js";

const $ = id => document.getElementById(id);
const apiBase = (document.querySelector('meta[name="byte-api"]')?.content || "").replace(/\/+$/, "");
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
renderIcons();

mountGuides({ apiBase });
initResearchDemo();

// ---------- navigation ----------
const menu = $("menu"), links = $("navlinks");
menu.addEventListener("click", () => { const o = links.classList.toggle("open"); menu.setAttribute("aria-expanded", String(o)); });
links.querySelectorAll("a").forEach(a => a.addEventListener("click", () => { links.classList.remove("open"); menu.setAttribute("aria-expanded", "false"); }));
const spy = new IntersectionObserver(entries => {
  for (const e of entries) if (e.isIntersecting) links.querySelectorAll("a").forEach(a => {
    const active = a.hash === "#" + e.target.id;
    a.classList.toggle("active", active);
    if (active) a.setAttribute("aria-current", "location"); else a.removeAttribute("aria-current");
  });
}, { rootMargin: "-40% 0px -50% 0px" });
document.querySelectorAll("main > section[id]").forEach(s => spy.observe(s));

// ---------- research agent pipeline ----------
const STEPS = [
  "Your question arrives with the conversation so far and long-term memory notes, both stored in SQLite.",
  "A planner picks a research mode (direct, quick, standard or deep) and drafts the search queries.",
  "Public web sources are searched for each query. Results are cached to avoid repeat work.",
  "Passages get stable IDs, are ranked and de-duplicated, then checked for coverage. If something's missing, one bounded corrective search runs.",
  "Findings are written with links back to the evidence passages they came from.",
  "Every claim is reviewed against its evidence. Supported claims stay, unsupported ones are removed. It's an automated check, not independent verification.",
];
const stepBtns = [...document.querySelectorAll("#pipeline [data-step]")], detail = $("step-detail");
let stepI = 0, userPicked = false, pipeVisible = false;
function showStep(i) { stepI = i; stepBtns.forEach((b, k) => { b.classList.toggle("on", k === i); b.classList.toggle("done", k < i); }); detail.textContent = STEPS[i]; }
stepBtns.forEach((b, i) => b.addEventListener("click", () => { userPicked = true; showStep(i); }));
showStep(0);
new IntersectionObserver(([e]) => { pipeVisible = e.isIntersecting; }, { threshold: 0.4 }).observe($("pipeline"));
if (!reduce) setInterval(() => { if (pipeVisible && !userPicked) showStep((stepI + 1) % STEPS.length); }, 3200);


