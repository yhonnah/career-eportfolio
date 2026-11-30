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
      themeIcon.textContent = effective === "dark" ? "Light" : "Dark";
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

  // Hero track-bar quick filter jumps
  document.querySelectorAll("[data-jump-filter]").forEach((link) => {
    link.addEventListener("click", () => {
      const targetFilter = link.getAttribute("data-jump-filter");
      const btn = document.querySelector(`.filter-btn[data-filter="${targetFilter}"]`);
      if (btn) btn.click();
    });
  });

  // Copy email micro-interaction
  const copyBtn = document.getElementById("copyEmailBtn");
  if (copyBtn && navigator.clipboard) {
    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(copyBtn.dataset.email || "");
        copyBtn.textContent = "Copied!";
        setTimeout(() => {
          copyBtn.textContent = "Copy email";
        }, 1800);
      } catch {}
    });
  }

  // Interactive skill chips highlight matching projects
  const skillMap = {
    python: "python",
    "c / c++": "c",
    php: "php",
    "sql / mysql": "sql",
    "html / css": "html",
    javascript: "javascript",
    "iot / esp32": "iot",
    "tailwind css": "tailwind",
  };

  document.querySelectorAll(".skill-group .chip").forEach((chip) => {
    const key = skillMap[chip.textContent.trim().toLowerCase()];
    if (!key) return;
    chip.classList.add("is-interactive");
    chip.setAttribute("tabindex", "0");
    chip.setAttribute("role", "button");
    chip.setAttribute("aria-pressed", "false");

    const toggleSkill = () => {
      const wasActive = chip.classList.contains("is-active");
      document.querySelectorAll(".skill-group .chip.is-active").forEach((c) => {
        c.classList.remove("is-active");
        c.setAttribute("aria-pressed", "false");
      });
      projectCards.forEach((card) => card.classList.remove("is-highlighted"));
      if (wasActive) return;

      chip.classList.add("is-active");
      chip.setAttribute("aria-pressed", "true");
      const allBtn = document.querySelector('.filter-btn[data-filter="all"]');
      if (allBtn) allBtn.click();

      const match = Array.from(projectCards).find((card) =>
        (card.dataset.skills || "").split(",").includes(key)
      );
      projectCards.forEach((card) => {
        if ((card.dataset.skills || "").split(",").includes(key)) {
          card.classList.add("is-highlighted");
        }
      });
      if (match) {
        document.getElementById("academic")?.scrollIntoView({ behavior: "smooth" });
        match.scrollIntoView({ behavior: "smooth", inline: "start", block: "nearest" });
      }
    };

    chip.addEventListener("click", toggleSkill);
    chip.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        toggleSkill();
      }
    });
  });

  // Project 3D pipeline card flip
  document.querySelectorAll(".pipeline-toggle").forEach((btn) => {
    btn.addEventListener("click", () => {
      const card = btn.closest(".project-card");
      if (!card) return;
      const media = card.querySelector(".project-media");
      if (!media) return;

      const open = btn.getAttribute("aria-expanded") !== "true";
      btn.setAttribute("aria-expanded", String(open));
      btn.textContent = open ? "View preview" : "View pipeline";
      media.classList.toggle("is-pipeline", open);
    });
  });

  // Pointer-tracked 3D tilt on cards & headshot (respects reduced motion)
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reducedMotion) {
    document.querySelectorAll(".hero-photo-card, .pillar-card, .project-card").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        if (e.pointerType !== "mouse") return;
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = `perspective(900px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 5).toFixed(2)}deg) translateY(-2px)`;
      });
      el.addEventListener("pointerleave", () => {
        el.style.transform = "";
      });
    });
  }

  // Hero animated signal-wave & circuit canvas
  const canvas = document.getElementById("heroSignalCanvas");
  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext("2d");
    let w = 0;
    let h = 0;
    let phase = 0;
    let mouseRatio = 0.5;

    const resizeCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    const heroEl = document.getElementById("about");
    if (heroEl) {
      heroEl.addEventListener("pointermove", (e) => {
        const r = heroEl.getBoundingClientRect();
        mouseRatio = (e.clientY - r.top) / Math.max(1, r.height);
      });
    }

    const drawSignal = () => {
      ctx.clearRect(0, 0, w, h);
      const styles = getComputedStyle(document.documentElement);
      const accent = styles.getPropertyValue("--color-accent").trim() || "#4b6b94";
      const rule = styles.getPropertyValue("--color-rule").trim() || "#999";

      // Subtle circuit grid dots
      ctx.fillStyle = rule;
      for (let x = 24; x < w; x += 48) {
        for (let y = 24; y < h; y += 48) {
          ctx.fillRect(x, y, 1.5, 1.5);
        }
      }

      // Multi-harmonic signal waves
      for (let layer = 0; layer < 2; layer++) {
        ctx.beginPath();
        ctx.strokeStyle = layer === 0 ? accent : rule;
        ctx.lineWidth = layer === 0 ? 1.6 : 1;
        const amp = (14 + layer * 10) * (0.7 + mouseRatio * 0.6);
        const freq = 0.008 + layer * 0.004;
        const yBase = h * (0.35 + layer * 0.28);

        for (let x = 0; x <= w; x += 6) {
          const y =
            yBase +
            Math.sin(x * freq + phase + layer * 1.4) * amp +
            Math.cos(x * freq * 0.5 - phase * 0.7) * (amp * 0.4);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    };

    if (reducedMotion) {
      drawSignal();
    } else {
      const tick = () => {
        phase += 0.018;
        drawSignal();
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
  }

  // Scroll-progress trace & active nav section highlight
  const scrollTrace = document.getElementById("scrollTrace");
  const updateScrollTrace = () => {
    if (!scrollTrace) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    scrollTrace.style.transform = `scaleX(${ratio})`;
  };
  window.addEventListener("scroll", updateScrollTrace, { passive: true });
  updateScrollTrace();

  const navAnchors = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
  const observedSections = navAnchors
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);

  if (observedSections.length && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = `#${entry.target.id}`;
          navAnchors.forEach((a) => {
            const match = a.getAttribute("href") === id;
            a.classList.toggle("is-current", match);
            if (match) a.setAttribute("aria-current", "location");
            else a.removeAttribute("aria-current");
          });
        });
      },
      { rootMargin: "-30% 0px -55% 0px" }
    );
    observedSections.forEach((sec) => observer.observe(sec));
  }
})();
