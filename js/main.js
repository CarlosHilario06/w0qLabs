(() => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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

  // Scroll reveal
  const revealEls = document.querySelectorAll(".reveal");
  if (prefersReducedMotion) {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  } else {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );
    revealEls.forEach((el) => io.observe(el));
  }

  // Hero build panel: typing code -> render preview -> performance gauge
  const codeEl = document.querySelector("[data-typecode]");
  const previewEl = document.querySelector("[data-preview]");
  const gauge = document.querySelector("[data-gauge]");
  const gaugeNum = document.querySelector("[data-gauge-num]");

  if (codeEl && previewEl && gauge && gaugeNum) {
    const lines = [
      { tag: "section", attr: "class", val: "hero" },
      { tag: "h1", attr: null, val: "Acelere seu negócio" },
      { tag: "Button", attr: "cta", val: "Falar agora" },
    ];

    const CIRC = 194;
    gauge.style.strokeDashoffset = String(CIRC);

    const renderLineHTML = (line) => {
      if (!line.attr) {
        return `<span class="tok-tag">&lt;${line.tag}&gt;</span>${line.val}<span class="tok-tag">&lt;/${line.tag}&gt;</span>`;
      }
      return `<span class="tok-tag">&lt;${line.tag} <span class="tok-attr">${line.attr}</span>=<span class="tok-str">"${line.val}"</span>&gt;</span>`;
    };

    const typeLine = (line) =>
      new Promise((resolve) => {
        const full = renderLineHTML(line);
        // type as plain text length, then swap to markup for the highlight colors
        const plainLength = line.attr
          ? `<${line.tag} ${line.attr}="${line.val}">`.length
          : `<${line.tag}>${line.val}</${line.tag}>`.length;

        let i = 0;
        const speed = prefersReducedMotion ? 0 : 14;
        const step = () => {
          i++;
          const raw = line.attr
            ? `<${line.tag} ${line.attr}="${line.val}">`
            : `<${line.tag}>${line.val}</${line.tag}>`;
          const partial = raw.slice(0, i).replace(/</g, "&lt;").replace(/>/g, "&gt;");
          const rowsHTML = codeEl.dataset.done + partial + '<span class="caret"></span>';
          codeEl.innerHTML = rowsHTML;
          if (i < plainLength && speed > 0) {
            setTimeout(step, speed);
          } else {
            codeEl.dataset.done += full + "\n";
            codeEl.innerHTML = codeEl.dataset.done + '<span class="caret"></span>';
            resolve();
          }
        };
        if (speed === 0) {
          codeEl.dataset.done += full + "\n";
          codeEl.innerHTML = codeEl.dataset.done + '<span class="caret"></span>';
          resolve();
        } else {
          step();
        }
      });

    const revealPreview = (delay) =>
      new Promise((resolve) => {
        setTimeout(() => {
          previewEl.classList.add("is-visible");
          resolve();
        }, delay);
      });

    const animateGauge = (target, duration) =>
      new Promise((resolve) => {
        const offset = CIRC - (CIRC * target) / 100;
        requestAnimationFrame(() => {
          gauge.style.transition = `stroke-dashoffset ${duration}ms var(--ease)`;
          gauge.style.strokeDashoffset = String(offset);
        });
        const start = performance.now();
        const tick = (now) => {
          const p = Math.min(1, (now - start) / duration);
          gaugeNum.textContent = String(Math.round(p * target));
          if (p < 1) requestAnimationFrame(tick);
          else resolve();
        };
        requestAnimationFrame(tick);
      });

    const runSequence = async () => {
      codeEl.dataset.done = "";
      codeEl.innerHTML = '<span class="caret"></span>';
      previewEl.classList.remove("is-visible");
      gaugeNum.textContent = "0";
      gauge.style.transition = "none";
      gauge.style.strokeDashoffset = String(CIRC);

      for (const line of lines) {
        await typeLine(line);
        await new Promise((r) => setTimeout(r, prefersReducedMotion ? 0 : 120));
      }
      await revealPreview(prefersReducedMotion ? 0 : 250);
      await animateGauge(98, prefersReducedMotion ? 0 : 1400);
    };

    const heroPanel = document.querySelector(".build-panel");
    const ranOnce = { current: false };
    const panelObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !ranOnce.current) {
            ranOnce.current = true;
            runSequence();
            if (!prefersReducedMotion) {
              setInterval(runSequence, 9000);
            }
          }
        });
      },
      { threshold: 0.4 }
    );
    if (heroPanel) panelObserver.observe(heroPanel);
  }
})();
