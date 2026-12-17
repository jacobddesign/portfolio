/* ==========================================================
   Shared interactions + page renderers
   ========================================================== */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const P = window.PROJECTS || [];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pad = (n) => String(n).padStart(2, "0");

/* A tile image that fails to load swaps once to the project's thumbnail (kept out of inline
   attributes so the page's security policy can forbid inline script). */
document.addEventListener("error", (e) => {
  const t = e.target;
  if (t.tagName === "IMG" && t.dataset.fallback) { const f = t.dataset.fallback; delete t.dataset.fallback; t.src = f; }
}, true);

  /* ---------- Shared images ---------- */
  $$("[data-logo]").forEach((a) => {
    const img = new Image();
    img.alt = "";
    img.onerror = () => (a.innerHTML = '<span class="fallback">JD</span>');
    img.src = window.LOGO_IMG;
    a.appendChild(img);
  });
  $$("img[data-hero]").forEach((i) => (i.src = window.HERO_IMG));
  $$("[data-year]").forEach((y) => (y.textContent = new Date().getFullYear()));

  /* ---------- Page wipe ---------- */
  const curtain = $(".curtain");
  requestAnimationFrame(() => curtain && curtain.classList.add("up"));
  addEventListener("pageshow", (e) => { if (e.persisted && curtain) { curtain.classList.remove("down"); curtain.classList.add("up"); } });
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a");
    if (!a || !curtain || reduce) return;
    const href = a.getAttribute("href");
    if (!href || href.startsWith("#") || href.startsWith("mailto:") || a.target === "_blank" || e.metaKey || e.ctrlKey) return;
    // same-page anchor like index.html#projects while on index → just scroll
    const url = new URL(href, location.href);
    if (url.pathname === location.pathname && url.hash) return;
    e.preventDefault();
    curtain.classList.remove("up");
    curtain.classList.add("down");
    setTimeout(() => (location.href = href), 300); // matches the .3s fade-out
  });


  /* ---------- Mobile menu ---------- */
  const menu = $(".menu");
  const toggleMenu = (open) => {
    menu.classList.toggle("open", open);
    menu.setAttribute("aria-hidden", String(!open));
    document.body.style.overflow = open ? "hidden" : "";
  };
  $$("[data-menu-open]").forEach((b) => b.addEventListener("click", () => toggleMenu(true)));
  $$("[data-menu-close], .menu-links a").forEach((b) => b.addEventListener("click", () => toggleMenu(false)));
  addEventListener("keydown", (e) => e.key === "Escape" && menu.classList.contains("open") && toggleMenu(false));

  /* ---------- Custom cursor ---------- */
  const cursor = $(".cursor");
  let mx = innerWidth / 2, my = innerHeight / 2, cx = mx, cy = my;
  addEventListener("mousemove", (e) => { mx = e.clientX; my = e.clientY; });

  // Trail: a few small dots, each easing toward the one in front of it.
  // Tweak TRAIL_COUNT / sizes / opacity here.
  const TRAIL_COUNT = reduce ? 0 : 8;
  const trail = Array.from({ length: TRAIL_COUNT }, (_, i) => {
    const el = document.createElement("div");
    el.className = "cursor-trail";
    const t = 1 - i / TRAIL_COUNT;                  // 1 → small at the tail
    const size = 1.5 + 4 * t;                         // 5.5px → 1.5px
    el.style.width = el.style.height = `${size}px`;
    el.dataset.op = (0.08 + 0.42 * t).toFixed(2);     // .5 → .08
    el.style.opacity = 0;
    document.body.appendChild(el);
    return { el, x: mx, y: my, size };
  });

  (function loop() {
    cx += (mx - cx) * 0.2; cy += (my - cy) * 0.2;
    cursor.style.transform = `translate(${cx}px, ${cy}px) translate(-50%, -50%)`;
    const showTrail = !cursor.classList.contains("big");
    let px = cx, py = cy;
    trail.forEach((d) => {
      d.x += (px - d.x) * 0.45; d.y += (py - d.y) * 0.45;
      d.el.style.transform = `translate(${d.x - d.size / 2}px, ${d.y - d.size / 2}px)`;
      // only visible while moving: fades as it catches up to the cursor
      const gap = Math.hypot(cx - d.x, cy - d.y);
      d.el.style.opacity = showTrail ? Math.min(1, gap / 6) * d.el.dataset.op : 0;
      px = d.x; py = d.y;
    });
    requestAnimationFrame(loop);
  })();
  const bindCursor = () => $$("[data-cursor]").forEach((el) => {
    if (el.dataset.cb) return;
    el.dataset.cb = 1;
    el.addEventListener("mouseenter", () => { cursor.classList.add("big"); $("span", cursor).textContent = el.dataset.cursor; });
    el.addEventListener("mouseleave", () => cursor.classList.remove("big"));
  });

  /* ---------- Text splitting ---------- */
  const splitWords = (el) => {
    const walk = (node) => [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) frag.appendChild(document.createTextNode(part));
          else { const s = document.createElement("span"); s.className = "w"; s.textContent = part; frag.appendChild(s); }
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) walk(n);
    });
    walk(el);
    $$(".w", el).forEach((w, i) => (w.style.transitionDelay = `${i * 0.035}s`));
  };
  const splitChars = (el) => {
    el.innerHTML = [...el.textContent].map((c, i) =>
      c === " " ? " " : `<span class="c" style="transition-delay:${i * 0.035}s">${c}</span>`).join("");
  };

  /* ---------- Name fills the space between the nav margins ---------- */
  const fitNames = () => {
    const pad = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--nav-pad")) ||
      parseFloat(getComputedStyle($(".site-header")).paddingLeft) || 24;
    const target = document.documentElement.clientWidth - pad * 2;
    $$("[data-fit]").forEach((el) => {
      let inner = el.querySelector(":scope > .fit-inner");
      if (!inner) {
        inner = document.createElement("span");
        inner.className = "fit-inner";
        while (el.firstChild) inner.appendChild(el.firstChild);
        el.appendChild(inner);
      }
      el.style.fontSize = "100px";
      const w = inner.offsetWidth;                // unaffected by transforms
      if (w) el.style.fontSize = `${(100 * target) / w}px`;
    });
  };
  addEventListener("resize", fitNames);
  document.fonts && document.fonts.ready.then(fitNames);

  /* ---------- Reveal observer ---------- */
  const io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
  }), { threshold: 0, rootMargin: "0px 0px -40px 0px" });   // shows as soon as 40px of it is on screen, so a tall piece peeking in is never left blank
  const observe = () => {
    $$(".split:not([data-s])").forEach((el) => { el.dataset.s = 1; splitWords(el); io.observe(el); });
    $$(".chars:not([data-s])").forEach((el) => { el.dataset.s = 1; splitChars(el); io.observe(el); });
    fitNames();
    $$(".reveal:not(.in), .tile:not(.in)").forEach((el) => io.observe(el));
  };

  /* ==========================================================
     HOME
     ========================================================== */
  // One tile builder for the home grid and the Projects page.
  // Projects without an image show their name on a solid color block.
  const tileHTML = (p, i) => `
      <a class="tile${p.tile.img ? "" : " text-only"}" href="project.html?p=${p.slug}" style="--tile:${p.tile.bg}" data-cursor="OPEN" data-tags="${(p.tags || []).join("|")}">
        ${p.tile.img
          ? `<img src="${p.tile.img}" alt="${p.title}" loading="${i < 2 ? "eager" : "lazy"}" data-fallback="${p.thumb}">`
          : `<span class="tile-name">${p.short}</span>`}
        <div class="veil">
          <span class="cat">${p.tile.tag}</span>
          <h3>${p.short}</h3>
          <span class="pill solid">Open Project <span class="dot"></span></span>
        </div>
      </a>`;

  const grid = $("#projects");
  if (grid) {
    grid.innerHTML = P.filter((p) => p.featured).map(tileHTML).join("");
    const count = $("[data-project-count]");
    if (count) count.textContent = P.length;

    // hero: the name and the three words scroll normally (in step with the about text).
    // Only the photo moves slower, at a rate worked out so that the eye in the photo
    // lands on the nav bar's line exactly when the about section is fully on screen.
    const hero = $(".hero");
    if (hero && !reduce) {
      const EYE_Y = 0.551;                 // eye position, as a fraction of the photo's height
      const wrap = $(".hero-img", hero), img = $("img", wrap), intro = $(".intro");
      let rate = 0;
      const measure = () => {
        const bw = wrap.offsetWidth, bh = wrap.offsetHeight;
        const nw = img.naturalWidth || 2400, nh = img.naturalHeight || 1434;
        const scale = Math.max(bw / nw, bh / nh);                  // object-fit: cover
        const rh = nh * scale, offY = (bh - rh) * 0.35;            // object-position: 50% 35%
        const eyeInHero = offY + EYE_Y * rh;
        const navLine = $(".site-header").offsetHeight;
        const S = intro.offsetTop + intro.offsetHeight - innerHeight; // scroll when about is fully visible
        rate = S > 0 ? (navLine + S - eyeInHero) / S : 0;          // photo moves `rate` px per px scrolled
      };
      measure();
      addEventListener("resize", measure);
      img.addEventListener("load", measure);
      document.fonts && document.fonts.ready.then(measure);
      (function frame() {
        const y = Math.min(scrollY, hero.offsetHeight) * rate;
        wrap.style.transform = `translate3d(0, ${y}px, 0)`;
        requestAnimationFrame(frame);
      })();
    }

    // services accordion (one open at a time)
    $$(".svc button").forEach((b) => b.addEventListener("click", () => {
      const s = b.closest(".svc"), open = !s.classList.contains("open");
      $$(".svc").forEach((x) => { x.classList.remove("open"); $("button", x).setAttribute("aria-expanded", "false"); });
      s.classList.toggle("open", open);
      b.setAttribute("aria-expanded", String(open));
    }));
  }

  // copy email (home + about)
  $$("[data-copy]").forEach((btn) => btn.addEventListener("click", async () => {
    const label = btn.textContent;
    try { await navigator.clipboard.writeText(btn.dataset.copy); btn.textContent = "Copied ✓"; }
    catch (_) { btn.textContent = btn.dataset.copy; }
    setTimeout(() => (btn.textContent = label), 1800);
  }));

  /* ==========================================================
     PROJECTS (all work + filters)
     ========================================================== */
  const allWrap = $("#all-projects");
  if (allWrap) {
    const featured = P.filter((p) => p.featured), more = P.filter((p) => !p.featured).sort((x, y) => (x.order || 99) - (y.order || 99));
    const tags = [...new Set(P.flatMap((p) => p.tags || []))];
    // chips go in rows of four, so they always stack 4 + 4 above phone size
    const chips = ["All", ...tags].map((t, i) =>
      `<button class="chip" data-filter="${t}" aria-pressed="${i === 0}">${t}<sup>${t === "All" ? P.length : P.filter((p) => (p.tags || []).includes(t)).length}</sup></button>`);
    $("#filters").innerHTML = chips.reduce((rows, c, i) => (i % 4 ? rows[rows.length - 1].push(c) : rows.push([c]), rows), [])
      .map((r) => `<div class="chip-row">${r.join("")}</div>`).join("");
    $("#featured-grid").innerHTML = featured.map(tileHTML).join("");
    // white line icons for the More Work rows (24px grid, drawn with currentColor)
    const ICONS = {
      book: `<svg viewBox="0 0 24 24"><path d="M3 5.5c2.6-1.3 5.6-1.3 9 .8 3.4-2.1 6.4-2.1 9-.8v13c-2.6-1.3-5.6-1.3-9 .8-3.4-2.1-6.4-2.1-9-.8z"/><path d="M12 6.3v13"/></svg>`,
      pen: `<svg viewBox="0 0 24 24"><path d="M12 3 5.5 11.5 8 20h8l2.5-8.5z"/><path d="M12 3v7.5"/><circle cx="12" cy="12.2" r="1.7"/><path d="M8 20h8"/></svg>`,
      record: `<svg viewBox="0 0 24 24"><rect x="3.4" y="4.8" width="14.4" height="14.4" rx="1"/><path d="M17.8 6.3A7.2 7.2 0 0 1 17.8 17.7"/><path d="M17.8 9.4A3.3 3.3 0 0 1 17.8 14.6"/></svg>`,
      camera: `<svg viewBox="0 0 24 24"><path d="M3 8.5A1.5 1.5 0 0 1 4.5 7h3l1.6-2.2h5.8L16.5 7h3A1.5 1.5 0 0 1 21 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5z"/><circle cx="12" cy="13" r="3.6"/></svg>`,
    };
    $("#more-list").innerHTML = more.map((p, i) => `
      <li class="row reveal" data-tags="${(p.tags || []).join("|")}">
        <a href="project.html?p=${p.slug}" data-cursor="OPEN">
          <span class="t">${p.title}</span>
          <span class="c">${p.category}</span>
          <span class="y">${p.year}</span>
          ${p.icon ? `<span class="ico" aria-hidden="true">${ICONS[p.icon]}</span>` : `<span class="swatch" style="--tile:${p.tile.bg}"></span>`}
        </a>
      </li>`).join("");

    const apply = (tag) => {
      $$("[data-filter]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.filter === tag)));
      let shownF = 0, shownM = 0;
      $$("#featured-grid .tile").forEach((el) => { const on = tag === "All" || el.dataset.tags.split("|").includes(tag); el.hidden = !on; shownF += on; });
      $$("#more-list .row").forEach((el) => { const on = tag === "All" || el.dataset.tags.split("|").includes(tag); el.hidden = !on; shownM += on; });
      $("#featured-block").hidden = !shownF;
      $("#more-block").hidden = !shownM;
      // keep the 2-up grid even: stretch a lone last tile
      const vis = $$("#featured-grid .tile:not([hidden])");
      vis.forEach((el, i) => el.classList.toggle("wide", vis.length % 2 === 1 && i === vis.length - 1));
      // the wide tile shows the whole artwork: fill the sides with the color at the image's own edges
      $$("#featured-grid .tile.wide img").forEach((img) => {
        const paint = () => {
          if (img.dataset.edge) { img.parentElement.style.background = img.dataset.edge; return; }
          try {
            const c = document.createElement("canvas"); c.width = 2; c.height = 32;
            const x = c.getContext("2d", { willReadFrequently: true });
            x.drawImage(img, 0, 0, 4, img.naturalHeight, 0, 0, 1, 32);
            x.drawImage(img, img.naturalWidth - 4, 0, 4, img.naturalHeight, 1, 0, 1, 32);
            const px = x.getImageData(0, 0, 2, 32).data; let r = 0, g = 0, b = 0;
            for (let k = 0; k < px.length; k += 4) { r += px[k]; g += px[k + 1]; b += px[k + 2]; }
            const n = px.length / 4; img.dataset.edge = `rgb(${Math.round(r / n)},${Math.round(g / n)},${Math.round(b / n)})`;
            img.parentElement.style.background = img.dataset.edge;
          } catch (e) { /* keep the tile color */ }
        };
        img.complete && img.naturalWidth ? paint() : img.addEventListener("load", paint, { once: true });
      });
      $$("#featured-grid .tile:not(.wide)").forEach((el) => { el.style.background = ""; });
    };
    $$("[data-filter]").forEach((b) => b.addEventListener("click", () => apply(b.dataset.filter)));
    apply("All");
  }

  /* ==========================================================
     AWARDS (About page): hover preview + click overlay
     ========================================================== */
  const awardsList = $("#awards");
  if (awardsList && window.AWARDS) {
    const A = window.AWARDS;
    awardsList.innerHTML = A.map((a, i) => `
      <li class="award reveal">
        <button type="button" data-award="${i}">
          <span class="yr">${a.year}</span>
          <span class="ti">${a.org}</span>
          <span class="org">${a.title}</span>
          <span class="wk">${a.work}</span>
          <span class="plus" aria-hidden="true"></span>
        </button>
      </li>`).join("");

    // floating image that trails the cursor while over a row
    const pv = document.createElement("div");
    pv.className = "award-preview";
    pv.innerHTML = A.map((a) => (a.img ? `<img src="${a.img}" alt="" loading="lazy">` : "<i></i>")).join(""); // <i> keeps indexes lined up
    document.body.appendChild(pv);
    const pvImgs = [...pv.children];
    let tx = 0, ty = 0, px = 0, py = 0, shown = false;
    addEventListener("mousemove", (e) => { tx = e.clientX; ty = e.clientY; });
    (function follow() {
      px += (tx - px) * 0.16; py += (ty - py) * 0.16;
      pv.style.transform = `translate(${px + 28}px, ${py - pv.offsetHeight / 2}px)`;
      requestAnimationFrame(follow);
    })();
    $$("[data-award]", awardsList).forEach((b) => {
      b.addEventListener("mouseenter", () => {
        if (!A[+b.dataset.award].img) return;      // no image yet: no preview
        if (!shown) { px = tx; py = ty; }          // appear at the cursor, not fly in from the corner
        pvImgs.forEach((im, i) => im.classList.toggle("on", i === +b.dataset.award));
        pv.classList.add("show"); shown = true;
      });
      b.addEventListener("mouseleave", () => { pv.classList.remove("show"); shown = false; });
    });
    addEventListener("scroll", () => {               // hide if the list scrolls out from under the cursor
      const el = document.elementFromPoint(tx, ty);
      if (!el || !el.closest("#awards")) { pv.classList.remove("show"); shown = false; }
    }, { passive: true });

    // overlay
    const ov = document.createElement("div");
    ov.className = "award-modal";
    ov.setAttribute("role", "dialog");
    ov.setAttribute("aria-modal", "true");
    ov.setAttribute("aria-hidden", "true");
    document.body.appendChild(ov);
    let curA = 0, lastFocus = null;
    const stopVideo = () => {
      const v = $("video", ov); if (v) { v.pause(); v.removeAttribute("src"); v.load(); }
      const yt = $("iframe", ov); if (yt) yt.remove();   // removing the embed is what stops YouTube
    };
    const render = (i) => {
      stopVideo();                                    // never leave audio playing behind the next award
      curA = (i + A.length) % A.length;
      const a = A[curA], proj = P.find((p) => p.slug === a.project);
      const media = a.youtube
        ? `<div class="am-img am-video am-yt"><iframe src="https://www.youtube-nocookie.com/embed/${a.youtube}?autoplay=1&rel=0&playsinline=1&modestbranding=1"
             title="${a.work}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>`
        : a.video
        ? `<div class="am-img am-video"><video src="${a.video}" poster="${a.img || ""}" controls playsinline preload="metadata"></video></div>`
        : a.img ? `<div class="am-img"><img src="${a.img}" alt="${a.work}"></div>` : "";
      ov.innerHTML = `
        <div class="am-panel${a.img || a.video || a.youtube ? "" : " no-img"}">
          ${media}
          <div class="am-body">
            <div class="am-top"><span>${pad(curA + 1)} / ${pad(A.length)}</span><button type="button" data-am-close>Close ✕</button></div>
            <span class="am-year">${a.year}</span>
            <h3>${a.org}</h3>
            <dl>
              <div><dt>Award</dt><dd>${a.title}</dd></div>
              <div><dt>Work</dt><dd>${a.work}</dd></div>
            </dl>
            <p>${a.desc}</p>
            <div class="am-actions">
              ${proj ? `<a class="pill" href="project.html?p=${proj.slug}">View project <span class="arr"><i class="ar" aria-hidden="true"></i></span></a>` : ""}
              <span class="am-nav"><button type="button" data-am-prev aria-label="Previous award"><i class="ar ar-l" aria-hidden="true"></i></button><button type="button" data-am-next aria-label="Next award"><i class="ar" aria-hidden="true"></i></button></span>
            </div>
          </div>
        </div>`;
      // start the video right away (the click that opened it counts as permission to play sound)
      const v = $("video", ov);
      if (v && ov.classList.contains("open") || v && opening) v.play().catch(() => {});
    };
    let opening = false;
    const openA = (i) => {
      opening = true;
      lastFocus = document.activeElement;
      render(i);
      opening = false;
      pv.classList.remove("show"); shown = false;
      ov.classList.add("open"); ov.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      $("[data-am-close]", ov).focus();
    };
    const closeA = () => {
      stopVideo();
      ov.classList.remove("open"); ov.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
      lastFocus && lastFocus.focus();
    };
    $$("[data-award]", awardsList).forEach((b) => b.addEventListener("click", () => openA(+b.dataset.award)));
    ov.addEventListener("click", (e) => {
      if (e.target === ov || e.target.closest("[data-am-close]")) return closeA();
      if (e.target.closest("[data-am-prev]")) { render(curA - 1); $("[data-am-close]", ov).focus(); }
      if (e.target.closest("[data-am-next]")) { render(curA + 1); $("[data-am-close]", ov).focus(); }
    });
    addEventListener("keydown", (e) => {
      if (!ov.classList.contains("open")) return;
      if (e.key === "Escape") closeA();
      if (e.key === "ArrowRight") render(curA + 1);
      if (e.key === "ArrowLeft") render(curA - 1);
    });
  }

  /* ==========================================================
     CONTACT FORM
     ========================================================== */
  const form = $("#contact-form");
  if (form) {
    const cfg = window.CONTACT || {};
    const status = $("[data-status]", form);
    const say = (msg, kind = "") => { status.textContent = msg; status.dataset.kind = kind; };
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      const data = new FormData(form);
      const types = data.getAll("type");
      const payload = {
        name: data.get("name"), email: data.get("email"), company: data.get("company") || "",
        services: types.join(", "), budget: data.get("budget") || "", timeline: data.get("timeline") || "",
        message: data.get("message"),
      };
      const btn = $("button[type=submit]", form);
      btn.disabled = true;
      try {
        if (cfg.endpoint) {
          // e.g. Formspree: https://formspree.io/f/xxxxxxx
          const res = await fetch(cfg.endpoint, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(payload) });
          if (!res.ok) throw new Error(res.status);
          form.reset();
          form.classList.add("sent");
          say("Thanks, your message is on its way. I'll get back to you within two business days.", "ok");
        } else {
          // No form service set up yet: open a Gmail compose window with everything filled in.
          const body = `Name: ${payload.name}\nEmail: ${payload.email}\nCompany: ${payload.company}\nServices: ${payload.services}\nBudget: ${payload.budget}\nTimeline: ${payload.timeline}\n\n${payload.message}`;
          window.open(`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(cfg.email)}&su=${encodeURIComponent(`Project inquiry from ${payload.name}`)}&body=${encodeURIComponent(body)}`, "_blank", "noopener");
          say("Opening Gmail in a new tab with your message filled in…", "ok");
        }
      } catch (_) {
        say(`Something went wrong sending that. You can email me directly at ${cfg.email}.`, "err");
      } finally { btn.disabled = false; }
    });
  }

  /* ==========================================================
     PROJECT
     ========================================================== */
  const proj = $("#project");
  if (proj) {
    const slug = new URLSearchParams(location.search).get("p") || P[0].slug;
    const idx = Math.max(0, P.findIndex((p) => p.slug === slug));
    // Next Project follows the Projects page: featured first, then More Work in its own order
    const ORD = [...P.filter((q) => q.featured), ...P.filter((q) => !q.featured).sort((x, y) => (x.order || 99) - (y.order || 99))];
    const p = P[idx], next = ORD[(ORD.indexOf(p) + 1) % ORD.length];
document.title = `${p.title} — Jacob Diebler, Graphic Designer`;
// tell search engines and link previews what this project is, and its one true address
{
  const url = `https://jacobdiebler.com/project.html?p=${p.slug}`;
  const desc = `${p.title} by graphic designer Jacob Diebler. ${String(p.lead || "").replace(/<[^>]+>/g, "")}`.trim();
  const meta = (sel, make) => document.head.querySelector(sel) || document.head.appendChild(make());
  const set = (attr, key, val) => { const el = document.head.querySelector(`meta[${attr}="${key}"]`) || document.head.appendChild(document.createElement("meta")); el.setAttribute(attr, key); el.setAttribute("content", val); };
  set("name", "description", desc);
  set("property", "og:title", document.title);
  set("property", "og:description", desc);
  set("property", "og:url", url);
  if (p.thumb || p.cover) set("property", "og:image", new URL(p.thumb || p.cover, location.href).href);
  meta('link[rel="canonical"]', () => Object.assign(document.createElement("link"), { rel: "canonical" })).href = url;
}
    // images only (color swatches are not images, so they are skipped in the viewer)
    const all = p.groups.flatMap((gr) => [...(gr.carousel || []), ...gr.items.filter((it) => !it.fold && !it.laser && !it.swatches && !it.vector && !it.compare && !it.insta && !it.igwall && !it.tweets && !it.li)]);
    // two images on top of each other, split by a line you can drag (before / after)
    const compareHTML = (it) => {
      const c = it.compare;
      return `<div class="${it.size || "full"} compare reveal" style="--x:${c.start ?? 50}%${c.bg ? `;background:${c.bg}` : ""}${c.ratio ? `;aspect-ratio:${c.ratio}` : ""}">
        <img class="cmp-a" src="${c.a}" alt="${c.aAlt || c.aLabel}" draggable="false">
        <img class="cmp-b" src="${c.b}" alt="${c.bAlt || c.bLabel}" draggable="false">
        <span class="cmp-line" aria-hidden="true"><span class="cmp-knob"><i class="ar ar-l"></i><i class="ar"></i></span></span>
        <input class="cmp-range" type="range" min="0" max="100" step="0.1" value="${c.start ?? 50}" aria-label="Compare ${c.aLabel.toLowerCase()} and ${c.bLabel.toLowerCase()}">
      </div>`;
    };
    /* An Instagram post shown on a phone, laid out like a print mockup. A carousel's slides run on
       out of the screen as one strip, so the whole carousel reads at once. */
    const icon = {
      heart: '<path class="fill" d="M12 20.5s-7.5-4.6-7.5-10.1A4.2 4.2 0 0 1 12 7.6a4.2 4.2 0 0 1 7.5 2.8c0 5.5-7.5 10.1-7.5 10.1z"/>',
      comment: '<path d="M20.7 16.4A9 9 0 1 0 17 19.6l3.9 1.1z"/>',
      repost: '<path d="M16.5 3.5 19.5 6.5l-3 3M19.5 6.5H9a4.5 4.5 0 0 0-4.5 4.5v.5M7.5 20.5l-3-3 3-3M4.5 17.5H15a4.5 4.5 0 0 0 4.5-4.5v-.5"/>',
      share: '<path d="M3 5.2 21.4 3 12.6 21l-2.3-8.6zM10.3 12.4 21.4 3"/>',
      save: '<path d="M6 4.2C6 3.5 6.5 3 7.2 3h9.6c.7 0 1.2.5 1.2 1.2v16.3l-6-5.3-6 5.3z"/>',
      wifi: '<path class="fill" d="M12 18.6 9.6 16a3.4 3.4 0 0 1 4.8 0zM6.8 13.2a7.4 7.4 0 0 1 10.4 0l-1.6 1.7a5.1 5.1 0 0 0-7.2 0zM4 10.3a11.4 11.4 0 0 1 16 0l-1.6 1.6a9.1 9.1 0 0 0-12.8 0z"/>',
    };
    const svg = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${icon[k]}</svg>`;
    const tags = (s) => s.replace(/#\w+/g, (h) => `<span class="ig-tag">${h}</span>`);
    // the phone itself: status bar, the post (header, image, actions, caption, date)
    const igPhone = (it) => {
      const n = it.insta.length, multi = n > 1;
      const [likes, comments, reposts, shares] = it.stats || [];
      return `
              <div class="ig-phone"><div class="ig-bezel"><div class="ig-screen">
                <span class="ig-island"></span>
                <div class="ig-status"><b>9:41</b><span class="ig-sys">${svg("wifi")}<span class="ig-batt">95</span></span></div>
                <div class="ig-nav"><span class="ig-back"><i></i></span><span class="ig-title"><b>Posts</b><span>${it.handle}</span></span><span></span></div>
                <div class="ig-head"><img class="ig-av" src="${it.avatar}" alt=""><b>${it.handle}</b>${it.verified ? `<svg class="ig-ver" viewBox="0 0 24 24" aria-label="Verified"><path d="M12 1.8l2.6 1.9 3.2-.2 1 3.1 2.6 1.9-1 3.1 1 3.1-2.6 1.9-1 3.1-3.2-.2L12 22.2l-2.6-1.9-3.2.2-1-3.1-2.6-1.9 1-3.1-1-3.1 2.6-1.9 1-3.1 3.2.2z" fill="#0095f6"/><path d="M8 12.3l2.6 2.6L16.2 9.3" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>` : ""}<span class="ig-more"><i></i><i></i></span></div>
                <div class="ig-media"${it.ar ? ` style="--mr:${it.ar}"` : ""}>${multi ? "" : `<img src="${it.insta[0]}" alt="" loading="lazy" draggable="false">`}</div>
                ${multi ? `<div class="ig-dots">${it.insta.map((_, k) => `<i${k ? "" : ' class="on"'}></i>`).join("")}</div>` : ""}
                <div class="ig-actions">
                  <span class="ig-icons">
                    <span class="ig-liked">${svg("heart")}${likes || ""}</span><span>${svg("comment")}${comments || ""}</span>
                    <span>${svg("repost")}${reposts || ""}</span><span>${svg("share")}${shares || ""}</span>
                  </span>
                  <span class="ig-save">${svg("save")}</span>
                </div>
                <p class="ig-cap"><b>${it.handle}</b> <span class="${it.bold ? "ig-bold" : ""}">${tags(it.title || "")}</span></p>
                ${it.text ? `<p class="ig-text">${tags(it.text)}</p>` : ""}
                ${it.date ? `<p class="ig-date">${it.date}</p>` : ""}
              </div></div></div>`;
    };
    /* A wall of posts, after a print mockup: the main post on a big phone at the right, and the
       single player-card posts floating as loose cards on the left, all tipped at the same angle. */
    const igWallHTML = (it) => {
      const w = it.igwall;
      return `
        <figure class="${it.size || "full"} ig ig-wall reveal" role="img"
          aria-label="${p.title}: the signing-day post on a phone, with individual player-card posts beside it">
          <div class="ig-stage">
            <div class="igw-posts">${w.posts.map((src) => `
              <div class="igw-card">
                <div class="igw-head"><img class="ig-av" src="${w.phone.avatar}" alt=""><b>${w.phone.handle}</b><span class="ig-more"><i></i><i></i></span></div>
                <img class="igw-img" src="${src}" alt="" loading="lazy" draggable="false">
                <div class="igw-act"><span class="ig-liked">${svg("heart")}</span>${svg("comment")}${svg("repost")}${svg("share")}<span class="igw-save">${svg("save")}</span></div>
              </div>`).join("")}
            </div>
            <div class="igw-phone">${igPhone(w.phone)}</div>
          </div>
        </figure>`;
    };
    /* X (Twitter) posts as narrow dark cards side by side on a grey ground, after a print mockup. */
    const tweetsHTML = (it) => {
      const xi = {
        reply: '<path d="M20.5 11.5a8 8 0 0 1-11.8 7L3.5 20l1.4-4.6A8 8 0 1 1 20.5 11.5z"/>',
        repost: '<path d="M4 11V9a3 3 0 0 1 3-3h12m-3-3 3 3-3 3M20 13v2a3 3 0 0 1-3 3H5m3 3-3-3 3-3"/>',
        like: '<path d="M12 20.5s-7.5-4.6-7.5-10.1A4.2 4.2 0 0 1 12 7.6a4.2 4.2 0 0 1 7.5 2.8c0 5.5-7.5 10.1-7.5 10.1z"/>',
        share: '<path d="M12 15V3.5m-4.5 4L12 3l4.5 4.5M4 13v6.5h16V13"/>',
      };
      const ic = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${xi[k]}</svg>`;
      const rich = (t) => t.replace(/[#@]\w+/g, (h) => `<span class="tw-tag">${h}</span>`).replace(/\n/g, "<br>");
      return `
        <figure class="${it.size || "full"} tw-row reveal" role="img" aria-label="${p.title}: ${it.tweets.length} posts on X, shown as dark post cards">
          <div class="tw-stage">${it.tweets.map((t) => `
            <div class="tw-card">
              <div class="tw-head">
                <img class="tw-av" src="${it.avatar}" alt="">
                <span class="tw-who"><b>${it.name}<svg class="tw-check" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.8l2.6 1.9 3.2-.2 1 3.1 2.6 1.9-1 3.1 1 3.1-2.6 1.9-1 3.1-3.2-.2L12 22.2l-2.6-1.9-3.2.2-1-3.1-2.6-1.9 1-3.1-1-3.1 2.6-1.9 1-3.1 3.2.2z"/><path class="tick" d="M8 12.2l2.7 2.6L16.2 9"/></svg></b><span>${it.handle}</span></span>
                <span class="tw-more"><i></i><i></i><i></i></span>
              </div>
              <p class="tw-text">${rich(t.text)}</p>
              <img class="tw-img" src="${t.img}" alt="" loading="lazy" draggable="false" style="aspect-ratio:${t.ar || 1}">
              <p class="tw-meta">${t.date}</p>
              <p class="tw-stats"><b>${t.stats[1]}</b> Reposts <b>${t.stats[2]}</b> Likes <b>${t.stats[3]}</b> Views</p>
              <div class="tw-acts">${ic("reply")}${ic("repost")}${ic("like")}${ic("share")}</div>
            </div>`).join("")}
          </div>
        </figure>`;
    };
    const instaHTML = (it) => {
      const n = it.insta.length, multi = n > 1;
      return `
        <figure class="${it.size || "full"} ig${multi ? " ig-multi" : " ig-single"} reveal" role="img"
          aria-label="${p.title}: ${multi ? `the ${n}-slide Instagram carousel, shown on a phone with every slide laid out in a row` : "the Instagram post, shown on a phone"}">
          <div class="ig-stage"${it.bg ? ` style="--stage:${it.bg}"` : ""}>
            ${igPhone(it)}
            ${multi ? `<div class="ig-strip" style="--n:${n}">${it.insta.map((src, k) =>
              `<img src="${src}" alt="Slide ${k + 1} of ${n}" loading="lazy" draggable="false">`).join("")}</div>` : ""}
          </div>
        </figure>`;
    };
    /* LinkedIn company page on devices, up close on a grey studio ground (same as the Instagram phones).
       web = the page header as seen in a desktop browser (laptop, tablet); app = as seen in the phone app. */
    const liWeb = (src) => `
      <div class="lw-bar"><i></i><i></i><i></i><span class="lw-url">linkedin.com</span></div>
      <div class="lw-nav"><b class="li-in">in</b><span class="lw-search"></span><span class="lw-icons"><i></i><i></i><i></i><i></i><i></i></span></div>
      <div class="lw-page">
        <div class="lw-main"><div class="lw-card lw-hero"><img src="${src}" alt="" loading="lazy" draggable="false"></div>
          <div class="lw-card lw-txt"><b>About</b><i></i><i></i><i class="s"></i></div></div>
        <div class="lw-side"><div class="lw-card lw-txt"><b>Pages people also viewed</b><i></i><i class="s"></i><i></i><i class="s"></i></div></div>
      </div>`;
    const liApp = (src) => `
      <div class="ig-status"><b>9:41</b><span class="ig-sys">${svg("wifi")}<span class="ig-batt">95</span></span></div>
      <div class="la-top"><span class="la-av"></span><span class="la-search">Search</span><span class="la-msg"></span></div>
      <img class="la-hero" src="${src}" alt="" loading="lazy" draggable="false">
      <div class="la-sec"><b>About</b><i></i><i></i><i class="s"></i></div>
      <div class="la-sec"><b>Posts</b><i></i><i class="s"></i></div>
      <div class="la-tabs"><i></i><i></i><i></i><i></i><i></i></div>`;
    const liHTML = (it) => {
      const L = it.li;
      const lap = `<div class="li-dev li-lap"><div class="li-lid"><div class="li-scr">${liWeb(L.web)}</div></div><div class="li-base"></div></div>`;
      const tab = `<div class="li-dev li-tab"><div class="li-scr">${liWeb(L.web)}</div></div>`;
      const phone = `<div class="li-dev li-ph ig-phone"><div class="ig-bezel"><div class="ig-screen li-app"><span class="ig-island"></span>${liApp(L.app)}</div></div></div>`;   // same phone as the Instagram mockups
      const body = L.layout === "duo" ? lap + phone : L.layout === "tablet" ? tab : phone;
      const what = L.layout === "duo" ? "on a laptop and a phone" : L.layout === "tablet" ? "on a tablet" : "in the phone app";
      return `<figure class="${it.size || "full"} li li-${L.layout} reveal" role="img" aria-label="${p.title}: the LinkedIn company page banner ${what}"><div class="li-stage"${it.bg ? ` style="--stage:${it.bg}"` : ""}>${body}</div></figure>`;
    };
    /* Dieline fold: the base and lid dielines, flat, fold into the finished box (built in initFold) */
    const laserHTML = (it) => `<figure class="${it.size || "fit"} laser reveal" data-laser="${it.laser}" style="flex:${it.flex || 1} 1 0;aspect-ratio:${it.ar || 1.75}" role="img" aria-label="${p.title}: the size label being laser-engraved into silver"><canvas></canvas></figure>`;
    const foldHTML = (it) => `<figure class="${it.size || "full"} fold reveal" data-fold="${it.fold}" role="img" aria-label="${p.title}: the dieline folding into the finished box">
      <div class="fd-stage"><div class="fd-scene"></div><span class="fd-hint fd-drag">Drag to rotate</span></div></figure>`;
    const swatchHTML = (it) => `<div class="${it.size || "full"} swatches reveal">${it.swatches.map((c) => {
      const h = c.hex.replace("#", ""), rgb = [0, 2, 4].map((k) => parseInt(h.slice(k, k + 2), 16));
      const dark = (rgb[0] * 299 + rgb[1] * 587 + rgb[2] * 114) / 1000 < 140;
      return `<div class="sw${dark ? " dark" : ""}" style="--c:${c.hex}"><b>${c.name}</b><span>HEX ${c.hex.toUpperCase()}<br>RGB ${rgb.join(" / ")}</span></div>`;
    }).join("")}</div>`;
    /* Book mockups, drawn in CSS from the page images: a bound book standing at an angle
       (cover, spine, page block), an open book lying on a surface, or a loose printed sheet. */
    const mockupsHTML = (b, list = b.mockups, head = true, cls = "") => {
      const pg = (n) => b.pages.find((s) => s && new RegExp(`p0*${n}\\.jpg$`).test(s));
      const img = (src, alt) => `<img src="${src}" alt="${alt}" loading="lazy" draggable="false">`;
      const sp = b.spine || {};
      const one = (m) => {
        if (m.kind === "closed") return `
          <figure class="${m.size} mk mk-closed mk-${m.side} reveal">
            <div class="bk" style="--spine:${sp.color || "#ddd"}">
              <div class="bk-f">${img(b.pages[0], `${b.title}, front cover`)}</div>
              <div class="bk-b">${img(b.pages[b.pages.length - 1], `${b.title}, back cover`)}</div>
              <div class="bk-s"><span>${sp.text || b.title}</span></div>
              <div class="bk-e bk-e-r"></div><div class="bk-e bk-e-t"></div><div class="bk-e bk-e-bt"></div>
            </div>
            <div class="mk-floor"></div>
          </figure>`;
        if (m.kind === "spread") return `
          <figure class="${m.size} mk mk-spread reveal">
            <div class="op" style="--cover:${sp.color || "#ddd"};--blank:${b.blank || "#fff"}">
              ${["l", "r"].map((side, k) => m.pages[k] === null
                ? `<div class="op-p op-${side} blank"></div>`
                : `<div class="op-p op-${side}">${img(pg(m.pages[k]), `${b.title}, page ${m.pages[k]}`)}</div>`).join("")}
            </div>
          </figure>`;
        return `
          <figure class="${m.size} mk mk-sheet reveal">
            <div class="sh" style="--tilt:${m.tilt || 0}deg">${img(pg(m.page), `${b.title}, page ${m.page}`)}</div>
          </figure>`;
      };
      return `${head ? `
          <header class="g-head mk-head">
            <h2 class="split">${b.mockTitle || "Details"}${b.mockSub ? `<span class="sub">${b.mockSub}</span>` : ""}</h2>
            ${b.mockDesc ? `<p class="reveal">${b.mockDesc}</p>` : ""}
          </header>` : ""}
          <div class="gallery mockups${cls}">${list.map((m, i) => one(m).replace("<figure ",
            `<figure data-mk="${i}" tabindex="0" role="button" aria-label="Enlarge ${b.title} mockup ${i + 1}" `)).join("")}</div>`;
    };
    /* A chapter's artwork lifted off the page: a black-and-white collage of the drawings
       (each file whole, all at the same height), then the hand lettering. */
    const chapterHTML = (b) => {
      const c = b.chapter;
      // widest row's summed aspect ratios: sizes every drawing so that row spans the panel
      const s = Math.max(...c.illustrations.map((row) => row.reduce((t, [, w, h]) => t + w / h, 0)));
      // phones: two drawings per row, in c.mobile's order; --sm is the widest pair, same idea as --s
      const all = c.illustrations.flat(), ratio = (f) => { const [, w, h] = all.find((d) => d[0] === f); return w / h; };
      const mob = c.mobile || all.map(([f]) => f);
      let sm = 0;
      for (let i = 0; i < mob.length; i += 2) sm = Math.max(sm, ratio(mob[i]) + (mob[i + 1] ? ratio(mob[i + 1]) : 0));
      return `
          <header class="g-head ch-head">
            <h2 class="split">${c.title}${c.sub ? `<span class="sub">${c.sub}</span>` : ""}</h2>
            ${c.desc ? `<p class="reveal">${c.desc}</p>` : ""}
          </header>
          <span class="ch-kicker">(Illustrations)</span>
          <div class="ch-collage reveal" style="--s:${s.toFixed(3)};--sm:${(sm + 0.01).toFixed(3)}">${c.illustrations.map((row) => `<div class="ch-row">${row.map(([f, w, h]) =>
            `<img src="${c.dir}${f}.png" alt="${b.title}, illustrations" width="${w}" height="${h}" loading="lazy" draggable="false" style="--a:${(w / h).toFixed(3)};--o:${mob.indexOf(f)}">`).join("")}</div>`).join("")}
          </div>
          <span class="ch-kicker">(Title &amp; pull quotes)</span>
          <div class="ch-lettering reveal">${c.lettering.map((l) =>
            `<figure class="${l.wide ? "wide" : ""}"><img src="${c.dir}${l.file}" alt="${l.alt}" loading="lazy" draggable="false"></figure>`).join("")}
          </div>${c.spreads ? `
          <span class="ch-kicker">(Spreads)</span>
          ${mockupsHTML(b, c.spreads.map((pages) => ({ kind: "spread", pages, size: "full" })), false, " mk-grid")}` : ""}`;
    };
    let n = 0;
    /* An accordion book: both sides stacked as long strips that drift sideways on their own
       (and can be dragged, swiped or scrolled to any point). */
    const panoramasHTML = (b) => `
          <div class="panos reveal">${b.panoramas.map((s) => `
            <div class="pano" tabindex="0" role="region" aria-label="${b.title}, ${s.title}: scroll sideways to see the whole side">
              <span class="pano-paper"${b.paper ? ` style="--stock:${b.paper}"` : ""}><img src="${s.src}" alt="${b.title}, ${s.title}, the whole side unfolded" draggable="false"></span>
            </div>`).join("")}
          </div>`;
    /* Photos of the finished book; they open in the image viewer like any gallery image. */
    const photosHTML = (b) => `
          <header class="g-head">
            <h2 class="split">${b.photosTitle || "The Book"}${b.photosSub ? `<span class="sub">${b.photosSub}</span>` : ""}</h2>
            ${b.photosDesc ? `<p class="reveal">${b.photosDesc}</p>` : ""}
          </header>
          <div class="gallery">${b.photos.map((ph) => {
            all.splice(n, 0, ph);   // book sections come before any gallery groups, so they take the next viewer slots
            return `<figure class="${ph.size} reveal" data-i="${n++}"><img src="${ph.src}" alt="${b.title}" loading="lazy"></figure>`;
          }).join("")}</div>`;
    // one photo of every page laid out together, right under the flip book; it opens in the viewer like the rest
    const allPagesHTML = (b) => {
      all.splice(n, 0, { src: b.allPages });
      return `<div class="gallery fb-all"><figure class="full reveal" data-i="${n++}"><img src="${b.allPages}" alt="${b.title}, every spread" loading="lazy"></figure></div>`;
    };
    const carouselHTML = (list) => {
      const start = n;
      n += list.length;
      const cell = (it, i) => `<div class="c-card" data-i="${start + i}"><img src="${it.src}" alt="${p.title}" loading="lazy" draggable="false"></div>`;
      // rendered twice so the loop is seamless
      return `<div class="carousel reveal"><div class="c-track">${list.map(cell).join("")}${list.map(cell).join("")}</div></div>`;
    };
    /* Books: the page opens on a grid of every book (front and back cover side by side);
       ?b=<book slug> opens that one book in full. */
    const bookSlug = p.books && new URLSearchParams(location.search).get("b");
    const openBook = bookSlug ? p.books.findIndex((b) => b.slug === bookSlug) : -1;
    /* Shelf mockups. A closed softcover (same build as the book's own mockups) ... */
    const shelfBook = (b) => {
      const sp = b.spine || {};
      // saddle stitch: a thin folded edge with staples, in the book's own page shape (no flat, titled spine)
      return `<span class="bk${b.binding === "saddle" ? " bk-saddle" : ""}" style="--spine:${sp.color || "#ddd"}${b.binding === "saddle" ? `;aspect-ratio:${b.ratio}` : ""}">
                ${b.binding === "saddle" ? `<span class="bk-p"><img src="${b.pages[2]}" alt="" draggable="false"></span>
                <span class="bk-fi"><img src="${b.pages[1]}" alt="" draggable="false"></span>` : ""}
                <span class="bk-f"><img src="${b.front || b.pages[0]}" alt="" draggable="false"></span>
                <span class="bk-b"><img src="${b.back || b.pages[b.pages.length - 1]}" alt="" draggable="false"></span>
                <span class="bk-s"><span>${sp.text || b.title}</span></span>
                <span class="bk-e bk-e-r"></span><span class="bk-e bk-e-t"></span><span class="bk-e bk-e-bt"></span>
              </span>`;
    };
    /* ... and the accordion, closed, standing like the softcover: the front cover faces you and all twelve
       pages are folded flat behind it, each fold turned back 180° less a sliver (--e) so the pages fan by
       their own thickness and the pleated edge shows down the side. Hovering widens the sliver (--o)
       so the book opens very slightly. */
    const shelfAccordion = (b) => {
      const [s1, s2] = b.panoramas.map((s) => s.src);
      const PAGES = 12;
      const board = (img, outer) => `
          <span class="ac-f ${outer === "f" ? `ac-cover" style="background-image:url(${img})"` : `ac-turn"`}></span>
          <span class="ac-b ${outer === "b" ? `ac-cover" style="background-image:url(${img})"` : `ac-turn"`}></span>
          <span class="ac-e ac-e-side"></span><span class="ac-e ac-e-top"></span>`;
      const page = (k) => `<span class="ac-f" style="background-image:url(${s2});--i:${((PAGES - k) * 0.78).toFixed(2)}"></span>`
        + `<span class="ac-b" style="background-image:url(${s1});--i:${(k * 0.78).toFixed(2)}"></span>`;
      const faces = [board(b.front, "f"), ...Array.from({ length: PAGES }, (_, k) => page(k)), board(b.back, "b")];
      const chain = faces.reduceRight((inner, f, k) => {
        const last = k === faces.length - 1;
        const cls = `ac-p${k ? " ac-l" : " ac-lead"}${k === 0 || last ? " ac-board" : ""}${k % 2 ? " ac-dim" : ""}`;
        return `<span class="${cls}"${k ? ` style="--s:${k % 2 ? -1 : 1}"` : ""}>${f}${inner}</span>`;
      }, "");
      return `<span class="ac" style="--stock:${b.paper || "#fff"};--wrap:${b.coverColor || "#c67167"}">${chain}</span>`;
    };
    const shelfHTML = () => `
      <section class="book-shelf">
        <div class="shelf-grid">${p.books.map((b) => `
          <a class="shelf-book reveal" href="project.html?p=${p.slug}&amp;b=${b.slug}" aria-label="Open ${b.title}">
            <span class="shelf-stage" data-kind="${b.pages ? "book" : "accordion"}" role="img"
              aria-label="${b.title}, ${b.pages ? "the closed book" : "the accordion book, half unfolded"}">
              ${b.pages ? shelfBook(b) : shelfAccordion(b)}
              <span class="shelf-floor"></span>
            </span>
            <span class="shelf-cap"><b>${b.title}</b><i class="ar" aria-hidden="true"></i></span>
          </a>`).join("")}
        </div>
      </section>`;
    proj.innerHTML = `
      <section class="p-hero">
        <div class="crumbs">${openBook >= 0
          ? `<a href="project.html?p=${p.slug}"><i class="ar ar-l" aria-hidden="true"></i>All ${p.title}</a>`
          : `<a href="projects.html"><i class="ar ar-l" aria-hidden="true"></i>All Projects</a>`}</div>
        ${openBook >= 0 || p.head ? "" /* a single book, or a project with a book-style head, has its title and details below */ : `
        <h1 class="split">${p.title}</h1>
        ${p.books ? "" : `<div class="p-meta reveal">
          <div><span>Client</span><span>${p.client}</span></div>
          <div><span>Role</span><span>${p.role}</span></div>
          <div><span>Year</span><span>${p.year}</span></div>
          <div><span>Tools</span><span>${p.tools}</span></div>
        </div>`}`}
      </section>
      ${p.books && openBook < 0 ? shelfHTML() : p.books ? p.books.map((b, bi) => {
        if (bi !== openBook) return "";
        const last = b.pages ? b.pages.length / 2 : 0;   // number of turns from front cover to back cover
        return `
        <section class="book-proj">
          <header class="b-head">
            <h2 class="split">${b.title}${b.sub ? `<span class="sub">${b.sub}</span>` : ""}</h2>
            <div class="b-meta reveal">${b.meta.map(([k, v]) => `<div><span>${k}</span><span>${v}</span></div>`).join("")}</div>
            <p class="b-desc reveal">${b.desc}</p>
          </header>
          ${b.pages ? `<div class="flipbook reveal" style="--ratio:${b.ratio || "4 / 5"};--spread:${(b.ratio || "4 / 5").split("/").map(Number).reduce((w, h) => `${2 * w} / ${h}`)};--blank:${b.blank || "#fff"}">
            <div class="fb-book" tabindex="0" role="group" aria-roledescription="flip book" aria-label="${b.title}, click or use the arrow keys to turn pages" data-cursor="FLIP" data-at="start"
              data-pages="${JSON.stringify(b.pages).replace(/"/g, "&quot;")}" data-title="${b.title}">
              <div class="fb-page fb-l" hidden><img alt="" draggable="false"></div>
              <div class="fb-page fb-r"><img alt="${b.title}, front cover" draggable="false" src="${b.pages[0]}"></div>
              <div class="fb-cast fb-cast-l"></div><div class="fb-cast fb-cast-r"></div>
              <div class="fb-leaf" hidden></div>
            </div>
            <div class="fb-ui">
              <button class="fb-prev" type="button" aria-label="Previous page" disabled><i class="ar ar-l" aria-hidden="true"></i></button>
              <span class="fb-count" aria-live="polite">Cover</span>
              <button class="fb-next" type="button" aria-label="Next page"><i class="ar" aria-hidden="true"></i></button>
            </div>
            <input class="fb-scrub" type="range" min="0" max="${last}" step="1" value="0" aria-label="Jump through ${b.title}">
          </div>` : ""}
          ${b.allPages ? allPagesHTML(b) : ""}
          ${b.panoramas ? panoramasHTML(b) : ""}
          ${b.photos ? photosHTML(b) : ""}
          ${b.mockups ? mockupsHTML(b) : ""}
          ${b.chapter ? chapterHTML(b) : ""}
        </section>`;
      }).join("") : p.head ? `
      <section class="book-proj p-headonly">
        <header class="b-head">
          <h2 class="split">${p.head.title}${p.head.sub ? `<span class="sub">${p.head.sub}</span>` : ""}</h2>
          <div class="b-meta reveal">${[["Client", p.client], ["Role", p.role], ["Year", p.year], ["Tools", p.tools]].map(([k, v]) => `<div><span>${k}</span><span>${v}</span></div>`).join("")}</div>
          ${p.head.desc ? `<p class="b-desc reveal">${p.head.desc}</p>` : ""}
        </header>
      </section>` : `
      <section class="p-overview">
        ${p.cover && p.coverBlock
          ? `<div class="p-cover vec cover-block reveal" data-vec="${p.cover}" data-anim="${p.coverAnim || "ink"}" style="--block:${p.coverBlock};--w:${p.coverW || "28%"}" role="img" aria-label="${p.title} logo"></div>`
          : p.cover && p.coverBg
          ? `<div class="p-cover vec vec-panel bg-${p.coverBg} reveal" data-vec="${p.cover}" style="--w:56%" role="img" aria-label="${p.title} logo"></div>`
          : p.coverFlip
          ? `<div class="p-cover p-flip reveal" role="img" aria-label="${p.title}: ${p.coverFlip.label}">
              <div class="pf-stage">
                <img class="pf-still" src="${p.coverFlip.still}" alt="">
                <div class="pf-book" style="left:${p.coverFlip.box[0]};top:${p.coverFlip.box[1]};width:${p.coverFlip.box[2]};height:${p.coverFlip.box[3]}">
                  <img src="${p.coverFlip.base}" alt="">${p.coverFlip.leaves.map((l, k) => `
                  <div class="pf-leaf" style="--k:${k}"><img class="pf-front" src="${l.front}" alt=""><img class="pf-back" src="${l.back}" alt=""></div>`).join("")}
                </div>
              </div>
            </div>`
          : p.coverSlices
          ? `<div class="p-cover p-slices reveal" role="img" aria-label="${p.title}: ${p.coverSlices.label}">
              <div class="ps-art" style="--r:${p.coverSlices.ratio}">${p.coverSlices.slices.map(([x, y, w, h, from], k) => {
                const [fx, fy] = { left: [-1, 0], right: [1, 0], top: [0, -1], bottom: [0, 1] }[from];
                return `<i class="ps" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%;--fx:${fx};--fy:${fy};--d:${k}"><img src="${p.coverSlices.src}" alt="" style="width:${(1e4 / w).toFixed(3)}%;height:${(1e4 / h).toFixed(3)}%;left:${(-100 * x / w).toFixed(3)}%;top:${(-100 * y / h).toFixed(3)}%"></i>`;
              }).join("")}</div>
            </div>`
          : p.coverSlide
          ? `<div class="p-cover p-slide reveal" role="img" aria-label="${p.title}: ${p.coverSlide.label}" style="--pbg:${p.coverSlide.bg};--cx:${p.coverSlide.cx}%">
              <img src="${p.coverSlide.src}" alt="">
            </div>`
          : p.coverPieces
          ? `<div class="p-cover p-assemble reveal" role="img" aria-label="${p.title}: ${p.coverPieces.label}"${p.coverPieces.bg ? ` style="--pbg:${p.coverPieces.bg}"` : ""}>
              <img src="${p.coverPieces.plate}" alt="">${p.coverPieces.pieces.map((pc, k) => `
              <img class="pc" src="${pc.src}" alt="" style="--w:${pc.wiggle || 0}deg;--o:${pc.origin};--d:${k}">`).join("")}
            </div>`
          : p.cover && p.coverFill
          ? `<div class="p-cover p-fill reveal" style="--fill:${p.coverFill}"><img src="${p.cover}" alt="${p.title}"></div>`
          : p.cover
          ? `<div class="p-cover reveal" style="--pos:${p.coverPos || "50% 50%"}"><img src="${p.cover}" alt="${p.title}"></div>`
          : `<div class="p-cover p-placeholder reveal" style="--tile:${p.tile.bg}"><span>${p.short}</span><small>Images coming soon</small></div>`}
        <div class="p-intro">
          <span class="kicker">(Overview)</span>
          <p class="lead split">${p.lead}</p>
          <div class="cols">
            <div class="reveal"><span>Challenge</span><p>${p.challenge}</p></div>
            <div class="reveal"><span>Approach</span><p>${p.approach}</p></div>
          </div>
        </div>
      </section>`}
      ${p.groups.map((gr) => `
        <section class="gallery-group${gr.framed ? " g-framed" : ""}${gr.pair ? " g-pair" : ""}${gr.row ? " g-row" : ""}${gr.caption ? " g-captioned" : ""}${gr.small ? " g-small" : ""}${gr.cont ? " g-cont" : ""}">
          ${gr.caption || gr.noHead || gr.cont ? "" : `<header class="g-head">
            <h2 class="split${gr.inline ? " h-inline" : ""}">${gr.title}${gr.inline && gr.sub ? " " : ""}${gr.sub ? `<span class="sub">${gr.sub}</span>` : ""}</h2>
            ${gr.desc ? `<p class="reveal">${gr.desc}</p>` : ""}
          </header>`}
          ${gr.carousel ? carouselHTML(gr.carousel) : ""}
          <div class="gallery${gr.masonry ? " masonry" : ""}${gr.joined ? " joined" : ""}${+gr.masonry > 1 ? `" data-cols="${gr.masonry}` : ""}${gr.seamless ? " seamless" : ""}">
            ${gr.items.map((it) => it.fold ? foldHTML(it) : it.laser ? laserHTML(it) : it.tweets ? tweetsHTML(it) : it.igwall ? igWallHTML(it) : it.insta ? instaHTML(it) : it.li ? liHTML(it) : it.swatches ? swatchHTML(it) : it.compare ? compareHTML(it) : it.vector ? `<figure class="${it.size} vec${it.kind ? ` vec-${it.kind}` : ""}${it.bg ? ` bg-${it.bg}` : ""}${it.panel ? " vec-panel" : ""} reveal" data-vec="${it.vector}" style="--w:${it.w || 60}%" role="img" aria-label="${p.title}"></figure>` : it.video ? `<figure class="${it.size} motion reveal" data-i="${n++}"${it.pair ? " data-pair" : ""}${it.ar ? ` data-ar="${it.ar}" style="aspect-ratio:1/${it.ar}"` : ""}><video data-src="${it.video}" poster="${it.video.replace(/\.mp4$/, ".jpg")}" muted loop playsinline preload="none" aria-label="${p.title}, motion cover"></video></figure>`
              : `<figure class="${it.size}${it.float ? " float" : ""} reveal" data-i="${n++}"${it.pair ? " data-pair" : ""}${it.ar ? ` data-ar="${it.ar}" style="aspect-ratio:1/${it.ar}"` : ""}${it.flex ? ` style="flex:${it.flex} 1 0;--f:${it.flex};aspect-ratio:${it.flex}"` : ""}>${it.msrc ? `<picture><source media="(max-width: 700px)" srcset="${it.msrc}">` : ""}<img src="${it.src}" alt="${it.cap || p.title} — design by Jacob Diebler" loading="lazy">${it.msrc ? "</picture>" : ""}</figure>`).join("")}
          </div>
          ${gr.caption ? `<p class="g-cap reveal"><b>${gr.title}</b> <span>${gr.desc || ""}</span></p>` : ""}
        </section>`).join("")}

      ${openBook >= 0 ? (() => {
        // inside a book: the next book on the shelf (wraps round)
        // a book's `next` names one that isn't on the site yet: show its title, link back to the shelf
        const b = p.books[openBook], nb = p.books[(openBook + 1) % p.books.length];
        return `<a class="next-project" href="project.html?p=${p.slug}${b.next ? "" : `&amp;b=${nb.slug}`}" data-cursor="NEXT">
        <span class="k">Next Book<i class="ar ar-d" aria-hidden="true"></i></span>
        <span class="t">${b.next || nb.title}</span>
      </a>`;
      })() : `<a class="next-project" href="project.html?p=${next.slug}" data-cursor="NEXT">
        <span class="k">Next Project<i class="ar ar-d" aria-hidden="true"></i></span>
        <span class="t">${next.short}</span>
      </a>`}`;

    /* Flip book. pages[] runs front cover, inside pages, back cover (null = blank page).
       Spread `at` shows pages[2at-1] on the left and pages[2at] on the right; at 0 and at
       `last` the book is closed and slides so the single cover sits centred.
       Only two flat pages are ever on screen. A turn is one leaf, built from thin strips
       that each tilt a little further than the last, so the page bends as it goes over;
       each strip darkens with its own angle and the page underneath picks up a cast
       shadow, both of which are zero when the leaf lies flat, so nothing pops on landing.
       Pages near the open spread are fetched and decoded ahead so a turn never waits. */
    $$(".flipbook", proj).forEach((fb) => {
      const book = $(".fb-book", fb), leaf = $(".fb-leaf", fb);
      const pages = JSON.parse(book.dataset.pages), title = book.dataset.title, last = pages.length / 2;
      const L = $(".fb-l", fb), R = $(".fb-r", fb), castL = $(".fb-cast-l", fb), castR = $(".fb-cast-r", fb);
      const count = $(".fb-count", fb), prev = $(".fb-prev", fb), next = $(".fb-next", fb), scrub = $(".fb-scrub", fb);
      const STRIPS = 12, DUR = 950, BEND = 70;   // BEND: extra degrees the free edge leads by, mid-turn
      const isCover = (i) => i === 0 || i === pages.length - 1;
      const num = (src) => (src && src.match(/p(\d+)\.jpg$/) || [])[1];

      // keep decoded copies of nearby pages so turns never stall on a decode
      const cache = new Map();
      const want = (i) => {
        const src = pages[i];
        if (!src || cache.has(src)) return cache.get(src)?.ready;
        const im = new Image();
        im.src = src;
        const ready = im.decode().catch(() => {});
        cache.set(src, { im, ready });
        return ready;
      };
      const warm = (spread) => { for (let i = 2 * spread - 7; i <= 2 * spread + 8; i++) if (i >= 0 && i < pages.length) want(i); };

      // gutter shading lives in the page itself, so flat pages and the leaf match exactly
      const gutter = (side, i) => isCover(i)
        ? `linear-gradient(to ${side}, rgba(0,0,0,.14), transparent 2.5%)`
        : `linear-gradient(to ${side}, rgba(0,0,0,.24), rgba(0,0,0,.07) 3%, transparent 9%)`;
      const paint = (el, i, side) => {
        const src = pages[i];
        el.hidden = i < 0 || i >= pages.length;
        if (el.hidden) return;
        const img = $("img", el);
        el.classList.toggle("blank", !src);
        if (src && img.getAttribute("src") !== src) img.src = src;
        img.hidden = !src;
        img.alt = src ? `${title}, ${i === 0 ? "front cover" : i === pages.length - 1 ? "back cover" : `page ${+num(src) || ""}`}` : "";
        el.style.setProperty("--gutter", gutter(side, i));
      };

      // the leaf: nested strips, each hinged on the right edge of the one before
      let strips = [];
      const build = (fi, bi) => {
        leaf.innerHTML = "";
        strips = [];
        let parent = leaf;
        for (let s = 0; s < STRIPS; s++) {
          const st = document.createElement("div");
          st.className = "fb-strip";
          const pos = (k) => `${(k / (STRIPS - 1)) * 100}% 0`;
          const face = (cls, i, k, side) => {
            const f = document.createElement("div");
            f.className = `fb-sf ${cls}`;
            const src = pages[i];
            f.style.backgroundImage = `${gutter(side, i)}${src ? `, url("${src}")` : ""}`;
            if (!src) f.style.backgroundColor = "var(--blank)";
            f.style.backgroundSize = `${STRIPS * 100}% 100%`;
            f.style.backgroundPosition = `${pos(k)}, ${pos(k)}`;
            return f;
          };
          st.append(face("f", fi, s, "right"), face("b", bi, STRIPS - 1 - s, "left"));
          parent.append(st);
          strips.push(st);
          parent = st;
        }
      };

      const ease = (t) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      const pose = (theta, bend) => {
        leaf.style.transform = `translateZ(1px) rotateY(${theta}deg)`;
        const beta = bend / STRIPS;
        strips.forEach((st, s) => {
          st.style.transform = s ? `rotateY(${beta}deg)` : "";
          // shade by angle at both edges of the strip, blended across it, so no banding
          const sh = (a) => ((1 - Math.abs(Math.cos(a * Math.PI / 180))) * .5).toFixed(3);
          st.style.setProperty("--s0", sh(theta + beta * s));
          st.style.setProperty("--s1", sh(theta + beta * (s + 1)));
        });
        const lift = Math.sin(-theta * Math.PI / 180);   // 0 flat, 1 standing upright
        castR.style.opacity = theta > -90 ? (lift * .55).toFixed(3) : 0;
        castL.style.opacity = theta <= -90 ? (lift * .55).toFixed(3) : 0;
      };

      let at = 0, anim = null;
      const label = () => {
        prev.disabled = at === 0;
        next.disabled = at === last;
        scrub.value = at;
        book.dataset.at = at === 0 ? "start" : at === last ? "end" : "open";
        if (at === 0) return (count.textContent = "Cover");
        if (at === last) return (count.textContent = "Back cover");
        const l = num(pages[2 * at - 1]), r = num(pages[2 * at]);
        // books whose page files carry no page numbers (Open This Wall: named by ink color) count spreads instead
        count.textContent = !pages.some((pg) => num(pg)) ? `Spread ${at} of ${last - 1}`
          : l && r ? `pp. ${+l}–${+r}` : `p. ${+(l || r) || ""}`.trim() || "Inside cover";
      };
      const settle = () => {
        paint(L, 2 * at - 1, "left");
        paint(R, 2 * at, "right");
        leaf.hidden = true;
        castL.style.opacity = castR.style.opacity = 0;
      };
      const finish = () => { if (anim) { cancelAnimationFrame(anim.raf); anim = null; settle(); } };

      const go = async (to, instant) => {
        to = Math.max(0, Math.min(last, to));
        finish();
        if (to === at) return;
        const dir = to > at ? 1 : -1;
        if (instant || reduce || Math.abs(to - at) > 1) {
          at = to; label(); warm(at); settle(); return;
        }
        // forward turns the leaf at → at+1 (front = current right, back = next left);
        // backward turns it back over (front = previous right, back = current left)
        const k = dir > 0 ? at : at - 1;
        const fi = 2 * k, bi = 2 * k + 1;
        await Promise.race([Promise.all([want(fi), want(bi), want(2 * to - 1), want(2 * to)]), new Promise((r) => setTimeout(r, 400))]);
        at = to;
        label();
        build(fi, bi);
        // what's revealed under the leaf
        if (dir > 0) paint(R, 2 * at, "right"); else paint(L, 2 * at - 1, "left");
        leaf.hidden = false;
        const t0 = performance.now();
        const step = (now) => {
          const t = Math.min(1, (now - t0) / DUR), e = ease(t);
          const theta = dir > 0 ? -180 * e : -180 * (1 - e);
          pose(theta, dir * -BEND * Math.sin(Math.PI * e));
          if (t < 1) anim.raf = requestAnimationFrame(step);
          else { anim = null; settle(); warm(at); }
        };
        pose(dir > 0 ? 0 : -180, 0);
        anim = { raf: requestAnimationFrame(step) };
      };

      warm(0);
      label();
      book.addEventListener("click", (e) => {
        const r = book.getBoundingClientRect();
        // closed: any click opens/closes towards the middle; open: right half forward, left half back
        if (at === 0) go(1);
        else if (at === last) go(last - 1);
        else go(e.clientX > r.left + r.width / 2 ? at + 1 : at - 1);
      });
      book.addEventListener("keydown", (e) => {
        if (e.key === "ArrowRight") { e.preventDefault(); go(at + 1); }
        if (e.key === "ArrowLeft") { e.preventDefault(); go(at - 1); }
      });
      prev.addEventListener("click", () => go(at - 1));
      next.addEventListener("click", () => go(at + 1));
      scrub.addEventListener("input", () => go(+scrub.value, true));
    });

    /* Masonry: items are dealt, in order, into whichever column is shortest, so the
       color sort still reads left to right, row by row. 4 columns, 2 on phones.
       An item marked data-pair (a tracklist) sits in the column right of the item before
       it (its cover). The pair waits, while the next single covers fill in, until two
       neighbouring columns are level, so its tops line up without leaving any gap. */
    $$(".gallery.masonry", proj).forEach((gal) => {
      const figs = $$("figure", gal);
      let cols = 0;
      const lay = () => {
        const k = innerWidth <= 760 ? 2 : +gal.dataset.cols || 4;
        if (k === cols) return;
        cols = k;
        const h = Array(k).fill(0);
        const cs = Array.from({ length: k }, () => Object.assign(document.createElement("div"), { className: "m-col" }));
        const GAP = 0.03;                               // 12px gap, as a fraction of a column's width
        const put = (f, i) => { cs[i].appendChild(f); h[i] += +f.dataset.ar + GAP; };
        // units: a single figure, or [cover, tracklist]
        const units = [];
        figs.forEach((f) => (f.hasAttribute("data-pair") && units.length ? units[units.length - 1].push(f) : units.push([f])));
        // neighbouring columns for a pair: level ones near the bottom edge of the wall so far,
        // or (when forced) the closest-to-level pair, placed with no padding
        const spot = (force) => {
          let c = -1, best = Infinity;
          const low = Math.min(...h);
          for (let i = 0; i < k - 1; i++) {
            const diff = Math.abs(h[i] - h[i + 1]), top = Math.max(h[i], h[i + 1]);
            if (!force && (diff > 0.005 || top > low + 0.6)) continue;
            const cost = top + diff * 4;
            if (cost < best) { best = cost; c = i; }
          }
          return c;
        };
        const waiting = [];                             // pairs looking for a level spot: [unit, singles placed since]
        const tryPairs = (force) => {
          for (let w = 0; w < waiting.length; w++) {
            const c = spot(force || waiting[w][1] >= 4);  // wait at most 4 covers, so pairs stay in their color
            if (c < 0) continue;
            put(waiting[w][0][0], c); put(waiting[w][0][1], c + 1);
            waiting.splice(w--, 1);
          }
        };
        units.forEach((u) => {
          if (u.length === 2 && k > 1) { waiting.push([u, 0]); tryPairs(); return; }
          u.forEach((f) => put(f, h.indexOf(Math.min(...h))));
          waiting.forEach((w) => w[1]++);
          tryPairs();
        });
        tryPairs(true);
        gal.replaceChildren(...cs);
      };
      lay();
      addEventListener("resize", lay);
    });

    /* Cover patches: the logo slides in when the cover is revealed; a click replays it. */
    // the flip cover ends on the photo alone: the page layers are removed the moment the front cover lands,
    // and the camera's 3D layer once it settles (a click replays it)
    $$(".p-flip", proj).forEach((el) => {
      // --sw: the photo's width, fitted whole inside the box. --z: how close the opening is, so the page (tipped
      // and turned) covers the whole box whatever its shape. box = where the magazine sits in the photo
      const box = (p.coverFlip.box || []).map(parseFloat), stage = $(".pf-stage", el);
      const fit = () => {
        const W = el.clientWidth, H = el.clientHeight, sw = Math.min(W, H * 1600 / 1067), sh = sw * 1067 / 1600;
        el.style.setProperty("--sw", `${sw}px`);
        stage.style.setProperty("--z", (1.4 * Math.max(W / (sw * box[2] / 100), H / (sh * box[3] / 100))).toFixed(3));
      };
      fit(); new ResizeObserver(fit).observe(el);
      el.addEventListener("animationend", (e) => {
        if (performance.now() - (el._replay || -1e9) < 1500) return;   // the last run's end, fired as a replay starts
        if (e.animationName === "pf-turn" && e.target === $(".pf-leaf:last-child", el)) el.classList.add("landed");
        if (e.animationName === "pf-zoom") el.classList.add("done");
      });
      el.addEventListener("click", () => { el._replay = performance.now(); el.classList.remove("landed", "done"); }, true);
    });
    $$(".fold", proj).forEach(initFold);
    $$(".laser", proj).forEach(initLaser);
    $$(".p-assemble, .p-flip, .p-slices, .p-slide", proj).forEach((el) => el.addEventListener("click", () => {
      el.classList.remove("go"); void el.offsetWidth; el.classList.add("go");
    }));
    /* Compare (before / after). An invisible range input covers the panel, so dragging,
       clicking and the arrow keys all move the line. When it first comes into view the
       second image wipes in from the right to the start position, unless someone has
       already touched it. */
    $$(".compare", proj).forEach((el) => {
      const range = $(".cmp-range", el);
      const set = (v) => el.style.setProperty("--x", `${v}%`);
      let touched = false;
      range.addEventListener("input", () => { touched = true; set(range.value); });
      if (reduce) return;
      const end = +range.value;
      set(100);
      const io4 = new IntersectionObserver((en) => {
        if (!en[0].isIntersecting) return;
        io4.disconnect();
        const t0 = performance.now() + 500, D = 1600;
        const step = (t) => {
          if (touched) return;
          const k = Math.min(1, Math.max(0, (t - t0) / D)), e = 1 - Math.pow(1 - k, 3);
          const v = 100 + (end - 100) * e;
          set(v); range.value = v;
          if (k < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }, { threshold: 0.45 });
      io4.observe(el);
    });

    // one in-memory copy per video file, shared by the wall and the viewer
    const blobs = new Map();
    const videoBlob = (url) => {
      if (!blobs.has(url)) blobs.set(url, fetch(url)
        .then((r) => { if (!r.ok) throw r.status; return r.blob(); })
        .then((b) => URL.createObjectURL(b))
        .catch((e) => { blobs.delete(url); throw e; }));
      return blobs.get(url);
    };

    /* Motion covers. Each file is downloaded whole as it nears the screen and played
       from memory. A paused, half-streamed <video> keeps its connection to the server
       open, and nine of them use up the browser's connections so the rest freeze.
       Downloading the whole file avoids that and makes the loop seamless.
       They play only while on screen. With reduced motion they stay on their first frame. */
    const vids = $$("figure.motion video", proj);
    if (vids.length) {
      const load = (v) => v._load || (v._load = videoBlob(v.dataset.src)
        .then((url) => { v.src = url; v.preload = "auto"; })
        .catch(() => { v._load = null; }));            // allow a retry next time it nears the screen
      const near = new IntersectionObserver((en) => en.forEach((e) => { if (e.isIntersecting) load(e.target); }), { rootMargin: "600px 0px" });
      const onScreen = new IntersectionObserver((en) => en.forEach((e) => {
        const v = e.target;
        v._on = e.isIntersecting;
        if (!v._on) return v.pause();
        if (!reduce) load(v).then(() => v._on && v.play().catch(() => {}));
      }), { threshold: 0.1 });
      vids.forEach((v) => { v.muted = true; v.defaultMuted = true; v.playsInline = true; v.setAttribute("webkit-playsinline", ""); near.observe(v); onScreen.observe(v); });
    }

    // place brand vectors inline so CSS can recolor them for dark / light mode
    $$("[data-vec]", proj).forEach(async (el) => {
      try { el.innerHTML = (await (await fetch(el.dataset.vec)).text()).replace(/<\?xml[^>]*>/, ""); } catch (_) { return; }
      if (el.classList.contains("cover-block")) (el.dataset.anim === "build" ? buildMark : growMark)(el);
    });

    /* Cover mark: grows out of itself like liquid ink, then floats very subtly.
       A "goo" filter (blur + sharp alpha threshold) makes the shapes melt together while
       they grow; the blur eases to 0 and the filter is removed so the final edges are the
       original crisp vector. */
    /* Cover mark, "build": icon pieces rise one by one like a structure going up, the
       letters and tagline reveal, and the plus draws as a line then splits and turns.
       All motion lives in CSS (see "PBC cover build" in styles.css). */
    function buildMark(el) {
      if (reduce) { el.classList.add("play", "done"); return; }
      const io3 = new IntersectionObserver((en) => {
        if (en[0].isIntersecting) { io3.disconnect(); setTimeout(() => el.classList.add("play"), 900); }
      }, { threshold: 0.35 });
      io3.observe(el);
    }

    function growMark(el) {
      const svg = $("svg", el);
      const paths = $$("path", svg);
      if (!svg || paths.length < 2 || reduce) return;
      const NS = "http://www.w3.org/2000/svg";
      const id = "goo-" + Math.random().toString(36).slice(2, 7);
      svg.style.overflow = "visible";
      svg.insertAdjacentHTML("afterbegin",
        `<defs><filter id="${id}" x="-60%" y="-60%" width="220%" height="220%" color-interpolation-filters="sRGB">` +
        `<feGaussianBlur in="SourceGraphic" stdDeviation="18"/>` +
        `<feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 26 -10"/></filter></defs>`);
      const goo = document.createElementNS(NS, "g");
      goo.setAttribute("class", "goo");
      goo.setAttribute("filter", `url(#${id})`);
      svg.appendChild(goo);
      // first path = the small dot, second = the connected body
      paths.forEach((p, i) => {
        const g = document.createElementNS(NS, "g");
        g.setAttribute("class", i === 0 ? "blob blob-dot" : "blob blob-body");
        g.appendChild(p);
        goo.appendChild(g);
      });
      const blur = $("feGaussianBlur", svg);
      const start = () => {
        el.classList.add("grow");
        const t0 = performance.now(), D = 1900;
        (function tick(now) {
          const k = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - k, 3);   // ease-out
          blur.setAttribute("stdDeviation", (18 * (1 - e)).toFixed(2));
          if (k < 1) requestAnimationFrame(tick);
          else { goo.removeAttribute("filter"); el.classList.add("floating"); }
        })(t0);
      };
      const io2 = new IntersectionObserver((en) => {
        if (en[0].isIntersecting) { io2.disconnect(); setTimeout(start, 900); }   // after the page + panel have faded in
      }, { threshold: 0.35 });
      io2.observe(el);
    }

    const lb = $(".lightbox"), lbImg = $("img", lb), lbCount = $("[data-lb-count]", lb);
    const lbCap = Object.assign(document.createElement("p"), { className: "lb-cap" });
    $(".lb-stage", lb).after(lbCap);
    let cur = 0;
    // motion covers play in the viewer too, from the same in-memory copy the wall uses
    const lbVid = Object.assign(document.createElement("video"), { muted: true, loop: true, playsInline: true, hidden: true });
    lbImg.after(lbVid);
    const show = (i) => {
      cur = (i + all.length) % all.length;
      const it = all[cur];
      lbImg.hidden = !!it.video; lbVid.hidden = !it.video;
      if (it.video) {
        lbImg.removeAttribute("src");
        const want = cur;
        videoBlob(it.video).then((url) => {
          if (cur !== want) return;                     // moved on to another item meanwhile
          lbVid.src = url;
          if (!reduce) lbVid.play().catch(() => {});
        }).catch(() => {});
      } else {
        lbVid.pause(); lbVid.removeAttribute("src"); lbVid.load();
        lbImg.src = it.src;
      }
      lbCount.textContent = `${pad(cur + 1)} / ${pad(all.length)}`;
      lbCap.textContent = it.cap || ""; lbCap.hidden = !it.cap;
    };
    const open = (i) => { show(i); lb.classList.add("open"); document.body.style.overflow = "hidden"; cursor.classList.remove("big"); };
    const close = () => { lb.classList.remove("open"); document.body.style.overflow = ""; lbVid.pause(); };
    $$("figure[data-i]", proj).forEach((f) => f.addEventListener("click", () => open(+f.dataset.i)));

    /* ---------- Accordion panoramas: a slow drift, and drag to go anywhere ----------
       Each strip glides sideways and turns back at either end. It stops only while it is
       held (mouse button or finger down) and carries on the moment it is let go, from
       wherever it was dragged, swiped or scrolled to. Reduced motion: no drift. */
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    $$(".pano", proj).forEach((pn) => {
      const SPEED = 28;                  // px per second
      let down = false, touching = false, x0 = 0, s0 = 0, pos = 0, dir = 1, last = 0, mine = false;
      pn.addEventListener("pointerdown", (e) => {
        if (e.pointerType !== "mouse" || e.button !== 0) return;
        down = true; x0 = e.clientX; s0 = pn.scrollLeft; pn.classList.add("dragging"); pn.setPointerCapture(e.pointerId);
      });
      pn.addEventListener("pointermove", (e) => { if (down) pn.scrollLeft = s0 - (e.clientX - x0); });
      const up = () => { down = false; pn.classList.remove("dragging"); pos = pn.scrollLeft; };
      pn.addEventListener("pointerup", up); pn.addEventListener("pointercancel", up); pn.addEventListener("lostpointercapture", up);
      pn.addEventListener("touchstart", () => { touching = true; }, { passive: true });
      const lift = () => { touching = false; pos = pn.scrollLeft; };
      pn.addEventListener("touchend", lift, { passive: true }); pn.addEventListener("touchcancel", lift, { passive: true });
      // a scroll the drift didn't make (trackpad, keys, swipe momentum): pick up from there, no pause
      pn.addEventListener("scroll", () => { if (!mine) pos = pn.scrollLeft; mine = false; }, { passive: true });
      if (still) return;
      const tick = (t) => {
        const dt = last ? Math.min(0.1, (t - last) / 1000) : 0; last = t;
        const max = pn.scrollWidth - pn.clientWidth;
        if (!down && !touching && max > 0 && !document.hidden) {
          pos += dir * SPEED * dt;
          if (pos >= max) { pos = max; dir = -1; } else if (pos <= 0) { pos = 0; dir = 1; }
          mine = true; pn.scrollLeft = pos;
        }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });

    /* ---------- Books shelf: the mockups lean a little toward the pointer ---------- */
    const touchy = matchMedia("(hover: none)").matches;
    $$(".shelf-stage", proj).forEach((st) => {
      const obj = st.firstElementChild, acc = st.dataset.kind === "accordion", card = st.closest(".shelf-book");
      const rest = { x: -8, y: 32 };   // both stand like the softcover
      const cl = (v) => Math.max(0, Math.min(1, v));
      let tx = rest.x, ty = rest.y, cx = tx, cy = ty, raf = 0;
      const set = () => { obj.style.setProperty("--rx", `${cx.toFixed(2)}deg`); obj.style.setProperty("--ry", `${cy.toFixed(2)}deg`); };
      set();
      if (still || touchy) return;   // phones: the books hold still
      const loop = () => {
        cx += (tx - cx) * 0.08; cy += (ty - cy) * 0.08; set();
        raf = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.05 ? requestAnimationFrame(loop) : 0;
      };
      const go = () => { if (!raf) raf = requestAnimationFrame(loop); };
      card.addEventListener("pointermove", (e) => {
        if (e.pointerType !== "mouse") return;
        const r = st.getBoundingClientRect();
        ty = rest.y + (cl((e.clientX - r.left) / r.width) - 0.5) * 22;
        tx = rest.x + (0.5 - cl((e.clientY - r.top) / r.height)) * 10;
        go();
      });
      card.addEventListener("pointerleave", () => { tx = rest.x; ty = rest.y; go(); });
    });

    /* ---------- Book mockups: click to see one large ----------
       The mockups are live CSS 3D, so the viewer shows a copy of the figure itself, sized up. */
    $$(".gallery.mockups", proj).forEach((gal) => {
      const figs = $$("figure[data-mk]", gal);
      const v = document.createElement("div");
      v.className = "lightbox mk-lb"; v.setAttribute("role", "dialog"); v.setAttribute("aria-label", "Mockup viewer");
      v.innerHTML = `<div class="lb-top"><span data-c></span><button type="button" data-x>Close ✕</button></div>
        <div class="lb-stage"><div class="gallery mockups"></div></div>
        <div class="lb-bottom"><button type="button" data-p><i class="ar ar-l" aria-hidden="true"></i>Prev</button><button type="button" data-n>Next<i class="ar" aria-hidden="true"></i></button></div>`;
      document.body.append(v);
      const holder = $(".gallery", v);
      let at = 0;
      const showMk = (i) => {
        at = (i + figs.length) % figs.length;
        const c = figs[at].cloneNode(true);
        c.classList.remove("reveal"); ["data-mk", "data-cursor", "tabindex", "role", "aria-label"].forEach((a) => c.removeAttribute(a));
        $$("img", c).forEach((im) => (im.loading = "eager"));
        holder.replaceChildren(c);
        $("[data-c]", v).textContent = `${pad(at + 1)} / ${pad(figs.length)}`;
      };
      const openMk = (i) => { showMk(i); v.classList.add("open"); document.body.style.overflow = "hidden"; cursor.classList.remove("big"); };
      const closeMk = () => { v.classList.remove("open"); document.body.style.overflow = ""; };
      figs.forEach((f, i) => {
        f.addEventListener("click", () => openMk(i));
        f.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openMk(i); } });
      });
      $("[data-x]", v).addEventListener("click", closeMk);
      $("[data-p]", v).addEventListener("click", () => showMk(at - 1));
      $("[data-n]", v).addEventListener("click", () => showMk(at + 1));
      $(".lb-stage", v).addEventListener("click", (e) => (e.target === e.currentTarget || e.target === holder) && closeMk());
      addEventListener("keydown", (e) => {
        if (!v.classList.contains("open")) return;
        if (e.key === "Escape") closeMk();
        if (e.key === "ArrowRight") showMk(at + 1);
        if (e.key === "ArrowLeft") showMk(at - 1);
      });
    });

    /* ---------- Looping, draggable carousels ---------- */
    $$(".carousel", proj).forEach((wrap) => {
      const track = $(".c-track", wrap);
      let x = 0, vel = 0, half = 0, hover = false, dragging = false, moved = 0, lastX = 0;
      const touch = matchMedia("(hover: none)").matches;
      const auto = reduce ? 0 : touch ? 1.4 : 0.6;   // px per frame when idle; faster on phones, where the screen is narrow
      const measure = () => (half = track.scrollWidth / 2);
      measure(); addEventListener("resize", measure);
      $$("img", track).forEach((im) => im.addEventListener("load", measure));
      wrap.addEventListener("mouseenter", () => (hover = !touch));
      wrap.addEventListener("mouseleave", () => (hover = false));
      wrap.addEventListener("pointerdown", (e) => { dragging = true; moved = 0; lastX = e.clientX; vel = 0; wrap.setPointerCapture(e.pointerId); wrap.classList.add("grabbing"); });
      wrap.addEventListener("pointermove", (e) => { if (!dragging) return; const dx = e.clientX - lastX; lastX = e.clientX; x += dx; vel = dx; moved += Math.abs(dx); });
      const end = (e) => {
        if (!dragging) return;
        dragging = false; wrap.classList.remove("grabbing");
        if (moved < 6) { const c = document.elementFromPoint(e.clientX, e.clientY)?.closest(".c-card"); if (c) open(+c.dataset.i); }
      };
      wrap.addEventListener("pointerup", end);
      wrap.addEventListener("pointercancel", () => { dragging = false; wrap.classList.remove("grabbing"); });
      (function tick() {
        if (!dragging) { vel *= 0.94; x += vel - (hover ? auto * 0.25 : auto); }
        if (half) { if (x <= -half) x += half; if (x > 0) x -= half; }
        track.style.transform = `translate3d(${x}px,0,0)`;
        requestAnimationFrame(tick);
      })();
    });
    $("[data-lb-close]", lb).addEventListener("click", close);
    $("[data-lb-prev]", lb).addEventListener("click", () => show(cur - 1));
    $("[data-lb-next]", lb).addEventListener("click", () => show(cur + 1));
    $(".lb-stage", lb).addEventListener("click", (e) => e.target === e.currentTarget && close());
    addEventListener("keydown", (e) => {
      if (!lb.classList.contains("open")) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") show(cur + 1);
      if (e.key === "ArrowLeft") show(cur - 1);
    });
  }

  observe();
  bindCursor();
})();

