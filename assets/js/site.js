// Section menu, scroll-spy, reading progress, scroll reveals and number count-ups.
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasIO = "IntersectionObserver" in window;

  /* ---- mobile menu ---- */
  const toggle = document.querySelector(".nav-toggle");
  const list = document.getElementById("nav-links");
  if (toggle && list) {
    const close = () => {
      list.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    };
    toggle.addEventListener("click", () => {
      const open = list.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    list.addEventListener("click", (e) => {
      if (e.target.closest("a")) close();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") close();
    });

    /* ---- highlight the section being read ---- */
    if (hasIO) {
      const links = new Map(
        [...list.querySelectorAll("a")].map((a) => [a.getAttribute("href").slice(1), a])
      );
      const spy = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            links.forEach((a) => a.removeAttribute("aria-current"));
            const link = links.get(entry.target.id);
            if (!link) continue;
            link.setAttribute("aria-current", "true");
            if (!list.classList.contains("is-open")) {
              list.scrollTo({
                left: link.offsetLeft - list.clientWidth / 2 + link.clientWidth / 2,
                behavior: reduce ? "auto" : "smooth",
              });
            }
          }
        },
        { rootMargin: "-45% 0px -50% 0px" }
      );
      links.forEach((_, id) => {
        const el = document.getElementById(id);
        if (el) spy.observe(el);
      });
    }
  }

  /* ---- reading progress + back-to-top ---- */
  const bar = document.querySelector(".progress");
  const toTop = document.querySelector(".to-top");
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const max = document.documentElement.scrollHeight - innerHeight;
      if (bar) bar.style.transform = `scaleX(${max > 0 ? Math.min(scrollY / max, 1) : 0})`;
      if (toTop) toTop.classList.toggle("is-on", scrollY > innerHeight);
      ticking = false;
    });
  };
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll, { passive: true });
  onScroll();

  if (!hasIO) return;

  /* ---- count numbers up when a stat comes into view ---- */
  const countUp = (el) => {
    if (el.children.length) return;
    const m = el.textContent.match(/^(\D*?)(\d[\d,]*)(\D*)$/);
    if (!m) return;
    const [, pre, digits, post] = m;
    const target = Number(digits.replace(/,/g, ""));
    if (!target) return;
    const fmt = (n) => pre + (digits.includes(",") ? n.toLocaleString("en-US") : n) + post;
    const t0 = performance.now();
    const dur = 1100;
    const step = (t) => {
      const p = Math.min((t - t0) / dur, 1);
      el.textContent = fmt(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) requestAnimationFrame(step);
    };
    el.textContent = fmt(0);
    requestAnimationFrame(step);
  };

  if (reduce) return;

  /* ---- scroll reveal ----
     Each top-level block of a section rises into place; the children of grids
     and lists follow one after another. */
  const GROUPS = ".cols-2, .cols-3, .cols-4, .gallery, .people, .stats, .steps, .tags, .flow";
  const targets = new Set();
  document.querySelectorAll("main .section > .wrap > *").forEach((block) => {
    const groups = block.matches(GROUPS) ? [block] : [...block.querySelectorAll(GROUPS)];
    const outer = groups.filter((g) => !groups.some((o) => o !== g && o.contains(g)));
    if (block.matches(GROUPS)) {
      [...block.children].forEach((c, i) => { c.style.setProperty("--i", i % 6); targets.add(c); });
      return;
    }
    targets.add(block);
    outer.forEach((g) => {
      if (g.closest(".reveal-skip")) return;
      [...g.children].forEach((c, i) => { c.style.setProperty("--i", i % 6); targets.add(c); });
    });
  });
  // Tall wrappers that hold their own revealed children should not fade as a whole.
  targets.forEach((el) => {
    if ([...targets].some((o) => o !== el && el.contains(o))) targets.delete(el);
  });
  document.querySelectorAll(".share-bar").forEach((el) => targets.add(el));

  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const el = entry.target;
        io.unobserve(el);
        el.classList.add("is-in");
        el.querySelectorAll(".stat-num").forEach(countUp);
        // Once settled, drop the reveal styles so hover transitions are not delayed.
        if (el.classList.contains("reveal")) {
          setTimeout(() => { el.classList.remove("reveal"); el.style.removeProperty("--i"); }, 1500);
        }
      }
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.05 }
  );
  targets.forEach((el) => {
    if (!el.matches(".share-bar")) el.classList.add("reveal");
    io.observe(el);
  });
})();
