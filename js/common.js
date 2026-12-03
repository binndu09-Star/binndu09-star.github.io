/* Shared: loader, cursor, contact drawer, project brief → WhatsApp / email */
(function () {
  const PHONE = "971503993175";
  const EMAIL = "binndu09@gmail.com";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- loader (once per session) ---------- */
  const loader = document.querySelector(".loader");
  if (loader) {
    const count = loader.querySelector(".loader__count");
    const bar = loader.querySelector(".loader__bar");
    let seen = false;
    try { seen = sessionStorage.getItem("bn-loaded") === "1"; } catch (e) {}
    const finish = () => {
      if (loader.classList.contains("done")) return;
      loader.classList.add("done");
      document.documentElement.classList.add("loaded");
      try { sessionStorage.setItem("bn-loaded", "1"); } catch (e) {}
      setTimeout(() => loader.remove(), 1100);
      removeEventListener("keydown", onKey);
    };
    const onKey = (e) => { if (e.key === " " || e.key === "Escape") { e.preventDefault(); finish(); } };
    if (seen || reduce) { loader.remove(); document.documentElement.classList.add("loaded"); }
    else {
      addEventListener("keydown", onKey);
      loader.addEventListener("click", finish);
      const dur = 1900, t0 = performance.now();
      const tick = (t) => {
        const p = Math.min(1, (t - t0) / dur);
        const e = 1 - Math.pow(1 - p, 3);
        const n = Math.round(e * 100);
        count.textContent = n + "%";
        bar.style.width = n + "%";
        if (p < 1 && !loader.classList.contains("done")) requestAnimationFrame(tick);
        else setTimeout(finish, 250);
      };
      requestAnimationFrame(tick);
    }
  } else document.documentElement.classList.add("loaded");

  /* ---------- custom cursor ---------- */
  const cur = document.querySelector(".cursor");
  if (cur && matchMedia("(hover:hover)").matches) {
    const label = cur.querySelector("span");
    let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y;
    addEventListener("pointermove", (e) => { x = e.clientX; y = e.clientY; }, { passive: true });
    const loop = () => {
      cx += (x - cx) * 0.22; cy += (y - cy) * 0.22;
      cur.style.transform = `translate3d(${cx}px,${cy}px,0)`;
      requestAnimationFrame(loop);
    };
    loop();
    const defaultLabel = label.textContent;
    document.addEventListener("pointerover", (e) => {
      const t = e.target.closest("[data-cursor], a, button, input, select, textarea, label");
      cur.classList.remove("is-view", "is-small");
      if (e.target.closest(".drawer__panel")) { cur.classList.add("is-small"); return; }
      if (!t) { label.textContent = defaultLabel; return; }
      if (t.dataset.cursor) { cur.classList.add("is-view"); label.textContent = t.dataset.cursor; }
      else cur.classList.add("is-small");
    });
    window.__setCursorLabel = (s) => { if (!cur.classList.contains("is-view")) label.textContent = s; };
  }

  /* ---------- contact drawer ---------- */
  const drawer = document.querySelector(".drawer");
  if (drawer) {
    const open = (e) => { if (e) e.preventDefault(); drawer.classList.add("open"); drawer.setAttribute("aria-hidden", "false");
      setTimeout(() => drawer.querySelector(".drawer__close").focus(), 400); };
    const close = () => { drawer.classList.remove("open"); drawer.setAttribute("aria-hidden", "true"); };
    document.querySelectorAll("[data-open-contact]").forEach((b) => b.addEventListener("click", open));
    drawer.querySelector(".drawer__scrim").addEventListener("click", close);
    drawer.querySelector(".drawer__close").addEventListener("click", close);
    addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
    if (location.hash === "#contact") open();
    // stop canvas drag from starting inside the drawer
    drawer.addEventListener("pointerdown", (e) => e.stopPropagation());
    drawer.addEventListener("wheel", (e) => e.stopPropagation(), { passive: true });
  }

  /* ---------- brief form ---------- */
  document.querySelectorAll("form.brief").forEach((f) => {
    const compose = () => {
      const d = new FormData(f);
      return [
        "Hi Binndu, I'd like a " + (d.get("type") || "website") + " for $50.",
        d.get("name") ? "Name: " + d.get("name") : "",
        d.get("business") ? "Business: " + d.get("business") : "",
        d.get("details") ? "Details: " + d.get("details") : "",
      ].filter(Boolean).join("\n");
    };
    f.addEventListener("submit", (e) => {
      e.preventDefault();
      const via = (e.submitter && e.submitter.value) || "whatsapp";
      const msg = compose();
      if (via === "email") {
        location.href = `mailto:${EMAIL}?subject=${encodeURIComponent("New project — $50 website / app")}&body=${encodeURIComponent(msg)}`;
      } else {
        window.open(`https://wa.me/${PHONE}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
      }
    });
  });

  /* ---------- year ---------- */
  document.querySelectorAll("[data-year]").forEach((n) => (n.textContent = new Date().getFullYear()));
})();
