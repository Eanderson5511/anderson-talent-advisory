import { siteConfig } from "./site-config.js";

const docEl = document.documentElement;
const STORAGE_KEY = siteConfig.motion?.storageKey || "ata-liquid-light-reduce-effects";

/* ==========================================================================
   Safe Storage Helpers
   ========================================================================== */

function readStoredPreference() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === "true") return true;
    if (raw === "false") return false;
  } catch {
    // Storage may be unavailable in private browsing or restricted contexts.
  }
  return null;
}

function writeStoredPreference(value) {
  try {
    window.localStorage.setItem(STORAGE_KEY, String(Boolean(value)));
  } catch {
    // Ignore storage write failures cleanly.
  }
}

/* ==========================================================================
   Motion & Reduce Effects Preference
   ========================================================================== */

const reducedMotionMedia =
  typeof window.matchMedia === "function"
    ? window.matchMedia("(prefers-reduced-motion: reduce)")
    : { matches: false, addEventListener: null, addListener: null };

let userOverride = readStoredPreference();
let reduceEffects = userOverride !== null ? userOverride : Boolean(reducedMotionMedia.matches);
let sceneController = null;

const toggleButtons = [
  document.getElementById("reduce-effects-toggle"),
  document.getElementById("mobile-reduce-effects-toggle"),
].filter(Boolean);

function syncReduceEffectsUI() {
  docEl.classList.toggle("reduce-effects", reduceEffects);
  for (const btn of toggleButtons) {
    btn.setAttribute("aria-pressed", String(reduceEffects));
    const label = btn.querySelector(".toggle-label");
    if (label) {
      label.textContent = reduceEffects ? "Effects reduced" : "Reduce effects";
    }
  }
  if (reduceEffects) {
    resetPrismaticLight();
    revealAllImmediately();
  }
  if (sceneController && typeof sceneController.setReducedMotion === "function") {
    sceneController.setReducedMotion(reduceEffects);
  }
}

for (const btn of toggleButtons) {
  btn.addEventListener("click", () => {
    reduceEffects = !reduceEffects;
    userOverride = reduceEffects;
    writeStoredPreference(reduceEffects);
    syncReduceEffectsUI();
  });
}

function handleSystemMotionChange(event) {
  if (userOverride === null) {
    reduceEffects = Boolean(event.matches);
    syncReduceEffectsUI();
  }
}

if (typeof reducedMotionMedia.addEventListener === "function") {
  reducedMotionMedia.addEventListener("change", handleSystemMotionChange);
} else if (typeof reducedMotionMedia.addListener === "function") {
  reducedMotionMedia.addListener(handleSystemMotionChange);
}

/* ==========================================================================
   Hydrate Contact & Optional Links from site-config.js
   ========================================================================== */

function hydrateContactFromConfig() {
  const { contact, brand } = siteConfig;
  if (!contact) return;

  const locationEl = document.getElementById("contact-location");
  if (locationEl && brand?.location) {
    locationEl.textContent = brand.location;
  }

  const emailCta = document.getElementById("contact-email-cta");
  const emailLink = document.getElementById("contact-email-link");
  const copyEmailBtn = document.getElementById("copy-email");
  if (contact.email) {
    const subject = encodeURIComponent(contact.emailSubject || "Conversation");
    if (emailCta) emailCta.href = `mailto:${contact.email}?subject=${subject}`;
    if (emailLink) {
      emailLink.href = `mailto:${contact.email}`;
      emailLink.textContent = contact.email;
    }
    if (copyEmailBtn) copyEmailBtn.dataset.copy = contact.email;
  } else if (emailCta) {
    emailCta.hidden = true;
  }

  const phoneCta = document.getElementById("contact-phone-cta");
  const phoneLink = document.getElementById("contact-phone-link");
  const copyPhoneBtn = document.getElementById("copy-phone");
  if (contact.phoneHref && contact.phoneDisplay) {
    if (phoneCta) {
      phoneCta.href = `tel:${contact.phoneHref}`;
      phoneCta.textContent = `Call ${contact.phoneDisplay}`;
    }
    if (phoneLink) {
      phoneLink.href = `tel:${contact.phoneHref}`;
      phoneLink.textContent = contact.phoneDisplay;
    }
    if (copyPhoneBtn) copyPhoneBtn.dataset.copy = contact.phoneDisplay;
  } else if (phoneCta) {
    phoneCta.hidden = true;
  }

  const linkedinCta = document.getElementById("contact-linkedin-cta");
  const linkedinLink = document.getElementById("contact-linkedin-link");
  if (contact.linkedinUrl) {
    if (linkedinCta) linkedinCta.href = contact.linkedinUrl;
    if (linkedinLink) {
      linkedinLink.href = contact.linkedinUrl;
      linkedinLink.textContent = contact.linkedinLabel || contact.linkedinUrl;
    }
  } else if (linkedinCta) {
    linkedinCta.hidden = true;
  }

  const bookingCta = document.getElementById("contact-booking-cta");
  if (bookingCta) {
    if (contact.bookingUrl) {
      bookingCta.href = contact.bookingUrl;
      bookingCta.textContent = contact.bookingLabel || "Book a conversation";
      bookingCta.hidden = false;
    } else {
      bookingCta.hidden = true;
      bookingCta.removeAttribute("href");
    }
  }

  const resumeCta = document.getElementById("contact-resume-cta");
  if (resumeCta) {
    if (contact.resumeUrl) {
      resumeCta.href = contact.resumeUrl;
      resumeCta.textContent = contact.resumeLabel || "Download resume";
      resumeCta.hidden = false;
    } else {
      resumeCta.hidden = true;
      resumeCta.removeAttribute("href");
    }
  }
}

