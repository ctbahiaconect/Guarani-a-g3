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

// Barra de progresso e sombra no topo
addEventListener("scroll", () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  $("#progresso").style.width = (scrollY / max) * 100 + "%";
  $("#topo").classList.toggle("rolou", scrollY > 10);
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
