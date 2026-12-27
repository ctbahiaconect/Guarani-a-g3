/* =========================================================
   SUPSITE — demonstração interativa de aplicativo
   Lanchonete fictícia "Lanche da Praça": cardápio, carrinho
   e acompanhamento do pedido.
   ========================================================= */
(function () {
  const cardapio = [
    { nome: "X-Burger", preco: 18, icone: "🍔", cor: "#fff1e6", desc: "Pão, carne, queijo e molho da casa" },
    { nome: "Batata frita", preco: 12, icone: "🍟", cor: "#fff7df", desc: "Porção crocante com sal e orégano" },
    { nome: "Pizza brotinho", preco: 22, icone: "🍕", cor: "#ffe9e5", desc: "Mussarela, calabresa ou portuguesa" },
    { nome: "Suco natural", preco: 8, icone: "🧃", cor: "#e8f7ee", desc: "Laranja, limão ou maracujá" }
  ];

  const etapasPedido = [
    { titulo: "Pedido recebido", curto: "Recebido", texto: "O restaurante confirmou o seu pedido.", ico: "i-receipt" },
    { titulo: "Na cozinha", curto: "Preparando", texto: "Os lanches estão sendo preparados com carinho.", ico: "i-utensils" },
    { titulo: "Saiu para entrega", curto: "A caminho", texto: "O entregador já está a caminho do seu endereço.", ico: "i-bag" },
    { titulo: "Pedido entregue", curto: "Entregue", texto: "Bom apetite! Obrigado pela preferência.", ico: "i-check" }
  ];

  const appTela = $("#appTela");
  const abas = $$(".app-abas button");
  const passos = $$(".demo-app .passo");
  const qtdEl = $("#qtd");
  const appStatus = $("#appStatus");
  if (!appTela || !abas.length) return;

  const carrinho = cardapio.map(() => 0);
  let abaAtiva = "cardapio";
  let etapa = -1; // -1 = nenhum pedido em andamento
  let relogio = null;
  let totalItens = 0;

  const somaItens = () => carrinho.reduce((t, q) => t + q, 0);
  const subtotal = () => cardapio.reduce((t, item, i) => t + item.preco * carrinho[i], 0);

  function atualizarBadge(pulsar) {
    const total = somaItens();
    if (qtdEl) {
      qtdEl.textContent = total;
      if (pulsar && total !== totalItens) {
        qtdEl.classList.remove("pulso");
        void qtdEl.offsetWidth;
        qtdEl.classList.add("pulso");
      }
    }
    totalItens = total;
  }

  function atualizarStatusCabecalho() {
    if (!appStatus) return;
    appStatus.textContent = etapa >= 0 ? etapasPedido[Math.min(etapa, etapasPedido.length - 1)].curto : "Aberto agora";
  }

  function htmlCardapio() {
    return '<div class="app-lista">' + cardapio.map((item, i) => {
      const qtd = carrinho[i];
      const acao = qtd > 0
        ? `<div class="app-stepper">
             <button type="button" data-menos="${i}" aria-label="Remover um ${item.nome}"><svg class="ico" aria-hidden="true"><use href="#i-minus"/></svg></button>
             <b>${qtd}</b>
             <button type="button" data-mais="${i}" aria-label="Adicionar mais um ${item.nome}"><svg class="ico" aria-hidden="true"><use href="#i-plus"/></svg></button>
           </div>`
        : `<button type="button" class="app-add" data-mais="${i}" aria-label="Adicionar ${item.nome} ao carrinho"><svg class="ico" aria-hidden="true"><use href="#i-plus"/></svg></button>`;
      return `<div class="app-item">
                <span class="app-item-ico" style="--tint:${item.cor}" aria-hidden="true">${item.icone}</span>
                <div class="app-item-info">
                  <b>${item.nome}</b>
                  <small>${item.desc}</small>
                  <em>${reais(item.preco, true)}</em>
                </div>
                ${acao}
              </div>`;
    }).join("") + "</div>";
  }

  function htmlCarrinho() {
    if (somaItens() === 0) {
      return `<div class="vazio">
                <span class="vazio-ico" aria-hidden="true"><svg class="ico"><use href="#i-cart"/></svg></span>
                <b>Seu carrinho está vazio</b>
                <p>Escolha alguns itens do cardápio para montar o seu pedido.</p>
                <button type="button" class="app-btn-sec" data-ir="cardapio">Ver cardápio</button>
              </div>`;
    }
    const itens = cardapio.map((item, i) => {
      const qtd = carrinho[i];
      if (!qtd) return "";
      return `<div class="app-item">
                <span class="app-item-ico" style="--tint:${item.cor}" aria-hidden="true">${item.icone}</span>
                <div class="app-item-info">
                  <b>${qtd}x ${item.nome}</b>
                  <small>${reais(item.preco, true)} cada</small>
                  <em>${reais(item.preco * qtd, true)}</em>
                </div>
                <div class="app-stepper">
                  <button type="button" data-menos="${i}" aria-label="Remover um ${item.nome} do carrinho"><svg class="ico" aria-hidden="true"><use href="#i-minus"/></svg></button>
                  <b>${qtd}</b>
                  <button type="button" data-mais="${i}" aria-label="Adicionar mais um ${item.nome} ao carrinho"><svg class="ico" aria-hidden="true"><use href="#i-plus"/></svg></button>
                </div>
              </div>`;
    }).join("");
    return `<div class="app-lista">${itens}</div>
            <div class="app-resumo">
              <div class="app-resumo-linha"><span>Subtotal</span><span>${reais(subtotal(), true)}</span></div>
              <div class="app-resumo-linha"><span>Entrega</span><span>Grátis</span></div>
              <div class="app-resumo-linha total"><span>Total</span><b>${reais(subtotal(), true)}</b></div>
            </div>
            <button type="button" class="app-finalizar" data-finalizar>
              <svg class="ico ico-solido" aria-hidden="true"><use href="#i-whatsapp"/></svg> Enviar pedido
            </button>`;
  }

  function htmlPedido() {
    if (etapa < 0) {
      return `<div class="vazio">
                <span class="vazio-ico" aria-hidden="true"><svg class="ico"><use href="#i-receipt"/></svg></span>
                <b>Nenhum pedido ainda</b>
                <p>Adicione itens ao carrinho e finalize para acompanhar o pedido por aqui.</p>
                <button type="button" class="app-btn-sec" data-ir="cardapio">Montar pedido</button>
              </div>`;
    }
    const atual = etapasPedido[Math.min(etapa, etapasPedido.length - 1)];
    const lista = etapasPedido.map((s, i) => {
      const feito = i <= etapa;
      const atualClasse = i === etapa ? " atual" : "";
      return `<div class="status${feito ? " feito" : ""}${atualClasse}">
                <span class="status-ico" aria-hidden="true"><svg class="ico"><use href="#${s.ico}"/></svg></span>
                <div><b>${s.titulo}</b><small>${i <= etapa ? s.texto : "Aguardando..."}</small></div>
              </div>`;
    }).join("");
    const entregue = etapa >= etapasPedido.length - 1;
    const sucesso = entregue
      ? `<div class="app-sucesso">
           <b>Pedido entregue!</b>
           <p>Obrigado por testar a demonstração da Lanche da Praça.</p>
           <button type="button" class="app-btn-sec" data-novo>Fazer novo pedido</button>
         </div>`
      : "";
    return `<div class="app-pedido-topo">
              <small>Pedido #1042</small>
              <b>${atual.titulo}</b>
            </div>
            <div class="app-status-lista">${lista}</div>
            ${sucesso}`;
  }

  function desenhar() {
    if (abaAtiva === "cardapio") appTela.innerHTML = htmlCardapio();
    else if (abaAtiva === "carrinho") appTela.innerHTML = htmlCarrinho();
    else appTela.innerHTML = htmlPedido();
    appTela.scrollTop = 0;
  }

  function trocarAba(nova) {
    abaAtiva = nova;
    abas.forEach((b) => {
      const ativo = b.dataset.aba === nova;
      b.classList.toggle("ativo", ativo);
      b.setAttribute("aria-pressed", String(ativo));
    });
    passos.forEach((p, i) => {
      p.classList.toggle("ativo", (nova === "cardapio" && i === 0) || (nova === "carrinho" && i === 1) || (nova === "pedido" && i === 2));
    });
    atualizarStatusCabecalho();
    desenhar();
  }

  function iniciarPedido() {
    carrinho.fill(0);
    clearInterval(relogio);
    etapa = 0;
    atualizarBadge(false);
    trocarAba("pedido");
    relogio = setInterval(() => {
      if (etapa >= etapasPedido.length - 1) {
        clearInterval(relogio);
        relogio = null;
        return;
      }
      etapa++;
      atualizarStatusCabecalho();
      if (abaAtiva === "pedido") desenhar();
      if (etapa >= etapasPedido.length - 1) {
        clearInterval(relogio);
        relogio = null;
      }
    }, 2400);
  }

  function cancelarPedido() {
    clearInterval(relogio);
    relogio = null;
    etapa = -1;
    atualizarStatusCabecalho();
    trocarAba("cardapio");
  }

  abas.forEach((b) => b.addEventListener("click", () => trocarAba(b.dataset.aba)));

  appTela.addEventListener("click", (ev) => {
    const botao = ev.target.closest("button");
    if (!botao) return;

    if (botao.hasAttribute("data-mais")) {
      const i = Number(botao.dataset.mais);
      if (Number.isInteger(i) && cardapio[i]) carrinho[i]++;
      atualizarBadge(true);
      desenhar();
      return;
    }
    if (botao.hasAttribute("data-menos")) {
      const i = Number(botao.dataset.menos);
      if (Number.isInteger(i) && cardapio[i] && carrinho[i] > 0) carrinho[i]--;
      atualizarBadge(true);
      desenhar();
      return;
    }
    if (botao.hasAttribute("data-finalizar")) {
      iniciarPedido();
      return;
    }
    if (botao.hasAttribute("data-novo")) {
      cancelarPedido();
      return;
    }
    if (botao.dataset.ir) {
      trocarAba(botao.dataset.ir);
    }
  });

  atualizarBadge(false);
  atualizarStatusCabecalho();
  trocarAba("cardapio");
})();
