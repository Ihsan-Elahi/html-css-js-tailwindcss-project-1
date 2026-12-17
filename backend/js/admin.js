(() => {
  const sidebar = document.querySelector("#admin-sidebar");
  const menuToggle = document.querySelector("#admin-menu-toggle");

  if (sidebar && menuToggle) {
    menuToggle.addEventListener("click", () => {
      const open = !sidebar.classList.contains("is-open");
      sidebar.classList.toggle("is-open", open);
      menuToggle.setAttribute("aria-expanded", String(open));
      menuToggle.setAttribute("aria-label", open ? "Close admin navigation" : "Open admin navigation");
    });

    window.addEventListener("resize", () => {
      if (window.matchMedia("(min-width: 821px)").matches) {
        sidebar.classList.remove("is-open");
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "Open admin navigation");
      }
    });
  }

  document.querySelectorAll("form[data-confirm]").forEach((form) => {
    form.addEventListener("submit", (event) => {
      if (!window.confirm(form.dataset.confirm || "Are you sure?")) {
        event.preventDefault();
      }
    });
  });

  document.querySelectorAll(".admin-toast.is-visible").forEach((toast) => {
    window.setTimeout(() => toast.classList.remove("is-visible"), 4000);
  });
})();
