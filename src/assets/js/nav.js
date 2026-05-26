(() => {
  const nav = document.querySelector("#cs-navigation");
  if (!nav) return;

  // Transparent → solid scroll effect (home page only)
  if (window.location.pathname !== "/") {
    nav.classList.add("cs-scrolled");
  } else {
    const onScroll = () =>
      nav.classList.toggle("cs-scrolled", window.scrollY > 300);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  // Hamburger toggle
  const toggle = nav.querySelector(".cs-menu-toggle");
  const menu = nav.querySelector(".cs-nav");
  if (toggle && menu) {
    toggle.addEventListener("click", () => {
      const open = menu.classList.toggle("cs-open");
      toggle.classList.toggle("cs-active", open);
      toggle.setAttribute("aria-expanded", open);
    });
    // Close on link click
    menu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        menu.classList.remove("cs-open");
        toggle.classList.remove("cs-active");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  window.addEventListener("pageshow", (e) => {
    if (!e.persisted) return;
    if (toggle && menu) {
      menu.classList.remove("cs-open");
      toggle.classList.remove("cs-active");
      toggle.setAttribute("aria-expanded", "false");
    }
  });
})();