hydrateContactFromConfig();

/* ==========================================================================
   Copy Buttons
   ========================================================================== */

function bindCopyButton(buttonId, statusId, label) {
  const button = document.getElementById(buttonId);
  const status = document.getElementById(statusId);
  if (!button || !status) return;

  let clearTimer = 0;
  button.addEventListener("click", async () => {
    const text = button.dataset.copy || "";
    if (!text) return;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        status.textContent = `${label} copied`;
      } else {
        status.textContent = text;
      }
    } catch {
      status.textContent = text;
    }
    window.clearTimeout(clearTimer);
    clearTimer = window.setTimeout(() => {
      status.textContent = "";
    }, 2400);
  });
}

bindCopyButton("copy-email", "copy-email-status", "Email");
bindCopyButton("copy-phone", "copy-phone-status", "Phone");

/* ==========================================================================
   Non-Modal Accessible Mobile Disclosure Menu
   ========================================================================== */

const menuToggle = document.getElementById("mobile-menu-toggle");
const mobileMenu = document.getElementById("mobile-menu");

function setMobileMenuOpen(isOpen, returnFocus = false) {
  if (!menuToggle || !mobileMenu) return;
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
  mobileMenu.hidden = !isOpen;
  if (!isOpen && returnFocus) {
    menuToggle.focus();
  }
}

if (menuToggle && mobileMenu) {
  menuToggle.addEventListener("click", () => {
    const currentlyOpen = menuToggle.getAttribute("aria-expanded") === "true";
    setMobileMenuOpen(!currentlyOpen);
  });

  mobileMenu.addEventListener("click", (event) => {
    const link = event.target.closest("a[href]");
    if (link) {
      setMobileMenuOpen(false);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
      event.preventDefault();
      setMobileMenuOpen(false, true);
    }
  });

  document.addEventListener("click", (event) => {
    if (menuToggle.getAttribute("aria-expanded") !== "true") return;
    const header = document.querySelector(".site-header");
    if (header && !header.contains(event.target)) {
      setMobileMenuOpen(false);
    }
  });
}

/* ==========================================================================
   Section Reveal (IntersectionObserver once, <= 12px rise, ~400ms fade)
   ========================================================================== */

const revealNodes = Array.from(document.querySelectorAll(".reveal"));

function revealAllImmediately() {
  for (const node of revealNodes) {
    node.classList.add("is-visible");
  }
}

if ("IntersectionObserver" in window && !reduceEffects) {
  docEl.classList.add("js-reveal-ready");
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
  );

  for (const node of revealNodes) {
    const rect = node.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.95) {
      node.classList.add("is-visible");
    } else {
      revealObserver.observe(node);
    }
  }
} else {
  revealAllImmediately();
}

/* ==========================================================================
   Prismatic Light Pointer Shift (fine pointer only, 24-40px travel, smooth)
   ========================================================================== */

const heroSection = document.getElementById("hero");
const prismLayer = document.getElementById("hero-prism-layer");
const finePointerQuery =
  typeof window.matchMedia === "function"
    ? window.matchMedia("(pointer: fine)")
    : { matches: false };

const MAX_PRISM_TRAVEL = 32; // CSS pixels (within 24-40px specification)
let prismTargetX = 0;
let prismTargetY = 0;
let prismCurrentX = 0;
let prismCurrentY = 0;
let prismRaf = 0;

