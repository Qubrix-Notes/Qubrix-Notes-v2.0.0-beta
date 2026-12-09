const trackedSections = Array.from(
  document.querySelectorAll(".home-card > section[id]"),
);
const footerPanel = document.querySelector(".home-card > .home-footer");
const panels = footerPanel ? [...trackedSections, footerPanel] : trackedSections;
const initialSection = trackedSections.find(
  (section) => `#${section.id}` === window.location.hash,
);
let activePanelIndex = initialSection ? panels.indexOf(initialSection) : 0;
let transitioning = false;
let offerDismissed = false;
let wheelLocked = false;
let wheelUnlockTimer;
let touchStart;

panels.forEach((panel, index) => {
  const isActive = index === activePanelIndex;
  panel.hidden = !isActive;
  panel.classList.toggle("is-active", isActive);
  panel.setAttribute("aria-hidden", String(!isActive));
});
document.documentElement.classList.add("section-swap-ready");
document.body.classList.add("section-swap-ready");

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) entry.target.classList.add("is-visible");
  });
});
document
  .querySelectorAll(".home-card > .reveal-section")
  .forEach((section) => revealObserver.observe(section));

const sectionHashObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;

    const nextHash = `#${entry.target.id}`;
    if (window.location.hash !== nextHash) {
      window.history.replaceState(window.history.state, "", nextHash);
    }
  });
});
trackedSections.forEach((section) => sectionHashObserver.observe(section));

const offer = document.querySelector(".scroll-offer");
const offerClose = document.querySelector(".offer-close");
const updateOffer = () => {
  if (!offer) return;

  offer.classList.toggle(
    "is-visible",
    !offerDismissed &&
      activePanelIndex > 0 &&
      activePanelIndex < panels.length - 1,
  );
};
updateOffer();

const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;
const panelTransitionMs = prefersReducedMotion ? 0 : 180;

const changePanel = (nextIndex) => {
  if (
    transitioning ||
    nextIndex < 0 ||
    nextIndex >= panels.length ||
    nextIndex === activePanelIndex
  ) {
    return false;
  }

  transitioning = true;
  const currentPanel = panels[activePanelIndex];
  const nextPanel = panels[nextIndex];
  currentPanel.classList.remove("is-active");
  currentPanel.classList.add("is-exiting");
  currentPanel.setAttribute("aria-hidden", "true");

  const showNextPanel = () => {
    currentPanel.hidden = true;
    currentPanel.classList.remove("is-exiting");
    nextPanel.hidden = false;
    nextPanel.scrollTop = 0;
    nextPanel.setAttribute("aria-hidden", "false");

    const activateNextPanel = () => {
      nextPanel.classList.add("is-active");
      activePanelIndex = nextIndex;
      updateOffer();
      window.setTimeout(() => {
        transitioning = false;
      }, panelTransitionMs);
    };

    if (panelTransitionMs === 0) {
      activateNextPanel();
    } else {
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(activateNextPanel);
      });
    }
  };

  if (panelTransitionMs === 0) {
    showNextPanel();
  } else {
    window.setTimeout(showNextPanel, panelTransitionMs);
  }

  return true;
};

const activePanel = () => panels[activePanelIndex];
const panelCanScroll = (panel, direction) => {
  if (!panel) return false;
  return direction > 0
    ? panel.scrollTop + panel.clientHeight < panel.scrollHeight - 1
    : panel.scrollTop > 1;
};

const lockWheelGesture = () => {
  wheelLocked = true;
  window.clearTimeout(wheelUnlockTimer);
  wheelUnlockTimer = window.setTimeout(() => {
    wheelLocked = false;
  }, 500);
};

window.addEventListener(
  "wheel",
  (event) => {
    const direction = Math.sign(event.deltaY);
    if (!direction) return;

    if (transitioning || wheelLocked) {
      event.preventDefault();
      lockWheelGesture();
      return;
    }
    if (panelCanScroll(activePanel(), direction)) return;

    event.preventDefault();
    if (changePanel(activePanelIndex + direction)) lockWheelGesture();
  },
  { passive: false },
);

