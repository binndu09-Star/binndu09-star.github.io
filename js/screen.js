/* Work page: boot sequence, channel routing (#/, #/websites, #/apps, #/p/slug, #/contact) */
(function () {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const WA = "971503993175", EMAIL = "binndu09@gmail.com";
  const V = "assets/video/", I = "assets/img/";

  const WORK = [
    { slug: "vastuwalaa", group: "websites", name: "Vastuwalaa", kind: "Website", year: "2026", url: "https://vastuwalaa.com", host: "vastuwalaa.com",
      video: V + "vastu-scroll.mp4", poster: I + "vastu-poster.jpg",
      client: "Vastuwalaa", role: "Design & build", platform: "Web · mobile-ready",
      statement: "A Vastu consultant needed a site that feels like stepping inside a home. As you scroll, you walk through it room by room, and a compass shows what each direction means. A free calculator and a simple enquiry form turn visitors into clients.",
      feats: ["Cinematic scroll-through house tour", "Free Vastu direction calculator", "Blog with search-friendly articles", "Enquiry form and WhatsApp button", "Fast on phones", "Live on its own domain"] },
    { slug: "numerologywalaa", group: "websites", name: "Numerologywalaa", kind: "Website", year: "2026", url: "https://numerologywalaa.com", host: "numerologywalaa.com",
      video: V + "numero-scroll.mp4", poster: I + "numero-poster.jpg",
      client: "Numerologywalaa", role: "Design & build", platform: "Web · mobile-ready",
      statement: "A numerology practice wanted to look premium and personal. The site opens on a copper Lo Shu grid that comes alive as you scroll. Built-in birth-date and name-number calculators give visitors a reason to stay and get in touch.",
      feats: ["Cinematic Lo Shu grid intro", "Birth-date & name-number calculators", "Consultation and service pages", "Blog and FAQs", "WhatsApp enquiries", "Live on its own domain"] },
    { slug: "auramove", group: "apps", name: "Aura Move", kind: "Mobile app", year: "2026", tall: true,
      video: V + "auramove.mp4", poster: I + "auramove-poster.jpg",
      shots: [[I + "auramove-foodlog.jpg", "Food log filled in by voice"], [I + "auramove-summary.jpg", "Day summary: calories, protein, fibre, water"], [I + "auramove-coach.jpg", "AI coach feedback"]],
      client: "Aura Move", role: "Design & build", platform: "Mobile app",
      statement: "A health and nutrition companion that's easy to talk to. You say what you ate and it does the counting. It also tracks water, steps and workouts, checks in on your mood, and opens with a daily motivation from an AI coach.",
      feats: ["Voice meal logging", "AI coach & daily motivation", "Water, steps & workouts", "Mood check-ins", "Calories, protein & fibre", "Friendly, colourful design"] },
    { slug: "bulletboy", group: "apps", name: "Bullet Boy", kind: "Mobile app", year: "2026", tall: true,
      video: V + "bulletboy.mp4?v=2", poster: I + "bulletboy-poster.jpg?v=2",
      shots: [[I + "bulletboy-home.jpg", "Home: points, level and streak"], [I + "bulletboy-tasks.jpg", "Daily tasks that earn points"], [I + "bulletboy-badges.jpg", "Badges for good habits"]],
      client: "Bullet Boy", role: "Design & build", platform: "Mobile app",
      statement: "A points-and-rewards app that makes progress feel like a game. Users finish tasks to earn points, watch their level grow, then spend points on rewards. Requests and history are all tracked in one place.",
      feats: ["Points wallet & levels", "Earn points for tasks", "Spend points on rewards", "Requests & approvals", "History of every point", "Bright, playful look"] },
  ];

  const crt = document.querySelector(".crt");
  const scroller = document.querySelector("[data-scroll]");
  const views = [...document.querySelectorAll("[data-v]")];
  const bar = document.querySelector(".bar");
  const left = document.querySelector("[data-left]");
  const detail = document.querySelector("[data-detail]");

  /* ---------- rows ---------- */
  document.querySelectorAll("[data-rows]").forEach((ul) => {
    ul.innerHTML = WORK.filter((w) => w.group === ul.dataset.rows).map((w) =>
      `<li class="row"><a href="#/p/${w.slug}" data-preview="${w.slug}" data-big>
         <span class="row__name">${w.name}</span>
         <span class="row__meta">${w.kind}<small>${w.year}</small></span></a></li>`).join("");
  });

  /* ---------- hover preview ---------- */
  const prev = document.querySelector(".preview");
  const pv = prev.querySelector("video");
  let px = 0, py = 0, cx = 0, cy = 0;
  addEventListener("pointermove", (e) => { px = e.clientX; py = e.clientY; }, { passive: true });
  document.addEventListener("pointerover", (e) => {
    const a = e.target.closest("[data-preview]");
    if (!a) { if (!e.target.closest(".preview")) { prev.classList.remove("on"); pv.pause(); } return; }
    const w = WORK.find((x) => x.slug === a.dataset.preview);
    if (pv.dataset.src !== w.video) { pv.dataset.src = w.video; pv.src = w.video; pv.poster = w.poster; }
    prev.classList.toggle("tall", !!w.tall);
    prev.classList.add("on");
    const p = pv.play(); if (p) p.catch(() => {});
  });

  /* ---------- cursor ---------- */
  const cur = document.querySelector(".cur");
  (function loop() {
    cx += (px - cx) * 0.25; cy += (py - cy) * 0.25;
    cur.style.transform = `translate3d(${cx}px,${cy}px,0)`;
    prev.style.left = cx + 60 + "px"; prev.style.top = cy + "px";
    requestAnimationFrame(loop);
  })();
  document.addEventListener("pointerover", (e) => cur.classList.toggle("big", !!e.target.closest("[data-big], .btn, .term a")));

  /* ---------- detail ---------- */
  function renderDetail(w) {
    const idx = WORK.indexOf(w), next = WORK[(idx + 1) % WORK.length];
    const media = w.tall
      ? `<div class="phones"><figure><div class="handset"><video muted loop playsinline autoplay preload="auto" poster="${w.poster}" src="${w.video}"></video></div><figcaption>Walkthrough</figcaption></figure>${w.shots.map(([src, cap]) => `<figure><div class="handset"><img src="${src}" alt="${w.name}: ${cap}" loading="lazy"></div><figcaption>${cap}</figcaption></figure>`).join("")}</div>`
      : `<div class="frame"><div class="frame__bar"><i></i><i></i><i></i><span>${w.host}</span></div><video muted loop playsinline autoplay preload="auto" poster="${w.poster}" src="${w.video}"></video></div>`;
    const words = w.statement.split(" ").map((x) => `<span class="w">${x}</span>`).join(" ");
    detail.innerHTML = `
      <header class="d-hero"><span class="kind">${w.kind} · ${w.year}</span><h1>${w.name}</h1></header>
      <div class="d-body">
        <div class="meta">
          <div><small>Client</small>${w.client}</div><div><small>Year</small>${w.year}</div>
          <div><small>Role</small>${w.role}</div><div><small>Platform</small>${w.platform}</div>
        </div>
        <p class="statement">${words}</p>
        <h2 class="d-h">${w.tall ? "Inside the app" : "Scroll through the site"}</h2>
        ${media}
        <ul class="feats">${w.feats.map((f, i) => `<li><b>0${i + 1}</b>${f}</li>`).join("")}</ul>
        <div class="d-cta">
          ${w.url ? `<a class="btn fill" href="${w.url}" target="_blank" rel="noopener">Visit ${w.host} ↗</a>` : ""}
          <a class="btn${w.url ? "" : " fill"}" href="#/contact">I want one like this · $50</a>
          <a class="btn" href="#/${w.group}">← Back to the ${w.group}</a>
        </div>
        <a class="next" href="#/p/${next.slug}" data-big><small>Next · ${next.kind}</small><strong>${next.name} →</strong></a>
      </div>`;
  }

  // light up words as they scroll into view
  function litWords() {
    const ws = detail.querySelectorAll(".statement .w");
    if (!ws.length) return;
    const line = scroller.getBoundingClientRect().top + scroller.clientHeight * 0.78;
    ws.forEach((w) => w.classList.toggle("lit", reduce || w.getBoundingClientRect().top < line));
  }
  /* ---------- scrolling inside the TV: visible bar, arrow button, keyboard ---------- */
  const rail = document.querySelector(".rail"), thumb = rail.querySelector(".rail__thumb");
  const down = document.querySelector(".scroll-down");
  function syncScroll() {
    const max = scroller.scrollHeight - scroller.clientHeight;
    const canScroll = max > 8;
    rail.classList.toggle("on", canScroll);
    down.classList.toggle("on", canScroll && scroller.scrollTop < max - 20);
    if (!canScroll) return;
    const h = rail.clientHeight, th = Math.max(40, h * scroller.clientHeight / scroller.scrollHeight);
    thumb.style.height = th + "px";
    thumb.style.transform = `translateY(${(h - th) * (scroller.scrollTop / max)}px)`;
  }
  scroller.addEventListener("scroll", () => {
    litWords();
    bar.classList.toggle("solid", scroller.scrollTop > 40);
    syncScroll();
  }, { passive: true });
  addEventListener("resize", syncScroll);
  const ro = new ResizeObserver(syncScroll); views.forEach((v) => ro.observe(v));
  setInterval(syncScroll, 1000); // content (videos/images) can change height after load
  down.addEventListener("click", () => scroller.scrollBy({ top: scroller.clientHeight * 0.8, behavior: "smooth" }));
  // drag the thumb or click the track
  let drag = null;
  thumb.addEventListener("pointerdown", (e) => { drag = { y: e.clientY, top: scroller.scrollTop }; thumb.setPointerCapture(e.pointerId); e.preventDefault(); });
  thumb.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const max = scroller.scrollHeight - scroller.clientHeight, track = rail.clientHeight - thumb.offsetHeight;
    scroller.scrollTop = drag.top + (e.clientY - drag.y) * (max / Math.max(1, track));
  });
  thumb.addEventListener("pointerup", () => (drag = null));
  rail.addEventListener("click", (e) => {
    if (e.target === thumb) return;
    const r = rail.getBoundingClientRect();
    scroller.scrollTo({ top: ((e.clientY - r.top) / r.height) * (scroller.scrollHeight - scroller.clientHeight), behavior: "smooth" });
  });
  addEventListener("keydown", (e) => {
    if (document.querySelector(".boot") || e.target.closest("input, textarea, select")) return;
    const step = { ArrowDown: 80, ArrowUp: -80, PageDown: scroller.clientHeight * 0.85, PageUp: -scroller.clientHeight * 0.85, " ": scroller.clientHeight * 0.85 }[e.key];
    if (step !== undefined) { e.preventDefault(); scroller.scrollBy({ top: e.shiftKey && e.key === " " ? -step : step, behavior: "smooth" }); }
    else if (e.key === "End") scroller.scrollTo({ top: scroller.scrollHeight, behavior: "smooth" });
    else if (e.key === "Home") scroller.scrollTo({ top: 0, behavior: "smooth" });
  });

  /* ---------- routing ---------- */
  function route() {
    const h = location.hash.replace(/^#\/?/, "");
    let v = "home", w = null;
    if (h === "projects") v = "websites"; // old links
    else if (h === "websites" || h === "apps" || h === "contact") v = h;
    else if (h.startsWith("p/")) { w = WORK.find((x) => x.slug === h.slice(2)); if (w) v = "detail"; }
    const show = () => {
      if (w) renderDetail(w);
      views.forEach((s) => s.classList.toggle("active", s.dataset.v === v));
      crt.dataset.view = v;
      scroller.scrollTop = 0;
      bar.classList.remove("solid");
      document.querySelectorAll("[data-nav]").forEach((a) => a.classList.toggle("on", a.dataset.nav === v || (w && a.dataset.nav === w.group)));
      if (v === "home") { left.textContent = "← Playground"; left.href = "index.html"; }
      else if (v === "detail") { left.textContent = "← Back to the " + w.group; left.href = "#/" + w.group; }
      else { left.textContent = "Home"; left.href = "#/"; }
      document.title = (v === "home" ? "Work" : v === "detail" ? w.name : v[0].toUpperCase() + v.slice(1)) + " — Binndu · Websites & Apps";
      prev.classList.remove("on");
      setTimeout(() => { litWords(); syncScroll(); }, 50);
    };
    if (reduce || !crt.dataset.ready) { show(); crt.dataset.ready = "1"; return; }
    crt.classList.remove("switching"); void crt.offsetWidth; crt.classList.add("switching");
    setTimeout(show, 230);
    setTimeout(() => crt.classList.remove("switching"), 600);
  }
  addEventListener("hashchange", route);
  route();

  // spin the little nav icons
  const icons = [...document.querySelectorAll(".bar__mid span")];
  let rot = 0; setInterval(() => { rot += 90; icons.forEach((s, i) => (s.style.transform = `rotate(${i % 2 ? -rot : rot}deg)`)); }, 2400);

  /* ---------- boot ---------- */
  const boot = document.querySelector(".boot");
  let booted = false;
  try { booted = sessionStorage.getItem("bn-boot") === "1"; } catch (e) {}
  const endBoot = () => {
    if (boot.classList.contains("gone")) return;
    boot.classList.add("gone");
    try { sessionStorage.setItem("bn-boot", "1"); } catch (e) {}
    setTimeout(() => boot.remove(), 700);
  };
  if (booted || reduce) boot.remove();
  else {
    const L = [
      ["BINNDU BOOT SEQUENCE v1.0", ""],
      ["PROJECT GRID ", "[MOUNTED]"],
      ["APP BAY ", "[READY]"],
      ["PRICE ", "$50"],
      ["FIRST DRAFT ", "3 DAYS"],
      ["CREATIVE POWER ", "99%"],
      ["SYSTEM READY", "", "hi"],
      ["WELCOME, FRIEND", "", "hi"],
      ["IT'S ALWAYS NICE TO SEE YOU", ""],
      ["TUNING IN TO CHANNEL 01…", ""],
    ];
    const ul = boot.querySelector("[data-boot]");
    let i = 0;
    const step = () => {
      if (i >= L.length) { setTimeout(endBoot, 500); return; }
      const [a, b, cls] = L[i++];
      const li = document.createElement("li");
      if (cls) li.className = cls;
      li.textContent = b ? a + ".".repeat(Math.max(4, 34 - a.length)) + b : a;
      ul.appendChild(li);
      setTimeout(step, 260);
    };
    setTimeout(step, 300);
    boot.addEventListener("click", endBoot);
    addEventListener("keydown", (e) => { if (e.key === " " || e.key === "Escape") { e.preventDefault(); endBoot(); } });
  }

  /* ---------- email form ----------
     Sends straight to the inbox through Web3Forms once WEB3FORMS_KEY is set.
     Until then it opens the visitor's email app with the message filled in. */
  const WEB3FORMS_KEY = "4396f13a-cfb1-4c7e-a588-d9659633e119"; // public key, sends to binndu09@gmail.com
  const form = document.querySelector("[data-brief]");
  const status = form.querySelector(".form-status");
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const d = new FormData(form);
    status.className = "form-status";
    if (!d.get("name") || !d.get("message") || !/^\S+@\S+\.\S+$/.test(d.get("email") || "")) {
      status.textContent = "Please add your name, a valid email and a short message.";
      status.classList.add("err");
      return;
    }
    const lines = ["Name: " + d.get("name"), "Email: " + d.get("email")];
    if (d.get("phone")) lines.push("Phone: " + d.get("phone"));
    lines.push("Needs: " + d.get("type"));
    if (d.get("business")) lines.push("Business: " + d.get("business"));
    lines.push("", d.get("message"));
    const body = lines.join("\n");
    if (!WEB3FORMS_KEY) {
      location.href = `mailto:${EMAIL}?subject=${encodeURIComponent("New project — " + d.get("type") + " for $50")}&body=${encodeURIComponent(body)}`;
      return;
    }
    const btn = form.querySelector("button[type=submit]");
    btn.disabled = true; status.textContent = "Sending…";
    d.append("access_key", WEB3FORMS_KEY);
    d.append("subject", "New enquiry from your portfolio — " + d.get("type"));
    d.append("from_name", "Binndu portfolio");
    try {
      const r = await fetch("https://api.web3forms.com/submit", { method: "POST", body: d });
      const j = await r.json();
      if (!j.success) throw new Error(j.message);
      form.reset();
      status.textContent = "Thank you! Your message is in my inbox. I'll reply soon.";
      status.classList.add("ok");
    } catch (err) {
      status.innerHTML = `Sorry, that didn't send. Please email <a href="mailto:${EMAIL}">${EMAIL}</a> or WhatsApp me.`;
      status.classList.add("err");
    } finally { btn.disabled = false; }
  });
})();
