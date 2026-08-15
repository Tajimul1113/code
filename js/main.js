"use strict";

document.documentElement.classList.add("enhanced");

const body = document.body;
const navToggle = document.querySelector(".nav-toggle");
const siteNav = document.querySelector(".site-nav");

if (navToggle && siteNav) {
  const closeMenu = () => {
    navToggle.setAttribute("aria-expanded", "false");
    siteNav.classList.remove("is-open");
    body.classList.remove("menu-open");
  };

  navToggle.addEventListener("click", () => {
    const opening = navToggle.getAttribute("aria-expanded") !== "true";
    navToggle.setAttribute("aria-expanded", String(opening));
    siteNav.classList.toggle("is-open", opening);
    body.classList.toggle("menu-open", opening);
  });

  siteNav.addEventListener("click", (event) => {
    if (event.target.closest("a")) closeMenu();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });

  window.addEventListener("resize", () => {
    if (window.matchMedia("(min-width: 68rem)").matches) closeMenu();
  });
}

document.querySelectorAll("[data-year]").forEach((element) => {
  element.textContent = String(new Date().getFullYear());
});

const cookieBanner = document.querySelector("[data-cookie-banner]");
const cookieButton = document.querySelector("[data-cookie-accept]");

if (cookieBanner && cookieButton) {
  let preference = null;
  try {
    preference = window.localStorage.getItem("truelec-essential-notice");
  } catch (error) {
    preference = null;
  }

  if (!preference) cookieBanner.classList.add("is-visible");

  cookieButton.addEventListener("click", () => {
    try {
      window.localStorage.setItem("truelec-essential-notice", "acknowledged");
    } catch (error) {
      // The notice can still be dismissed when storage is unavailable.
    }
    cookieBanner.classList.remove("is-visible");
  });
}

const revealItems = document.querySelectorAll(".reveal");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (reducedMotion || !("IntersectionObserver" in window)) {
  revealItems.forEach((item) => item.classList.add("is-visible"));
} else {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  revealItems.forEach((item) => revealObserver.observe(item));
}

const filterButtons = document.querySelectorAll("[data-filter]");
const productCards = document.querySelectorAll("[data-category]");
const productCount = document.querySelector("[data-product-count]");

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const selected = button.dataset.filter;
    let visible = 0;

    filterButtons.forEach((item) => {
      item.setAttribute("aria-pressed", String(item === button));
    });

    productCards.forEach((card) => {
      const show = selected === "all" || card.dataset.category === selected;
      card.hidden = !show;
      if (show) visible += 1;
    });

    if (productCount) {
      productCount.textContent = `${visible} ${visible === 1 ? "item" : "items"} shown`;
    }
  });
});

const lightbox = document.querySelector("#lightbox");
const lightboxImage = document.querySelector("#lightbox-image");
const lightboxCaption = document.querySelector("#lightbox-caption");
const galleryButtons = Array.from(document.querySelectorAll("[data-lightbox]"));
let currentGalleryIndex = 0;

const showGalleryItem = (index) => {
  if (!lightbox || !lightboxImage || !lightboxCaption || galleryButtons.length === 0) return;
  currentGalleryIndex = (index + galleryButtons.length) % galleryButtons.length;
  const trigger = galleryButtons[currentGalleryIndex];
  lightboxImage.src = trigger.dataset.image || "";
  lightboxImage.alt = trigger.dataset.alt || "";
  lightboxCaption.textContent = trigger.dataset.caption || "";
};

galleryButtons.forEach((button, index) => {
  button.addEventListener("click", () => {
    showGalleryItem(index);
    if (typeof lightbox.showModal === "function") lightbox.showModal();
  });
});

if (lightbox) {
  lightbox.querySelector("[data-lightbox-close]")?.addEventListener("click", () => lightbox.close());
  lightbox.querySelector("[data-lightbox-next]")?.addEventListener("click", () => showGalleryItem(currentGalleryIndex + 1));
  lightbox.querySelector("[data-lightbox-previous]")?.addEventListener("click", () => showGalleryItem(currentGalleryIndex - 1));

  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) lightbox.close();
  });

  lightbox.addEventListener("keydown", (event) => {
    if (event.key === "ArrowRight") showGalleryItem(currentGalleryIndex + 1);
    if (event.key === "ArrowLeft") showGalleryItem(currentGalleryIndex - 1);
  });
}

const contactForm = document.querySelector("#contact-form");

if (contactForm) {
  contactForm.noValidate = true;
  const fields = Array.from(contactForm.querySelectorAll("input, select, textarea"));
  const status = document.querySelector("#form-status");
  const dateField = contactForm.querySelector("#preferred-date");
  const serviceField = contactForm.querySelector("#service");
  const queryService = new URLSearchParams(window.location.search).get("service");

  if (dateField) dateField.min = new Date().toISOString().split("T")[0];
  if (serviceField && queryService) {
    const matchingOption = Array.from(serviceField.options).find((option) => option.value === queryService);
    if (matchingOption) serviceField.value = queryService;
  }

  const messages = {
    valueMissing: "Please complete this field.",
    typeMismatch: "Please enter a valid email address.",
    patternMismatch: "Please use the requested format.",
    tooShort: "Please provide a little more detail."
  };

  const showFieldError = (field) => {
    const errorElement = document.querySelector(`#${field.id}-error`);
    if (!errorElement) return field.validity.valid;

    if (field.validity.valid) {
      field.removeAttribute("aria-invalid");
      errorElement.textContent = "";
      return true;
    }

    field.setAttribute("aria-invalid", "true");
    const errorKey = Object.keys(messages).find((key) => field.validity[key]);
    errorElement.textContent = field.dataset.error || messages[errorKey] || "Please check this field.";
    return false;
  };

  fields.forEach((field) => {
    field.addEventListener("blur", () => showFieldError(field));
    field.addEventListener("input", () => {
      if (field.getAttribute("aria-invalid") === "true") showFieldError(field);
    });
  });

  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const valid = fields.map(showFieldError).every(Boolean);

    if (!valid) {
      const firstInvalid = contactForm.querySelector("[aria-invalid='true']");
      firstInvalid?.focus();
      if (status) status.classList.remove("is-visible");
      return;
    }

    if (status) {
      status.textContent = "Thanks - your request passed validation. This assessment prototype does not transmit or store your details.";
      status.classList.add("is-visible");
      status.focus();
    }
    contactForm.reset();
  });
}
