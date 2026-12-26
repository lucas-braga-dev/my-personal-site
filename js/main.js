/* ============================================================
   MOTOR DO SITE — lê os CSVs da pasta dados/ e monta as páginas.
   Você NÃO precisa mexer aqui: o conteúdo vive nos arquivos
   dados/*.csv (veja o README para o formato de cada coluna).
   ============================================================ */

const PAGINA = document.body.dataset.pagina;

// ---------- leitura e interpretação de CSV ----------

// Parser CSV com separador ";" e suporte a campos entre aspas
function parseCSV(texto) {
  const linhas = [];
  let campo = "", linha = [], entreAspas = false;
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    if (entreAspas) {
      if (c === '"' && texto[i + 1] === '"') { campo += '"'; i++; }
      else if (c === '"') entreAspas = false;
      else campo += c;
    } else if (c === '"') {
      entreAspas = true;
    } else if (c === ";") {
      linha.push(campo); campo = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && texto[i + 1] === "\n") i++;
      linha.push(campo); campo = "";
      if (linha.some(v => v.trim() !== "")) linhas.push(linha);
      linha = [];
    } else {
      campo += c;
    }
  }
  linha.push(campo);
  if (linha.some(v => v.trim() !== "")) linhas.push(linha);
  return linhas;
}

async function carregarCSV(nome) {
  const resposta = await fetch(`./dados/${nome}.csv`);
  if (!resposta.ok) throw new Error(`não achei dados/${nome}.csv`);
  const linhas = parseCSV(await resposta.text());
  return linhas.slice(1); // descarta o cabeçalho
}

// Converte linhas de cartão de conteúdo: tema;titulo;descricao;etiquetas;acoes[;imagem]
// etiquetas = separadas por vírgula
// acoes = itens separados por vírgula, cada um no formato texto|url|estilo
// imagem = opcional, caminho de um arquivo da pasta imagens/
function linhaParaCartao([tema, titulo, descricao, etiquetas, acoes, imagem, alt]) {
  return {
    tema: (tema || "claro").trim(),
    titulo: (titulo || "").trim(),
    descricao: (descricao || "").trim(),
    etiquetas: (etiquetas || "").split(",").map(e => e.trim()).filter(Boolean),
    acoes: (acoes || "").split(",").map(a => a.trim()).filter(Boolean).map(a => {
      const [texto, url, estilo] = a.split("|").map(p => p.trim());
      return { texto, url, estilo: estilo || "escuro" };
    }),
    imagem: (imagem || "").trim(),
    alt: alt === undefined ? "Arte de " + titulo : alt.trim()
  };
}

// ---------- alternância de tema (claro/escuro) ----------
const botaoTema = document.getElementById("tema-toggle");

function sincronizarBotaoTema() {
  const escuro = document.documentElement.dataset.tema === "escuro";
  botaoTema.setAttribute("aria-pressed", String(escuro));
  document.querySelector('meta[name="theme-color"]')
    .setAttribute("content", escuro ? "#211d12" : "#f2c230");
}

botaoTema.addEventListener("click", () => {
  const escuro = document.documentElement.dataset.tema === "escuro";
  if (escuro) {
    delete document.documentElement.dataset.tema;
    localStorage.setItem("tema", "claro");
  } else {
    document.documentElement.dataset.tema = "escuro";
    localStorage.setItem("tema", "escuro");
  }
  sincronizarBotaoTema();
});

sincronizarBotaoTema();

// ---------- fábricas de cartões ----------

function criarCartao(item) {
  const cartao = document.createElement("article");
  cartao.className = `cartao cartao--${item.tema} revelar`;

  let etiquetas = "";
  if (item.etiquetas.length > 0) {
    const itens = item.etiquetas.map(e => `<li class="etiqueta">${e}</li>`).join("");
    etiquetas = `<ul class="cartao__etiquetas">${itens}</ul>`;
  }

  let acoes = "";
  if (item.acoes.length > 0) {
    const botoes = item.acoes
      .map(a => `<a class="botao botao--${a.estilo}" href="${a.url}" target="_blank" rel="noopener">${a.texto} ↗</a>`)
      .join("");
    acoes = `<div class="cartao__acoes">${botoes}</div>`;
  }

  // cartão com imagem: título em linha própria; foto ao lado do texto;
  // etiquetas e botões em linhas exclusivas abaixo
  const meio = item.imagem
    ? `<div class="cartao__meio">
        <img class="cartao__imagem" src="${item.imagem}" alt="${item.alt}" loading="lazy">
        <p class="cartao__desc">${item.descricao}</p>
      </div>`
    : `<p class="cartao__desc">${item.descricao}</p>`;

  cartao.innerHTML = `
    <h3 class="cartao__titulo">${item.titulo}</h3>
    ${meio}
    ${etiquetas}
    ${acoes}
  `;
  return cartao;
}

