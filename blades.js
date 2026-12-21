// Opens one project blade at a time: on hover, keyboard focus or tap.
// Without JavaScript the blades stay closed and the links still work.
(function blades() {
  const row = document.querySelector(".blades");
  const scroller = row.parentElement;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let current = null;
  let press = null;

  function open(item, play = true) {
    if (item !== current) {
      close();
      current = item;
      item.classList.add("is-open");
    }
    const img = item.querySelector("img");
    if (!play || reducedMotion.matches || !img.dataset.preview || img.dataset.still) return;
    // Keep the still image until the animation has loaded.
    const preview = new Image();
    preview.onload = () => {
      if (item !== current || img.dataset.still) return;
      img.dataset.still = img.getAttribute("src");
      img.src = preview.src;
    };
    preview.src = img.dataset.preview;
  }

  function close() {
    if (!current) return;
    const img = current.querySelector("img");
    if (img.dataset.still) {
      img.src = img.dataset.still;
      delete img.dataset.still;
    }
    current.classList.remove("is-open");
    current = null;
  }

  for (const item of row.children) {
    item.addEventListener("pointerenter", (event) => {
      if (event.pointerType === "mouse") open(item);
    });
    item.addEventListener("pointerdown", (event) => {
      press = { touch: event.pointerType !== "mouse", wasOpen: item === current };
    });
    item.addEventListener("focusin", () => {
      open(item);
      // Wait for the blade to widen, then bring it into the scrolling row.
      if (scroller.scrollWidth > scroller.clientWidth) {
        setTimeout(() => item === current && item.scrollIntoView({
          behavior: reducedMotion.matches ? "auto" : "smooth", block: "nearest", inline: "center",
        }), reducedMotion.matches ? 0 : 420);
      }
    });
    item.addEventListener("click", (event) => {
      // The first tap shows the preview, the second follows the link.
      if (press?.touch && !press.wasOpen) event.preventDefault();
      press = null;
      open(item);
    });
  }

  row.addEventListener("pointerleave", (event) => {
    if (event.pointerType !== "mouse") return;
    const focused = row.querySelector(":focus-visible")?.closest("li");
    if (focused) open(focused);
    else close();
  });
  row.addEventListener("focusout", (event) => {
    if (!row.contains(event.relatedTarget)) close();
  });

  // Touch screens have no hover, so show there that blades open.
  if (window.matchMedia("(hover: none)").matches) open(row.firstElementChild, false);
})();
