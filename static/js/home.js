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
