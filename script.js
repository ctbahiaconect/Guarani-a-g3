/* =========================================================
   SUPSITE — página inicial: texto digitando, simulador,
   etapas do processo e formulário de contato
   ========================================================= */

/* ---------- Texto digitando no hero ---------- */
const palavras = ["profissional", "que vende", "moderno", "responsivo"];
const alvoDigitando = $("#digitando");
if (alvoDigitando && !semMovimento) {
  let indicePalavra = 0;
  let qtdLetras = palavras[0].length;
  let apagando = false;
  const digitar = () => {
    qtdLetras += apagando ? -1 : 1;
    alvoDigitando.textContent = palavras[indicePalavra].slice(0, Math.max(0, qtdLetras));
    let espera = apagando ? 45 : 95;
    if (!apagando && qtdLetras === palavras[indicePalavra].length) {
      apagando = true;
      espera = 1700;
    } else if (apagando && qtdLetras <= 0) {
      apagando = false;
      indicePalavra = (indicePalavra + 1) % palavras.length;
      espera = 320;
    }
    setTimeout(digitar, espera);
  };
  setTimeout(digitar, 1500);
}

/* =========================================================
   SIMULADOR DE ORÇAMENTO
   ========================================================= */
const modelos = {
  landing: {
    nome: "Landing page",
    marca: "SuaMarca",
    tag: "Oferta especial",
    titulo: "Seu produto em destaque",
    desc: "Uma página rápida e objetiva para apresentar sua oferta e conquistar novos clientes.",
    botao: "Quero saber mais",
    cta: "Fale conosco",
    nav: ["Início", "Benefícios", "Contato"],
    blocos: [
      { ico: "i-star", titulo: "Vantagens", texto: "Destaque o que torna sua oferta única." },
      { ico: "i-bolt", titulo: "Rápido", texto: "Página leve, direta e fácil de navegar." },
      { ico: "i-chat", titulo: "Contato", texto: "Formulário e botão de WhatsApp." }
    ]
  },
  empresa: {
    nome: "Site de empresa",
    marca: "SuaEmpresa",
    tag: "Sobre nós",
    titulo: "Conheça nossa empresa",
    desc: "Apresente sua história, seus serviços e sua localização com clareza e credibilidade.",
    botao: "Ver serviços",
    cta: "Solicitar orçamento",
    nav: ["Início", "Sobre", "Serviços", "Contato"],
    blocos: [
      { ico: "i-building", titulo: "Sobre nós", texto: "Sua história e seus diferenciais." },
      { ico: "i-briefcase", titulo: "Serviços", texto: "Tudo o que sua empresa oferece." },
      { ico: "i-pin", titulo: "Endereço", texto: "Localização, horário e contato." }
    ]
  },
  loja: {
    nome: "Loja virtual",
    marca: "SuaLoja",
    tag: "Novidades",
    titulo: "Ofertas da semana",
    desc: "Catálogo organizado, carrinho de compras e pedidos enviados direto para o seu WhatsApp.",
    botao: "Comprar agora",
    cta: "Ver carrinho",
    nav: ["Início", "Produtos", "Promoções", "Contato"],
    blocos: [
      { ico: "i-bag", titulo: "Produtos", texto: "Catálogo completo com preços." },
      { ico: "i-bolt", titulo: "Promoções", texto: "Ofertas para vender mais." },
      { ico: "i-box", titulo: "Entrega", texto: "Pedidos e envio pelo WhatsApp." }
    ]
  }
};

const extrasInfo = {
  whats: { rotulo: "Botão de WhatsApp", preco: 50 },
  galeria: { rotulo: "Galeria de fotos", preco: 150 },
  painel: { rotulo: "Painel administrativo", preco: 600 }
};

const tela = $("#tela");
const totalEl = $("#total");
const resumoEl = $("#resumoTotal");
const form = $("#form");
const campoTipo = $("#tipo");
const campoMsg = $("#msg");
const statusForm = $("#formStatus");

let tipoAtual = "landing";
let corAtual = "#7c3aed";
let totalAtual = 500;
let totalRaf = 0;

/* Utilitários de cor */
function misturarHex(hex, alvo, peso) {
  let h = String(hex || "").replace("#", "");
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  const n = parseInt(h, 16);
  if (Number.isNaN(n) || h.length !== 6) return hex;
  const canais = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  return "#" + canais.map((c, i) => {
    const v = Math.round(c + (alvo[i] - c) * peso);
    return Math.max(0, Math.min(255, v)).toString(16).padStart(2, "0");
  }).join("");
}
const escurecer = (hex, peso) => misturarHex(hex, [18, 10, 42], peso);
const clarear = (hex, peso) => misturarHex(hex, [255, 255, 255], peso);

