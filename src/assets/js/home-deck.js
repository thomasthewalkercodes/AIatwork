// home-deck.js – the pile of cards next to the homepage title.
//
// Clicking the front card (or the "Next card" button) sends it flying off and
// puts it at the back of the pile; the next card comes to the front. Each card
// has a place in the pile in data-pos (0 = front, "out" = flying away); the
// look of each place is defined in src/assets/css/themes/warm.css.
// Without JavaScript the first card simply stays in front.

(() => {
  const deck = document.querySelector("[data-deck]");
  if (!deck) return;

  const pile = deck.querySelector("[data-deck-cards]");
  const cards = [...pile.querySelectorAll(".wm-deck__card")];
  const dots = [...deck.querySelectorAll(".wm-deck__dots span")];
  const status = deck.querySelector("[data-deck-status]");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const FLY_OUT_MS = 450;

  let order = [...cards]; // order[0] is the front card
  let busy = false;

  const update = () => {
    const shown = cards.indexOf(order[0]);
    dots.forEach((dot, i) => dot.classList.toggle("is-active", i === shown));
    const title = order[0].querySelector(".wm-deck__title").textContent;
    status.textContent = `Card ${shown + 1} of ${cards.length}: ${title}`;
  };

  const next = () => {
    if (busy) return;
    const front = order.shift();
    order.push(front);
    order.forEach((card, i) => {
      if (card !== front) card.dataset.pos = String(i);
    });
    update();
    if (reduceMotion) {
      front.dataset.pos = String(order.length - 1);
      return;
    }
    busy = true;
    front.dataset.pos = "out";
    setTimeout(() => {
      front.dataset.pos = String(order.length - 1);
      busy = false;
    }, FLY_OUT_MS);
  };

  // Click anywhere on the front card – except on its links and buttons
  pile.addEventListener("click", (event) => {
    if (event.target.closest("a, button")) return;
    if (!event.target.closest('.wm-deck__card[data-pos="0"]')) return;
    next();
  });
  deck.querySelector("[data-deck-next]").addEventListener("click", next);

  // JavaScript works: show the controls and the "clickable" look
  deck.querySelector("[data-deck-controls]").hidden = false;
  deck.classList.add("is-interactive");
})();
