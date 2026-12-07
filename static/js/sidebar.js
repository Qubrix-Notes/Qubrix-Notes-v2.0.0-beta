document.addEventListener("DOMContentLoaded", () => {
  const menuContainer = document.querySelector(".editor-menu");
  const triggerBtn = document.getElementById("editor-menu-trigger");
  const menuOptions = document.getElementById("editor-menu-options");
  let closeTimeout;

  if (!menuContainer || !triggerBtn || !menuOptions) return;

  const openMenu = () => {
    clearTimeout(closeTimeout);
    menuContainer.classList.add("is-open");
    triggerBtn.setAttribute("aria-expanded", "true");
    menuOptions.setAttribute("aria-hidden", "false");
  };

  const closeMenu = () => {
    closeTimeout = setTimeout(() => {
      menuContainer.classList.remove("is-open");
      triggerBtn.setAttribute("aria-expanded", "false");
      menuOptions.setAttribute("aria-hidden", "true");
    }, 150);
  };

  menuContainer.addEventListener("mouseenter", openMenu);
  menuContainer.addEventListener("mouseleave", closeMenu);

  menuContainer.addEventListener("focusin", openMenu);
  menuContainer.addEventListener("focusout", (e) => {
    if (!menuContainer.contains(e.relatedTarget)) {
      closeMenu();
    }
  });
});
