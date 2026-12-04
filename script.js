// Tattoo Therapy — navigation, featured projects, portfolio, reviews and booking.
window.addEventListener("load", () => {
  const loader = document.querySelector(".loader");
  if (loader) loader.classList.add("done");
  document.body.classList.remove("loading");
});

// Mobile navigation.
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

const year = document.getElementById("year");
if (year) year.textContent = String(new Date().getFullYear());

// WhatsApp booking with a pre-filled enquiry message.
const whatsappButton = document.getElementById("whatsappButton");
if (whatsappButton) {
  const message = "Hello Tattoo Therapy! I'd like to discuss a tattoo idea and booking.";
  whatsappButton.href = `https://wa.me/35796600697?text=${encodeURIComponent(message)}`;
}

// Featured projects carousel. Autoplay pauses for reduced-motion preferences,
// keyboard focus and pointer hover. Manual controls remain available.
const featuredCarousel = document.querySelector("[data-featured-carousel]");
if (featuredCarousel) {
  const slides = [...featuredCarousel.querySelectorAll(".feature-slide")];
  const title = featuredCarousel.querySelector(".feature-title");
  const kicker = featuredCarousel.querySelector(".feature-kicker");
  const count = featuredCarousel.querySelector(".feature-count");
  const live = featuredCarousel.querySelector("[data-feature-live]");
  const dotsWrap = featuredCarousel.querySelector(".feature-dots");
  const previous = featuredCarousel.querySelector("[data-feature-prev]");
  const next = featuredCarousel.querySelector("[data-feature-next]");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let activeIndex = 0;
  let timer = null;
  let paused = false;

  const dots = slides.map((slide, index) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "feature-dot";
    dot.setAttribute("aria-label", `Show featured project ${index + 1}`);
    dot.addEventListener("click", () => showSlide(index));
    dotsWrap?.append(dot);
    return dot;
  });

  function showSlide(index) {
    if (!slides.length) return;
    activeIndex = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      slide.classList.toggle("active", i === activeIndex);
      slide.setAttribute("aria-hidden", String(i !== activeIndex));
    });
    dots.forEach((dot, i) => {
      dot.classList.toggle("active", i === activeIndex);
      dot.setAttribute("aria-current", i === activeIndex ? "true" : "false");
    });
    const slide = slides[activeIndex];
    if (title) title.textContent = slide.dataset.title || "Featured Tattoo Therapy work";
    if (kicker) kicker.textContent = slide.dataset.kicker || "FEATURED PROJECT";
    if (count) count.textContent = `${String(activeIndex + 1).padStart(2, "0")} / ${String(slides.length).padStart(2, "0")}`;
    if (live) live.textContent = `Featured project ${activeIndex + 1} of ${slides.length}: ${slide.dataset.title || "Tattoo Therapy work"}`;
  }

  function stopTimer() {
    if (timer) window.clearInterval(timer);
    timer = null;
  }
  function startTimer() {
    stopTimer();
    if (prefersReducedMotion || paused || slides.length < 2) return;
    timer = window.setInterval(() => showSlide(activeIndex + 1), 6500);
  }
  previous?.addEventListener("click", () => { showSlide(activeIndex - 1); startTimer(); });
  next?.addEventListener("click", () => { showSlide(activeIndex + 1); startTimer(); });
  featuredCarousel.addEventListener("mouseenter", () => { paused = true; stopTimer(); });
  featuredCarousel.addEventListener("mouseleave", () => { paused = false; startTimer(); });
  featuredCarousel.addEventListener("focusin", () => { paused = true; stopTimer(); });
  featuredCarousel.addEventListener("focusout", (event) => {
    if (!featuredCarousel.contains(event.relatedTarget)) { paused = false; startTimer(); }
  });
  showSlide(0);
  startTimer();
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

// Google review carousel. It only renders review records from the local data
// file when genuine text, author and a rating >= 4.5 are supplied. No sample or
// invented testimonials are displayed. Google API synchronisation is separate.
const reviewSpotlight = document.getElementById("reviewSpotlight");
const reviewControls = document.getElementById("reviewControls");
if (reviewSpotlight) {
  const reviewText = document.getElementById("reviewText");
  const reviewAuthor = document.getElementById("reviewAuthor");
  const reviewDate = document.getElementById("reviewDate");
  const reviewStars = document.getElementById("reviewStars");
  const reviewPosition = document.getElementById("reviewPosition");
  const prevReview = document.getElementById("reviewPrev");
  const nextReview = document.getElementById("reviewNext");
  let reviews = [];
  let reviewIndex = 0;
  let reviewTimer = null;

  const safeText = (value, fallback = "") => typeof value === "string" && value.trim() ? value.trim() : fallback;
  function renderReview(index) {
    if (!reviews.length) return;
    reviewIndex = (index + reviews.length) % reviews.length;
    const review = reviews[reviewIndex];
    const rating = Number(review.rating);
    reviewText.textContent = safeText(review.text, "Read this client's original review on Google.");
    reviewAuthor.textContent = safeText(review.author_name || review.author, "Google reviewer");
    reviewDate.textContent = safeText(review.relative_time_description || review.date, "Google review");
    reviewStars.textContent = "★★★★★";
    reviewStars.hidden = false;
    reviewStars.setAttribute("aria-label", `${rating} out of 5 stars`);
    reviewPosition.textContent = `${String(reviewIndex + 1).padStart(2, "0")} / ${String(reviews.length).padStart(2, "0")}`;
  }
  function stopReviewTimer() {
    if (reviewTimer) window.clearInterval(reviewTimer);
    reviewTimer = null;
  }
  function startReviewTimer() {
    stopReviewTimer();
    if (reviews.length > 1 && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      reviewTimer = window.setInterval(() => renderReview(reviewIndex + 1), 8000);
    }
  }
  prevReview?.addEventListener("click", () => { renderReview(reviewIndex - 1); startReviewTimer(); });
  nextReview?.addEventListener("click", () => { renderReview(reviewIndex + 1); startReviewTimer(); });
  reviewSpotlight.addEventListener("mouseenter", stopReviewTimer);
  reviewSpotlight.addEventListener("mouseleave", startReviewTimer);

  fetch("assets/data/google-reviews.json", { cache: "no-store" })
    .then((response) => response.ok ? response.json() : [])
    .then((data) => {
      if (!Array.isArray(data)) return;
      reviews = data.filter((item) => Number(item.rating) >= 4.5 && safeText(item.text));
      if (!reviews.length) return;
      reviewControls.hidden = reviews.length < 2;
      renderReview(0);
      startReviewTimer();
    })
    .catch(() => {
      // Graceful fallback: the aggregate rating and direct Google link remain visible.
    });
}

// Scroll reveal and section-aware navigation.
if ("IntersectionObserver" in window) {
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
  const sections = ["home", "portfolio", "signature", "coverups", "artist", "reviews", "contact"]
    .map((id) => document.getElementById(id)).filter(Boolean);
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        navLinks.forEach((link) => link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`));
      }
    });
  }, { rootMargin: "-38% 0px -52% 0px" });
  sections.forEach((section) => sectionObserver.observe(section));
} else {
  document.querySelectorAll(".reveal").forEach((element) => element.classList.add("visible"));
}
