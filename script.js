// Texto digitando no início
const palavras = ["profissional", "que vende", "moderno", "responsivo"];
if (!semMovimento) {
  let p = 0, letras = palavras[0].length, apagando = true;
  const digitar = () => {
    letras += apagando ? -1 : 1;
    $("#digitando").textContent = palavras[p].slice(0, letras);
    let espera = apagando ? 50 : 100;
    if (apagando && letras === 0) { apagando = false; p = (p + 1) % palavras.length; }
    else if (!apagando && letras === palavras[p].length) { apagando = true; espera = 1800; }
    setTimeout(digitar, espera);
  };
  setTimeout(digitar, 1800);
}

// ===== Simulador =====
const modelos = {
  landing: { nome: "Landing page", titulo: "Seu produto em destaque", botao: "Saiba mais", blocos: [["⚡", "Rápido"], ["⭐", "Vantagens"], ["📩", "Contato"]] },
  empresa: { nome: "Site de empresa", titulo: "Conheça nossa empresa", botao: "Nossos serviços", blocos: [["🏢", "Sobre"], ["🧰", "Serviços"], ["📍", "Endereço"]] },
  loja: { nome: "Loja virtual", titulo: "Ofertas da semana", botao: "Comprar agora", blocos: [["👕", "R$ 49"], ["👟", "R$ 129"], ["🎧", "R$ 89"]] },
};
let tipo = "landing";
let valor = 500;

const inteiro = (n) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
const marcado = (nome) => $(`[data-extra="${nome}"]`).checked;

function animarTotal(destino) {
  const inicio = valor;
  valor = destino;
  if (semMovimento) return ($("#total").textContent = inteiro(destino));
  const t0 = performance.now();
  const passo = (t) => {
    if (valor !== destino) return; // outra escolha foi feita
    const k = Math.min((t - t0) / 400, 1);
    $("#total").textContent = inteiro(Math.round(inicio + (destino - inicio) * k));
    if (k < 1) requestAnimationFrame(passo);
  };
  requestAnimationFrame(passo);
}

function atualizar() {
  const m = modelos[tipo];
  $("#tTitulo").textContent = m.titulo;
  $("#tBotao").textContent = m.botao;
  let html = m.blocos.map(([i, t]) => `<div class="bloco"><div>${i}</div>${t}</div>`).join("");
  if (marcado("galeria")) html += '<div class="bloco largo"><div>🖼️ 📷 🌄</div>Galeria de fotos</div>';
  if (marcado("painel")) html += '<div class="bloco largo"><div>📊 ⚙️</div>Painel administrativo</div>';
  $("#tConteudo").innerHTML = html;
  $("#tWhats").hidden = !marcado("whats");

  let soma = Number($("#tipos .ativo").dataset.preco);
  $$("[data-extra]:checked").forEach((c) => (soma += Number(c.dataset.preco)));
  animarTotal(soma);
}

// marca apenas um botão do grupo
function grupo(seletor, acao) {
  const botoes = $$(seletor);
  botoes.forEach((b) => b.addEventListener("click", () => {
    botoes.forEach((x) => { x.classList.remove("ativo"); x.setAttribute("aria-pressed", "false"); });
    b.classList.add("ativo");
    b.setAttribute("aria-pressed", "true");
    acao(b);
  }));
}
grupo("#tipos button", (b) => { tipo = b.dataset.tipo; atualizar(); });
grupo("#cores button", (b) => $("#tela").style.setProperty("--marca", b.dataset.cor));
grupo("#abas button", (b) => ($("#tela").className = "tela " + b.dataset.tela));
$$("[data-extra]").forEach((c) => c.addEventListener("change", atualizar));
atualizar();

// Leva as escolhas para o formulário
const form = $("#form");
$("#usarSimulacao").addEventListener("click", () => {
  const extras = [...$$("[data-extra]:checked")].map((c) => c.closest("label").querySelector("span").firstChild.textContent.trim());
  form.tipo.value = modelos[tipo].nome;
  form.msg.value = `Olá! Quero um site do tipo ${modelos[tipo].nome}. Extras: ${extras.join(", ") || "nenhum"}. Estimativa: ${inteiro(valor)}.`;
});
$$(".escolher").forEach((b) => b.addEventListener("click", () => {
  form.msg.value = `Olá! Tenho interesse no plano ${b.dataset.plano}.`;
  form.tipo.value = b.dataset.plano === "Loja" ? "Loja virtual" : b.dataset.plano === "Básico" ? "Landing page" : "Site de empresa";
}));

// ===== Etapas do processo =====
const detalhes = [
  ["💬 Conversa", "Entendemos seu negócio, seu público e o que o site precisa fazer."],
  ["🎨 Design", "Criamos o visual com suas cores e você aprova antes do código."],
  ["💻 Código", "Construímos o site em HTML, CSS e JavaScript e testamos em várias telas."],
  ["🚀 Publicação", "Colocamos o site no ar e explicamos como usar."],
];
const etapas = $$(".etapa");
function mostrarEtapa(n) {
  etapas.forEach((e, i) => {
    e.classList.toggle("feito", i <= n);
    e.classList.toggle("ativo", i === n);
    e.setAttribute("aria-selected", i === n);
  });
  $("#linha").style.width = (n / (etapas.length - 1)) * 100 + "%";
  $("#detalhe").innerHTML = `<div><h3>${detalhes[n][0]}</h3><p>${detalhes[n][1]}</p></div>`;
}
etapas.forEach((e, i) => e.addEventListener("click", () => mostrarEtapa(i)));
mostrarEtapa(0);

// Formulário -> WhatsApp (sem número configurado, o WhatsApp pede para escolher o contato)
form.addEventListener("submit", (ev) => {
  ev.preventDefault();
  const texto = `Nome: ${form.nome.value}\nProjeto: ${form.tipo.value}\n\n${form.msg.value}`;
  window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`, "_blank", "noopener");
});


// Assunto vindo das outras páginas (ex.: index.html?assunto=Aplicativo#contato)
const assunto = new URLSearchParams(location.search).get("assunto");
if ([...form.tipo.options].some((o) => o.value === assunto)) form.tipo.value = assunto;
