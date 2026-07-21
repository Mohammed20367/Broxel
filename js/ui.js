/* =====================================================
   BROXEL — UI BEHAVIOR
   Scroll reveal animations, navbar scroll state,
   and stat counter animation.
   ===================================================== */

/**
 * Sets up an IntersectionObserver to add ".in-view" to elements
 * with .fade-in / .slide-up classes as they scroll into view.
 * Also triggers the stat counter animation once visible.
 */
function initScrollReveal() {
  const revealTargets = document.querySelectorAll(".fade-in, .slide-up");

  if (!("IntersectionObserver" in window)) {
    // Fallback: reveal everything immediately on unsupported browsers
    revealTargets.forEach((el) => el.classList.add("in-view"));
    animateStatCounters();
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  revealTargets.forEach((el) => observer.observe(el));

  // Re-observe grids injected later by products.js (categories/products
  // are added to the DOM asynchronously after JSON loads)
  const dynamicObserver = new MutationObserver(() => {
    document.querySelectorAll(".fade-in:not(.in-view), .slide-up:not(.in-view)").forEach((el) => {
      observer.observe(el);
    });
  });

  const homeGrid = document.getElementById("featuredCategoriesGrid");
  const productsGrid = document.getElementById("featuredProductsGrid");
  const categoriesContainer = document.getElementById("categoriesContainer");

  [homeGrid, productsGrid, categoriesContainer].forEach((el) => {
    if (el) dynamicObserver.observe(el, { childList: true, subtree: true });
  });

  animateStatCounters();
  initNavbarScrollState();
}

/** Animates the homepage stat numbers counting up when scrolled into view. */
function animateStatCounters() {
  const counters = document.querySelectorAll("[data-count]");
  if (counters.length === 0) return;

  const animate = (el) => {
    const target = parseInt(el.getAttribute("data-count"), 10) || 0;
    const duration = 1200;
    const startTime = performance.now();

    function step(now) {
      const progress = Math.min((now - startTime) / duration, 1);
      const value = Math.floor(progress * target);
      el.textContent = value;
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = target;
      }
    }

    requestAnimationFrame(step);
  };

  if ("IntersectionObserver" in window) {
    const counterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animate(entry.target);
            counterObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );
    counters.forEach((el) => counterObserver.observe(el));
  } else {
    counters.forEach(animate);
  }
}

/** Adds a subtle background/shadow change to the navbar once the page is scrolled. */
function initNavbarScrollState() {
  const navbar = document.getElementById("navbar");
  if (!navbar) return;

  const onScroll = () => {
    if (window.scrollY > 20) {
      navbar.style.boxShadow = "0 4px 16px rgba(0,0,0,0.25)";
    } else {
      navbar.style.boxShadow = "none";
    }
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}