// Demonstração de sistema de gestão (dados de exemplo)
const produtos = [
  { nome: "Camiseta", preco: 45, estoque: 20, vendidos: 6 },
  { nome: "Tênis", preco: 160, estoque: 7, vendidos: 2 },
  { nome: "Boné", preco: 30, estoque: 4, vendidos: 5 },
  { nome: "Mochila", preco: 95, estoque: 12, vendidos: 1 },
];
const form = $("#venda");
produtos.forEach((p, i) => form.produto.add(new Option(p.nome, i)));

function desenhar() {
  const total = produtos.reduce((t, p) => t + p.preco * p.vendidos, 0);
  $("#kTotal").textContent = reais(total);
  $("#kItens").textContent = produtos.reduce((t, p) => t + p.vendidos, 0);
  $("#kBaixo").textContent = produtos.filter((p) => p.estoque <= 5).length;

  // Gráfico: cria as barras uma vez e depois só muda o tamanho (para animar)
  const g = $("#grafico");
  if (!g.children.length) {
    g.innerHTML = produtos.map((p) => `<div class="coluna"><b></b><div><i></i></div><span>${p.nome}</span></div>`).join("");
    g.offsetHeight;
  }
  const maior = Math.max(...produtos.map((p) => p.preco * p.vendidos), 1);
  produtos.forEach((p, i) => {
    const v = p.preco * p.vendidos;
    g.children[i].querySelector("b").textContent = v.toLocaleString("pt-BR");
    g.children[i].querySelector("i").style.height = (v / maior) * 100 + "%";
  });

  const filtro = $("#busca").value.trim().toLowerCase();
  $("#estoque").innerHTML = produtos.filter((p) => p.nome.toLowerCase().includes(filtro)).map((p) => {
    const [classe, texto] = p.estoque === 0 ? ["zero", "Esgotado"] : p.estoque <= 5 ? ["baixo", "Baixo"] : ["ok", "Normal"];
    return `<tr><td>${p.nome}</td><td>${reais(p.preco)}</td><td>${p.estoque}</td><td><span class="tag ${classe}">${texto}</span></td></tr>`;
  }).join("") || '<tr><td colspan="4">Nenhum produto encontrado.</td></tr>';
}

form.addEventListener("submit", (ev) => {
  ev.preventDefault();
  const p = produtos[form.produto.value];
  const qtd = Number(form.qtd.value);
  if (qtd > p.estoque) {
    $("#aviso").textContent = `Estoque insuficiente: há ${p.estoque} de ${p.nome}.`;
    return;
  }
  p.estoque -= qtd;
  p.vendidos += qtd;
  $("#aviso").textContent = `Venda registrada: ${qtd}x ${p.nome} (${reais(qtd * p.preco)}).`;
  desenhar();
});
$("#busca").addEventListener("input", desenhar);
desenhar();