function criarNoticia(item, manchete) {
  const link = document.createElement("a");
  link.className = `cartao cartao--${item.tema} noticia revelar` + (manchete ? " noticia--manchete" : "");
  link.href = item.url;
  link.innerHTML = `
    <p class="noticia__kicker">${item.kicker}</p>
    <h3 class="noticia__titulo">${item.titulo}</h3>
    <p class="cartao__desc">${item.resumo}</p>
    <span class="noticia__ler">ler matéria <span class="seta" aria-hidden="true">→</span></span>
  `;
  return link;
}

function criarFoto(item) {
  const figura = document.createElement("figure");
  figura.className = "foto revelar";
  figura.innerHTML = `
    <img src="${item.arquivo}" alt="${item.legenda}" loading="lazy">
    <figcaption>${item.legenda}</figcaption>
  `;
  return figura;
}

function criarCartaoLink(item) {
  const link = document.createElement("a");
  link.className = "cartao cartao--claro cartao--link revelar";
  link.href = item.url;
  link.target = "_blank";
  link.rel = "noopener";

  const logo = item.logo
    ? `<img class="cartao__logo" src="${item.logo}" alt="" loading="lazy">`
    : "";

  link.innerHTML = `
    ${logo}
    <span class="cartao__textos">
      <span class="cartao__rede">${item.rede}</span>
      <span class="cartao__usuario" title="${item.usuario}">${item.usuario}</span>
    </span>
    <span class="seta" aria-hidden="true">↗</span>
  `;
  return link;
}

function preencher(idDaGrade, lista, fabrica) {
  const grade = document.getElementById(idDaGrade);
  lista.forEach(item => grade.appendChild(fabrica(item)));
}

function mostrarAvisoDeCarga(erro) {
  console.error("asher.dev — erro ao carregar os dados:", erro);
  const aviso = document.createElement("p");
  aviso.className = "aviso-vazio";
  aviso.textContent = "não consegui carregar o conteúdo. se você abriu o arquivo direto do computador, rode um servidor local (veja o README) — no GitHub Pages funciona direto.";
  document.querySelector("main").prepend(aviso);
}

// ---------- página de ensino: curso → disciplina → aula ----------

// Card compacto de aula: só o título; o clique abre os detalhes
function criarCartaoAula(item, indice, aoAbrir) {
  const cartao = document.createElement("button");
  cartao.type = "button";
  cartao.className = `aula-card aula-card--${indice % 2 === 0 ? "claro" : "escuro"} revelar visivel`;
  cartao.innerHTML = `
    <span>${item.aula}</span>
    <span class="seta" aria-hidden="true">→</span>
  `;
  cartao.addEventListener("click", () => aoAbrir(item));
  return cartao;
}

// Modal com as informações completas da aula
function criarModalAula() {
  const dialog = document.createElement("dialog");
  dialog.className = "modal-aula";
  dialog.setAttribute("aria-labelledby", "modal-aula-titulo");
  dialog.innerHTML = `
    <p class="modal-aula__kicker" id="modal-aula-kicker"></p>
    <h3 class="modal-aula__titulo" id="modal-aula-titulo"></h3>
    <p class="modal-aula__desc" id="modal-aula-desc"></p>
    <div class="modal-aula__acoes" id="modal-aula-acoes"></div>
  `;
  document.body.appendChild(dialog);

  // Além do Esc nativo do dialog, o clique no fundo fecha a aula.
  dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });

  return dialog;
}

function abrirModalAula(dialog, item) {
  dialog.querySelector("#modal-aula-kicker").textContent = `${item.curso} · ${item.disciplina}`;
  dialog.querySelector("#modal-aula-titulo").textContent = item.aula;
  dialog.querySelector("#modal-aula-desc").textContent = item.descricao;

  const acoes = dialog.querySelector("#modal-aula-acoes");
  acoes.innerHTML = "";
  item.materiais.forEach((m, i) => {
    const a = document.createElement("a");
    a.className = `botao botao--${i === 0 ? "escuro" : "claro"}`;
    a.href = m.url;
    a.target = "_blank";
    a.rel = "noopener";
    a.textContent = `${m.texto} ↗`;
    acoes.appendChild(a);
  });

  dialog.showModal();
}

