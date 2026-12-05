// Behind the Bot extras, on top of ../slides/slides.js.
// Big numbers (the "28" in "28 point auto", the stat boxes) count up when their slide comes in.
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const counters = [...document.querySelectorAll(".slide h2 .big, .slide .stats dd")]
    .map((el) => {
      const m = el.textContent.match(/^(\D*)(\d[\d,]*)(.*)$/);
      return m && { el, pre: m[1], to: Number(m[2].replace(/,/g, "")), post: m[3], text: el.textContent };
    })
    .filter(Boolean);

  const run = (c) => {
    const start = performance.now();
    const DELAY = 350, DUR = 1100;
    const step = (now) => {
      const t = Math.min(Math.max((now - start - DELAY) / DUR, 0), 1);
      const eased = 1 - Math.pow(1 - t, 3);
      c.el.textContent = t < 1 ? c.pre + Math.round(c.to * eased).toLocaleString("en-US") + c.post : c.text;
      if (t < 1 && c.el.closest(".slide").classList.contains("is-active")) requestAnimationFrame(step);
      else c.el.textContent = c.text;
    };
    requestAnimationFrame(step);
  };

  // slides.js marks the showing slide with .is-active: count up each time a slide gets it
  const watch = new MutationObserver((records) => {
    records.forEach((r) => {
      const slide = r.target;
      if (r.oldValue?.includes("is-active") || !slide.classList.contains("is-active")) return;
      counters.filter((c) => slide.contains(c.el)).forEach(run);
    });
  });
  document.querySelectorAll(".slide").forEach((s) =>
    watch.observe(s, { attributes: true, attributeFilter: ["class"], attributeOldValue: true })
  );
  // the first slide may already be showing
  counters.filter((c) => c.el.closest(".slide.is-active")).forEach(run);
})();
