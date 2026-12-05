// Auto-scroll: glides down the whole page, pauses at the bottom, returns to the top and goes again,
// for as long as it is on. Scrolling by hand (wheel, touch, keys, scrollbar) takes over at once;
// auto-scroll picks up again from wherever you stop, a few seconds later.
// Turn it on with the button, or open the page with ?autoscroll=1 (for a screen at a booth).
(() => {
  const btn = document.getElementById("autoscroll");
  if (!btn) return;

  const SPEED = 70;        // pixels per second
  const RESUME_AFTER = 4000; // ms after the last manual scroll
  const HOLD_BOTTOM = 3000;  // ms to rest at the bottom before going back up
  const HOLD_TOP = 2000;     // ms to rest at the top before starting down again

  let on = false;
  let pos = 0;           // fractional scroll position we are driving
  let last = 0;
  let manualUntil = 0;   // paused for manual scrolling until this time
  let holdUntil = 0;     // resting at the top or bottom until this time
  let returning = false; // gliding back to the top
  let raf = 0;

  const maxScroll = () => document.documentElement.scrollHeight - innerHeight;
  const jump = (y) => window.scrollTo({ top: y, behavior: "instant" });

  const label = (state) => {
    btn.dataset.state = state;
    const text = { off: "Auto-scroll", running: "Auto-scrolling", paused: "Paused · you're scrolling" }[state];
    btn.querySelector(".as-text").textContent = text;
    btn.setAttribute("aria-pressed", String(state !== "off"));
    btn.title = state === "off" ? "Scroll through the whole page by itself, again and again" : "Click to stop auto-scrolling";
  };

  const tick = (now) => {
    raf = requestAnimationFrame(tick);
    const dt = Math.min(now - last, 100) / 1000;
    last = now;
    if (now < manualUntil) { label("paused"); return; }
    label("running");
    if (now < holdUntil) return;

    const max = maxScroll();
    if (returning) {
      // ease back to the top over about 2.5 s
      pos -= Math.max(max / 2.5, 600) * dt;
      if (pos <= 0) { pos = 0; returning = false; holdUntil = now + HOLD_TOP; }
      jump(pos);
      return;
    }
    pos += SPEED * dt;
    if (pos >= max) { pos = max; returning = true; holdUntil = now + HOLD_BOTTOM; }
    jump(pos);
  };

  const start = () => {
    on = true;
    pos = scrollY;
    last = performance.now();
    manualUntil = holdUntil = 0;
    returning = false;
    if (pos >= maxScroll() - 2) { returning = true; holdUntil = last + 600; }
    raf = requestAnimationFrame(tick);
    label("running");
  };
  const stop = () => {
    on = false;
    cancelAnimationFrame(raf);
    label("off");
  };

  // a manual scroll: let the person drive, then carry on from where they leave the page
  const manual = () => {
    if (!on) return;
    manualUntil = performance.now() + RESUME_AFTER;
    returning = false;
    holdUntil = 0;
    requestAnimationFrame(() => { pos = scrollY; });
  };
  addEventListener("wheel", manual, { passive: true });
  addEventListener("touchmove", manual, { passive: true });
  addEventListener("keydown", (e) => {
    if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "].includes(e.key) && !e.target.closest("button")) manual();
  });
  // dragging the scrollbar, or a click on a link that jumps within the page
  addEventListener("mousedown", (e) => { if (e.clientX >= document.documentElement.clientWidth) manual(); });
  document.addEventListener("click", (e) => { if (e.target.closest('a[href^="#"]')) manual(); });
  addEventListener("scroll", () => {
    // while paused for manual scrolling, keep following the page
    if (on && performance.now() < manualUntil) pos = scrollY;
  }, { passive: true });

  btn.addEventListener("click", () => (on ? stop() : start()));
  label("off");
  if (new URLSearchParams(location.search).get("autoscroll") === "1") start();
})();
