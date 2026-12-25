(() => {
  "use strict";


  // Carrossel automático: um destaque central, prévias laterais e loop sem salto visível.
  const carousel = document.querySelector("[data-tech-carousel]");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let cards = carousel ? Array.from(carousel.querySelectorAll(".tech-card")) : [];
  let activeIndex = 1;
  let carouselTimer = 0;
  let loopResetTimer = 0;

  if (carousel && cards.length > 1) {
    const originalCount = cards.length;
    const firstClone = cards[0].cloneNode(true);
    const lastClone = cards[originalCount - 1].cloneNode(true);
    [firstClone,lastClone].forEach((clone) => {
      clone.setAttribute("aria-hidden","true");
      clone.querySelector("img")?.setAttribute("alt","");
    });
    carousel.insertBefore(lastClone,cards[0]);
    carousel.appendChild(firstClone);
    cards = Array.from(carousel.querySelectorAll(".tech-card"));

    const centerCard = (index, behavior = "smooth") => {
      const card = cards[index];
      if (!card) return;
      const containerRect = carousel.getBoundingClientRect();
      const cardRect = card.getBoundingClientRect();
      const left = carousel.scrollLeft + cardRect.left - containerRect.left
        - (carousel.clientWidth - cardRect.width) / 2;
      carousel.scrollTo({left,behavior:reducedMotion.matches ? "auto" : behavior});
      cards.forEach((item,i) => {
        item.classList.toggle("is-active",i === index);
        item.setAttribute("aria-hidden",Math.abs(i-index) > 1 || i === 0 || i === cards.length-1 ? "true" : "false");
      });
    };

    const advance = () => {
      activeIndex += 1;
      centerCard(activeIndex);
      if (activeIndex === originalCount + 1) {
        window.clearTimeout(loopResetTimer);
        loopResetTimer = window.setTimeout(() => {
          activeIndex = 1;
          centerCard(activeIndex,"auto");
        },reducedMotion.matches ? 0 : 560);
      }
    };

    centerCard(activeIndex,"auto");
    const startCarousel = () => {
      window.clearInterval(carouselTimer);
      if (reducedMotion.matches) return;
      carouselTimer = window.setInterval(advance,3600);
    };
    startCarousel();
    reducedMotion.addEventListener?.("change",startCarousel);
    window.addEventListener("resize",() => centerCard(activeIndex,"auto"));
  }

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