/* Playground — an endless, draggable wall of work. */
(function () {
  const canvas = document.querySelector(".canvas");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const V = "assets/video/", I = "assets/img/";
  const ITEMS = [
    { kind: "web",   video: V + "vastu-tile.mp4",     poster: I + "vastu-poster.jpg",  title: "Vastuwalaa.com",     tag: "Website", href: "work.html#vastuwalaa" },
    { kind: "photo", img: I + "binndu.jpg",            title: "Binndu",             tag: "Maker",   href: "work.html#about" },
    { kind: "app",   video: V + "auramove-tile.mp4",  poster: I + "auramove-poster.jpg", title: "Aura Move",       tag: "App",     href: "work.html#auramove" },
    { kind: "text",  html: '<span class="mono">Website or app</span><span class="big">$50</span><span class="mono">Flat. No surprises.</span>', title: "The price", tag: "Offer", contact: true },
    { kind: "web",   video: V + "numero-tile.mp4",    poster: I + "numero-poster.jpg", title: "Numerologywalaa.com", tag: "Website", href: "work.html#numerologywalaa" },
    { kind: "app",   video: V + "bulletboy-tile.mp4", poster: I + "bulletboy-poster.jpg", title: "Bullet Boy",     tag: "App",     href: "work.html#bulletboy" },
    { kind: "dark",  html: '<span class="mono">Timeline</span><span class="mid">First draft<br><em>in 3 days.</em></span><span class="mono">Then we refine</span>', title: "The promise", tag: "Offer", contact: true },
    { kind: "web",   img: I + "vastu-interior.jpg",   title: "Vastuwalaa.com",     tag: "Home tour", href: "work.html#vastuwalaa" },
    { kind: "face",  img: I + "binndu-face.jpg",      title: "Hello",              tag: "Say hi", contact: true },
    { kind: "web",   img: I + "numero-calc.jpg",      title: "Numerologywalaa.com", tag: "Lo Shu grid", href: "work.html#numerologywalaa" },
    { kind: "text",  html: '<span class="mono">WhatsApp</span><span class="mid">+971 50<br>399 3175</span><span class="mono">Tap to message</span>', title: "Talk now", tag: "Contact", wa: true },
    { kind: "app",   img: I + "auramove-still.jpg",   title: "Aura Move",          tag: "AI coach", href: "work.html#auramove" },
    { kind: "app",   img: I + "bulletboy-still.jpg",  title: "Bullet Boy",         tag: "Rewards", href: "work.html#bulletboy" },
  ];

  let cw, ch, cols, rows, PW, PH, tiles = [];
  let ox = 0, oy = 0, vx = 0, vy = 0;

  const size = (kind) => {
    switch (kind) {
      case "web":   { const w = cw * 0.82; return [w, w * 0.625]; }
      case "app":   { const w = cw * 0.46; return [w, w * 1.9]; }
      case "photo": { const w = cw * 0.6;  return [w, w * 1.33]; }
      case "face":  { const w = cw * 0.5;  return [w, w]; }
      default:      { const w = cw * 0.62; return [w, w * 1.05]; }
    }
  };
  const rand = (s) => { const x = Math.sin(s * 9301 + 49297) * 233280; return x - Math.floor(x); };

  function build() {
    canvas.innerHTML = "";
    tiles = [];
    const vw = innerWidth, vh = innerHeight;
    cw = vw < 640 ? 230 : vw < 1100 ? 300 : 370;
    ch = cw * 1.28;
    cols = Math.ceil(vw / cw) + 2;
    rows = Math.ceil(vh / ch) + 2;
    PW = cols * cw; PH = rows * ch;
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      const it = ITEMS[(i * 5 + j * 3 + (i >> 1)) % ITEMS.length];
      const [w, h] = size(it.kind);
      const s = i * 31 + j * 17;
      const bx = i * cw + (cw - w) * (0.15 + rand(s) * 0.7);
      const by = j * ch + (i % 2 ? ch * 0.45 : 0) + (ch - h - 30) * (0.1 + rand(s + 3) * 0.6);
      const el = document.createElement(it.href ? "a" : "button");
      el.className = "tile tile--" + (it.kind === "text" ? "text" : it.kind === "dark" ? "text tile--dark" : it.kind === "face" || it.kind === "photo" ? "photo" : it.kind);
      if (it.href) { el.href = it.href; el.setAttribute("draggable", "false"); }
      if (it.wa) el.dataset.wa = "1";
      if (it.contact) el.dataset.contact = "1";
      el.setAttribute("aria-label", it.title + " — " + it.tag);
      el.dataset.cursor = it.href ? "View" : it.wa ? "Chat" : "Start";
      el.style.width = w + "px";
      let media = "";
      if (it.video) media = `<video muted loop playsinline preload="none" poster="${it.poster}" src="${it.video}"></video>`;
      else if (it.img) media = `<img src="${it.img}" alt="" loading="lazy" decoding="async" draggable="false">`;
      else media = it.html;
      el.innerHTML = `<div class="tile__media" style="height:${h}px">${media}</div>
        <div class="tile__cap mono"><b>${it.title}</b><span>${it.tag}</span></div>`;
      el.style.opacity = "0";
      canvas.appendChild(el);
      tiles.push({ el, bx, by, w, h, video: el.querySelector("video"), playing: false });
    }
    place();
    // staggered entrance
    const go = () => tiles.forEach((t, k) => {
      t.el.animate([{ opacity: 0, filter: "blur(8px)" }, { opacity: 1, filter: "blur(0)" }],
        { duration: reduce ? 0 : 900, delay: reduce ? 0 : 40 * (k % 14), fill: "forwards", easing: "cubic-bezier(.2,.7,.1,1)" });
    });
    if (document.documentElement.classList.contains("loaded")) go();
    else { const mo = new MutationObserver(() => { if (document.documentElement.classList.contains("loaded")) { mo.disconnect(); go(); } }); mo.observe(document.documentElement, { attributes: true }); }
  }

  const mod = (a, n) => ((a % n) + n) % n;
  function place() {
    const vw = innerWidth, vh = innerHeight;
    for (const t of tiles) {
      const x = mod(t.bx + ox, PW) - cw;
      const y = mod(t.by + oy, PH) - ch;
      t.x = x; t.y = y;
      t.el.style.transform = `translate3d(${x}px,${y}px,0)`;
    }
  }

  // play only what is on screen
  function manageVideos() {
    const vw = innerWidth, vh = innerHeight;
    for (const t of tiles) {
      if (!t.video) continue;
      const vis = t.x + t.w > -50 && t.x < vw + 50 && t.y + t.h > -50 && t.y < vh + 50;
      if (vis && !t.playing) { t.playing = true; const p = t.video.play(); if (p) p.catch(() => {}); }
      else if (!vis && t.playing) { t.playing = false; t.video.pause(); }
    }
  }
  setInterval(manageVideos, 250);

  /* ---------- drag + inertia ---------- */
  let down = false, lx = 0, ly = 0, moved = 0, lastT = 0, idle = 0;
  addEventListener("pointerdown", (e) => {
    if (e.target.closest(".pg-bar, .hdr, .drawer, .pg-title a")) return;
    down = true; moved = 0; lx = e.clientX; ly = e.clientY; vx = vy = 0; lastT = performance.now();
    document.body.classList.add("dragging");
  });
  addEventListener("pointermove", (e) => {
    if (!down) return;
    const dx = e.clientX - lx, dy = e.clientY - ly, now = performance.now(), dt = Math.max(1, now - lastT);
    ox += dx; oy += dy; moved += Math.abs(dx) + Math.abs(dy);
    vx = dx / dt * 16; vy = dy / dt * 16;
    lx = e.clientX; ly = e.clientY; lastT = now; idle = 0;
  });
  const up = () => { down = false; document.body.classList.remove("dragging"); };
  addEventListener("pointerup", up); addEventListener("pointercancel", up);
  addEventListener("wheel", (e) => { if (e.target.closest(".drawer")) return; vx -= e.deltaX * 0.35; vy -= e.deltaY * 0.35; idle = 0; }, { passive: true });
  addEventListener("keydown", (e) => {
    const k = { ArrowLeft: [40, 0], ArrowRight: [-40, 0], ArrowUp: [0, 40], ArrowDown: [0, -40] }[e.key];
    if (k && !document.querySelector(".drawer.open")) { vx += k[0] * 0.5; vy += k[1] * 0.5; idle = 0; }
  });

  // click (not drag) on a tile
  canvas.addEventListener("click", (e) => {
    const t = e.target.closest(".tile");
    if (!t) return;
    if (moved > 8) { e.preventDefault(); return; }
    if (t.dataset.wa) { e.preventDefault(); window.open("https://wa.me/971503993175?text=" + encodeURIComponent("Hi Binndu, I'd like a website / app for $50."), "_blank", "noopener"); }
    else if (t.dataset.contact) { e.preventDefault(); document.querySelector("[data-open-contact]").click(); }
  });

  // hover dimming
  canvas.addEventListener("pointerover", (e) => {
    const t = e.target.closest(".tile");
    canvas.querySelectorAll(".tile.is-hover").forEach((n) => n !== t && n.classList.remove("is-hover"));
    if (t && !down) { t.classList.add("is-hover"); canvas.classList.add("has-hover"); }
    else canvas.classList.remove("has-hover");
  });
  canvas.addEventListener("pointerleave", () => { canvas.classList.remove("has-hover"); canvas.querySelectorAll(".is-hover").forEach((n) => n.classList.remove("is-hover")); });

  function frame() {
    if (!down) {
      ox += vx; oy += vy; vx *= 0.92; vy *= 0.92;
      idle++;
      if (!reduce && idle > 120 && !document.querySelector(".drawer.open")) { ox -= 0.35; oy -= 0.18; }
    }
    place();
    requestAnimationFrame(frame);
  }

  let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(build, 200); });
  build();
  requestAnimationFrame(frame);
})();