/* Dieline fold. It plays once, by itself, when it comes into view, and the finished box can then be dragged
   all the way round. It is one piece, exactly as on the printed dieline, tabs included: the bottom,
   four walls with glue tabs on the long walls' ends, and the lid hinged to the top of the back (NMSD) wall, with
   corner tabs on its side lips. It opens facing the viewer, printed side out (turned to lie across a wide screen),
   and folds the way the real one does, every flap folding back away from the print: long walls, their tabs, then
   the end walls over the tabs; the lid's side lips, their corner tabs, the far lip; then the lid closes. The
   finished box stands up and turns to its front, and can then be dragged round like a model.
   Sizes are the panel artwork's pixel sizes, which share one print resolution. */
function initFold(fig) {
  const dir = fig.dataset.fold, stage = fig.querySelector(".fd-stage"), scene = fig.querySelector(".fd-scene");
  const B = { L: 3450, W: 2568, H: 1350 }, T = { L: 3543, W: 2607, H: 600, C: 1350 };
  // a panel: the printed face (towards the viewer while flat), shading over it, and the plain board behind
  const P = (cls, art, kids = "") => `<div class="fd-p ${cls}">${art ? `<i class="fd-o" data-rot="${art[1]}" style="background-image:url('${dir}${art[0]}.jpg')"></i>` : `<i class="fd-o" data-rot="0"></i>`}<i class="fd-sh"></i><i class="fd-w"></i>${kids}</div>`;
  // front (NIKEMIND) = +y, the lid beyond the back wall (-y); as the sheet is printed, turned end for end
  scene.innerHTML = `<div class="fd-g fd-base">${P("fd-mid", ["bottom", 180],
      P("fd-front", ["longside1", 180], P("fd-tab fd-tl", null) + P("fd-tab fd-tr", null)) +
      P("fd-back", ["longside2", 0], P("fd-tab fd-tl", null) + P("fd-tab fd-tr", null) +
        P("fd-lid", ["top", 180],
          P("fd-lleft", ["topshortside2", 0], P("fd-ltab", ["topcorner2", 0])) +
          P("fd-lright", ["topshortside1", 0], P("fd-ltab", ["topcorner1", 0])) +
          P("fd-lfar", ["toplongside", 0]))) +
      P("fd-left", ["shortside2", -90]) +
      P("fd-right", ["shortside1", 90]))}</div>`;
  const q = (sel) => scene.querySelector(sel), qa = (sel) => [...scene.querySelectorAll(sel)], base = q(".fd-base");
  const px = (el, o) => Object.entries(o).forEach(([k, v]) => (el.style[k] = typeof v === "number" ? `${v}px` : v));
  // the flat piece: as wide as the base cross, as long as front wall + bottom + back wall + lid + corner tab
  const PW = Math.max(B.L + 2 * B.H, T.L + 2 * T.H), PL = B.H + B.W + B.H + T.W + T.C, YC = (T.W + T.C) / 2;
  let k = 1, wide = true, SH = 0;

  const lay0 = () => {
    const L = B.L * k, W = B.W * k, H = B.H * k, l = T.L * k, w = T.W * k, h = T.H * k, cT = T.C * k;
    px(q(".fd-mid"), { width: L, height: W, left: -L / 2, top: -W / 2 });
    px(q(".fd-front"), { width: L, height: H, left: 0, top: W, transformOrigin: "50% 0" });
    px(q(".fd-back"), { width: L, height: H, left: 0, top: -H, transformOrigin: "50% 100%" });
    px(q(".fd-left"), { width: H, height: W, left: -H, top: 0, transformOrigin: "100% 50%" });
    px(q(".fd-right"), { width: H, height: W, left: L, top: 0, transformOrigin: "0 50%" });
    // glue tabs, a hair shorter than the wall so they sit inside the end walls
    qa(".fd-tl").forEach((t) => px(t, { width: H, height: H * 0.97, left: -H, top: H * 0.015, transformOrigin: "100% 50%" }));
    qa(".fd-tr").forEach((t) => px(t, { width: H, height: H * 0.97, left: L, top: H * 0.015, transformOrigin: "0 50%" }));
    px(q(".fd-lid"), { width: l, height: w, left: (L - l) / 2, top: -w, transformOrigin: "50% 100%" });
    px(q(".fd-lleft"), { width: h, height: w, left: -h, top: 0, transformOrigin: "100% 50%" });
    px(q(".fd-lright"), { width: h, height: w, left: l, top: 0, transformOrigin: "0 50%" });
    px(q(".fd-lfar"), { width: l, height: h, left: 0, top: -h, transformOrigin: "50% 100%" });
    qa(".fd-ltab").forEach((t) => px(t, { width: h * 0.97, height: cT, left: h * 0.015, top: -cT, transformOrigin: "50% 100%" }));
    // artwork turned a quarter: the face is the panel's height wide, centred, then rotated into place
    qa(".fd-o").forEach((f) => {
      const r = +f.dataset.rot, pw = f.parentNode.offsetWidth, ph = f.parentNode.offsetHeight;
      if (Math.abs(r) === 90) px(f, { width: ph, height: pw, left: (pw - ph) / 2, top: (ph - pw) / 2, transform: `rotate(${r}deg)` });
      else px(f, { width: pw, height: ph, left: 0, top: 0, transform: r ? `rotate(${r}deg)` : "" });
    });
  };
  // the stage: 16:9 (4:5 on phones), never taller than the window below the menu bar
  const NAV = 72;
  const lay = () => {
    const W = fig.clientWidth, vh = innerHeight;
    SH = Math.round(Math.min(W * (W > 760 ? 9 / 16 : 5 / 4), vh - NAV - 32));
    stage.style.height = `${SH}px`;
    wide = W / SH > 1.15;   // wide: the piece lies across the screen; narrow: down it, as printed
    k = wide ? Math.min(W * 0.92 / PL, SH * 0.9 / PW) : Math.min(W * 0.9 / PW, SH * 0.92 / PL);
    stage.style.perspective = `${Math.round(Math.max(W, SH) * 2.4)}px`;
    lay0(); measure(); frame(last);
  };

  // timeline, in seconds-ish (it plays at RATE units a second)
  const END = 7, ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const seg = (t, a, b) => ease(Math.min(1, Math.max(0, (t - a) / (b - a))));
  const mix = (a, b, x) => a + (b - a) * x;
  const sh = (el, v) => el.style.setProperty("--sh", v.toFixed(3));
  let drag = { yaw: 0, pitch: 0 }, last = 0, sampling = false, FIT = [];
  // the scale at each moment that keeps the whole piece in the frame, however it is turned: every frame is
  // posed once at scale 1 and its on-screen extent measured, then the smallest fit nearby is used so the size
  // eases rather than jumps (the finished box is also measured all the way round, for dragging)
  const STEP = 0.1;
  const extent = () => {
    const sr = stage.getBoundingClientRect(), cx = sr.left + sr.width / 2, cy = sr.top + sr.height / 2;
    let ex = 1, ey = 1;
    qa(".fd-p").forEach((p) => {
      const r = p.getBoundingClientRect();
      ex = Math.max(ex, cx - r.left, r.right - cx); ey = Math.max(ey, cy - r.top, r.bottom - cy);
    });
    return Math.min((sr.width / 2) * 0.94 / ex, (sr.height / 2) * 0.9 / ey);
  };
  const measure = () => {
    sampling = true;
    const raw = [], saved = drag;
    for (let t = 0; t <= END + 1e-6; t += STEP) {
      let f = 1.7;
      // the finished box is measured from every side, top and bottom included, since it can be turned any way
      const yaws = t > END - 0.7 ? [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330] : [0];
      const pitches = yaws.length > 1 ? [-180, -135, -90, -45, 0, 45, 90, 135] : [0];
      for (const y of yaws) for (const pc of pitches) { drag = { yaw: y, pitch: pc }; frame(t); f = Math.min(f, extent()); }
      raw.push(f);
    }
    drag = saved; sampling = false;
    // smallest fit within 1.6 units, then averaged twice over 0.6: never bigger than the frame allows at any
    // moment, and the size glides instead of stepping
    const win = (a, r, f) => a.map((_, n) => f(a.slice(Math.max(0, n - r), n + r + 1)));
    const avg = (v) => v.reduce((x, y) => x + y, 0) / v.length;
    FIT = win(win(win(raw, 16, (v) => Math.min(...v)), 6, avg), 6, avg);
  };
  const fitAt = (t) => {
    if (!FIT.length) return 1;
    const x = Math.min(FIT.length - 1, Math.max(0, t / STEP)), n = Math.floor(x), m2 = Math.min(FIT.length - 1, n + 1);
    return mix(FIT[n], FIT[m2], x - n);
  };
  const frame = (t) => {
    if (!sampling) last = t;
    const lw = 90 * seg(t, 0.5, 1.5), tb = 90 * seg(t, 1.3, 2.0), ew = 90 * seg(t, 1.8, 2.8);   // base
    const ls = 90 * seg(t, 0.9, 1.8), lt = 90 * seg(t, 1.6, 2.3), lf = 90 * seg(t, 2.1, 2.9);   // lid lips
    const shut = 90 * seg(t, 3.0, 4.4), up = seg(t, 3.5, 5.6), cen = seg(t, 0.8, 2.6);   // it turns while the lid closes
    const done = sampling ? 1 : seg(t, END - 1.2, END - 0.4);
    if (!sampling) fig.classList.toggle("fd-done", t > END - 0.6);
    // every flap folds back, away from the print
    q(".fd-front").style.transform = `rotateX(${-lw}deg)`;
    q(".fd-back").style.transform = `rotateX(${lw}deg)`;
    qa(".fd-tl").forEach((e) => (e.style.transform = `translateX(${1.5 * tb / 90}px) rotateY(${-tb}deg)`));
    qa(".fd-tr").forEach((e) => (e.style.transform = `translateX(${-1.5 * tb / 90}px) rotateY(${tb}deg)`));
    q(".fd-left").style.transform = `rotateY(${-ew}deg)`;
    q(".fd-right").style.transform = `rotateY(${ew}deg)`;
    q(".fd-lleft").style.transform = `rotateY(${-ls}deg)`;
    q(".fd-lright").style.transform = `rotateY(${ls}deg)`;
    qa(".fd-ltab").forEach((e) => (e.style.transform = `translateY(${1.5 * lt / 90}px) rotateX(${lt}deg)`));
    q(".fd-lfar").style.transform = `rotateX(${lf}deg)`;
    q(".fd-lid").style.transform = `rotateX(${shut}deg)`;
    // light from above and to the front: the ends and lips a little darker than the faces
    sh(q(".fd-left"), 0.2 * ew / 90); sh(q(".fd-right"), 0.12 * ew / 90); sh(q(".fd-back"), 0.08 * lw / 90);
    sh(q(".fd-lleft"), 0.2 * ls / 90); sh(q(".fd-lright"), 0.12 * ls / 90);
    // the box (centred on itself once folded) stands up and turns to its front; dragging turns it further
    const H = B.H * k;
    base.style.transform = `translate3d(0, ${mix(YC * k, 0, cen)}px, ${mix(0, H / 2, cen)}px)`;
    const s = sampling ? 1 : fitAt(t);
    // the camera always looks a little down on the box, so its opening never points down: while folding the
    // box lies on its side, bottom towards the viewer, then tips back onto its bottom (bottom down, opening up)
    // as it starts to fold the camera swings round to look into the box from the side, so the walls, tabs and
    // lid can be seen folding; the box lies long-ways, then stands and turns to its front
    const pitch = mix(0, -17, seg(t, 0.3, 1.6)) + mix(0, -9, up) + drag.pitch * done;   // near eye level while folding
    const turn = mix(0, 125, seg(t, 0.3, 1.9)) * (1 - up);
    const roll = mix(wide ? 90 : 180, 180, seg(t, 0.3, 1.6)) + mix(0, -35, up) + drag.yaw * done;
    scene.style.transform = `scale(${s}) rotateX(${pitch}deg) rotateY(${turn}deg) rotateX(${-90 * up}deg) rotateZ(${roll}deg)`;
  };
  // play once when at least half of it is in view (straight to the finished box if motion is reduced)
  const RATE = 1.45;   // timeline units a second: about five and a half seconds in all
  let raf = 0, played = false;
  const play = () => {
    if (played) return; played = true;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return frame(END);
    const t0 = performance.now() + 500;   // a moment on the flat print first
    const tick = (now) => { const t = Math.min(END, Math.max(0, ((now - t0) / 1000) * RATE)); frame(t); if (t < END) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
  };
  new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && play()), { threshold: 0.5 }).observe(stage);
  // drag to turn the finished box: sideways spins it, up and down (mouse) tips it
  let pt = null;
  stage.addEventListener("pointerdown", (e) => {
    if (!fig.classList.contains("fd-done")) return;
    pt = { x: e.clientX, y: e.clientY, yaw: drag.yaw, pitch: drag.pitch, mouse: e.pointerType === "mouse" };
    stage.setPointerCapture(e.pointerId); stage.classList.add("fd-grab");
  });
  stage.addEventListener("pointermove", (e) => {
    if (!pt) return;
    drag.yaw = pt.yaw + (e.clientX - pt.x) * 0.45;
    if (pt.mouse) drag.pitch = pt.pitch - (e.clientY - pt.y) * 0.45;   // all the way over, underside included
    frame(last);
  });
  const endDrag = () => { pt = null; stage.classList.remove("fd-grab"); };
  stage.addEventListener("pointerup", endDrag); stage.addEventListener("pointercancel", endDrag);
  fig._at = (t) => frame(t);   // for checking a frame by hand
  fig._replay = () => { cancelAnimationFrame(raf); played = false; play(); };
  addEventListener("resize", lay);
  new ResizeObserver(lay).observe(fig.parentNode);
  lay();
}

