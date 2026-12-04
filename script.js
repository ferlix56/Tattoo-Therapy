// Tattoo Therapy — navigation, portfolio filters, lightbox and booking links.
window.addEventListener("load", () => {
  const loader = document.querySelector(".loader");
  if (loader) loader.classList.add("done");
  document.body.classList.remove("loading");
});

const menuToggle = document.getElementById("menuToggle");
const nav = document.getElementById("nav");
if (menuToggle && nav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
  });
  nav.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => {
    nav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
  }));
}

document.getElementById("year").textContent = String(new Date().getFullYear());

// WhatsApp booking with a pre-filled enquiry message.
const whatsappButton = document.getElementById("whatsappButton");
if (whatsappButton) {
  const message = "Hello Tattoo Therapy! I'd like to discuss a tattoo idea and booking.";
  whatsappButton.href = `https://wa.me/35796600697?text=${encodeURIComponent(message)}`;
}

// Portfolio category filters.
const filterButtons = [...document.querySelectorAll(".filter")];
const portfolioCards = [...document.querySelectorAll(".portfolio-card")];
filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    filterButtons.forEach((item) => item.classList.toggle("active", item === button));
    const filter = button.dataset.filter;
    portfolioCards.forEach((card) => {
      const categories = (card.dataset.category || "").split(/\s+/);
      card.classList.toggle("is-hidden", filter !== "all" && !categories.includes(filter));
    });
  });
});

// Accessible portfolio lightbox.
const lightbox = document.getElementById("lightbox");
if (lightbox) {
  const lightboxImage = lightbox.querySelector("img");
  const lightboxCaption = lightbox.querySelector("p");
  const closeButton = lightbox.querySelector(".lightbox-close");
  document.querySelectorAll(".portfolio-image").forEach((button) => {
    button.addEventListener("click", () => {
      lightboxImage.src = button.dataset.full;
      lightboxImage.alt = button.querySelector("img").alt;
      lightboxCaption.textContent = button.dataset.caption || "Tattoo Therapy portfolio";
      lightbox.classList.add("open");
      document.body.classList.add("lightbox-open");
      closeButton.focus();
    });
  });
  const closeLightbox = () => {
    lightbox.classList.remove("open");
    document.body.classList.remove("lightbox-open");
    lightboxImage.src = "";
  };
  closeButton.addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) closeLightbox();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && lightbox.classList.contains("open")) closeLightbox();
  });
}

// Scroll reveal and section-aware navigation.
const revealObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });
document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));

const navLinks = [...document.querySelectorAll(".nav-link")];
const sections = ["home", "portfolio", "signature", "coverups", "contact"]
  .map((id) => document.getElementById(id)).filter(Boolean);
const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      navLinks.forEach((link) => link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`));
    }
  });
}, { rootMargin: "-38% 0px -52% 0px" });
sections.forEach((section) => sectionObserver.observe(section));
