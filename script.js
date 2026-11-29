(() => {
  const colorSchemeMeta = document.querySelector('meta[name="color-scheme"]');
  const themeToggle = document.getElementById("themeToggle");
  const themeIcon = document.getElementById("themeIcon");
  const navToggle = document.getElementById("navToggle");
  const navLinks = document.getElementById("navLinks");
  const yearEl = document.getElementById("year");

  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  const systemDarkQuery = window.matchMedia("(prefers-color-scheme: dark)");

  const getStoredScheme = () => {
    try {
      const val = localStorage.getItem("color-scheme");
      return val === "light" || val === "dark" ? val : null;
    } catch {
      return null;
    }
  };

  const getEffectiveScheme = () =>
    getStoredScheme() ?? (systemDarkQuery.matches ? "dark" : "light");

  const syncThemeUI = () => {
    const scheme = getStoredScheme() ?? "light dark";
    if (colorSchemeMeta) {
      colorSchemeMeta.content = scheme;
    }
    const effective = getEffectiveScheme();
    if (themeIcon) {
      themeIcon.textContent = effective === "dark" ? "☀" : "☾";
    }
    if (themeToggle) {
      themeToggle.setAttribute("aria-pressed", String(effective === "dark"));
    }
  };

  syncThemeUI();

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const target = getEffectiveScheme() === "dark" ? "light" : "dark";
      const system = systemDarkQuery.matches ? "dark" : "light";
      try {
        if (target === system) {
          localStorage.removeItem("color-scheme");
        } else {
          localStorage.setItem("color-scheme", target);
        }
      } catch {}
      syncThemeUI();
    });
  }

  window.addEventListener("storage", (event) => {
    if (event.key === "color-scheme") {
      syncThemeUI();
    }
  });

  systemDarkQuery.addEventListener("change", syncThemeUI);

  // Mobile nav toggle
  if (navToggle && navLinks) {
    navToggle.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Academic project filter tabs
  const filterBtns = document.querySelectorAll(".filter-btn");
  const projectCards = document.querySelectorAll(".project-card");

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;
      filterBtns.forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-pressed", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-pressed", "true");

      projectCards.forEach((card) => {
        const match = filter === "all" || card.dataset.category === filter;
        card.classList.toggle("hidden", !match);
      });
    });
  });

  // Horizontal carousel arrow helper with auto-hide at bounds
  const carouselUpdaters = [];
  const initCarousel = (trackId, prevId, nextId, cardSelector) => {
    const track = document.getElementById(trackId);
    const prev = document.getElementById(prevId);
    const next = document.getElementById(nextId);
    if (!track || !prev || !next) return;

    const updateArrows = () => {
      const maxScroll = track.scrollWidth - track.clientWidth;
      if (maxScroll <= 2) {
        prev.hidden = true;
        next.hidden = true;
        return;
      }
      prev.hidden = track.scrollLeft <= 2;
      next.hidden = track.scrollLeft >= maxScroll - 2;
    };

    const getStep = () => {
      const card = track.querySelector(cardSelector);
      return card ? card.getBoundingClientRect().width + 24 : 360;
    };

    prev.addEventListener("click", () => {
      track.scrollBy({ left: -getStep(), behavior: "smooth" });
    });

    next.addEventListener("click", () => {
      track.scrollBy({ left: getStep(), behavior: "smooth" });
    });

    track.addEventListener("scroll", updateArrows, { passive: true });
    window.addEventListener("resize", updateArrows);
    carouselUpdaters.push(updateArrows);
    updateArrows();
  };

  initCarousel("projectsGrid", "projectsPrev", "projectsNext", ".project-card:not(.hidden)");
  initCarousel("expTimeline", "expPrev", "expNext", ".exp-card");
  initCarousel("galleryTrack", "galleryPrev", "galleryNext", ".gallery-card");

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const projectsGrid = document.getElementById("projectsGrid");
      if (projectsGrid) projectsGrid.scrollLeft = 0;
      requestAnimationFrame(() => carouselUpdaters.forEach((fn) => fn()));
    });
  });
})();
