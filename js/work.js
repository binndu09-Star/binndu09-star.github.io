/* Work page — reveals, sticky project scenes, section switcher */
(function () {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // reveal on enter
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.15 });
  document.querySelectorAll(".reveal").forEach((n) => io.observe(n));

  // play videos only while visible
  const vio = new IntersectionObserver((es) => es.forEach((e) => {
    const v = e.target;
    if (e.isIntersecting) { const p = v.play(); if (p) p.catch(() => {}); } else v.pause();
  }), { threshold: 0.2 });
  document.querySelectorAll("main video").forEach((v) => vio.observe(v));

  // browser frame opens the live site
  document.querySelectorAll(".scene").forEach((s) => {
    const link = s.querySelector(".scene__link");
    s.querySelector(".browser").addEventListener("click", () => window.open(link.href, "_blank", "noopener"));
  });

  const scenes = [...document.querySelectorAll("[data-scene]")].map((el) => ({
    el, browser: el.querySelector(".browser"), meta: el.querySelector(".scene__meta"), num: el.querySelector(".scene__bgnum"),
  }));
  const photo = document.querySelector("[data-parallax]");
  const links = [...document.querySelectorAll(".switcher a")];
  const secs = links.map((a) => document.getElementById(a.dataset.sec));

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = (t) => 1 - Math.pow(1 - t, 3);

  function update() {
    const vh = innerHeight;
    for (const s of scenes) {
      const r = s.el.getBoundingClientRect();
      const total = r.height - vh;
      const p = clamp(-r.top / total, 0, 1);          // 0..1 through the pinned scene
      const enter = ease(clamp((vh - r.top) / vh, 0, 1)); // approach
      const scale = reduce ? 1 : 0.62 + 0.38 * ease(clamp(p * 2.2, 0, 1)) * 1 + (1 - enter) * -0.05;
      const lift = reduce ? 0 : (1 - enter) * 120 - p * 40;
      const rot = reduce ? 0 : (1 - ease(clamp(p * 2.2, 0, 1))) * 8;
      s.browser.style.transform = `translate3d(0,${lift}px,0) perspective(1400px) rotateX(${rot}deg) scale(${scale})`;
      const mOp = clamp(1 - Math.abs(p - 0.5) * 2.4 + 0.5, 0, 1);
      s.meta.style.opacity = enter < 0.6 ? enter : mOp;
      s.meta.style.transform = `translate3d(0,${(0.5 - p) * 60}px,0)`;
      if (s.num) s.num.style.transform = `translate3d(${-p * 12}vw,0,0)`;
    }
    if (photo && !reduce) {
      const r = photo.parentElement.getBoundingClientRect();
      photo.style.transform = `translate3d(0,${clamp(r.top / vh, -1, 1) * -40 - 40}px,0)`;
    }
    // switcher state
    let active = -1;
    secs.forEach((s, i) => { if (s && s.getBoundingClientRect().top < vh * 0.5) active = i; });
    links.forEach((a, i) => a.classList.toggle("active", i === active));
  }
  let ticking = false;
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { update(); ticking = false; }); } }, { passive: true });
  addEventListener("resize", update);
  update();
})();
