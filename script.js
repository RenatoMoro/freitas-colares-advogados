
(() => {
  "use strict";

  
  const menuButton = document.querySelector(".nav-toggle");
  const menu = document.querySelector(".nav-menus-wrapper");

  if (menuButton && menu) {
    const closeMenu = () => {
      menu.classList.remove("aberto");
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.setAttribute("aria-label", "Abrir menu");
      menuButton.textContent = "☰";
    };

    menuButton.addEventListener("click", () => {
      const opened = menu.classList.toggle("aberto");
      menuButton.setAttribute("aria-expanded", String(opened));
      menuButton.setAttribute("aria-label", opened ? "Fechar menu" : "Abrir menu");
      menuButton.textContent = opened ? "×" : "☰";
    });

    menu.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeMenu();
    });

    document.addEventListener("click", (event) => {
      if (!menu.contains(event.target) && !menuButton.contains(event.target)) closeMenu();
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 900) closeMenu();
    });
  }

  
  const params = new URLSearchParams(window.location.search);
  const subject = params.get("assunto");

  if (subject) {
    const heading = document.querySelector(".inner-hero h1");

    const known = {
      civel: "Cível",
      ambiental: "Ambiental",
      trabalhista: "Trabalhista",
      previdenciaria: "Previdenciária",
      comercial: "Comercial",
      consumidor: "Consumidor",
      administrativa: "Administrativa",
      "familia-sucessoes": "Família e Sucessões",
      bancaria: "Bancária",
      tributaria: "Tributária",
      "direito-digital": "Direito Digital",
      extrajudicial: "Extrajudicial"
    };

    if (heading && known[subject]) {
      heading.textContent = `Contato — ${known[subject]}`;
    }
  }

  
  const viewport = document.querySelector(".carousel-viewport");
  const track = document.querySelector("#slideAtuacao");

  if (!viewport || !track) return;

  const originalCards = Array.from(
    track.querySelectorAll(":scope > .carousel-card")
  );

  const total = originalCards.length;

  if (!total) return;

  const previous = document.querySelector(".itemPrev");
  const next = document.querySelector(".itemNext");
  const title = document.querySelector(".carousel-title");
  const dotsContainer = document.querySelector(".carousel-dots");
  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  );

  let index = total;
  let autoplayId = null;
  let paused = false;
  let touchStartX = 0;

  
  const makeClone = (card) => {
    const clone = card.cloneNode(true);

    clone.removeAttribute("id");
    clone.setAttribute("aria-hidden", "true");
    clone.setAttribute("inert", "");

    clone.querySelectorAll("a,button,[tabindex]").forEach((el) => {
      el.setAttribute("tabindex", "-1");
    });

    return clone;
  };

  const before = originalCards.map(makeClone);
  const after = originalCards.map(makeClone);

  before.reverse().forEach((card) => track.prepend(card));
  after.forEach((card) => track.append(card));

  
  const stepSize = () => {
    const card = track.querySelector(".carousel-card");

    if (!card) return 0;

    const style = getComputedStyle(track);
    const gap = parseFloat(style.columnGap || style.gap) || 0;

    return card.getBoundingClientRect().width + gap;
  };

  const activeIndex = () => {
    return ((index - total) % total + total) % total;
  };

  let dots = [];

  
  const updateUI = () => {
    const current = activeIndex();
    const heading = originalCards[current].querySelector(".card-title");

    if (title && heading) {
      title.textContent = heading.textContent.trim();
    }

    dots.forEach((dot, i) => {
      if (i === current) {
        dot.setAttribute("aria-current", "true");
      } else {
        dot.removeAttribute("aria-current");
      }
    });
  };

  
  const renderPosition = (animate = true) => {
    track.classList.toggle("sem-transicao", !animate);

    track.style.transform =
      `translate3d(${-index * stepSize()}px, 0, 0)`;

    updateUI();

    if (!animate) {
      void track.offsetHeight;
      track.classList.remove("sem-transicao");
    }
  };

  const move = (amount) => {
    index += amount;
    renderPosition(true);
  };

  
  track.addEventListener("transitionend", (event) => {
    if (event.propertyName !== "transform") return;

    if (index >= total * 2) {
      index -= total;
      renderPosition(false);
    } else if (index < total) {
      index += total;
      renderPosition(false);
    }
  });

  
  if (dotsContainer) {
    dotsContainer.replaceChildren();

    dots = originalCards.map((card, i) => {
      const dot = document.createElement("button");

      const name =
        card.querySelector(".card-title")?.textContent.trim() ||
        `Área ${i + 1}`;

      dot.type = "button";
      dot.setAttribute("aria-label", `Mostrar área ${name}`);

      dot.addEventListener("click", () => {
        index = total + i;
        renderPosition(true);
        restartAutoplay();
      });

      dotsContainer.append(dot);

      return dot;
    });
  }

  
  previous?.addEventListener("click", () => {
    move(-1);
    restartAutoplay();
  });

  next?.addEventListener("click", () => {
    move(1);
    restartAutoplay();
  });

  
  viewport.setAttribute("tabindex", "0");
  viewport.setAttribute("aria-roledescription", "carrossel");

  viewport.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      move(-1);
      restartAutoplay();
    }

    if (event.key === "ArrowRight") {
      event.preventDefault();
      move(1);
      restartAutoplay();
    }
  });

  
  viewport.addEventListener(
    "touchstart",
    (event) => {
      touchStartX = event.changedTouches[0].clientX;
    },
    { passive: true }
  );

  viewport.addEventListener(
    "touchend",
    (event) => {
      const delta =
        event.changedTouches[0].clientX - touchStartX;

      if (Math.abs(delta) > 45) {
        move(delta < 0 ? 1 : -1);
        restartAutoplay();
      }
    },
    { passive: true }
  );

  
  const stopAutoplay = () => {
    if (autoplayId) {
      window.clearInterval(autoplayId);
    }

    autoplayId = null;
  };

  const startAutoplay = () => {
    stopAutoplay();

    if (paused || document.hidden || reduceMotion.matches) {
      return;
    }

    autoplayId = window.setInterval(() => {
      move(1);
    }, 5200);
  };

  const restartAutoplay = () => {
    startAutoplay();
  };

  
  viewport.addEventListener("mouseenter", () => {
    paused = true;
    stopAutoplay();
  });

  viewport.addEventListener("mouseleave", () => {
    paused = false;
    startAutoplay();
  });

  viewport.addEventListener("focusin", () => {
    paused = true;
    stopAutoplay();
  });

  viewport.addEventListener("focusout", (event) => {
    if (!viewport.contains(event.relatedTarget)) {
      paused = false;
      startAutoplay();
    }
  });

  document.addEventListener("visibilitychange", startAutoplay);
  reduceMotion.addEventListener?.("change", startAutoplay);

  window.addEventListener("resize", () => {
    window.requestAnimationFrame(() => {
      renderPosition(false);
    });
  });

  
  renderPosition(false);
  startAutoplay();
})();