function resetPrismaticLight() {
  prismTargetX = 0;
  prismTargetY = 0;
  prismCurrentX = 0;
  prismCurrentY = 0;
  if (prismRaf) {
    window.cancelAnimationFrame(prismRaf);
    prismRaf = 0;
  }
  if (prismLayer) {
    prismLayer.style.setProperty("--prism-x", "0px");
    prismLayer.style.setProperty("--prism-y", "0px");
  }
}

function tickPrismaticLight() {
  if (reduceEffects || !prismLayer) {
    prismRaf = 0;
    return;
  }
  prismCurrentX += (prismTargetX - prismCurrentX) * 0.1;
  prismCurrentY += (prismTargetY - prismCurrentY) * 0.1;

  prismLayer.style.setProperty("--prism-x", `${prismCurrentX.toFixed(2)}px`);
  prismLayer.style.setProperty("--prism-y", `${prismCurrentY.toFixed(2)}px`);

  if (
    Math.abs(prismTargetX - prismCurrentX) > 0.12 ||
    Math.abs(prismTargetY - prismCurrentY) > 0.12
  ) {
    prismRaf = window.requestAnimationFrame(tickPrismaticLight);
  } else {
    prismRaf = 0;
  }
}

if (heroSection && prismLayer) {
  heroSection.addEventListener("pointermove", (event) => {
    if (reduceEffects || event.pointerType !== "mouse" || !finePointerQuery.matches) return;
    const rect = heroSection.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    const ny = (event.clientY - rect.top) / rect.height - 0.5;
    prismTargetX = Math.max(-1, Math.min(1, nx * 2)) * MAX_PRISM_TRAVEL;
    prismTargetY = Math.max(-1, Math.min(1, ny * 2)) * (MAX_PRISM_TRAVEL * 0.75);
    if (!prismRaf) {
      prismRaf = window.requestAnimationFrame(tickPrismaticLight);
    }
  });

  heroSection.addEventListener("pointerleave", () => {
    if (reduceEffects) return;
    prismTargetX = 0;
    prismTargetY = 0;
    if (!prismRaf) {
      prismRaf = window.requestAnimationFrame(tickPrismaticLight);
    }
  });
}

/* ==========================================================================
   Sculpture Rotation Controls + Dynamic 3D Scene Initialization
   ========================================================================== */

const sculptureStage = document.getElementById("sculpture-stage");
const sculptureCanvas = document.getElementById("sculpture-canvas");
const rotateLeftBtn = document.getElementById("rotate-left");
const rotateRightBtn = document.getElementById("rotate-right");
const resetViewBtn = document.getElementById("reset-view");

const STEP_RADIANS = Math.PI / 6; // 30 degrees per button press

if (rotateLeftBtn) {
  rotateLeftBtn.addEventListener("click", () => {
    sceneController?.rotateBy(-STEP_RADIANS);
  });
}

if (rotateRightBtn) {
  rotateRightBtn.addEventListener("click", () => {
    sceneController?.rotateBy(STEP_RADIANS);
  });
}

if (resetViewBtn) {
  resetViewBtn.addEventListener("click", () => {
    sceneController?.resetView();
  });
}

let sceneLoadStarted = false;

async function initSculptureScene() {
  if (sceneLoadStarted || !sculptureStage || !sculptureCanvas) return;
  sceneLoadStarted = true;

  try {
    const mod = await import("./scene.js");
    if (typeof mod.mountGlassSculpture !== "function") {
      throw new Error("Scene module missing mountGlassSculpture export");
    }
    sceneController = mod.mountGlassSculpture({
      stage: sculptureStage,
      canvas: sculptureCanvas,
      reducedMotion: reduceEffects,
    });
  } catch {
    // Graceful fallback: keep ./assets/glass-fallback.svg visible and site usable.
    sculptureStage.classList.remove("is-3d-ready");
  }
}

function scheduleSculptureLoad() {
  if (!heroSection || !sculptureStage) return;

  const startWhenNearViewport = () => {
    if ("IntersectionObserver" in window) {
      const heroObserver = new IntersectionObserver(
        (entries, observer) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              observer.disconnect();
              initSculptureScene();
              break;
            }
          }
        },
        { rootMargin: "200px 0px" }
      );
      heroObserver.observe(heroSection);
    } else {
      initSculptureScene();
    }
  };

  // Defer until after first content paint so text, nav, and SVG fallback appear first.
  window.requestAnimationFrame(() => {
    window.requestAnimationFrame(startWhenNearViewport);
  });
}

syncReduceEffectsUI();
scheduleSculptureLoad();
