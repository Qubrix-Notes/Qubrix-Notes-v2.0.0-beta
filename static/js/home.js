const revealItems = document.querySelectorAll(".reveal-section");

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add("is-visible");
    });
  },
  { threshold: 0.14 },
);

revealItems.forEach((item) => revealObserver.observe(item));

const trackedSections = document.querySelectorAll(
  ".home-card > section[id], .home-footer[id]",
);
const visibleSections = new Set();
let sectionHashObserver;

const observeActiveSection = () => {
  sectionHashObserver?.disconnect();
  visibleSections.clear();

  const activeZoneTop = Math.round(window.innerHeight * 0.2);
  const activeZoneBottom = Math.round(window.innerHeight * 0.65);
  const activePoint = window.innerHeight * 0.275;

  sectionHashObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          visibleSections.add(entry.target);
        } else {
          visibleSections.delete(entry.target);
        }
      });

      const activeSection = [...visibleSections].reduce((closest, section) => {
        if (!closest) return section;

        const sectionBounds = section.getBoundingClientRect();
        const closestBounds = closest.getBoundingClientRect();
        const sectionDistance = Math.max(
          sectionBounds.top - activePoint,
          activePoint - sectionBounds.bottom,
          0,
        );
        const closestDistance = Math.max(
          closestBounds.top - activePoint,
          activePoint - closestBounds.bottom,
          0,
        );

        return sectionDistance < closestDistance ? section : closest;
      }, null);

      if (!activeSection) return;

      const nextHash = `#${activeSection.id}`;
      if (window.location.hash !== nextHash) {
        window.history.replaceState(window.history.state, "", nextHash);
      }
    },
    {
      rootMargin: `-${activeZoneTop}px 0px -${activeZoneBottom}px 0px`,
    },
  );

  trackedSections.forEach((section) => sectionHashObserver.observe(section));
};

observeActiveSection();
window.addEventListener("resize", observeActiveSection, { passive: true });

const offer = document.querySelector(".scroll-offer");
const offerClose = document.querySelector(".offer-close");
const offerTrigger = document.querySelector(".scroll-offer-trigger");
const footer = document.querySelector(".home-footer");
let offerDismissed = false;
let reachedOfferPoint = false;
let footerVisible = false;

if (offer && offerTrigger) {
  const offerObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.target === offerTrigger) {
          reachedOfferPoint = !entry.isIntersecting;
        } else if (entry.target === footer) {
          footerVisible = entry.isIntersecting;
        }
      });

      offer.classList.toggle(
        "is-visible",
        !offerDismissed && reachedOfferPoint && !footerVisible,
      );
    },
    { rootMargin: "0px 0px -25% 0px" },
  );

  offerObserver.observe(offerTrigger);
  if (footer) offerObserver.observe(footer);
}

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

const deviceButtons = document.querySelectorAll(".device-rail button");
const heroVisual = document.querySelector(".hero-visual");

deviceButtons.forEach((button) => {
  button.addEventListener("click", () => {
    deviceButtons.forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    heroVisual?.setAttribute("data-device", button.dataset.device);
  });
});
