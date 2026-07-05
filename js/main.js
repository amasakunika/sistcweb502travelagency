/* ============================================================
   WanderLux Travel Agency — main.js
   Shared behaviour for every page:
   1. Mobile navigation toggle
   2. Sticky-header shadow + scroll progress bar
   3. Scroll-triggered reveal animations (IntersectionObserver)
   4. Animated number counters (stats band)
   5. Hero image carousel (Home page)
   6. Destination category filter (Destinations page)
   7. Back-to-top button
   8. Dynamic footer year
   ============================================================ */

(function () {
  "use strict";

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  /* ---------- 1. Mobile navigation toggle ---------- */
  const navToggle = document.querySelector(".nav-toggle");
  const navMenu = document.querySelector(".nav-menu");

  if (navToggle && navMenu) {
    navToggle.addEventListener("click", () => {
      const isOpen = navMenu.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    // Close the menu after choosing a link (mobile UX)
    navMenu.addEventListener("click", (event) => {
      if (event.target.closest("a")) {
        navMenu.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      }
    });

    // Close with the Escape key
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && navMenu.classList.contains("is-open")) {
        navMenu.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
        navToggle.focus();
      }
    });
  }

  /* ---------- 2. Header shadow + scroll progress bar ---------- */
  const header = document.querySelector(".site-header");
  const progressBar = document.querySelector(".scroll-progress");

  function onScroll() {
    if (header) {
      header.classList.toggle("is-scrolled", window.scrollY > 10);
    }
    if (progressBar) {
      const scrollable =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
      progressBar.style.width = progress + "%";
    }
    if (backToTop) {
      backToTop.classList.toggle("is-visible", window.scrollY > 500);
    }
  }

  /* ---------- 3. Scroll-triggered reveal animations ---------- */
  const animated = document.querySelectorAll("[data-animate]");

  if (animated.length) {
    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      // Show everything immediately for reduced motion / old browsers
      animated.forEach((el) => el.classList.add("is-visible"));
    } else {
      const revealObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer.unobserve(entry.target); // animate once
            }
          });
        },
        { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
      );

      animated.forEach((el) => {
        // Optional stagger: <div data-animate="fade-up" data-delay="200">
        const delay = el.dataset.delay;
        if (delay) {
          el.style.setProperty("--reveal-delay", delay + "ms");
        }
        revealObserver.observe(el);
      });
    }
  }

  /* ---------- 4. Animated number counters ---------- */
  const counters = document.querySelectorAll("[data-counter]");

  function animateCounter(el) {
    const target = parseInt(el.dataset.counter, 10) || 0;
    const suffix = el.dataset.suffix || "";
    const duration = 1800;
    const start = performance.now();

    function tick(now) {
      const elapsed = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - elapsed, 3); // ease-out cubic
      el.textContent = Math.round(eased * target).toLocaleString() + suffix;
      if (elapsed < 1) {
        requestAnimationFrame(tick);
      }
    }
    requestAnimationFrame(tick);
  }

  if (counters.length) {
    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      counters.forEach((el) => {
        const target = parseInt(el.dataset.counter, 10) || 0;
        el.textContent = target.toLocaleString() + (el.dataset.suffix || "");
      });
    } else {
      const counterObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              animateCounter(entry.target);
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.4 }
      );
      counters.forEach((el) => counterObserver.observe(el));
    }
  }

  /* ---------- 5. Hero image carousel (Home page) ---------- */
  const carousel = document.querySelector(".hero-carousel");

  if (carousel) {
    const slides = Array.from(carousel.querySelectorAll(".carousel-slide"));
    const dots = Array.from(carousel.querySelectorAll(".carousel-dot"));
    const prevBtn = carousel.querySelector(".carousel-btn--prev");
    const nextBtn = carousel.querySelector(".carousel-btn--next");
    const AUTOPLAY_MS = 6000;
    let current = 0;
    let timer = null;

    function goTo(index) {
      slides[current].classList.remove("is-active");
      slides[current].setAttribute("aria-hidden", "true");
      dots[current].classList.remove("is-active");
      dots[current].setAttribute("aria-current", "false");

      current = (index + slides.length) % slides.length;

      slides[current].classList.add("is-active");
      slides[current].setAttribute("aria-hidden", "false");
      dots[current].classList.add("is-active");
      dots[current].setAttribute("aria-current", "true");
    }

    function next() { goTo(current + 1); }
    function prev() { goTo(current - 1); }

    function startAutoplay() {
      if (prefersReducedMotion || slides.length < 2) return;
      stopAutoplay();
      timer = window.setInterval(next, AUTOPLAY_MS);
    }

    function stopAutoplay() {
      if (timer) {
        window.clearInterval(timer);
        timer = null;
      }
    }

    if (nextBtn) nextBtn.addEventListener("click", () => { next(); startAutoplay(); });
    if (prevBtn) prevBtn.addEventListener("click", () => { prev(); startAutoplay(); });

    dots.forEach((dot, i) => {
      dot.addEventListener("click", () => {
        goTo(i);
        startAutoplay();
      });
    });

    // Pause rotation while the user is reading or interacting
    carousel.addEventListener("mouseenter", stopAutoplay);
    carousel.addEventListener("mouseleave", startAutoplay);
    carousel.addEventListener("focusin", stopAutoplay);
    carousel.addEventListener("focusout", startAutoplay);

    // Keyboard support: left/right arrows while carousel has focus
    carousel.addEventListener("keydown", (event) => {
      if (event.key === "ArrowRight") { next(); startAutoplay(); }
      if (event.key === "ArrowLeft") { prev(); startAutoplay(); }
    });

    // Basic swipe support for touch devices
    let touchStartX = null;
    carousel.addEventListener("touchstart", (event) => {
      touchStartX = event.changedTouches[0].clientX;
    }, { passive: true });

    carousel.addEventListener("touchend", (event) => {
      if (touchStartX === null) return;
      const deltaX = event.changedTouches[0].clientX - touchStartX;
      if (Math.abs(deltaX) > 50) {
        if (deltaX < 0) { next(); } else { prev(); }
        startAutoplay();
      }
      touchStartX = null;
    }, { passive: true });

    startAutoplay();
  }

  /* ---------- 6. Destination category filter ---------- */
  const filterBar = document.querySelector(".filter-bar");

  if (filterBar) {
    const filterButtons = Array.from(filterBar.querySelectorAll(".filter-btn"));
    const destCards = Array.from(document.querySelectorAll(".dest-card"));

    filterBar.addEventListener("click", (event) => {
      const button = event.target.closest(".filter-btn");
      if (!button) return;

      const filter = button.dataset.filter;

      filterButtons.forEach((btn) => {
        const isActive = btn === button;
        btn.classList.toggle("is-active", isActive);
        btn.setAttribute("aria-pressed", String(isActive));
      });

      destCards.forEach((card) => {
        const categories = (card.dataset.category || "").split(" ");
        const show = filter === "all" || categories.includes(filter);
        card.classList.toggle("is-hidden", !show);
      });
    });
  }

  /* ---------- 7. Back-to-top button ---------- */
  const backToTop = document.querySelector(".back-to-top");

  if (backToTop) {
    backToTop.addEventListener("click", () => {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    });
  }

  /* ---------- 8. Dynamic footer year ---------- */
  const yearEl = document.getElementById("footer-year");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // Register the scroll handler once everything above exists
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
})();
