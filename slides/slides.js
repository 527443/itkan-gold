// Auto-playing, looping slide show.
// Space or K: pause/play. Arrows: previous/next. F: full screen.
// A deck whose play button has class "mode" shows it as an Auto / Manual switch:
// in Manual a click on the slide steps forward, and ?auto=0 starts in Manual.
(() => {
  const stage = document.getElementById("stage");
  const slides = [...document.querySelectorAll(".slide")];
  const segs = document.getElementById("segs");
  const label = document.getElementById("label");
  const count = document.getElementById("count");
  const playBtn = document.getElementById("play");
  const DEFAULT_DUR = 10;

  /* fit the 1600x900 stage to the window */
  const fit = () => {
    const s = Math.min(innerWidth / 1600, innerHeight / 900);
    document.documentElement.style.setProperty("--scale", s);
  };
  addEventListener("resize", fit);
  fit();

  /* mark what animates in on each slide, in reading order, one after another */
  const PARTS = ".kicker, .hl-mast, .hl-no, h2, .hl-dek, .byline, .pull, .t-over, .t-name, .t-tag, .t-facts, .t-right, .bullets > li, .steps > li, .formula, .stats > div, .flow, .s-media, .people > li, .card, .foot-note, .pipe-row, .pipe-core, .pipe-arrow, blockquote, .q-foot, .q-link";
  slides.forEach((slide) => {
    const parts = [...slide.querySelectorAll(PARTS)].filter((el) => !el.parentElement.closest(".card"));
    const many = parts.length > 10;
    let t = 0.15;
    parts.forEach((el) => {
      el.classList.add("a");
      // the picture arrives with the heading, not after the last bullet
      el.style.setProperty("--d", (el.matches(".s-media, .t-right") ? 0.35 : t) + "s");
      if (!el.matches(".s-media, .t-right")) t += many ? 0.11 : 0.3;
    });
    slide.style.setProperty("--dur", (Number(slide.dataset.dur) || DEFAULT_DUR) + "s");
  });

  /* one progress segment per slide */
  const fills = slides.map((_, i) => {
    const li = document.createElement("li");
    li.title = `Slide ${i + 1}`;
    li.appendChild(document.createElement("i"));
    li.addEventListener("click", () => go(i));
    segs.appendChild(li);
    return li;
  });

  let index = -1;
  let elapsed = 0;
  let last = performance.now();
  const modeSwitch = playBtn.classList.contains("mode");
  let playing = !(modeSwitch && new URLSearchParams(location.search).get("auto") === "0");

  const go = (n) => {
    const next = (n + slides.length) % slides.length;
    if (index >= 0) slides[index].classList.remove("is-active");
    index = next;
    elapsed = 0;
    const slide = slides[index];
    void slide.offsetWidth; // restart this slide's entrance animations
    slide.classList.add("is-active");
    label.textContent = slide.dataset.label || "";
    count.textContent = `${String(index + 1).padStart(2, "0")} / ${slides.length}`;
    fills.forEach((li, i) => {
      li.classList.toggle("is-done", i < index);
      li.firstChild.style.transform = "";
    });
  };

  const setPlaying = (on) => {
    playing = on;
    last = performance.now();
    stage.classList.toggle("is-paused", !on);
    if (modeSwitch) {
      playBtn.innerHTML = on ? "<i>▶</i> Auto" : "<i>❚❚</i> Manual";
      playBtn.setAttribute("aria-pressed", String(on));
      playBtn.title = on ? "Moving on by itself. Click for Manual." : "Stays put until you press › or click the slide. Click for Auto.";
      if (!on && index >= 0) fills[index].firstChild.style.transform = "";
    } else {
      playBtn.textContent = on ? "❚❚" : "▶";
      playBtn.setAttribute("aria-label", on ? "Pause" : "Play");
    }
  };

  const tick = (now) => {
    const dt = Math.min(now - last, 250); // ignore long gaps (background tab)
    last = now;
    if (playing && !document.hidden) {
      elapsed += dt / 1000;
      const dur = Number(slides[index].dataset.dur) || DEFAULT_DUR;
      fills[index].firstChild.style.transform = `scaleX(${Math.min(elapsed / dur, 1)})`;
      if (elapsed >= dur) go(index + 1);
    }
    requestAnimationFrame(tick);
  };

  document.getElementById("prev").addEventListener("click", () => go(index - 1));
  document.getElementById("next").addEventListener("click", () => go(index + 1));
  playBtn.addEventListener("click", () => setPlaying(!playing));
  document.getElementById("full").addEventListener("click", () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen?.();
  });
  addEventListener("keydown", (e) => {
    if (e.target.closest("a")) return;
    if (e.key === "ArrowRight" || e.key === "PageDown") go(index + 1);
    else if (e.key === "ArrowLeft" || e.key === "PageUp") go(index - 1);
    else if (e.key === " " || e.key.toLowerCase() === "k") { e.preventDefault(); setPlaying(!playing); }
    else if (e.key.toLowerCase() === "f") document.getElementById("full").click();
    else if (e.key === "Home") go(0);
  });

  // in Manual, a click on the slide goes forward
  if (modeSwitch) {
    document.getElementById("slides").addEventListener("click", (e) => {
      if (!playing && !e.target.closest("a, button")) go(index + 1);
    });
  }

  /* swipe on touch screens */
  let x0 = null;
  stage.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  stage.addEventListener("touchend", (e) => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 50) go(index + (dx < 0 ? 1 : -1));
    x0 = null;
  });

  // start on ?slide=N if given (1-based), otherwise the first
  const start = Number(new URLSearchParams(location.search).get("slide")) - 1;
  go(start >= 0 && start < slides.length ? start : 0);
  setPlaying(playing);
  requestAnimationFrame(tick);
})();