/* Laser engraving. The label artwork (light marks on black) is engraved into a brushed silver plate the way the
   cutter does it: a head rasters back and forth down the plate a line at a time, skipping blank lines, and each
   mark glows hot as it is burnt, then cools to the dark grey of engraved steel. Plays once when it comes into
   view (straight to the finished plate if motion is reduced). */
function initLaser(fig) {
  const cv = fig.querySelector("canvas"), ctx = cv.getContext("2d"), img = new Image();
  let W = 0, H = 0, metal, burnt, hot, rows = [], total = 0, t0 = 0, raf = 0, state = "wait";
  const BAND = 0.012;   // line height, as a share of the plate's height
  const make = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
  const build = () => {
    const r = fig.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
    W = Math.max(2, Math.round(r.width * dpr)); H = Math.max(2, Math.round(r.height * dpr));
    cv.width = W; cv.height = H;
    // brushed silver: a cool gradient, fine horizontal grain, a soft diagonal sheen
    metal = make(W, H); let g = metal.getContext("2d");
    const lg = g.createLinearGradient(0, 0, 0, H);
    lg.addColorStop(0, "#d9dcdf"); lg.addColorStop(0.45, "#eef0f1"); lg.addColorStop(0.55, "#c6cacd"); lg.addColorStop(1, "#b6babe");
    g.fillStyle = lg; g.fillRect(0, 0, W, H);
    for (let n = 0; n < H * 1.6; n++) {
      g.fillStyle = Math.random() < 0.5 ? `rgba(255,255,255,${Math.random() * 0.16})` : `rgba(60,64,70,${Math.random() * 0.1})`;
      const y = Math.random() * H, x = Math.random() * W * 0.6 - W * 0.1;
      g.fillRect(x, y, W * (0.3 + Math.random() * 0.8), Math.max(1, dpr * 0.6));
    }
    const sg = g.createLinearGradient(0, 0, W, H);
    sg.addColorStop(0, "rgba(255,255,255,0)"); sg.addColorStop(0.42, "rgba(255,255,255,.28)"); sg.addColorStop(0.5, "rgba(255,255,255,0)");
    g.fillStyle = sg; g.fillRect(0, 0, W, H);
    // the artwork as a mask: its light parts are what the laser burns
    const m = make(W, H), mg = m.getContext("2d");
    mg.drawImage(img, 0, 0, W, H);
    const id = mg.getImageData(0, 0, W, H), px = id.data;
    for (let k = 0; k < px.length; k += 4) { const a = (px[k] + px[k + 1] + px[k + 2]) / 3; px[k] = px[k + 1] = px[k + 2] = 0; px[k + 3] = a > 40 ? Math.min(255, (a - 40) * 1.3) : 0; }
    mg.putImageData(id, 0, 0);
    const tint = (col) => { const c = make(W, H), cg = c.getContext("2d"); cg.drawImage(m, 0, 0); cg.globalCompositeOperation = "source-in"; cg.fillStyle = col; cg.fillRect(0, 0, W, H); return c; };
    burnt = tint("#26282b"); hot = tint("#ffb45e");
    // the lines with something to burn, and how far across each one runs
    const bh = Math.max(1, Math.round(H * BAND)); rows = []; total = 0;
    for (let y = 0, i = 0; y < H; y += bh, i++) {
      let x0 = W, x1 = -1;
      for (let yy = y; yy < Math.min(H, y + bh); yy++) for (let x = 0; x < W; x++) if (px[(yy * W + x) * 4 + 3] > 0) { if (x < x0) x0 = x; if (x > x1) x1 = x; }
      if (x1 >= 0) { const dur = 0.25 + (x1 - x0) / W; rows.push({ y, h: Math.min(bh, H - y), x0, x1, ltr: rows.length % 2 === 0, start: total, dur }); total += dur; }
    }
  };
  const draw = (u) => {   // u: progress through the lines, in line units
    ctx.clearRect(0, 0, W, H); ctx.drawImage(metal, 0, 0);
    let head = null;
    ctx.save(); ctx.beginPath();
    for (const r of rows) {
      if (u >= r.start + r.dur) ctx.rect(0, r.y, W, r.h);
      else if (u > r.start) {
        const f = (u - r.start) / r.dur, x = r.ltr ? r.x0 + (r.x1 - r.x0) * f : r.x1 - (r.x1 - r.x0) * f;
        ctx.rect(r.ltr ? 0 : x, r.y, r.ltr ? x : W - x, r.h); head = { x, y: r.y + r.h / 2 };
      }
    }
    ctx.clip(); ctx.drawImage(burnt, 0, 0); ctx.restore();
    // still-hot marks: the last few lines, fading as they cool
    for (const r of rows) {
      const age = u - r.start; if (age <= 0 || age > 6) continue;
      const f = Math.min(1, age / r.dur), x = r.ltr ? r.x0 + (r.x1 - r.x0) * f : r.x1 - (r.x1 - r.x0) * f;
      ctx.save(); ctx.globalAlpha = Math.max(0, 1 - Math.max(0, age - r.dur) / 5) * 0.9;
      ctx.beginPath(); ctx.rect(r.ltr ? 0 : x, r.y, r.ltr ? x : W - x, r.h); ctx.clip(); ctx.drawImage(hot, 0, 0); ctx.restore();
    }
    if (head) {   // the beam: a white-hot point in an orange bloom
      const R = H * 0.07, gr = ctx.createRadialGradient(head.x, head.y, 0, head.x, head.y, R);
      gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.12, "rgba(255,214,150,.95)"); gr.addColorStop(0.4, "rgba(255,120,40,.35)"); gr.addColorStop(1, "rgba(255,90,20,0)");
      ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = gr; ctx.fillRect(head.x - R, head.y - R, R * 2, R * 2); ctx.globalCompositeOperation = "source-over";
    }
  };
  const tick = (now) => {
    const v = Math.min(total + 6, ((now - t0) / 1000) * (total / 4.2));   // the whole plate in about 4.2s
    draw(v); if (v < total + 6) raf = requestAnimationFrame(tick); else state = "done";
  };
  const start = () => {
    if (state !== "ready") return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { draw(total + 6); state = "done"; return; }
    state = "playing"; t0 = performance.now(); raf = requestAnimationFrame(tick);
  };
  let seen = false;
  new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { seen = true; start(); } }), { threshold: 0.6 }).observe(fig);
  img.onload = () => { build(); draw(0); state = "ready"; if (seen) start(); };
  img.src = fig.dataset.laser;
  new ResizeObserver(() => {
    if (!img.complete || !W) return;
    const r = fig.getBoundingClientRect(); if (Math.abs(r.width * Math.min(2, devicePixelRatio || 1) - W) < 2) return;
    build(); if (state === "done") draw(total + 6); else if (state === "ready") draw(0);
  }).observe(fig);
  fig._replay = () => { cancelAnimationFrame(raf); state = "ready"; start(); };
}

