/* =====================================================================
   app.js — LÓGICA ESPECÍFICA DE CADA PÁGINA
   ---------------------------------------------------------------------
   Cada HTML tem <body data-page="...">. Aqui existe uma função para
   cada página; no final, chamamos só a da página atual.
   Camadas: DB (dados) → UI (componentes) → app.js (comportamento).
   ===================================================================== */

(function () {
  "use strict";
  const E = DB.empresa;
  const $ = (sel, raiz = document) => raiz.querySelector(sel);
  const $$ = (sel, raiz = document) => [...raiz.querySelectorAll(sel)];
  const params = new URLSearchParams(location.search);

  /** Renderiza uma lista de imóveis num container (com estado vazio). */
  function pintarImoveis(container, lista, vazio = "Nenhum imóvel encontrado com esses filtros.") {
    container.innerHTML = lista.length ? lista.map(UI.renderCardImovel).join("") : UI.renderVazio(vazio);
    UI.atualizarUI(container);
  }

  /**
   * Liga um grupo de abas (botões .tab) a uma função que recebe o
   * data-filtro do botão clicado. Usado nas vitrines e no blog.
   */
  function ligarAbas(grupo, aoTrocar) {
    grupo.addEventListener("click", (e) => {
      const tab = e.target.closest(".tab");
      if (!tab) return;
      $$(".tab", grupo).forEach((t) => { t.classList.toggle("is-active", t === tab); t.setAttribute("aria-selected", t === tab); });
      aoTrocar(tab.dataset.filtro);
    });
  }

  /* ========================= HOME ========================= */
  function paginaHome() {
    // --- Busca do hero: segmento Comprar / Alugar / Código ---
    let modo = "venda";
    const input = $("#hero-termo");
    const placeholders = {
      venda: "Bairro, cidade ou tipo — ex.: Gonzaga, casa…",
      locacao: "Onde você quer morar? Ex.: Boqueirão",
      codigo: "Digite o código do imóvel — ex.: AP0009",
    };
    $$(".searchbox__seg button").forEach((b) =>
      b.addEventListener("click", () => {
        modo = b.dataset.modo;
        $$(".searchbox__seg button").forEach((x) => { x.classList.toggle("is-active", x === b); x.setAttribute("aria-pressed", x === b); });
        input.placeholder = placeholders[modo];
        input.focus();
      })
    );
    $("#hero-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const termo = input.value.trim();
      // Busca por código: se achar exatamente um imóvel, vai direto para ele
      if (modo === "codigo") {
        const achados = DB.listarImoveis({ codigo: termo });
        if (termo && achados.length === 1) return (location.href = `imovel.html?id=${achados[0].id}`);
        return (location.href = `imoveis.html?codigo=${encodeURIComponent(termo)}`);
      }
      location.href = `imoveis.html?finalidade=${modo}${termo ? `&termo=${encodeURIComponent(termo)}` : ""}`;
    });

    // --- Aviso (novo horário) ---
    $("#aviso-titulo").textContent = E.aviso.titulo;
    $("#aviso-texto").textContent = E.aviso.texto;

    // --- Vitrines de venda e locação com abas de faixa de preço ---
    const vitrine = (idGrid, idAbas, finalidade) => {
      const grid = $(idGrid);
      const mostrar = (filtro) => {
        const f = { finalidade };
        if (filtro === "destaque") f.destaque = true;
        else f.precoMax = filtro;
        pintarImoveis(grid, DB.listarImoveis(f).slice(0, 4), "Sem imóveis nessa faixa no momento.");
      };
      ligarAbas($(idAbas), mostrar);
      mostrar("destaque");
    };
    vitrine("#grid-venda", "#abas-venda", "venda");
    vitrine("#grid-locacao", "#abas-locacao", "locacao");

    // --- Explorar por bairro / cidade / tipo (chips com contagem) ---
    const chips = $("#chips-explorar");
    const mostrarChips = (campo) => {
      chips.innerHTML = DB.contarPor(campo).map(({ chave, total }) => {
        if (campo === "bairro") {
          const [bairro, cidade] = chave.split("|");
          return `<a class="chip" href="imoveis.html?bairro=${encodeURIComponent(bairro)}&cidade=${encodeURIComponent(cidade)}">${bairro} <small>${cidade}</small><b>${total}</b></a>`;
        }
        return `<a class="chip" href="imoveis.html?${campo}=${encodeURIComponent(chave)}">${chave}<b>${total}</b></a>`;
      }).join("");
    };
    ligarAbas($("#abas-explorar"), mostrarChips);
    mostrarChips("bairro");

    // --- Números ---
    $("#stat-anos").textContent = `${E.anosMercado}`;
    $("#stat-cond").textContent = `${E.condominios}+`;

    // --- Serviços (6 cards) ---
    $("#grid-servicos").innerHTML = DB.servicos.map((s) => `
      <a class="service reveal" href="servicos.html#${s.id}">
        <span class="service__icon"><i data-lucide="${s.icone}"></i></span>
        <h3>${s.titulo}</h3>
        <p>${s.resumo}</p>
        <span class="service__link">Saiba mais <i data-lucide="arrow-right"></i></span>
      </a>`).join("");

    pintarDepoimentos($("#depoimentos"), $("#nota-media"));

    // --- Feed do Instagram (dados de exemplo) ---
    $("#insta-grid").innerHTML = DB.instagram.map((p) => `
      <a class="insta-post reveal" href="${E.redes.instagram}" target="_blank" rel="noopener" aria-label="${UI.esc(p.legenda)}">
        <img src="${p.imagem}" alt="" loading="lazy" width="300" height="300">
        <span class="insta-post__over"><span><i data-lucide="heart"></i> ${p.curtidas}</span>${UI.esc(p.legenda)}</span>
      </a>`).join("");

    // --- Últimos artigos ---
    $("#grid-artigos").innerHTML = DB.listarArtigos().slice(0, 3).map(UI.renderCardArtigo).join("");

    preencherUnidade();
    UI.atualizarUI();
  }

  /** Depoimentos com estrelas + nota média (home e sobre). */
  function pintarDepoimentos(container, mediaEl) {
    if (!container) return;
    container.innerHTML = DB.depoimentos.map((d) => `
      <figure class="testimonial">
        ${UI.renderEstrelas(d.nota)}
        <blockquote>“${d.texto}”</blockquote>
        <figcaption class="person">
          <span class="avatar" aria-hidden="true">${d.nome[0]}</span>
          <span><b>${d.nome}</b><small>${d.papel}</small></span>
        </figcaption>
      </figure>`).join("");
    if (mediaEl) {
      const media = DB.notaMedia();
      mediaEl.innerHTML = `<strong>${media.toFixed(1).replace(".", ",")}</strong>${UI.renderEstrelas(media)}<span style="color:var(--muted)">${DB.depoimentos.length} avaliações</span>`;
    }
  }

  /** Card da Unidade Gonzaga + mapa (home e contato). */
  function preencherUnidade() {
    const card = $("#unidade");
    if (!card) return;
    const u = E.unidade;
    card.innerHTML = `
      <span class="creci">${E.creci}</span>
      <img class="logo-sm" src="assets/img/logo.png" alt="">
      <h3>${u.nome}</h3>
      <ul class="info-list">
        <li><i data-lucide="map-pin"></i><span>${u.rua}<br>${u.bairro} · ${u.cidade}</span></li>
        <li><i data-lucide="phone"></i><span>${E.telefones.map((t) => `<a href="tel:${t.replace(/\D/g, "")}">${t}</a>`).join("<br>")}</span></li>
        <li><i data-lucide="clock"></i><span>${E.horario.map((h) => `<b>${h.dia}</b><br>${h.hora}`).join("<br>")}</span></li>
      </ul>
      <a class="btn btn--whats btn--block" style="margin-top:1.5rem" href="${UI.linkWhats()}" target="_blank" rel="noopener">Chamar no WhatsApp</a>`;
    const mapa = $("#mapa");
    if (mapa) mapa.src = E.mapaUrl;
  }

  /* ===================== LISTAGEM DE IMÓVEIS ===================== */
  function paginaImoveis() {
    const form = $("#form-filtros");
    const grid = $("#grid-resultados");
    const total = $("#total-resultados");
    const ordem = $("#ordem");
    const modoFavoritos = params.has("favoritos");

    // Preenche os <select> com valores que existem no banco
    const preencher = (sel, valores) =>
      (sel.innerHTML += valores.map((v) => `<option value="${v}">${v}</option>`).join(""));
    preencher(form.tipo, DB.distintos("tipo"));
    preencher(form.cidade, DB.distintos("cidade"));
    preencher(form.bairro, DB.distintos("bairro"));

    // Lê filtros vindos da URL (links da home, busca global etc.)
    ["finalidade", "tipo", "bairro", "cidade", "quartos", "precoMax", "termo", "codigo"].forEach((k) => {
      if (params.get(k) && form[k]) form[k].value = params.get(k);
    });
    if (params.get("codigo")) form.termo.value = params.get("codigo");

    // Título da página conforme o contexto
    const titulo = $("#titulo-lista");
    if (modoFavoritos) titulo.textContent = "Meus favoritos";
    else if (params.get("finalidade") === "locacao") titulo.textContent = "Imóveis para alugar";
    else if (params.get("finalidade") === "venda") titulo.textContent = "Imóveis à venda";

    const aplicar = () => {
      // Skeleton rápido para dar sensação de carregamento
      grid.innerHTML = '<div class="skeleton"></div>'.repeat(3);
      const filtros = Object.fromEntries(new FormData(form));
      filtros.ordem = ordem.value;
      const lista = modoFavoritos ? DB.listarFavoritos() : DB.listarImoveis(filtros);
      setTimeout(() => {
        total.textContent = `${lista.length} ${lista.length === 1 ? "imóvel encontrado" : "imóveis encontrados"}`;
        pintarImoveis(grid, lista, modoFavoritos ? "Você ainda não favoritou nenhum imóvel. Toque no ♥ dos cards." : undefined);
      }, 250);
    };

    // Filtra enquanto o usuário mexe (sem precisar clicar em "buscar")
    form.addEventListener("input", aplicar);
    form.addEventListener("submit", (e) => { e.preventDefault(); aplicar(); $(".filters").classList.remove("is-open"); });
    form.addEventListener("reset", () => setTimeout(aplicar));
    ordem.addEventListener("change", aplicar);

    // Botão "Filtros" no celular abre/fecha o painel
    $("#toggle-filtros").addEventListener("click", (e) => {
      const aberto = $(".filters").classList.toggle("is-open");
      e.currentTarget.setAttribute("aria-expanded", aberto);
    });
    aplicar();
  }

  /* ===================== DETALHE DO IMÓVEL ===================== */
  function paginaImovel() {
    const i = DB.buscarImovel(params.get("id"));
    const raiz = $("#detalhe");
    if (!i) {
      raiz.innerHTML = UI.renderVazio('Imóvel não encontrado. <a href="imoveis.html" style="color:var(--blue)">Ver todos</a>');
      return UI.atualizarUI();
    }
    document.title = `${i.titulo} · NR ADM`;
    $("#bc-titulo").textContent = i.codigo;
    $("#hero-titulo").textContent = i.titulo;
    $("#hero-loc").textContent = `${i.bairro}, ${i.cidade} · Código ${i.codigo}`;

    const spec = (icone, valor, rotulo) => (valor ? `<div><i data-lucide="${icone}"></i><span><strong>${valor}</strong><small>${rotulo}</small></span></div>` : "");
    const linhasPreco = [
      i.precoVenda && ["Venda", UI.moeda(i.precoVenda)],
      i.precoAluguel && ["Aluguel", UI.moeda(i.precoAluguel) + "/mês"],
      i.condominio && ["Condomínio", UI.moeda(i.condominio)],
      i.iptu && ["IPTU (mensal)", UI.moeda(i.iptu)],
    ].filter(Boolean);
    const msgWhats = `Olá! Tenho interesse no imóvel ${i.codigo} — ${i.titulo}.`;

    raiz.innerHTML = `
      <div>
        <div class="gallery">
          <div class="gallery__main"><img id="foto-principal" src="${i.imagens[0]}" alt="${UI.esc(i.titulo)}" width="1200" height="750"></div>
          <div class="gallery__thumbs">
            ${i.imagens.map((src, n) => `<button class="${n === 0 ? "is-active" : ""}" data-src="${src}" aria-label="Foto ${n + 1}"><img src="${src.replace("w=1200", "w=200")}" alt=""></button>`).join("")}
          </div>
        </div>
        <div class="detail__specs">
          ${spec("maximize-2", i.area && i.area + " m²", "Área útil")}
          ${spec("bed-double", i.quartos, "Quartos")}
          ${spec("bed", i.suites, "Suítes")}
          ${spec("bath", i.banheiros, "Banheiros")}
          ${spec("car", i.vagas, "Vagas")}
          ${spec("home", i.tipo, "Tipo")}
        </div>
        <h2>Sobre o imóvel</h2>
        <p>${i.descricao}</p>
        <h3 style="margin-top:1.5rem">Diferenciais</h3>
        <ul class="feature-list">${i.caracteristicas.map((c) => `<li><i data-lucide="check"></i>${c}</li>`).join("")}</ul>

        ${i.precoVenda ? `
        <div class="panel" style="margin-top:2rem" id="simulador">
          <h3><i data-lucide="calculator"></i> Simule o financiamento</h3>
          <p style="color:var(--muted);font-size:.9rem">Estimativa pela tabela Price. Os valores reais dependem do banco.</p>
          <div class="form__row">
            <div class="field"><label for="sim-entrada">Entrada (%)</label><input class="input" id="sim-entrada" type="range" min="10" max="80" value="20"><small id="sim-entrada-v"></small></div>
            <div class="field"><label for="sim-prazo">Prazo</label>
              <select class="select" id="sim-prazo"><option value="120">10 anos</option><option value="240">20 anos</option><option value="360" selected>30 anos</option><option value="420">35 anos</option></select></div>
          </div>
          <p style="margin:1rem 0 0">Parcela estimada: <strong id="sim-parcela" style="font-size:1.4rem;color:var(--navy);font-family:var(--font-title)"></strong></p>
        </div>` : ""}
      </div>

      <aside>
        <div class="panel price-box">
          <span class="pill ${i.finalidade === "locacao" ? "pill--locacao" : "pill--venda"}">${UI.rotuloFinalidade[i.finalidade]}</span>
          <div class="price" style="margin-top:.75rem">${UI.moeda(i.precoVenda ?? i.precoAluguel)}${i.precoVenda ? "" : '<small style="font-size:1rem;color:var(--muted)">/mês</small>'}</div>
          <div class="price-rows">${linhasPreco.map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join("")}</div>
          <div style="display:grid;gap:.5rem">
            <a class="btn btn--whats btn--block" target="_blank" rel="noopener" href="${UI.linkWhats(msgWhats)}">Falar no WhatsApp</a>
            <button class="btn btn--outline btn--block fav-inline" data-fav="${i.id}" aria-pressed="${DB.ehFavorito(i.id)}"><i data-lucide="heart"></i> Salvar</button>
          </div>
          <hr style="border:0;border-top:1px solid var(--line);margin:1.5rem 0">
          <h3>Agende uma visita</h3>
          <form class="form" id="form-visita" novalidate>
            <div class="field"><label for="v-nome">Nome</label><input class="input" id="v-nome" name="nome" required autocomplete="name"><span class="field__error">Informe seu nome</span></div>
            <div class="field"><label for="v-tel">Telefone</label><input class="input" id="v-tel" name="telefone" type="tel" required autocomplete="tel"><span class="field__error">Informe um telefone</span></div>
            <div class="field"><label for="v-data">Melhor dia</label><input class="input" id="v-data" name="data" type="date" required><span class="field__error">Escolha uma data</span></div>
            <input type="hidden" name="imovel" value="${i.codigo}">
            <button class="btn btn--primary btn--block">Quero visitar</button>
          </form>
        </div>
      </aside>`;

    // Galeria: clicar na miniatura troca a foto principal
    $(".gallery__thumbs").addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      $("#foto-principal").src = b.dataset.src;
      $$(".gallery__thumbs button").forEach((x) => x.classList.toggle("is-active", x === b));
    });

    // Data mínima = amanhã
    const amanha = new Date(Date.now() + 864e5).toISOString().slice(0, 10);
    $("#v-data").min = amanha;
    UI.conectarFormulario($("#form-visita"), "visita", "Visita solicitada! Confirmaremos pelo telefone.");

    // Simulador: parcela = PV * i / (1 - (1+i)^-n), juros de 11% a.a. (exemplo)
    if (i.precoVenda) {
      const calcular = () => {
        const entradaPct = Number($("#sim-entrada").value);
        const n = Number($("#sim-prazo").value);
        const juros = Math.pow(1.11, 1 / 12) - 1;
        const financiado = i.precoVenda * (1 - entradaPct / 100);
        const parcela = (financiado * juros) / (1 - Math.pow(1 + juros, -n));
        $("#sim-entrada-v").textContent = `${entradaPct}% · ${UI.moeda(i.precoVenda * entradaPct / 100)}`;
        $("#sim-parcela").textContent = UI.moeda(parcela) + "/mês";
      };
      $("#sim-entrada").addEventListener("input", calcular);
      $("#sim-prazo").addEventListener("change", calcular);
      calcular();
    }

    // Imóveis semelhantes: mesma finalidade, exceto o atual
    const semelhantes = DB.listarImoveis({ finalidade: i.finalidade === "ambos" ? "" : i.finalidade }).filter((x) => x.id !== i.id).slice(0, 4);
    pintarImoveis($("#grid-semelhantes"), semelhantes);
    UI.atualizarUI();
  }

  /* ========================= SERVIÇOS ========================= */
  function paginaServicos() {
    $("#lista-servicos").innerHTML = DB.servicos.map((s, n) => `
      <section id="${s.id}" class="split reveal" style="padding:2.5rem 0;border-bottom:1px solid var(--line)">
        <div style="order:${n % 2}">
          <span class="service__icon"><i data-lucide="${s.icone}"></i></span>
          <h2>${s.titulo}</h2>
          <p style="color:var(--muted)">${s.resumo}</p>
          <a class="btn btn--primary" href="contato.html?assunto=${encodeURIComponent(s.titulo)}">Solicitar proposta</a>
        </div>
        <div class="panel">
          <h3>O que está incluso</h3>
          <ul class="checklist">${s.itens.map((it) => `<li><i data-lucide="check-circle-2"></i>${it}</li>`).join("")}</ul>
        </div>
      </section>`).join("");
    UI.atualizarUI();
  }

  /* ========================= SOBRE ========================= */
  function paginaSobre() {
    const inst = DB.institucional;
    $("#historia").innerHTML = inst.historia.map((p) => `<p>${p}</p>`).join("");
    $("#missao").textContent = inst.missao;
    $("#visao").textContent = inst.visao;
    $("#valores").innerHTML = inst.valores.map((v) => `<span class="tag" style="font-size:.85rem;padding:.4rem .8rem">${v}</span>`).join("");
    $("#stat-anos").textContent = E.anosMercado;
    $("#stat-cond").textContent = `${E.condominios}+`;
    pintarDepoimentos($("#depoimentos"), $("#nota-media"));
    UI.atualizarUI();
  }

  /* ========================= BLOG ========================= */
  function paginaBlog() {
    const grid = $("#grid-artigos");
    const categorias = [...new Set(DB.listarArtigos().map((a) => a.categoria))];
    $("#abas-blog").innerHTML += categorias.map((c) => `<button class="tab" role="tab" aria-selected="false" data-filtro="${c}">${c}</button>`).join("");
    const mostrar = (cat) => {
      grid.innerHTML = DB.listarArtigos(cat || undefined).map(UI.renderCardArtigo).join("");
      UI.atualizarUI(grid);
    };
    ligarAbas($("#abas-blog"), mostrar);
    mostrar("");
  }

  function paginaArtigo() {
    const a = DB.buscarArtigo(params.get("id"));
    const raiz = $("#artigo");
    if (!a) { raiz.innerHTML = UI.renderVazio("Artigo não encontrado."); return UI.atualizarUI(); }
    document.title = `${a.titulo} · NR ADM`;
    $("#hero-titulo").textContent = a.titulo;
    $("#hero-meta").textContent = `${a.categoria} · ${UI.dataBR(a.data)}`;
    const url = encodeURIComponent(location.href);
    raiz.innerHTML = `
      <img class="cover" src="${a.capa}" alt="">
      ${a.conteudo.map((p) => `<p>${p}</p>`).join("")}
      <div class="panel" style="margin-top:2rem;display:flex;flex-wrap:wrap;gap:1rem;align-items:center;justify-content:space-between">
        <span><b>Gostou?</b> Compartilhe com seu síndico ou vizinhos.</span>
        <a class="btn btn--whats btn--sm" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(a.titulo)}%20${url}">Compartilhar no WhatsApp</a>
      </div>`;
    $("#grid-relacionados").innerHTML = DB.listarArtigos().filter((x) => x.id !== a.id).slice(0, 3).map(UI.renderCardArtigo).join("");
    UI.atualizarUI();
  }

  /* ========================= CONTATO ========================= */
  function paginaContato() {
    preencherUnidade();
    // Assunto pode vir da página de serviços
    if (params.get("assunto")) $("#c-assunto").value = params.get("assunto");
    UI.conectarFormulario($("#form-contato"), "contato");

    $("#lista-vagas").innerHTML = DB.vagas.map((v) => `
      <div class="job"><span><b>${v.titulo}</b><small>${v.tipo}</small></span>
      <a class="btn btn--outline btn--sm" href="#form-equipe" data-vaga="${v.titulo}">Candidatar</a></div>`).join("");
    // Clicar em "Candidatar" já seleciona a vaga no formulário
    $("#lista-vagas").addEventListener("click", (e) => {
      const b = e.target.closest("[data-vaga]");
      if (b) $("#e-vaga").value = b.dataset.vaga;
    });
    $("#e-vaga").innerHTML += DB.vagas.map((v) => `<option>${v.titulo}</option>`).join("");
    UI.conectarFormulario($("#form-equipe"), "trabalhe-conosco", "Candidatura enviada! Boa sorte 🍀");
    UI.atualizarUI();
  }

  /* ========================= ANUNCIE / ENCOMENDE ========================= */
  function paginaAnuncie() {
    UI.conectarFormulario($("#form-cadastre"), "cadastre-imovel", "Recebemos seu imóvel! Um corretor fará a avaliação gratuita.");
    UI.conectarFormulario($("#form-encomende"), "encomende-imovel", "Pedido registrado! Avisaremos quando surgir o imóvel ideal.");
    UI.atualizarUI();
  }

  /* -------------------- Roteamento por página -------------------- */
  const paginas = {
    index: paginaHome,
    imoveis: paginaImoveis,
    imovel: paginaImovel,
    servicos: paginaServicos,
    sobre: paginaSobre,
    blog: paginaBlog,
    artigo: paginaArtigo,
    contato: paginaContato,
    anuncie: paginaAnuncie,
  };
  // Roda depois do components.js (que também usa DOMContentLoaded e foi registrado antes)
  document.addEventListener("DOMContentLoaded", () => {
    (paginas[document.body.dataset.page] || UI.atualizarUI)();
  });
})();