function montarEnsino(aulas) {
  const seletorCurso = document.getElementById("filtro-cursos");
  const seletorDisciplina = document.getElementById("filtro-disciplinas");
  const campoBusca = document.getElementById("busca-aula");
  const contagem = document.getElementById("contagem-aulas");
  const lista = document.getElementById("lista-ensino");
  const aviso = document.getElementById("aviso-ensino");
  const modal = criarModalAula();

  const unicos = (valores) => [...new Set(valores)];

  // ordenação por número da aula ("Aula 01", "Aula 2"...); sem número, vai por ordem alfabética
  function numeroDaAula(titulo) {
    const m = titulo.match(/\d+/);
    return m ? parseInt(m[0], 10) : Infinity;
  }
  function ordenarPorAula(listaDeAulas) {
    return [...listaDeAulas].sort((a, b) =>
      numeroDaAula(a.aula) - numeroDaAula(b.aula) ||
      a.aula.localeCompare(b.aula, "pt-BR"));
  }

  function preencherSeletor(seletor, rotuloPadrao, opcoes, valorAtivo) {
    seletor.innerHTML = "";
    const padrao = document.createElement("option");
    padrao.value = "";
    padrao.textContent = rotuloPadrao;
    seletor.appendChild(padrao);
    opcoes.forEach(opcao => {
      const o = document.createElement("option");
      o.value = opcao;
      o.textContent = opcao;
      seletor.appendChild(o);
    });
    seletor.value = valorAtivo;
  }

  function desenharSeletores() {
    preencherSeletor(seletorCurso, "todos os cursos",
      unicos(aulas.map(a => a.curso)), seletorCurso.value);

    const base = seletorCurso.value ? aulas.filter(a => a.curso === seletorCurso.value) : aulas;
    const disciplinas = unicos(base.map(a => a.disciplina));
    // se a disciplina escolhida não existe mais neste curso, volta para "todas"
    const disciplinaValida = disciplinas.includes(seletorDisciplina.value) ? seletorDisciplina.value : "";
    preencherSeletor(seletorDisciplina, "todas as disciplinas", disciplinas, disciplinaValida);
  }

  function desenharLista() {
    let base = seletorCurso.value ? aulas.filter(a => a.curso === seletorCurso.value) : aulas;
    if (seletorDisciplina.value) base = base.filter(a => a.disciplina === seletorDisciplina.value);

    const termo = campoBusca.value.trim().toLowerCase();
    if (termo) {
      base = base.filter(a =>
        a.aula.toLowerCase().includes(termo) ||
        a.descricao.toLowerCase().includes(termo));
    }

    contagem.textContent = base.length === 1 ? "1 aula" : `${base.length} aulas`;
    lista.innerHTML = "";

    if (base.length === 0) {
      aviso.textContent = termo
        ? `nenhuma aula encontrada para "${campoBusca.value.trim()}".`
        : "nenhuma aula neste filtro.";
      aviso.hidden = false;
      return;
    }
    aviso.hidden = true;

    // agrupa por disciplina, mantendo a ordem de aparição no CSV
    const porDisciplina = new Map();
    base.forEach(a => {
      if (!porDisciplina.has(a.disciplina)) porDisciplina.set(a.disciplina, []);
      porDisciplina.get(a.disciplina).push(a);
    });

    porDisciplina.forEach((aulasDaDisciplina, disciplina) => {
      const bloco = document.createElement("div");
      bloco.className = "disciplina";
      const cursosDaDisciplina = unicos(aulasDaDisciplina.map(a => a.curso)).join(" · ");
      bloco.innerHTML = `
        <p class="disciplina__kicker">// ${cursosDaDisciplina}</p>
        <h3 class="disciplina__titulo">${disciplina}</h3>
      `;
      const grade = document.createElement("div");
      grade.className = "grade--aulas";
      ordenarPorAula(aulasDaDisciplina)
        .forEach((a, i) => grade.appendChild(criarCartaoAula(a, i, (item) => abrirModalAula(modal, item))));
      bloco.appendChild(grade);
      lista.appendChild(bloco);
    });
  }

  seletorCurso.addEventListener("change", desenharSeletores);
  seletorCurso.addEventListener("change", desenharLista);
  seletorDisciplina.addEventListener("change", desenharLista);
  campoBusca.addEventListener("input", desenharLista);

  desenharSeletores();
  desenharLista();
}

