/* Playground: rotating giant headline, a honeybee that follows you, pollen to feed it. */
(function () {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------------- headline ---------------- */
  const SETS = [
    ["Welcome to", "my website", "playground"],
    ["Websites", "& apps for", "$50 only"],
    ["First draft", "in just", "3 days"],
    ["Always", "building", "something"],
    ["Your idea,", "live on", "the web"],
  ];
  const split = (ln, text) => {
    ln.setAttribute("aria-label", text);
    ln.innerHTML = [...text].map((c) => `<span class="ch" aria-hidden="true">${c === " " ? "&nbsp;" : c}</span>`).join("");
    return [...ln.children];
  };
  // fit each line to the screen width (phones only)
  function fitLines(lines) {
    if (innerWidth >= 700) { lines.forEach((ln) => (ln.style.fontSize = "")); return []; }
    const avail = innerWidth - 30;
    return lines.map((ln) => {
      ln.style.fontSize = "100px";
      let w = 0; for (const c of ln.children) w += c.getBoundingClientRect().width;
      const size = avail / (Math.max(1, w) / 100 + 0.1); // + side padding of the line
      ln.style.fontSize = size + "px";
      return size;
    });
  }
  const isPhone = () => innerWidth < 700;
  // phones: one word per line (short words share a line) so the headline fills the screen
  function phoneLines(lines) {
    const out = [];
    for (const w of lines.join(" ").split(/\s+/)) {
      const last = out[out.length - 1];
      if (last !== undefined && last.length < 4) out[out.length - 1] = last + " " + w; else out.push(w);
    }
    if (out.length > 1 && out[out.length - 1].length < 4) out[out.length - 2] += " " + out.pop();
    return out;
  }
  const hero = document.querySelector("[data-headline]:not([data-headline='outro'])");
  const intro = document.querySelector(".hero__intro"), hint = document.querySelector(".hero__hint");
  let heroLines = [];
  function setHero(lines) {
    const ls = isPhone() ? phoneLines(lines) : lines;
    hero.setAttribute("aria-label", lines.join(" "));
    hero.innerHTML = ls.map(() => '<span class="ln"></span>').join("");
    heroLines = [...hero.children];
    heroLines.forEach((ln, i) => split(ln, ls[i]));
    fitHero();
  }
  function fitHero() {
    const sizes = fitLines(heroLines);
    if (!sizes.length) return;
    // then shrink everything together if the stack is taller than the space left on screen
    const top = intro.getBoundingClientRect().bottom + scrollY + 12;
    const budget = innerHeight - top - hint.offsetHeight - 40;
    const total = sizes.reduce((h, z) => h + z * 0.9, 0);
    const k = Math.min(1, budget / total);
    heroLines.forEach((ln, i) => (ln.style.fontSize = sizes[i] * k + "px"));
  }
  let setIdx = 0, busy = false;
  setHero(SETS[0]);

  function riseIn(chars, delay = 0) {
    if (reduce) return;
    chars.forEach((c, k) => c.animate(
      [{ transform: "translateY(105%)" }, { transform: "translateY(0)" }],
      { duration: 700, delay: delay + k * 22, easing: "cubic-bezier(.2,.75,.1,1)", fill: "backwards" }));
  }
  heroLines.forEach((ln, i) => riseIn([...ln.children], 150 + i * 90));

  function nextHeadline() {
    if (busy) return;
    busy = true;
    setIdx = (setIdx + 1) % SETS.length;
    const outs = [];
    heroLines.forEach((ln, i) => [...ln.children].forEach((c, k) => {
      outs.push(c.animate([{ transform: "translateY(0)" }, { transform: "translateY(-105%)" }],
        { duration: reduce ? 0 : 380, delay: reduce ? 0 : i * 60 + k * 14, easing: "cubic-bezier(.6,0,.8,.2)", fill: "forwards" }).finished);
    }));
    Promise.all(outs).then(() => {
      setHero(SETS[setIdx]);
      heroLines.forEach((ln, i) => riseIn([...ln.children], i * 70));
      if (setIdx === SETS.length - 1) guideToWork();
      setTimeout(() => (busy = false), 500);
    });
  }

  // outro headline rises when it scrolls in
  const outro = document.querySelector("[data-headline='outro']");
  const outroLines = [...outro.querySelectorAll(".ln")];
  outroLines.forEach((ln) => split(ln, ln.textContent));
  fitLines(outroLines);
  document.fonts && document.fonts.ready.then(() => { fitHero(); fitLines(outroLines); });
  let lastW = innerWidth;
  addEventListener("resize", () => {
    // phones fire resize when the address bar hides; only rebuild when the width really changes
    if (innerWidth !== lastW) { lastW = innerWidth; if (!busy) setHero(SETS[setIdx]); }
    else fitHero();
    fitLines(outroLines);
  });
  new IntersectionObserver((es, o) => es.forEach((e) => {
    if (e.isIntersecting) { outroLines.forEach((ln, i) => riseIn([...ln.children], i * 110)); o.disconnect(); }
  }), { threshold: 0.35 }).observe(outro);

  /* ---------------- the bee ---------------- */
  const bee = document.querySelector(".bee");
  const body = bee.querySelector(".bee__body");
  const shadow = document.querySelector(".bee-shadow");
  const bubble = document.querySelector(".bubble");

  let bx = innerWidth * 0.62, by = innerHeight * 0.58, vx = 0, vy = 0;
  let mx = bx, my = by, hasMouse = false, lastMove = 0;
  let face = 1, t = 0, guide = null;
  // last headline ("Your idea, live on the web"): the bee shows the way to the work
  function guideToWork() {
    const el = document.querySelector(".work-tab");
    if (!el) return;
    guide = { el, until: performance.now() + 5200 };
    el.classList.add("nudge");
    setTimeout(() => el.classList.remove("nudge"), 5200);
    say("Look at my work! →", 5000);
  }
  const pollen = []; // {el, x, y} in page coordinates

  addEventListener("pointermove", (e) => {
    if (e.pointerType === "mouse") { hasMouse = true; mx = e.clientX; my = e.clientY; lastMove = performance.now(); }
  }, { passive: true });

  const IDLE = [
    "Websites for $50!",
    "First draft in 3 days",
    "Need a website? Buzz Binndu",
    "I hum while Binndu codes",
    "Psst… scroll down",
    "Pollen = pixels",
    "Apps too, not just websites",
    "Click for snacks, please",
  ];
  const YUM = ["Yum! Thank you", "Mmm, pollen", "More please!", "Best client ever", "That was tasty"];
  let bubbleTimer = 0, idleIdx = 0;
  function say(text, ms = 2200) {
    bubble.textContent = text;
    bubble.classList.add("on");
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(() => bubble.classList.remove("on"), ms);
  }
  setTimeout(() => say("Hi! I'm Binndu's bee"), 1400);
  setInterval(() => { if (!bubble.classList.contains("on") && !pollen.length) say(IDLE[idleIdx++ % IDLE.length]); }, 6500);

  // feed the bee: click the hero (or anywhere that isn't a link/button)
  addEventListener("click", (e) => {
    if (e.target.closest("a, button")) return;
    if (e.target.closest(".hero")) nextHeadline();
    const el = document.createElement("span");
    el.className = "pollen";
    const x = e.pageX, y = e.pageY;
    el.style.left = x + "px"; el.style.top = y + "px";
    document.body.appendChild(el);
    pollen.push({ el, x, y });
    if (pollen.length > 6) { const p = pollen.shift(); p.el.remove(); }
  });

  // gallery items: the bee comments
  document.querySelectorAll("[data-say]").forEach((a) => a.addEventListener("pointerenter", () => say(a.dataset.say, 2400)));

  function beeFrame(now) {
    t += 1 / 60;
    let tx, ty;
    if (guide && now < guide.until) {
      const r = guide.el.getBoundingClientRect();
      tx = r.left + r.width / 2 - 10; ty = r.bottom + 46;
    } else if (pollen.length) {
      const p = pollen[0];
      tx = p.x - scrollX; ty = p.y - scrollY - 18;
      if (Math.hypot(tx - bx, ty - by) < 22) {
        p.el.classList.add("eaten");
        setTimeout(() => p.el.remove(), 300);
        pollen.shift();
        say(YUM[Math.floor(Math.random() * YUM.length)], 1500);
      }
    } else if (hasMouse && now - lastMove < 6000) {
      tx = mx + 60; ty = my - 44;
    } else {
      // wander when there's no mouse to follow
      tx = innerWidth * (0.5 + 0.32 * Math.sin(t * 0.35)) ;
      ty = innerHeight * (0.55 + 0.18 * Math.sin(t * 0.61 + 1));
    }
    const k = pollen.length ? 0.012 : 0.02;
    vx += (tx - bx) * k; vy += (ty - by) * k;
    vx *= 0.86; vy *= 0.86;
    if (reduce) { bx = tx; by = ty; } else { bx += vx; by += vy; }
    const bob = reduce ? 0 : Math.sin(t * 5) * 4;
    if (Math.abs(vx) > 0.6) face = vx > 0 ? -1 : 1;
    const tilt = Math.max(-18, Math.min(18, vy * 1.6));
    bee.style.transform = `translate3d(${bx}px,${by + bob}px,0)`;
    body.style.transform = `scaleX(${face}) rotate(${tilt * face * -1}deg)`;
    shadow.style.transform = `translate3d(${bx}px,${by + 70}px,0) scale(${1 - bob / 30})`;
    const bw = bubble.offsetWidth / 2 + 10; bubble.style.left = Math.min(innerWidth - bw, Math.max(bw, bx)) + "px"; bubble.style.top = by + 54 + "px";
    bubble.style.transform = bubble.classList.contains("on") ? "translate(-50%,0) scale(1)" : "translate(-50%,0) scale(.6)";
    requestAnimationFrame(beeFrame);
  }
  requestAnimationFrame(beeFrame);

  /* ---------------- gallery ---------------- */
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) e.target.classList.add("in");
    const v = e.target.querySelector && e.target.querySelector("video");
    if (v) { if (e.isIntersecting) { const p = v.play(); if (p) p.catch(() => {}); } else v.pause(); }
  }), { threshold: 0.12 });
  document.querySelectorAll(".rv").forEach((n) => io.observe(n));

  const items = [...document.querySelectorAll("[data-speed]")];
  function parallax() {
    if (!reduce && innerWidth > 900) {
      const mid = innerHeight / 2;
      for (const it of items) {
        const r = it.getBoundingClientRect();
        const d = (r.top + r.height / 2 - mid) * parseFloat(it.dataset.speed);
        it.style.translate = `0 ${d.toFixed(1)}px`;
      }
    }
    requestAnimationFrame(parallax);
  }
  requestAnimationFrame(parallax);

  document.querySelectorAll("[data-year]").forEach((n) => (n.textContent = new Date().getFullYear()));
})();
