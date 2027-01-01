import "./examples.js";
const all = (query) => [...document.querySelectorAll(query)];
const menu = document.querySelector(".burger");
const nav = document.querySelector("nav");
function toggle(open) {
  menu.setAttribute("aria-expanded", String(open));
  nav.classList.toggle("visible", open);
  menu.textContent = open ? "×" : "☰";
}
menu.onclick = () => toggle(!nav.classList.contains("visible"));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && nav.classList.contains("visible")) {
    toggle(false);
    menu.focus();
  }
});
document.addEventListener("click", (event) => {
  if (!event.target.closest("header")) toggle(false);
});
function choose(selector, panel, index) {
  all(selector).forEach((b, j) =>
    b.setAttribute("aria-pressed", String(index === j)),
  );
  all(panel).forEach((node, j) => (node.hidden = j !== index));
}
function selectArea(i) {
  choose(".areas button", "[data-description]", i);
  for (const tag of ["path", "circle", "text"]) {
    all(".network svg>" + tag)
      .filter((x) => x.getAttribute("text-anchor") !== "middle")
      .slice(0, 6)
      .forEach((x, j) => {
        x.style.opacity = i === j ? 1 : 0.66;
        x.style.cursor = "pointer";
        if (tag === "text")
          x.setAttribute("fill", i === j ? "#65ffee" : "#fff");
        x.onclick = () => selectArea(j);
      });
  }
}
if (document.querySelector(".network")) selectArea(3);
all(".areas button").forEach(
  (button, i) => (button.onclick = () => selectArea(i)),
);
all("[data-step]").forEach(
  (button, i) =>
    (button.onclick = () => choose("[data-step]", "[data-panel]", i)),
);
const filters = all("[data-filter]");
function filter(i) {
  filters.forEach((b, j) => b.setAttribute("aria-pressed", String(i === j)));
  all("[data-group]").forEach(
    (row) => (row.hidden = i !== 0 && +row.dataset.group !== i),
  );
  document.querySelector("#total").textContent =
    "선택한 실적 " + all("[data-group]:not([hidden])").length + "건";
}
if (filters.length) {
  const group = Number(new URLSearchParams(location.search).get("group"));
  filter(filters[group] ? group : 0);
  filters.forEach(
    (b, i) =>
      (b.onclick = () => {
        filter(i);
        const u = new URL(location.href);
        if (i) u.searchParams.set("group", String(i));
        else u.searchParams.delete("group");
        history.replaceState(null, "", u);
      }),
  );
}

import {syncRoute} from "./route14.js";
if (document.querySelector('.fi #remedy')) {
  const proof = document.querySelector('[data-step="3"]');
  const route = () => new URL(window.route12?.href || location.href);
  function selectProof() {
    if (route().hash !== '#remedy') return;
    choose('[data-step]','[data-panel]',3);
    requestAnimationFrame(()=>{
      const lab=document.getElementById('remedy');
      const task=lab.querySelector('.task');
      const top=lab.getBoundingClientRect().top;
      const offset=document.querySelector('main>header').getBoundingClientRect().height+12;
      const bounds=task.getBoundingClientRect();
      const target=bounds.bottom-top>innerHeight-offset-12?bounds.top:top;
      window.scrollBy({top:target-offset,behavior:'instant'});
    });
  }
  all('[data-step]').forEach(button=>button.addEventListener('click',()=>{
    const url=route();
    url.hash=button===proof?'remedy':'lab';
    syncRoute(url);
    if(button===proof) selectProof();
    else if (innerWidth<800) document.querySelector('.fpanels').scrollIntoView({block:'nearest'});
  }));
  selectProof();
  addEventListener('hashchange',selectProof);
  addEventListener('reviewanchor',selectProof);
}
