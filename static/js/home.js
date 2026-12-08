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
const footer = document.querySelector(".home-footer");
let offerDismissed = false;

const updateOffer = () => {
  if (offerDismissed || !offer) return;

  const reachedOfferPoint = window.scrollY > window.innerHeight * 0.55;
  const footerVisible =
    footer && footer.getBoundingClientRect().top < window.innerHeight * 0.75;

  offer.classList.toggle("is-visible", reachedOfferPoint && !footerVisible);
};

window.addEventListener("scroll", updateOffer, { passive: true });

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
