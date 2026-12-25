(() => {
  "use strict";


  // Carrossel circular: move os próprios cards, sem clones ou itens repetidos.
  const carousel = document.querySelector("[data-tech-carousel]");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  if (carousel) {
    const cards = Array.from(carousel.querySelectorAll(".tech-card"));
    if (cards.length > 1) {
      const track = document.createElement("div");
      track.className = "tech-track";
      cards.forEach((card) => track.appendChild(card));
      carousel.appendChild(track);

      let timer = 0;
      let isAnimating = false;
      let resumeTimer = 0;

      const updateCardStates = () => {
        const items = Array.from(track.children);
        items.forEach((card,index) => {
          card.classList.toggle("is-active",index === 0);
          card.classList.toggle("is-next",index === 1);
          card.classList.toggle("is-previous",index === items.length - 1);
          card.setAttribute("aria-hidden",index > 1 && index !== items.length - 1 ? "true" : "false");
        });
      };

      const advance = () => {
        if (isAnimating || reducedMotion.matches) return;
        isAnimating = true;
        track.classList.add("is-moving");
        const first = track.firstElementChild;
        const distance = first.getBoundingClientRect().width
          + parseFloat(getComputedStyle(track).columnGap || getComputedStyle(track).gap || "0");
        track.style.transform = `translate3d(-${distance}px,0,0)`;

        const finish = () => {
          if (!isAnimating) return;
          track.removeEventListener("transitionend", onTransitionEnd);
          track.appendChild(first);
          track.classList.remove("is-moving");
          track.style.transform = "translate3d(0,0,0)";
          updateCardStates();
          isAnimating = false;
        };
        const onTransitionEnd = (event) => {
          if (event.target === track && event.propertyName === "transform") finish();
        };
        track.addEventListener("transitionend",onTransitionEnd);
        window.setTimeout(finish,1050);
      };

      const stop = () => {
        window.clearInterval(timer);
        timer = 0;
      };
      const start = () => {
        stop();
        if (!reducedMotion.matches) timer = window.setInterval(advance,3900);
      };
      const pauseBriefly = () => {
        stop();
        window.clearTimeout(resumeTimer);
        resumeTimer = window.setTimeout(start,7000);
      };

      updateCardStates();
      start();
      carousel.addEventListener("pointerenter",stop);
      carousel.addEventListener("pointerleave",start);
      carousel.addEventListener("focusin",stop);
      carousel.addEventListener("focusout",start);
      carousel.addEventListener("touchstart",stop,{passive:true});
      carousel.addEventListener("touchend",pauseBriefly,{passive:true});
      reducedMotion.addEventListener?.("change",start);
    }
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