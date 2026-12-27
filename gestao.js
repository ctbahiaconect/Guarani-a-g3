/* =========================================================
   SUPSITE — demonstração interativa do sistema de gestão
   Dados de exemplo: vendas, estoque e painel que reage.
   ========================================================= */
(function () {
  const dadosIniciais = [
    { nome: "Camiseta", preco: 45, estoque: 20, vendidos: 6 },
    { nome: "Tênis", preco: 160, estoque: 7, vendidos: 2 },
    { nome: "Boné", preco: 30, estoque: 4, vendidos: 5 },
    { nome: "Mochila", preco: 95, estoque: 12, vendidos: 1 }
  ];
  const produtos = dadosIniciais.map((p) => ({ ...p }));

  const form = $("#venda");
  const selectProduto = form ? form.querySelector('[name="produto"]') : null;
  const inputQtd = form ? form.querySelector('[name="qtd"]') : null;
  const aviso = $("#aviso");
  const busca = $("#busca");
  const corpoTabela = $("#estoque");
  const grafico = $("#grafico");
  const disponivelEl = $("#estoqueDisponivel");
  const botaoReiniciar = $("#reiniciar");
  const kTotal = $("#kTotal");
  const kItens = $("#kItens");
  const kBaixo = $("#kBaixo");
  if (!form || !selectProduto || !inputQtd || !corpoTabela || !grafico) return;

  /* ---------- Select de produtos ---------- */
  produtos.forEach((p, i) => {
    selectProduto.add(new Option(`${p.nome} — ${reais(p.preco)}`, String(i)));
  });

  function atualizarDisponivel() {
    if (!disponivelEl) return;
    const p = produtos[Number(selectProduto.value)];
    disponivelEl.textContent = p
      ? `Disponível em estoque: ${p.estoque} ${p.estoque === 1 ? "unidade" : "unidades"} de ${p.nome}`
      : "Selecione um produto";
  }

  function mostrarAviso(classe, texto) {
    if (!aviso) return;
    aviso.className = "form-aviso" + (classe ? " " + classe : "");
    aviso.textContent = texto || "";
  }

  /* ---------- Painel: indicadores, gráfico e tabela ---------- */
  function desenhar() {
    const totalVendido = produtos.reduce((t, p) => t + p.preco * p.vendidos, 0);
    const itensVendidos = produtos.reduce((t, p) => t + p.vendidos, 0);
    const baixoEstoque = produtos.filter((p) => p.estoque <= 5).length;
    if (kTotal) kTotal.textContent = reais(totalVendido);
    if (kItens) kItens.textContent = itensVendidos.toLocaleString("pt-BR");
    if (kBaixo) kBaixo.textContent = baixoEstoque.toString();

    /* Gráfico: cria as colunas uma vez e depois só altera alturas (anima) */
    if (!grafico.children.length) {
      grafico.innerHTML = produtos.map((p) =>
        `<div class="coluna"><b></b><div><i></i></div><span>${p.nome}</span></div>`
      ).join("");
      void grafico.offsetHeight; // garante o estado inicial antes de animar
    }
    const maior = Math.max(...produtos.map((p) => p.preco * p.vendidos), 1);
    produtos.forEach((p, i) => {
      const coluna = grafico.children[i];
      if (!coluna) return;
      const valor = p.preco * p.vendidos;
      const rotulo = coluna.querySelector("b");
      const barra = coluna.querySelector("i");
      if (rotulo) rotulo.textContent = valor.toLocaleString("pt-BR");
      if (barra) barra.style.height = (valor / maior) * 100 + "%";
    });

    /* Tabela de estoque com filtro de busca */
    const filtro = (busca ? busca.value : "").trim().toLowerCase();
    const encontrados = produtos
      .map((p) => ({ ...p }))
      .filter((p) => p.nome.toLowerCase().includes(filtro));

    if (!encontrados.length) {
      corpoTabela.innerHTML = '<tr><td class="tabela-vazia" colspan="4">Nenhum produto encontrado para a busca.</td></tr>';
    } else {
      corpoTabela.innerHTML = encontrados.map((p) => {
        const [classe, texto] = p.estoque === 0
          ? ["zero", "Esgotado"]
          : p.estoque <= 5
            ? ["baixo", "Estoque baixo"]
            : ["ok", "Normal"];
        return `<tr>
                  <td data-label="Produto">${p.nome}</td>
                  <td data-label="Preço">${reais(p.preco)}</td>
                  <td data-label="Estoque">${p.estoque} un.</td>
                  <td data-label="Situação"><span class="tag ${classe}">${texto}</span></td>
                </tr>`;
      }).join("");
    }
  }

  /* ---------- Nova venda ---------- */
  form.addEventListener("submit", (ev) => {
    ev.preventDefault();
    const indice = Number(selectProduto.value);
    const produto = produtos[indice];
    const qtd = Number(inputQtd.value);

    if (!produto) {
      mostrarAviso("erro", "Escolha um produto para registrar a venda.");
      return;
    }
    if (!Number.isFinite(qtd) || !Number.isInteger(qtd) || qtd < 1) {
      mostrarAviso("erro", "Informe uma quantidade inteira de pelo menos 1 unidade.");
      inputQtd.focus();
      return;
    }
    if (produto.estoque === 0) {
      mostrarAviso("erro", `${produto.nome} está esgotado no momento. Escolha outro produto ou reponha o estoque.`);
      return;
    }
    if (qtd > produto.estoque) {
      mostrarAviso("erro", `Estoque insuficiente: há ${produto.estoque} ${produto.estoque === 1 ? "unidade" : "unidades"} de ${produto.nome}.`);
      return;
    }

    const valor = qtd * produto.preco;
    produto.estoque -= qtd;
    produto.vendidos += qtd;
    mostrarAviso("ok", `Venda registrada: ${qtd}× ${produto.nome} (${reais(valor)}).`);
    inputQtd.value = 1;
    desenhar();
    atualizarDisponivel();
  });

  selectProduto.addEventListener("change", atualizarDisponivel);

  if (busca) busca.addEventListener("input", desenhar);

  if (botaoReiniciar) {
    botaoReiniciar.addEventListener("click", () => {
      produtos.forEach((p, i) => {
        p.estoque = dadosIniciais[i].estoque;
        p.vendidos = dadosIniciais[i].vendidos;
      });
      if (busca) busca.value = "";
      selectProduto.selectedIndex = 0;
      inputQtd.value = 1;
      mostrarAviso("", "");
      desenhar();
      atualizarDisponivel();
    });
  }

  desenhar();
  atualizarDisponivel();
})();