// ---------- revelação suave ao rolar ----------
function ativarRevelacao() {
  // o que já está na tela aparece na hora, sem animação
  document.querySelectorAll(".revelar").forEach(el => {
    const r = el.getBoundingClientRect();
    if (r.top < innerHeight && r.bottom > 0) el.classList.add("visivel");
  });

  // o resto revela ao rolar, com transição curta
  const observador = new IntersectionObserver((entradas) => {
    entradas.forEach(entrada => {
      if (entrada.isIntersecting) {
        entrada.target.classList.add("visivel");
        observador.unobserve(entrada.target);
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll(".revelar:not(.visivel)").forEach(el => {
    observador.observe(el);
  });
}

// CSV principal de cada página (fotos.csv é sempre carregado, para o menu)
const CSV_DA_PAGINA = {
  home: "noticias",
  sobre: "sobre",
  projetos: "projetos",
  ensino: "ensino",
  links: "links",
  fotos: null
};

// ---------- montagem por página ----------
async function iniciar() {
  try {
    // dispara as duas requisições EM PARALELO (antes era uma fila)
    const [linhasFotos, linhasDaPagina] = await Promise.all([
      carregarCSV("fotos"),
      CSV_DA_PAGINA[PAGINA] ? carregarCSV(CSV_DA_PAGINA[PAGINA]) : Promise.resolve([])
    ]);

    const fotos = linhasFotos.map(([arquivo, legenda]) => ({
      arquivo: (arquivo || "").trim(),
      legenda: (legenda || "").trim()
    }));
    const TEM_FOTOS = fotos.length > 0;

    // o link "fotos" do menu começa escondido no HTML; só aparece se houver fotos
    if (TEM_FOTOS) {
      document.querySelectorAll('.topo__nav a[href="./fotos.html"]')
        .forEach(a => a.classList.remove("oculto"));
    }

    if (PAGINA === "home") {
      // Mantém a data do HTML se o servidor não informar a última modificação.
      fetch(location.href, { method: "HEAD" })
        .then(res => {
          const valor = res.ok && res.headers.get("Last-Modified");
          if (!valor || Number.isNaN(Date.parse(valor))) return;
          const data = new Date(valor).toLocaleDateString("pt-BR", {
            timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit", year: "numeric"
          });
          const elemento = document.getElementById("data-edicao");
          elemento.textContent = data;
          elemento.dateTime = data.split("/").reverse().join("-");
        })
        .catch(() => {});

      let noticias = linhasDaPagina.map(([kicker, titulo, resumo, url, tema]) => ({
        kicker: (kicker || "").trim(), titulo: (titulo || "").trim(),
        resumo: (resumo || "").trim(), url: (url || "").trim(),
        tema: (tema || "claro").trim()
      }));
      if (!TEM_FOTOS) noticias = noticias.filter(n => n.url !== "./fotos.html");

      const grade = document.getElementById("grade-noticias");
      noticias.forEach((n, i) => grade.appendChild(criarNoticia(n, i === 0)));
    }

    if (PAGINA === "sobre")    preencher("grade-sobre",    linhasDaPagina.map(linhaParaCartao), criarCartao);
    if (PAGINA === "projetos") preencher("grade-projetos", linhasDaPagina.map(linhaParaCartao), criarCartao);

    if (PAGINA === "ensino") {
      // linha do CSV: curso;disciplina;aula;descricao;materiais
      const aulas = linhasDaPagina.map(([curso, disciplina, aula, descricao, materiais]) => ({
        curso: (curso || "").trim(),
        disciplina: (disciplina || "").trim(),
        aula: (aula || "").trim(),
        descricao: (descricao || "").trim(),
        materiais: (materiais || "").split(",").map(m => m.trim()).filter(Boolean).map(m => {
          const [texto, url] = m.split("|").map(p => p.trim());
          return { texto, url };
        })
      }));

      if (aulas.length === 0) {
        document.getElementById("aviso-ensino").hidden = false;
      } else {
        montarEnsino(aulas);
      }
    }

    if (PAGINA === "links") {
      const links = linhasDaPagina.map(([rede, usuario, url, logo]) => ({
        rede: (rede || "").trim(), usuario: (usuario || "").trim(),
        url: (url || "").trim(), logo: (logo || "").trim()
      }));
      preencher("grade-links", links, criarCartaoLink);
    }

    if (PAGINA === "fotos") {
      if (TEM_FOTOS) {
        preencher("grade-fotos", fotos, criarFoto);
      } else {
        document.getElementById("aviso-fotos").hidden = false;
      }
    }
  } catch (erro) {
    mostrarAvisoDeCarga(erro);
  }

  // esconde a animação de carregamento, com conteúdo ou com erro
  document.getElementById("carregando")?.remove();

  ativarRevelacao();
}

iniciar();
