const panels = Array.from(
  document.querySelectorAll(".home-card > section[id]")
);

// Remove the old full-panel replacement behavior.
document.documentElement.classList.remove("section-swap-ready");
document.body.classList.remove("section-swap-ready");

panels.forEach((panel) => {
  panel.hidden = false;
  panel.removeAttribute("aria-hidden");
  panel.classList.remove("is-active", "is-exiting");
  panel.classList.add("is-visible");
});

// Reveal sections on normal page scrolling.
const revealSections = document.querySelectorAll(
  ".home-card > .reveal-section"
);

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    {
      threshold: 0.08,
      rootMargin: "0px 0px -5% 0px"
    }
  );

  revealSections.forEach((section) => revealObserver.observe(section));
} else {
  revealSections.forEach((section) =>
    section.classList.add("is-visible")
  );
}

// Update the URL and account offer while scrolling.
const offer = document.querySelector(".scroll-offer");
const offerClose = document.querySelector(".offer-close");
let offerDismissed = false;
let scrollFrame = null;

const updateScrollState = () => {
  if (scrollFrame !== null) return;

  scrollFrame = window.requestAnimationFrame(() => {
    scrollFrame = null;

    const pageMarker = window.innerHeight * 0.5;
    let activeIndex = -1;

    panels.forEach((panel, index) => {
      const rect = panel.getBoundingClientRect();

      if (rect.top <= pageMarker && rect.bottom > pageMarker) {
        activeIndex = index;
      }
    });

    if (activeIndex >= 0) {
      const activePanel = panels[activeIndex];
      const nextHash = `#${activePanel.id}`;

      if (window.location.hash !== nextHash) {
        window.history.replaceState(
          window.history.state,
          "",
          nextHash
        );
      }

      if (offer) {
        offer.classList.toggle(
          "is-visible",
          !offerDismissed &&
            activeIndex > 0 &&
            activeIndex < panels.length - 1
        );
      }
    }
  });
};

window.addEventListener("scroll", updateScrollState, {
  passive: true
});

window.addEventListener("resize", updateScrollState);
updateScrollState();

// Close the account offer.
offerClose?.addEventListener("click", () => {
  offerDismissed = true;
  offer.classList.remove("is-visible");
});

// Format-strip format selection.
document.querySelectorAll(".format-strip button").forEach((button) => {
  button.addEventListener("click", () => {
    document
      .querySelectorAll(".format-strip button")
      .forEach((item) => item.classList.remove("active"));

    button.classList.add("active");
  });
});

// Home hero device preview selector.
const devicePreview = document.querySelector(".hero-visual");
const deviceSwitcher = document.querySelector(".device-switcher");
const deviceButtons = Array.from(
  document.querySelectorAll(".device-option")
);
const deviceOrder = ["laptop", "tablet", "phone"];
let currentDeviceIndex = 0;

if (devicePreview && deviceSwitcher) {
  deviceButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const selectedIndex = deviceOrder.indexOf(
        button.dataset.device
      );

      if (
        selectedIndex === -1 ||
        selectedIndex === currentDeviceIndex
      ) {
        return;
      }

      const direction =
        (selectedIndex - currentDeviceIndex + 3) % 3 === 1
          ? 1
          : -1;

      currentDeviceIndex = selectedIndex;

      deviceSwitcher.classList.remove(
        "wheel-clockwise",
        "wheel-counterclockwise"
      );

      // Restart the CSS animation.
      void deviceSwitcher.offsetWidth;

      deviceSwitcher.classList.add(
        direction === 1
          ? "wheel-clockwise"
          : "wheel-counterclockwise"
      );

      deviceButtons.forEach((item) => {
        const active = item === button;

        item.classList.toggle("active", active);
        item.setAttribute("aria-pressed", String(active));
      });

      devicePreview.dataset.device = button.dataset.device;
      devicePreview.classList.remove("device-morph");

      // Restart the preview transition.
      void devicePreview.offsetWidth;

      devicePreview.classList.add("device-morph");
    });
  });
}
