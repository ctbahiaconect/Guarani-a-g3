// ===== CONFIGURAÇÃO: coloque aqui seu WhatsApp (55 + DDD + número) =====
const WHATSAPP = "71997070938"; // exemplo de formato: "55DDDNUMERO", só dígitos

// Funções usadas em todas as páginas
const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);
const semMovimento = matchMedia("(prefers-reduced-motion: reduce)").matches;
const reais = (n) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

// Animação ao rolar a página
if ("IntersectionObserver" in window) {
  document.documentElement.classList.add("js");
  const observador = new IntersectionObserver((itens) => {
    itens.forEach((item) => {
      if (item.isIntersecting) {
        item.target.classList.add("visivel");
        observador.unobserve(item.target);
      }
    });
  }, { threshold: 0.1 });
  $$(".revelar").forEach((el) => observador.observe(el));
}

// Barra de progresso, sombra e cabeçalho ao rolar
let ultimaPosicaoScroll = scrollY;

addEventListener("scroll", () => {
  const posicaoAtual = scrollY;
  const max = document.documentElement.scrollHeight - innerHeight;
  const topo = $("#topo");

  $("#progresso").style.width = (posicaoAtual / max) * 100 + "%";
  topo.classList.toggle("rolou", posicaoAtual > 10);

  if (posicaoAtual > ultimaPosicaoScroll && posicaoAtual > 70) {
    topo.classList.add("escondido");
  } else if (posicaoAtual < ultimaPosicaoScroll) {
    topo.classList.remove("escondido");
  }

  ultimaPosicaoScroll = posicaoAtual;
}, { passive: true });

// ===== MENU MOBILE =====
function definirMenuAberto(estaAberto) {
  const menu = $("#menu");
  const botao = $("#menuBtn");

  menu.classList.toggle("aberto", estaAberto);
  botao.classList.toggle("aberto", estaAberto);
  botao.setAttribute("aria-expanded", String(estaAberto));
  botao.setAttribute("aria-label", estaAberto ? "Fechar menu" : "Abrir menu");
}

$("#menuBtn").addEventListener("click", () => {
  const estaAberto = $("#menu").classList.contains("aberto");
  definirMenuAberto(!estaAberto);
});

$$("#menu a").forEach((link) => {
  link.addEventListener("click", () => definirMenuAberto(false));
});

addEventListener("keydown", (evento) => {
  if (evento.key === "Escape") {
    definirMenuAberto(false);
  }
});

$("#ano").textContent = new Date().getFullYear();

// ===== TEMA CLARO / ESCURO =====
const botaoTema = $("#themeToggle");
const temaSalvo = localStorage.getItem("tema");
const temaSistema = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";

function aplicarTema(tema) {
  document.documentElement.dataset.theme = tema;
  if (!botaoTema) return;

  const modoEscuro = tema === "dark";
  botaoTema.setAttribute("aria-pressed", String(modoEscuro));
  botaoTema.setAttribute("aria-label", modoEscuro ? "Alternar modo claro" : "Alternar modo escuro");
  botaoTema.querySelector(".theme-icon").textContent = modoEscuro ? "☀" : "☾";
}

aplicarTema(temaSalvo || temaSistema);

if (botaoTema) {
  botaoTema.addEventListener("click", () => {
    const novoTema = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    aplicarTema(novoTema);
    localStorage.setItem("tema", novoTema);
  });
}
