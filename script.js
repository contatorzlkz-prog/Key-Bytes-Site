(() => {
  "use strict";


  // Carrossel automático: pausa em hover, foco ou interação; sem autoplay com movimento reduzido.
  const carousel = document.querySelector("[data-tech-carousel]");
  const previousCard = document.querySelector("[data-carousel-prev]");
  const nextCard = document.querySelector("[data-carousel-next]");
  const cards = carousel ? Array.from(carousel.querySelectorAll(".tech-card")) : [];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let carouselTimer = 0;
  let resumeTimer = 0;
  let carouselPaused = false;

  const updateActiveCard = () => {
    if (!carousel || !cards.length) return;
    const center = carousel.getBoundingClientRect().left + carousel.clientWidth / 2;
    let active = cards[0];
    let nearest = Infinity;
    cards.forEach((card) => {
      const rect = card.getBoundingClientRect();
      const distance = Math.abs((rect.left + rect.width / 2) - center);
      if (distance < nearest) { nearest = distance; active = card; }
    });
    cards.forEach((card) => card.classList.toggle("is-active", card === active));
  };

  const moveCarousel = (direction, userInitiated = false) => {
    if (!carousel || !cards.length) return;
    const current = cards.findIndex((card) => card.classList.contains("is-active"));
    const nextIndex = (Math.max(0, current) + direction + cards.length) % cards.length;
    carousel.scrollTo({
      left: carousel.scrollLeft + cards[nextIndex].getBoundingClientRect().left - carousel.getBoundingClientRect().left - (carousel.clientWidth - cards[nextIndex].clientWidth) / 2,
      behavior: reducedMotion.matches ? "auto" : "smooth"
    });
    if (userInitiated) pauseThenResume();
  };

  const stopCarousel = () => {
    window.clearInterval(carouselTimer);
    carouselTimer = 0;
  };
  const startCarousel = () => {
    stopCarousel();
    if (!carousel || cards.length < 2 || reducedMotion.matches || carouselPaused) return;
    carouselTimer = window.setInterval(() => moveCarousel(1), 4800);
  };
  const pauseThenResume = () => {
    carouselPaused = true;
    stopCarousel();
    window.clearTimeout(resumeTimer);
    resumeTimer = window.setTimeout(() => {
      carouselPaused = false;
      startCarousel();
    }, 8500);
  };

  previousCard?.addEventListener("click", () => moveCarousel(-1, true));
  nextCard?.addEventListener("click", () => moveCarousel(1, true));
  carousel?.addEventListener("scroll", updateActiveCard, { passive: true });
  carousel?.addEventListener("pointerenter", stopCarousel);
  carousel?.addEventListener("pointerleave", () => { carouselPaused = false; startCarousel(); });
  carousel?.addEventListener("focusin", stopCarousel);
  carousel?.addEventListener("focusout", () => { carouselPaused = false; startCarousel(); });
  carousel?.addEventListener("touchstart", stopCarousel, { passive: true });
  carousel?.addEventListener("touchend", pauseThenResume, { passive: true });
  reducedMotion.addEventListener?.("change", startCarousel);
  updateActiveCard();
  startCarousel();

  const config = window.KEY_BYTES_CONFIG || {};
  const inviteUrl = typeof config.discordInviteUrl === "string"
    ? config.discordInviteUrl.trim()
    : "";
  const placeholder = !inviteUrl || inviteUrl.includes("COLE_SEU_CONVITE_AQUI");
  const menuButton = document.querySelector(".menu-toggle");
  const navigation = document.querySelector("#primary-nav");
  const copyButton = document.querySelector("[data-copy-discord]");
  const copyStatus = document.querySelector("[data-copy-status]");

  // Aplica a configuração central a todos os destinos do Discord.
  document.querySelectorAll("[data-discord-link]").forEach((link) => {
    if (inviteUrl) link.href = inviteUrl;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    if (placeholder) {
      link.addEventListener("click", (event) => {
        event.preventDefault();
        if (copyStatus) copyStatus.textContent = "Configure o convite em config.js para abrir o servidor.";
      });
    }
  });

  // Menu compacto: fecha ao navegar, pressionar Escape ou clicar fora.
  const closeMenu = () => {
    if (!menuButton || !navigation) return;
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Abrir menu");
    navigation.classList.remove("is-open");
  };

  if (menuButton && navigation) {
    menuButton.addEventListener("click", () => {
      const expanded = menuButton.getAttribute("aria-expanded") === "true";
      menuButton.setAttribute("aria-expanded", String(!expanded));
      menuButton.setAttribute("aria-label", expanded ? "Abrir menu" : "Fechar menu");
      navigation.classList.toggle("is-open", !expanded);
    });
    navigation.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener("click", closeMenu);
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeMenu();
        menuButton.focus();
      }
    });
    document.addEventListener("click", (event) => {
      if (menuButton.getAttribute("aria-expanded") === "true" &&
          !navigation.contains(event.target) && !menuButton.contains(event.target)) closeMenu();
    });
    window.addEventListener("resize", () => {
      if (window.matchMedia("(min-width: 768px)").matches) closeMenu();
    });
  }

  // Copia o convite com Clipboard API e fallback para navegadores antigos.
  const fallbackCopy = (value) => {
    const field = document.createElement("textarea");
    field.value = value;
    field.setAttribute("readonly", "");
    field.style.position = "fixed";
    field.style.opacity = "0";
    field.style.pointerEvents = "none";
    document.body.appendChild(field);
    field.select();
    let copied = false;
    try { copied = document.execCommand("copy"); } catch (_) { copied = false; }
    field.remove();
    return copied;
  };

  if (copyButton) {
    copyButton.addEventListener("click", async () => {
      if (placeholder) {
        if (copyStatus) copyStatus.textContent = "Configure o convite em config.js antes de copiar.";
        return;
      }
      let copied = false;
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(inviteUrl);
          copied = true;
        } else {
          copied = fallbackCopy(inviteUrl);
        }
      } catch (_) {
        copied = fallbackCopy(inviteUrl);
      }
      copyButton.classList.toggle("is-copied", copied);
      copyButton.setAttribute("aria-label", copied ? "Link do Discord copiado" : "Não foi possível copiar o link");
      const label = copyButton.querySelector("span");
      if (label) label.textContent = copied ? "Copiado" : "Tentar novamente";
      if (copyStatus) copyStatus.textContent = copied ? "Link do Discord copiado." : "Não foi possível copiar automaticamente. Copie o link em config.js.";
      if (copied) {
        window.setTimeout(() => {
          copyButton.classList.remove("is-copied");
          copyButton.setAttribute("aria-label", "Copiar link do servidor Discord");
          if (label) label.textContent = "Copiar link";
        }, 2200);
      }
    });
  }
})();