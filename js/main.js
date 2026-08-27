gsap.registerPlugin(ScrollTrigger);

const EASE = "power3.out";
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Header scroll state
const header = document.querySelector(".site-header");
const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 12);
onScroll();
window.addEventListener("scroll", onScroll, { passive: true });

// Mobile nav
const toggle = document.querySelector(".nav-toggle");
const navLinks = document.querySelector(".nav-links");
toggle.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("is-open");
  toggle.classList.toggle("is-active", isOpen);
  toggle.setAttribute("aria-expanded", String(isOpen));
});
navLinks.querySelectorAll("a").forEach((link) =>
  link.addEventListener("click", () => {
    navLinks.classList.remove("is-open");
    toggle.classList.remove("is-active");
    toggle.setAttribute("aria-expanded", "false");
  })
);

// Hero entrance — one choreographed sequence, not simultaneous fades.
// Scoped to .hero-copy/.hero-visual specifically: the CTA band reuses the
// .hero-actions class for its own button row, so an unscoped ".hero-actions .btn"
// selector would also catch (and permanently hide) those buttons.
const heroTl = gsap.timeline({ defaults: { ease: EASE, duration: reduced ? 0.01 : 0.8 } });
heroTl
  .from(".hero-copy .eyebrow", { opacity: 0, y: 14 })
  .from(".hero-copy h1", { opacity: 0, y: 24 }, "-=0.55")
  .from(".hero-copy p", { opacity: 0, y: 18 }, "-=0.55")
  .from(".hero-copy .hero-actions .btn", { opacity: 0, y: 16, stagger: 0.08 }, "-=0.5")
  .from(".hero-trust li", { opacity: 0, x: -10, stagger: 0.06 }, "-=0.45")
  .from(".hero-visual", { opacity: 0, scale: 0.92 }, "-=0.7");

// Scroll reveals for grouped siblings — staggered, not a flat "everything appears" moment.
// .reveal is opacity:0 in CSS (so content stays hidden if JS fails to load), so we
// animate with fromTo: gsap.from would read that 0 as the already-settled "end" state.
gsap.utils.toArray("[data-reveal-group]").forEach((group) => {
  const items = group.querySelectorAll(".reveal");
  gsap.fromTo(
    items,
    { opacity: 0, y: 22 },
    {
      opacity: 1,
      y: 0,
      duration: reduced ? 0.01 : 0.7,
      ease: EASE,
      stagger: reduced ? 0 : 0.08,
      scrollTrigger: { trigger: group, start: "top 82%" },
    }
  );
});

// Section heads and standalone reveals (no stagger needed)
const standalone = gsap.utils.toArray(".reveal").filter((el) => !el.closest("[data-reveal-group]"));
standalone.forEach((el) => {
  gsap.fromTo(
    el,
    { opacity: 0, y: 22 },
    {
      opacity: 1,
      y: 0,
      duration: reduced ? 0.01 : 0.7,
      ease: EASE,
      scrollTrigger: { trigger: el, start: "top 85%" },
    }
  );
});

// Process rail: connecting line draws in as the steps enter view
const line = document.querySelector(".process-rail__line");
if (line) {
  gsap.to(line, {
    scaleX: 1,
    duration: reduced ? 0.01 : 1,
    ease: EASE,
    scrollTrigger: { trigger: ".process-rail", start: "top 75%" },
  });
}

// Hero visual recedes slightly as the page scrolls past it — depth, not decoration
if (!reduced) {
  gsap.to(".hero-visual", {
    opacity: 0.25,
    scale: 0.92,
    y: -30,
    ease: "none",
    scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
  });
}
