/* Jyoti Infotech — products catalog: search + industry filter */
(function () {
  "use strict";

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  const search = $("#productSearch");
  const chips = $$(".catalog__filters .filter");
  const cards = $$(".product");
  const count = $("#productCount");
  const empty = $("#productEmpty");
  const total = cards.length;
  const valid = new Set(chips.map((c) => c.dataset.cat));
  let cat = "all";

  const apply = () => {
    const q = search.value.trim().toLowerCase();
    let shown = 0;
    cards.forEach((card) => {
      const text = card.dataset.name + " " + card.textContent.toLowerCase();
      const ok = (cat === "all" || card.dataset.cat === cat) && (!q || text.includes(q));
      card.hidden = !ok;
      if (ok) shown++;
    });
    empty.hidden = shown > 0;
    count.textContent = shown === total ? `Showing all ${total} products` : `Showing ${shown} of ${total} products`;
  };

  const setCat = (next, updateHash) => {
    cat = valid.has(next) ? next : "all";
    chips.forEach((c) => {
      const on = c.dataset.cat === cat;
      c.classList.toggle("active", on);
      c.setAttribute("aria-pressed", String(on));
    });
    if (updateHash) history.replaceState(null, "", cat === "all" ? location.pathname : "#" + cat);
    apply();
  };

  chips.forEach((c) => c.addEventListener("click", () => setCat(c.dataset.cat, true)));
  search.addEventListener("input", apply);

  // Links like products.html#education open with that industry selected
  const fromHash = () => setCat(decodeURIComponent(location.hash.slice(1)), false);
  window.addEventListener("hashchange", fromHash);
  fromHash();
})();