function extrasMarcados() {
  return $$("[data-extra]:checked").map((c) => ({
    chave: c.dataset.extra,
    preco: Number(c.dataset.preco) || (extrasInfo[c.dataset.extra] ? extrasInfo[c.dataset.extra].preco : 0)
  }));
}

function valorSimulacao() {
  const chip = $("#tipos .chip.ativo");
  const base = chip ? Number(chip.dataset.preco) : 500;
  return extrasMarcados().reduce((soma, e) => soma + e.preco, base);
}

function renderTela() {
  if (!tela) return;
  const m = modelos[tipoAtual] || modelos.landing;
  const extras = extrasMarcados().map((e) => e.chave);
  const temWhats = extras.includes("whats");
  const temGaleria = extras.includes("galeria");
  const temPainel = extras.includes("painel");

  tela.style.setProperty("--marca", corAtual);
  tela.style.setProperty("--marca-escura", escurecer(corAtual, 0.3));
  tela.style.setProperty("--marca-suave", clarear(corAtual, 0.9));

  const blocos = m.blocos.map((b) => `
    <div class="t-bloco">
      <span class="t-bloco-ico"><svg class="ico" aria-hidden="true"><use href="#${b.ico}"/></svg></span>
      <b>${b.titulo}</b>
      <small>${b.texto}</small>
    </div>`).join("");

  const galeria = temGaleria ? `
    <div class="t-bloco t-largo t-galeria">
      <span><svg class="ico" aria-hidden="true"><use href="#i-palette"/></svg> Galeria de fotos</span>
      <div class="t-fotos"><i></i><i></i><i></i><i></i></div>
    </div>` : "";

  const painel = temPainel ? `
    <div class="t-bloco t-largo t-painel">
      <div class="t-painel-topo">
        <b><svg class="ico" aria-hidden="true"><use href="#i-grid"/></svg> Painel administrativo</b>
        <span>ao vivo</span>
      </div>
      <div class="t-painel-corpo">
        <div class="t-painel-lado"><i></i><i></i><i></i><i></i><i></i></div>
        <div class="t-painel-main">
          <div class="t-painel-stats">
            <span><small>Vendas</small><b>R$ 8.420</b></span>
            <span><small>Pedidos</small><b>128</b></span>
            <span><small>Clientes</small><b>342</b></span>
          </div>
          <div class="t-painel-grafico"><i style="--h:42%"></i><i style="--h:68%"></i><i style="--h:52%"></i><i style="--h:86%"></i><i style="--h:64%"></i><i style="--h:96%"></i></div>
        </div>
      </div>
    </div>` : "";

  const whats = temWhats ? '<span class="t-whats" aria-hidden="true"><svg class="ico ico-solido"><use href="#i-whatsapp"/></svg></span>' : "";

  tela.innerHTML = `
    <div class="t-topo">
      <span class="t-logo"><i></i>${m.marca}</span>
      <span class="t-links">${m.nav.map((n) => `<span>${n}</span>`).join("")}</span>
      <span class="t-cta">${m.cta}</span>
    </div>
    <div class="t-hero">
      <div class="t-hero-txt">
        <span class="t-tag">${m.tag}</span>
        <h4>${m.titulo}</h4>
        <p>${m.desc}</p>
        <span class="t-btn">${m.botao}</span>
      </div>
      <div class="t-hero-arte" aria-hidden="true"><i></i><i></i><b></b></div>
    </div>
    <div class="t-conteudo">${blocos}${galeria}${painel}</div>
    ${whats}`;
}

function animarTotal(destino) {
  if (!totalEl) return;
  cancelAnimationFrame(totalRaf);
  if (semMovimento) {
    totalAtual = destino;
    totalEl.textContent = reais(destino);
    return;
  }
  const inicio = totalAtual;
  const delta = destino - inicio;
  const duracao = 420;
  const t0 = performance.now();
  if (delta !== 0) totalEl.removeAttribute("aria-live");
  const passo = (agora) => {
    const p = Math.min(1, (agora - t0) / duracao);
    const suave = 1 - Math.pow(1 - p, 3);
    totalAtual = Math.round(inicio + delta * suave);
    totalEl.textContent = reais(totalAtual);
    if (p < 1) {
      totalRaf = requestAnimationFrame(passo);
    } else {
      totalAtual = destino;
      totalEl.textContent = reais(destino);
      totalEl.setAttribute("aria-live", "polite");
    }
  };
  totalRaf = requestAnimationFrame(passo);
}

