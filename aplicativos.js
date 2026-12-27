// Demonstração de aplicativo (lanchonete fictícia)
const lanches = [
  { nome: "X-Burger", preco: 18, icone: "🍔" },
  { nome: "Batata frita", preco: 12, icone: "🍟" },
  { nome: "Pizza brotinho", preco: 22, icone: "🍕" },
  { nome: "Suco natural", preco: 8, icone: "🧃" },
];
const carrinho = lanches.map(() => 0);
let aba = "cardapio";
let etapa = -1; // -1 = nenhum pedido
let relogio;

const soma = () => lanches.reduce((t, l, i) => t + l.preco * carrinho[i], 0);

function desenhar() {
  const tela = $("#appTela");
  $("#qtd").textContent = carrinho.reduce((a, b) => a + b, 0);
  if (aba === "cardapio") {
    tela.innerHTML = lanches.map((l, i) =>
      `<div class="item"><span>${l.icone}</span><p>${l.nome}<small>${reais(l.preco)}</small></p><button data-mais="${i}" aria-label="Adicionar ${l.nome}">+</button></div>`).join("");
  } else if (aba === "carrinho") {
    const itens = lanches.map((l, i) => carrinho[i]
      ? `<div class="item"><span>${l.icone}</span><p>${carrinho[i]}x ${l.nome}<small>${reais(l.preco * carrinho[i])}</small></p><button data-menos="${i}" aria-label="Remover ${l.nome}">−</button></div>` : "").join("");
    tela.innerHTML = itens
      ? `${itens}<p class="app-total">Total <b>${reais(soma())}</b></p><button class="btn btn-roxo" data-finalizar>Finalizar pedido</button>`
      : '<p class="vazio">Seu carrinho está vazio.</p>';
  } else {
    tela.innerHTML = etapa < 0
      ? '<p class="vazio">Nenhum pedido ainda.</p>'
      : ["Pedido recebido", "Preparando", "Saiu para entrega", "Entregue"].map((t, i) =>
          `<div class="status ${i <= etapa ? "feito" : ""}"><i></i>${t}</div>`).join("");
  }
}

function trocarAba(nova) {
  aba = nova;
  $$(".app-abas button").forEach((b) => b.classList.toggle("ativo", b.dataset.aba === nova));
  desenhar();
}

$$(".app-abas button").forEach((b) => b.addEventListener("click", () => trocarAba(b.dataset.aba)));
$("#appTela").addEventListener("click", (ev) => {
  const b = ev.target.closest("button");
  if (!b) return;
  if (b.dataset.mais) carrinho[b.dataset.mais]++;
  if (b.dataset.menos) carrinho[b.dataset.menos]--;
  if ("finalizar" in b.dataset) {
    carrinho.fill(0);
    etapa = 0;
    clearInterval(relogio);
    relogio = setInterval(() => {
      etapa++;
      if (etapa === 3) clearInterval(relogio);
      if (aba === "pedido") desenhar();
    }, 2500);
    return trocarAba("pedido");
  }
  desenhar();
});
desenhar();
