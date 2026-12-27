/* =========================================================
   SUPSITE — comportamento compartilhado por todas as páginas
   ========================================================= */
const WHATSAPP = "71997070938";
window.WHATSAPP = WHATSAPP;

const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
const semMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Formata um número como moeda brasileira. Ex.: reais(1500) -> "R$ 1.500" */
function reais(valor, comCentavos = false) {
  const n = Number(valor) || 0;
  return n.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: comCentavos ? 2 : 0,
    maximumFractionDigits: comCentavos ? 2 : 0
  });
}

/* Link do WhatsApp com mensagem pronta */
function linkWhatsApp(mensagem) {
  return "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(mensagem || "Olá! Vim pelo site da SUPsite e quero conversar sobre um projeto.");
}

function iniciarComum() {
  const raiz = document.documentElement;
  const topo = $("#topo");
  const menu = $("#menu");
  const menuBtn = $("#menuBtn");
  const themeToggle = $("#themeToggle");
  const progresso = $("#progresso");
  const metaTema = $('meta[name="theme-color"]');

  /* ---------- Ano no rodapé ---------- */
  $$("#ano").forEach((el) => { el.textContent = new Date().getFullYear(); });

  /* ---------- Links de WhatsApp ---------- */
  $$("[data-whats]").forEach((link) => {
    link.href = linkWhatsApp(link.dataset.whats);
  });

  /* ---------- Animação de entrada ---------- */
  const revelar = $$(".revelar");
  if (semMovimento || !("IntersectionObserver" in window)) {
    revelar.forEach((el) => el.classList.add("visivel"));
  } else {
    const observador = new IntersectionObserver((entradas, obs) => {
      entradas.forEach((entrada) => {
        if (entrada.isIntersecting) {
          entrada.target.classList.add("visivel");
          obs.unobserve(entrada.target);
        }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -4% 0px" });
    revelar.forEach((el) => observador.observe(el));
  }

  /* ---------- Tema claro / escuro ---------- */
  function aplicarTema(tema) {
    raiz.dataset.theme = tema;
    if (themeToggle) {
      themeToggle.setAttribute("aria-pressed", String(tema === "dark"));
      themeToggle.setAttribute("aria-label", tema === "dark" ? "Ativar tema claro" : "Ativar tema escuro");
    }
    if (metaTema) metaTema.setAttribute("content", tema === "dark" ? "#07060e" : "#f6f4fc");
  }
  aplicarTema(raiz.dataset.theme === "dark" ? "dark" : "light");

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const proximo = raiz.dataset.theme === "dark" ? "light" : "dark";
      aplicarTema(proximo);
      try { localStorage.setItem("tema", proximo); } catch (e) { /* navegação privada */ }
    });
  }

  /* ---------- Menu mobile ---------- */
  let menuAberto = false;
  const ehDesktop = () => window.matchMedia("(min-width: 961px)").matches;

  function definirMenuAberto(aberto) {
    menuAberto = aberto;
    if (menu) menu.classList.toggle("aberto", aberto);
    if (menuBtn) {
      menuBtn.classList.toggle("aberto", aberto);
      menuBtn.setAttribute("aria-expanded", String(aberto));
      menuBtn.setAttribute("aria-label", aberto ? "Fechar menu" : "Abrir menu");
    }
    if (topo) {
      topo.classList.toggle("menu-aberto", aberto);
      if (aberto) topo.classList.remove("escondido");
    }
    raiz.classList.toggle("menu-travado", aberto);
  }

  if (menuBtn && menu) {
    menuBtn.addEventListener("click", () => definirMenuAberto(!menuAberto));
    menu.addEventListener("click", (ev) => {
      if (ev.target.closest("a") && menuAberto) definirMenuAberto(false);
    });
    document.addEventListener("click", (ev) => {
      if (menuAberto && topo && !topo.contains(ev.target)) definirMenuAberto(false);
    });
    document.addEventListener("keydown", (ev) => {
      if (ev.key === "Escape" && menuAberto) {
        definirMenuAberto(false);
        menuBtn.focus();
      }
    });
    window.addEventListener("resize", () => {
      if (menuAberto && ehDesktop()) definirMenuAberto(false);
    });
  }

  /* ---------- Cabeçalho: progresso, vidro e esconder ao rolar ---------- */
  let ultimoY = window.scrollY || 0;
  let agendado = false;

  function aoRolar() {
    agendado = false;
    const y = Math.max(0, window.scrollY || 0);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (progresso) progresso.style.width = (max > 0 ? Math.min(100, (y / max) * 100) : 0) + "%";
    if (!topo) return;
    topo.classList.toggle("rolou", y > 10);
    if (menuAberto) {
      topo.classList.remove("escondido");
    } else if (y > 420 && y > ultimoY + 3) {
      topo.classList.add("escondido");
    } else if (y < ultimoY - 3 || y < 160) {
      topo.classList.remove("escondido");
    }
    ultimoY = y;
  }
  function pedirScroll() {
    if (!agendado) {
      agendado = true;
      requestAnimationFrame(aoRolar);
    }
  }
  window.addEventListener("scroll", pedirScroll, { passive: true });
  window.addEventListener("resize", pedirScroll);
  if (topo) topo.addEventListener("focusin", () => topo.classList.remove("escondido"));
  aoRolar();

  /* ---------- Brilho que segue o ponteiro nos cards ---------- */
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    $$("[data-glow]").forEach((card) => {
      card.addEventListener("pointermove", (ev) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", ((ev.clientX - r.left) / r.width * 100).toFixed(1) + "%");
        card.style.setProperty("--my", ((ev.clientY - r.top) / r.height * 100).toFixed(1) + "%");
      });
      card.addEventListener("pointerleave", () => {
        card.style.setProperty("--mx", "50%");
        card.style.setProperty("--my", "0%");
      });
    });
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", iniciarComum);
} else {
  iniciarComum();
}