function atualizarSimulador() {
  const chip = $("#tipos .chip.ativo");
  tipoAtual = chip ? chip.dataset.tipo : "landing";
  const m = modelos[tipoAtual] || modelos.landing;
  const extras = extrasMarcados();
  renderTela();
  if (resumoEl) {
    resumoEl.textContent = m.nome + (extras.length ? ` + ${extras.length} ${extras.length === 1 ? "extra" : "extras"}` : "");
  }
  animarTotal(valorSimulacao());
}

function marcarGrupo(botoes, ativo) {
  botoes.forEach((b) => {
    const selecionado = b === ativo;
    b.classList.toggle("ativo", selecionado);
    b.setAttribute("aria-pressed", String(selecionado));
  });
}

if (tela && totalEl) {
  const botoesTipo = $$("#tipos .chip");
  const botoesCor = $$("#cores button");
  const botoesTela = $$("#abas button");

  botoesTipo.forEach((b) => b.addEventListener("click", () => {
    marcarGrupo(botoesTipo, b);
    atualizarSimulador();
  }));

  botoesCor.forEach((b) => b.addEventListener("click", () => {
    marcarGrupo(botoesCor, b);
    corAtual = b.dataset.cor || corAtual;
    atualizarSimulador();
  }));

  botoesTela.forEach((b) => b.addEventListener("click", () => {
    marcarGrupo(botoesTela, b);
    tela.className = "tela " + (b.dataset.tela || "desktop");
  }));

  $$("[data-extra]").forEach((c) => c.addEventListener("change", atualizarSimulador));

  atualizarSimulador();

  /* Em telas pequenas, começa mostrando a prévia no formato de celular */
  if (window.matchMedia("(max-width: 620px)").matches) {
    const botaoCelular = $('#abas button[data-tela="mobile"]');
    if (botaoCelular) botaoCelular.click();
  }
}

/* =========================================================
   FORMULÁRIO: atalhos, planos e envio pelo WhatsApp
   ========================================================= */
function selecionarAssunto(assunto) {
  if (!campoTipo || !assunto) return;
  const existe = Array.from(campoTipo.options).some((o) => o.value === assunto);
  if (existe) campoTipo.value = assunto;
}

function preencherMensagem(texto) {
  if (!campoMsg) return;
  campoMsg.value = texto;
  campoMsg.dataset.auto = "1";
}

function destacarFormulario() {
  if (!form || semMovimento || typeof form.animate !== "function") return;
  form.animate([
    { boxShadow: "0 0 0 0 rgba(124, 58, 237, 0)" },
    { boxShadow: "0 0 0 8px rgba(124, 58, 237, .28)" },
    { boxShadow: "0 0 0 0 rgba(124, 58, 237, 0)" }
  ], { duration: 900, easing: "ease-out" });
}

const usarSimulacao = $("#usarSimulacao");
if (usarSimulacao) {
  usarSimulacao.addEventListener("click", () => {
    if (!form || !campoTipo || !campoMsg) return;
    const m = modelos[tipoAtual] || modelos.landing;
    const rotulos = extrasMarcados().map((e) => (extrasInfo[e.chave] ? extrasInfo[e.chave].rotulo : e.chave));
    campoTipo.value = m.nome;
    preencherMensagem(
      `Olá! Quero um site do tipo ${m.nome}` +
      (rotulos.length ? ` com ${rotulos.join(", ")}` : "") +
      `. Fiz uma simulação no site: ${reais(valorSimulacao())}. Gostaria de um orçamento.`
    );
    destacarFormulario();
  });
}

/* Atalhos da home que escolhem o tipo no simulador */
$$("[data-sim]").forEach((atalho) => {
  atalho.addEventListener("click", () => {
    const chip = $(`#tipos .chip[data-tipo="${atalho.dataset.sim}"]`);
    if (chip) chip.click();
  });
});

/* Atalhos que levam ao formulário com um assunto */
$$("[data-assunto]").forEach((gatilho) => {
  gatilho.addEventListener("click", () => selecionarAssunto(gatilho.dataset.assunto));
});

/* Botões dos planos */
const mapaPlanos = { "Básico": "Landing page", "Profissional": "Site de empresa", "Loja": "Loja virtual" };
$$(".escolher").forEach((botao) => {
  botao.addEventListener("click", () => {
    if (!form) return;
    const plano = botao.dataset.plano || "";
    if (campoTipo && mapaPlanos[plano]) campoTipo.value = mapaPlanos[plano];
    preencherMensagem(`Olá! Tenho interesse no plano ${plano}. Gostaria de saber o que está incluso e o prazo.`);
    destacarFormulario();
  });
});