/* Testimonials (About): a testimonial longer than the shortest one is cut to that height with a fade,
   and opens with "Read more" or a tap on the faded text. */
(() => {
  const bodies = [...document.querySelectorAll(".quote .q-body")];
  if (bodies.length < 2) return;
  const fit = () => {
    bodies.forEach((b) => b.classList.contains("open") || b.style.removeProperty("max-height"));
    const plain = bodies.map((b) => { b.classList.remove("q-clip"); return b.scrollHeight; });
    const base = Math.min(...plain);
    bodies.forEach((b, i) => {
      const long = plain[i] > base * 1.3;
      let btn = b.parentElement.querySelector(".q-more");
      if (!long) { btn && btn.remove(); return; }
      // cut height: the shortest quote's, but never shorter than this quote's own left column, so the two sides end together
      const side = b.parentElement.querySelector(".q-side"), sideH = side && innerWidth > 760 ? side.offsetHeight : 0;
      const cut = Math.max(base, sideH) + parseFloat(getComputedStyle(b).fontSize) * 3;   // + a few faded lines that invite the tap
      b.classList.add("q-clip"); b.style.setProperty("--clip", (b.classList.contains("open") ? plain[i] : cut) + "px");
      b.dataset.full = plain[i]; b.dataset.base = cut;
      if (!btn) {
        btn = document.createElement("button"); btn.type = "button"; btn.className = "q-more";
        btn.setAttribute("aria-expanded", "false"); btn.innerHTML = '<span>Read more</span><i aria-hidden="true">↓</i>';
        b.after(btn);
        const toggle = () => {
          const open = !b.classList.contains("open");
          b.classList.toggle("open", open); btn.setAttribute("aria-expanded", open);
          btn.firstChild.textContent = open ? "Show less" : "Read more";
          b.style.setProperty("--clip", (open ? b.dataset.full : b.dataset.base) + "px");
        };
        btn.addEventListener("click", toggle);
        b.addEventListener("click", () => b.classList.contains("open") || toggle());
      }
    });
  };
  fit(); addEventListener("load", fit); let t; addEventListener("resize", () => { clearTimeout(t); t = setTimeout(fit, 150); });
})();