window.addEventListener(
  "touchstart",
  (event) => {
    if (event.touches.length !== 1) return;
    touchStart = {
      y: event.touches[0].clientY,
      target: event.target,
    };
  },
  { passive: true },
);

window.addEventListener(
  "touchend",
  (event) => {
    if (!touchStart || event.changedTouches.length !== 1 || transitioning) {
      touchStart = null;
      return;
    }

    const deltaY = touchStart.y - event.changedTouches[0].clientY;
    const startTarget = touchStart.target;
    touchStart = null;
    if (Math.abs(deltaY) < 60) return;
    if (
      startTarget instanceof Element &&
      startTarget.closest("a, button, input, textarea, select")
    ) {
      return;
    }

    const direction = Math.sign(deltaY);
    if (!panelCanScroll(activePanel(), direction)) {
      changePanel(activePanelIndex + direction);
    }
  },
  { passive: true },
);

window.addEventListener("keydown", (event) => {
  if (
    event.target instanceof Element &&
    event.target.closest("a, button, input, textarea, select, [contenteditable]")
  ) {
    return;
  }

  let direction;
  if (["ArrowDown", "PageDown"].includes(event.key)) {
    direction = 1;
  } else if (["ArrowUp", "PageUp"].includes(event.key)) {
    direction = -1;
  } else if (event.key === " " && !event.shiftKey) {
    direction = 1;
  } else if (event.key === " " && event.shiftKey) {
    direction = -1;
  } else {
    return;
  }

  const panel = activePanel();
  if (panelCanScroll(panel, direction)) {
    event.preventDefault();
    panel.scrollBy({
      top: direction * Math.max(100, panel.clientHeight * 0.8),
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
    return;
  }

  event.preventDefault();
  changePanel(activePanelIndex + direction);
});

document.querySelectorAll('.home-links a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    const targetSection = trackedSections.find(
      (section) => `#${section.id}` === link.getAttribute("href"),
    );
    if (!targetSection) return;

    event.preventDefault();
    changePanel(panels.indexOf(targetSection));
  });
});

offerClose?.addEventListener("click", () => {
  offerDismissed = true;
  offer.classList.remove("is-visible");
});

document.querySelectorAll(".format-strip button").forEach((button) => {
  button.addEventListener("click", () => {
    document
      .querySelectorAll(".format-strip button")
      .forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
  });
});
// Rotating device selector wheel
const devicePreview = document.querySelector(".hero-visual");
const deviceSwitcher = document.querySelector(".device-switcher");
const deviceButtons = Array.from(
  document.querySelectorAll(".device-option")
);

const deviceOrder = ["laptop", "tablet", "phone"];
let currentDeviceIndex = 0;

deviceButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const selectedIndex = deviceOrder.indexOf(button.dataset.device);

    if (selectedIndex === currentDeviceIndex) return;

    const direction =
      (selectedIndex - currentDeviceIndex + 3) % 3 === 1 ? 1 : -1;

    currentDeviceIndex = selectedIndex;

    deviceSwitcher.classList.remove("wheel-clockwise", "wheel-counterclockwise");
    void deviceSwitcher.offsetWidth;

    deviceSwitcher.classList.add(
      direction === 1 ? "wheel-clockwise" : "wheel-counterclockwise"
    );

    deviceButtons.forEach((item) => {
      const active = item === button;
      item.classList.toggle("active", active);
      item.setAttribute("aria-pressed", String(active));
    });

    devicePreview.dataset.device = button.dataset.device;
    devicePreview.classList.remove("device-morph");
    void devicePreview.offsetWidth;
    devicePreview.classList.add("device-morph");
  });
});
    devicePreview.classList.remove("device-morph");

    void devicePreview.offsetWidth;

    devicePreview.classList.add("device-morph");

    devicePreview.dataset.device = selectedDevice;

    devicePreview.addEventListener(
      "animationend",
      () => {
        devicePreview.classList.remove("device-morph");
      },
      { once: true }
    );
  });
});