if (form) {
  const campoNome = $("#nome");

  campoMsg.addEventListener("input", () => { delete campoMsg.dataset.auto; });

  form.addEventListener("input", () => {
    if (statusForm && statusForm.textContent) {
      statusForm.className = "form-status";
      statusForm.textContent = "";
    }
  });

  form.addEventListener("submit", (ev) => {
    ev.preventDefault();
    const nome = campoNome ? campoNome.value.trim() : "";
    const tipo = campoTipo ? campoTipo.value : "";
    const msg = campoMsg.value.trim();
    if (!nome || !msg) {
      if (statusForm) {
        statusForm.className = "form-status erro";
        statusForm.textContent = "Preencha seu nome e a mensagem para continuar.";
      }
      return;
    }
    const texto = `Nome: ${nome}\nProjeto: ${tipo}\n\n${msg}`;
    const link = document.createElement("a");
    link.href = linkWhatsApp(texto);
    link.target = "_blank";
    link.rel = "noopener";
    document.body.appendChild(link);
    link.click();
    link.remove();
    if (statusForm) {
      statusForm.className = "form-status ok";
      statusForm.textContent = "Tudo certo! Abrimos o WhatsApp em outra aba com a sua mensagem pronta.";
    }
  });

  /* Assunto vindo das outras páginas (ex.: index.html?assunto=Aplicativo#contato) */
  const assunto = new URLSearchParams(location.search).get("assunto");
  if (assunto) selecionarAssunto(assunto);
}

/* =========================================================
   ETAPAS DO PROCESSO
   ========================================================= */
const detalhesProcesso = [
  {
    titulo: "Conversa",
    texto: "Entendemos o seu negócio, o seu público e o que o site precisa fazer. Definimos juntos o escopo, o prazo e o investimento, sem enrolação.",
    ico: "i-chat",
    meta: ["Briefing", "Escopo", "Prazo", "Orçamento"]
  },
  {
    titulo: "Design",
    texto: "Criamos o visual sob medida para a sua marca, com cores, tipografia e uma organização pensada para transformar visitantes em clientes. Você aprova antes do código.",
    ico: "i-palette",
    meta: ["Layout exclusivo", "Cores da marca", "Versão mobile"]
  },
  {
    titulo: "Código",
    texto: "Desenvolvemos o site em HTML, CSS e JavaScript, com código leve, rápido e totalmente responsivo. Testamos em celular, tablet e computador e revisamos cada detalhe.",
    ico: "i-code",
    meta: ["Site rápido", "100% responsivo", "Testes em telas"]
  },
  {
    titulo: "Publicação",
    texto: "Colocamos o site no ar no seu domínio, fazemos os testes finais e explicamos como usar. Depois, você pode contar com a manutenção para manter tudo atualizado.",
    ico: "i-rocket",
    meta: ["Domínio e hospedagem", "Testes finais", "Suporte próximo"]
  }
];

const etapasEl = $$("#processo .etapa");
const detalheEl = $("#detalhe");
const linhaEl = $("#linha");
let etapaAtual = 0;

function mostrarEtapa(n) {
  const total = etapasEl.length;
  if (!total) return;
  etapaAtual = (n + total) % total;
  etapasEl.forEach((etapa, i) => {
    etapa.classList.toggle("ativo", i === etapaAtual);
    etapa.classList.toggle("feito", i <= etapaAtual);
    etapa.setAttribute("aria-selected", String(i === etapaAtual));
    etapa.tabIndex = i === etapaAtual ? 0 : -1;
  });
  if (linhaEl) linhaEl.style.width = (etapaAtual / (total - 1)) * 100 + "%";
  if (detalheEl) {
    const d = detalhesProcesso[etapaAtual] || detalhesProcesso[0];
    detalheEl.innerHTML = `
      <span class="detalhe-ico" aria-hidden="true"><svg class="ico"><use href="#${d.ico}"/></svg></span>
      <div class="detalhe-corpo">
        <div class="detalhe-topo">
          <span class="detalhe-passo">Etapa ${etapaAtual + 1} de ${total}</span>
          <h3>${d.titulo}</h3>
        </div>
        <p>${d.texto}</p>
        <div class="detalhe-meta">${d.meta.map((m) => `<span>${m}</span>`).join("")}</div>
      </div>`;
  }
}

if (etapasEl.length) {
  etapasEl.forEach((etapa, i) => {
    etapa.addEventListener("click", () => mostrarEtapa(i));
    etapa.addEventListener("keydown", (ev) => {
      let destino = null;
      if (ev.key === "ArrowRight") destino = (etapaAtual + 1) % etapasEl.length;
      else if (ev.key === "ArrowLeft") destino = (etapaAtual - 1 + etapasEl.length) % etapasEl.length;
      else if (ev.key === "Home") destino = 0;
      else if (ev.key === "End") destino = etapasEl.length - 1;
      if (destino === null) return;
      ev.preventDefault();
      mostrarEtapa(destino);
      etapasEl[destino].focus();
    });
  });
  mostrarEtapa(0);
}
