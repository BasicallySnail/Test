/* Meridian — interactions */
(() => {
  "use strict";

  document.documentElement.classList.add("js");

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  /* ---------- nav scroll state ---------- */
  const nav = document.getElementById("nav");
  const onScroll = () => {
    nav.classList.toggle("nav--scrolled", window.scrollY > 12);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- mobile menu ---------- */
  const burger = document.getElementById("nav-burger");
  burger.addEventListener("click", () => {
    const open = nav.classList.toggle("nav--open");
    burger.setAttribute("aria-expanded", String(open));
  });
  document.getElementById("nav-links").addEventListener("click", (e) => {
    if (e.target.tagName === "A") {
      nav.classList.remove("nav--open");
      burger.setAttribute("aria-expanded", "false");
    }
  });

  /* ---------- scroll reveal ---------- */
  const revealObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          revealObserver.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.18, rootMargin: "0px 0px -40px 0px" }
  );
  document.querySelectorAll(".reveal").forEach((el, i) => {
    // stagger siblings slightly for a cascading entrance
    el.style.transitionDelay = `${Math.min(i % 4, 3) * 70}ms`;
    revealObserver.observe(el);
  });
  // also let bento cards trigger their internal viz animations
  document
    .querySelectorAll(".bento__card")
    .forEach((el) => revealObserver.observe(el));

  /* ---------- count-up stats ---------- */
  const animateCount = (el) => {
    const target = parseFloat(el.dataset.target);
    const decimals = parseInt(el.dataset.decimals || "0", 10);
    const suffix = el.dataset.suffix || "";
    if (prefersReducedMotion) {
      el.textContent = target.toFixed(decimals) + suffix;
      return;
    }
    const duration = 1800;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 4);
      el.textContent = (target * eased).toFixed(decimals) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const countObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          countObserver.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.6 }
  );
  document.querySelectorAll(".count").forEach((el) => countObserver.observe(el));

  /* ---------- typewriter in bento card ---------- */
  const typerEl = document.getElementById("typer-code");
  if (typerEl) {
    const lines = [
      'app.infer({ model: "atlas-70b" })',
      'app.infer({ model: "nova-mini" })',
      'app.infer({ model: "your-fine-tune" })',
    ];
    let lineIdx = 0;
    let charIdx = 0;
    let deleting = false;
    const step = () => {
      const line = lines[lineIdx];
      if (prefersReducedMotion) {
        typerEl.textContent = lines[0];
        return;
      }
      typerEl.textContent = line.slice(0, charIdx);
      let delay;
      if (!deleting) {
        charIdx++;
        delay = 38 + Math.random() * 40;
        if (charIdx > line.length) {
          deleting = true;
          delay = 1900;
        }
      } else {
        charIdx--;
        delay = 16;
        if (charIdx === 0) {
          deleting = false;
          lineIdx = (lineIdx + 1) % lines.length;
          delay = 350;
        }
      }
      setTimeout(step, delay);
    };
    const typerObserver = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          step();
          typerObserver.disconnect();
        }
      },
      { threshold: 0.4 }
    );
    typerObserver.observe(typerEl);
  }

  /* ---------- hero window subtle tilt ---------- */
  const heroWindow = document.getElementById("hero-window");
  if (heroWindow && !prefersReducedMotion && matchMedia("(pointer: fine)").matches) {
    const card = heroWindow.querySelector(".window");
    heroWindow.addEventListener("mousemove", (e) => {
      const r = heroWindow.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `rotateX(${2 - y * 4}deg) rotateY(${x * 4}deg)`;
    });
    heroWindow.addEventListener("mouseleave", () => {
      card.style.transform = "";
    });
  }

  /* ---------- auto-drift the testimonial rail ---------- */
  const rail = document.getElementById("quotes-rail");
  if (rail && !prefersReducedMotion) {
    let paused = false;
    let dir = 1;
    rail.addEventListener("pointerenter", () => (paused = true));
    rail.addEventListener("pointerleave", () => (paused = false));
    rail.addEventListener("touchstart", () => (paused = true), { passive: true });
    setInterval(() => {
      if (paused || document.hidden) return;
      const max = rail.scrollWidth - rail.clientWidth;
      if (rail.scrollLeft >= max - 2) dir = -1;
      if (rail.scrollLeft <= 2) dir = 1;
      rail.scrollBy({ left: dir * 1.2, behavior: "auto" });
    }, 24);
  }
})();
