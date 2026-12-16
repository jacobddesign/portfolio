/* ==========================================================
   SHARED SHELL — header, mobile menu, footer, cursor, page wipe.
   Every page loads this first, so nav links live in ONE place.
   Pages mark themselves with <body data-page="home|projects|about|contact|project">.
   ========================================================== */
(() => {
  const NAV = [
    { href: "projects.html", label: "Projects", page: "projects" },
    { href: "about.html", label: "About", page: "about" },
    { href: "contact.html", label: "Contact", page: "contact" },
  ];
  const page = document.body.dataset.page || "";
  const cur = (n) => (n.page === page || (page === "project" && n.page === "projects") ? ' aria-current="page"' : "");

  const header = `
    <div class="curtain"></div>
    <div class="cursor"><span></span></div>
    <header class="site-header">
      <a class="logo" href="index.html" aria-label="Jacob Diebler — home" data-logo></a>
      <div class="nav-right">
        <nav class="nav">
          ${NAV.map((n) => `<a href="${n.href}"${cur(n)}><span>${n.label}</span><span>${n.label}</span></a>`).join("")}
        </nav>
        <button class="theme-switch" type="button" role="switch" aria-checked="false" data-theme-toggle>
          <span class="knob"></span><span class="sr">Light mode</span>
        </button>
        <button class="menu-btn" data-menu-open>Menu</button>
      </div>
    </header>
    <div class="menu" aria-hidden="true">
      <div class="menu-top"><span>Jacob Diebler®</span><button data-menu-close>Close</button></div>
      <ul class="menu-links">
        <li><a href="index.html">Home</a></li>
        ${NAV.map((n) => `<li><a href="${n.href}">${n.label}</a></li>`).join("")}
      </ul>
      <div class="menu-bottom">Graphic designer · Visual artist · Photographer</div>
    </div>`;

  const footer = `
    <footer class="site-footer">
      <p class="name chars" data-fit>JACOB DIEBLER</p>
      <div class="links">
        ${[{ href: "index.html", label: "Home" }, ...NAV].map((n) => `<a href="${n.href}"><span>${n.label}</span><span>${n.label}</span></a>`).join("")}
      </div>
      <small><span data-year></span> JacobDiebler®. All rights reserved.</small>
    </footer>`;

  document.body.insertAdjacentHTML("afterbegin", header);

  /* ---------- Light / dark switch (choice is remembered per visitor) ---------- */
  const root = document.documentElement;
  // pages also do this in <head> to avoid a flash; this is the fallback
  try { if (localStorage.getItem("jd-theme") === "light") root.dataset.theme = "light"; } catch (_) {}
  const toggle = document.querySelector("[data-theme-toggle]");
  const sync = () => toggle.setAttribute("aria-checked", String(root.dataset.theme === "light"));
  sync();
  toggle.addEventListener("click", () => {
    const light = root.dataset.theme !== "light";
    root.classList.add("theme-anim");                    // fade colors instead of snapping
    if (light) root.dataset.theme = "light"; else delete root.dataset.theme;
    try { localStorage.setItem("jd-theme", light ? "light" : "dark"); } catch (_) {}
    sync();
    setTimeout(() => root.classList.remove("theme-anim"), 500);
  });
  const main = document.querySelector("main");
  (main || document.body).insertAdjacentHTML(main ? "afterend" : "beforeend", footer);
})();

// iPhones only apply :active styles (the tile overlay while a finger is down) when a touch listener exists
document.addEventListener("touchstart", () => {}, { passive: true });
