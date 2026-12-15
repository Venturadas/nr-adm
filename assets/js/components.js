/* =====================================================================
   components.js — COMPONENTES COMPARTILHADOS ENTRE AS PÁGINAS
   ---------------------------------------------------------------------
   O QUE FAZ: injeta header, menu lateral, busca global, rodapé, botão de
   WhatsApp e toast em todas as páginas, e oferece funções que montam
   HTML reutilizável (card de imóvel, card de artigo, estrelas...).

   POR QUE: sem framework, a forma mais simples de não repetir o mesmo
   header/rodapé em 9 arquivos HTML é gerá-los via JS a partir de um
   único lugar. As funções "render*" retornam strings de HTML.
   ===================================================================== */

(function () {
  "use strict";
  const E = DB.empresa;

  /* ------------------------- Helpers ------------------------- */
  const moeda = (v) =>
    v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });

  const dataBR = (iso) =>
    new Date(iso + "T12:00:00").toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" });

  const linkWhats = (msg = "Olá! Vim pelo site da NR ADM.") =>
    `https://wa.me/${E.whatsapp}?text=${encodeURIComponent(msg)}`;

  // Escapa texto antes de inserir no HTML (evita injeção vinda de inputs)
  const esc = (t) =>
    String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // Ícone do WhatsApp (Lucide não possui marcas, então usamos SVG próprio)
  const iconeWhats = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.5 14.4c-.3-.1-1.7-.8-2-.9-.3-.1-.5-.1-.7.1-.2.3-.8.9-.9 1.1-.2.2-.3.2-.6.1-.3-.1-1.2-.5-2.3-1.4-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.5.1-.6l.4-.5.3-.5c.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.4s1 2.8 1.2 3c.1.2 2 3.1 4.9 4.3.7.3 1.2.5 1.6.6.7.2 1.3.2 1.8.1.6-.1 1.7-.7 1.9-1.4.2-.7.2-1.2.2-1.4-.1-.1-.3-.2-.6-.3zM12 21.8c-1.8 0-3.5-.5-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4A9.8 9.8 0 1 1 12 21.8zM12 0a12 12 0 0 0-10.3 18.1L0 24l6-1.6A12 12 0 1 0 12 0z"/></svg>`;
  const iconeInsta = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>`;
  const iconeFace = `<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M14 8V6c0-.8.2-1.2 1.4-1.2H17V1.5A22 22 0 0 0 14.6 1C12 1 10.4 2.6 10.4 5.4V8H8v3.4h2.4V23H14V11.4h2.7L17 8z"/></svg>`;
  const iconeLinkedin = `<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9h4v12H3zM9 9h3.8v1.7h.1c.5-1 1.8-2 3.8-2 4 0 4.8 2.6 4.8 6V21h-4v-5.6c0-1.3 0-3-1.9-3s-2.1 1.4-2.1 2.9V21H9z"/></svg>`;

  /* --------------------- Templates de HTML --------------------- */

  /** Preço principal formatado de um imóvel (venda e/ou aluguel). */
  function precoImovel(i) {
    if (i.finalidade === "locacao") return `${moeda(i.precoAluguel)} <small>/mês</small>`;
    if (i.finalidade === "ambos") return `${moeda(i.precoVenda)} <small>ou ${moeda(i.precoAluguel)}/mês</small>`;
    return moeda(i.precoVenda);
  }

  const rotuloFinalidade = { venda: "Venda", locacao: "Aluguel", ambos: "Venda e aluguel" };

  /** Card de imóvel usado na home, listagem e "imóveis semelhantes". */
  function renderCardImovel(i) {
    const fav = DB.ehFavorito(i.id);
    const pillClasse = i.finalidade === "locacao" ? "pill--locacao" : "pill--venda";
    // Specs só aparecem se o valor existir (sala comercial não tem quartos)
    const specs = [
      i.area && `<span><i data-lucide="maximize-2"></i>${i.area} m²</span>`,
      i.quartos && `<span><i data-lucide="bed-double"></i>${i.quartos}</span>`,
      i.banheiros && `<span><i data-lucide="bath"></i>${i.banheiros}</span>`,
      i.vagas && `<span><i data-lucide="car"></i>${i.vagas}</span>`,
    ].filter(Boolean).join("");

    return `
      <article class="card reveal">
        <a href="imovel.html?id=${i.id}" class="card__media" aria-label="Ver ${esc(i.titulo)}">
          <img src="${i.imagens[0]}" alt="${esc(i.titulo)}" loading="lazy" width="600" height="450">
          <div class="card__badges">
            <span class="pill ${pillClasse}">${rotuloFinalidade[i.finalidade]}</span>
            ${i.finalidade !== "venda" ? `<span class="pill">Sem taxas</span>` : ""}
          </div>
        </a>
        <button class="fav ${fav ? "is-active" : ""}" data-fav="${i.id}" aria-pressed="${fav}" aria-label="Favoritar ${esc(i.titulo)}">
          <i data-lucide="heart"></i>
        </button>
        <div class="card__body">
          <span class="card__loc"><i data-lucide="map-pin"></i>${i.bairro} · ${i.cidade}</span>
          <h3 class="card__title"><a href="imovel.html?id=${i.id}">${esc(i.titulo)}</a></h3>
          <div class="card__price">${precoImovel(i)}</div>
          <div class="specs">${specs}</div>
        </div>
      </article>`;
  }

  /** Card de artigo do blog. */
  function renderCardArtigo(a) {
    return `
      <a class="post reveal" href="artigo.html?id=${a.id}">
        <div class="post__img"><img src="${a.capa}" alt="" loading="lazy" width="600" height="375"></div>
        <div class="post__body">
          <div class="post__meta"><span class="tag">${a.categoria}</span><span>${dataBR(a.data)}</span></div>
          <h3>${a.titulo}</h3>
          <p>${a.resumo}</p>
        </div>
      </a>`;
  }

  /** Estrelas de nota (1 a 5). role="img" + aria-label para leitores de tela. */
  function renderEstrelas(nota) {
    const estrela = (on) =>
      `<svg class="${on ? "" : "off"}" viewBox="0 0 24 24"><path d="M12 2l3 6.9 7.5.6-5.7 5 1.7 7.4L12 18l-6.5 3.9 1.7-7.4-5.7-5 7.5-.6z"/></svg>`;
    return `<span class="stars" role="img" aria-label="Nota ${nota} de 5">${[1, 2, 3, 4, 5].map((n) => estrela(n <= Math.round(nota))).join("")}</span>`;
  }

  const renderVazio = (texto) =>
    `<div class="empty"><i data-lucide="search-x"></i><p>${texto}</p></div>`;

  /* ---------------- Header, menu, busca e rodapé ---------------- */

  // Links principais (desktop). data-page do <body> marca o ativo.
  const navPrincipal = [
    ["index", "Início", "index.html"],
    ["imoveis", "Imóveis", "imoveis.html"],
    ["servicos", "Serviços", "servicos.html"],
    ["sobre", "Quem somos", "sobre.html"],
    ["blog", "Artigos", "blog.html"],
    ["contato", "Contato", "contato.html"],
  ];

  // Grupos do menu lateral — inspirados no menu do site original
  const menuGrupos = [
    ["Institucional", [["Quem somos", "sobre.html"], ["Missão, visão e valores", "sobre.html#mvv"], ["Artigos mais lidos", "blog.html"]]],
    ["Imóveis", [["Comprar", "imoveis.html?finalidade=venda"], ["Alugar sem taxas", "imoveis.html?finalidade=locacao"], ["Cadastre seu imóvel", "anuncie.html"], ["Encomende seu imóvel", "anuncie.html#encomende"]]],
    ["Serviços", [["Administração de condomínios", "servicos.html#condominios"], ["Seguros com " + E.parceiraSeguros, "servicos.html#seguros"], ["Jurídico", "servicos.html#juridico"]]],
    ["Contato", [["Fale com a gente", "contato.html"], ["Faça parte da equipe", "contato.html#equipe"]]],
  ];

  function montarHeader() {
    const pagina = document.body.dataset.page;
    const header = document.createElement("header");
    header.className = "header";
    header.innerHTML = `
      <div class="container header__inner">
        <a href="index.html" class="logo" aria-label="${E.nomeCurto} — página inicial">
          <img src="assets/img/logo.png" alt="" width="69" height="46" style="height:46px">
          <span class="logo__txt"><strong>${E.nomeCurto}</strong><small>Bens, imóveis e condomínios</small></span>
        </a>
        <nav class="nav" aria-label="Principal">
          ${navPrincipal.map(([id, txt, url]) => `<a href="${url}" class="${id === pagina ? "is-active" : ""}" ${id === pagina ? 'aria-current="page"' : ""}>${txt}</a>`).join("")}
        </nav>
        <div class="header__actions">
          <a class="header__phone" href="tel:${E.telefone.replace(/\D/g, "")}">
            <i data-lucide="phone"></i><span>${E.telefone}<small>Atendimento</small></span>
          </a>
          <button class="icon-btn" data-open-search aria-label="Pesquisar no site"><i data-lucide="search"></i></button>
          <a class="icon-btn" href="imoveis.html?favoritos=1" aria-label="Meus favoritos"><i data-lucide="heart"></i><span class="badge" data-fav-count hidden>0</span></a>
          <button class="icon-btn" data-open-menu aria-label="Abrir menu" aria-expanded="false" aria-controls="drawer"><i data-lucide="menu"></i></button>
        </div>
      </div>`;
    document.body.prepend(header);

    // Sombra no header ao rolar
    const aoRolar = () => header.classList.toggle("is-scrolled", scrollY > 8);
    addEventListener("scroll", aoRolar, { passive: true });
    aoRolar();
  }

  function montarDrawer() {
    const drawer = document.createElement("div");
    drawer.className = "drawer";
    drawer.id = "drawer";
    drawer.innerHTML = `
      <div class="drawer__overlay" data-close-menu></div>
      <aside class="drawer__panel" role="dialog" aria-modal="true" aria-label="Menu">
        <div class="drawer__top">
          <img src="assets/img/logo.png" alt="${E.nomeCurto}" height="44" style="height:44px">
          <button class="icon-btn" data-close-menu aria-label="Fechar menu"><i data-lucide="x"></i></button>
        </div>
        ${menuGrupos.map(([titulo, links]) => `
          <div class="drawer__group">
            <h4>${titulo}</h4>
            ${links.map(([t, u]) => `<a href="${u}">${t}<i data-lucide="chevron-right"></i></a>`).join("")}
          </div>`).join("")}
        <div class="drawer__foot">
          <strong>${E.nome}</strong>
          <a href="tel:${E.telefone.replace(/\D/g, "")}"><i data-lucide="phone"></i> ${E.telefone}</a>
          <a class="btn btn--whats btn--sm" href="${linkWhats()}" target="_blank" rel="noopener">${iconeWhats.replace("<svg", '<svg width="18" height="18"')} WhatsApp ${E.whatsappTexto}</a>
        </div>
      </aside>`;
    document.body.append(drawer);

    const botao = document.querySelector("[data-open-menu]");
    const abrir = () => { drawer.classList.add("is-open"); botao.setAttribute("aria-expanded", "true"); drawer.querySelector("[data-close-menu].icon-btn").focus(); };
    const fechar = () => { drawer.classList.remove("is-open"); botao.setAttribute("aria-expanded", "false"); botao.focus(); };
    botao.addEventListener("click", abrir);
    drawer.querySelectorAll("[data-close-menu]").forEach((b) => b.addEventListener("click", fechar));
    drawer.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => drawer.classList.remove("is-open")));
    addEventListener("keydown", (e) => e.key === "Escape" && drawer.classList.contains("is-open") && fechar());
  }

  /** Busca global: pesquisa imóveis, artigos e serviços enquanto digita. Atalho: Ctrl/⌘ + K. */
  function montarBusca() {
    const modal = document.createElement("div");
    modal.className = "search-modal";
    modal.innerHTML = `
      <div class="search-modal__box" role="dialog" aria-modal="true" aria-label="Pesquisar">
        <label class="search-modal__field">
          <i data-lucide="search"></i>
          <span class="sr-only">Pesquisar</span>
          <input type="search" placeholder="Busque por bairro, código, serviço ou assunto…" autocomplete="off">
          <kbd style="font-size:.75rem;color:var(--muted)">Esc</kbd>
        </label>
        <div class="search-modal__results" aria-live="polite"></div>
      </div>`;
    document.body.append(modal);

    const input = modal.querySelector("input");
    const resultados = modal.querySelector(".search-modal__results");
    const sugestoes = `<div class="search-modal__empty">Experimente: <b>Gonzaga</b>, <b>AP0009</b>, <b>seguro</b>, <b>inadimplência</b></div>`;

    const abrir = () => { modal.classList.add("is-open"); input.value = ""; resultados.innerHTML = sugestoes; setTimeout(() => input.focus(), 30); };
    const fechar = () => modal.classList.remove("is-open");

    document.querySelectorAll("[data-open-search]").forEach((b) => b.addEventListener("click", abrir));
    modal.addEventListener("click", (e) => e.target === modal && fechar());
    addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); abrir(); }
      if (e.key === "Escape") fechar();
    });

    input.addEventListener("input", () => {
      const r = DB.pesquisar(input.value);
      if (input.value.trim().length < 2) return (resultados.innerHTML = sugestoes);
      resultados.innerHTML = r.length
        ? r.map((x) => `<a href="${x.url}"><span class="tag">${x.tipo}</span><span><b>${esc(x.titulo)}</b><small>${esc(x.sub)}</small></span></a>`).join("")
        : `<div class="search-modal__empty">Nada encontrado para “${esc(input.value)}”.</div>`;
    });
    // Enter leva para a listagem completa de imóveis com o termo
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && input.value.trim()) location.href = `imoveis.html?termo=${encodeURIComponent(input.value.trim())}`;
    });
  }

  function montarRodape() {
    const footer = document.createElement("footer");
    footer.className = "footer";
    footer.innerHTML = `
      <div class="container">
        <div class="footer__grid">
          <div class="footer__brand">
            <img src="assets/img/logo.png" alt="${E.nomeCurto}">
            <p>${E.nome}. Há quase ${E.anosMercado} anos cuidando de condomínios e imóveis na Baixada Santista.</p>
            <small>${E.creci}</small>
            <div class="socials">
              <a href="${E.redes.instagram}" target="_blank" rel="noopener" aria-label="Instagram">${iconeInsta}</a>
              <a href="${E.redes.facebook}" target="_blank" rel="noopener" aria-label="Facebook">${iconeFace}</a>
              <a href="${E.redes.linkedin}" target="_blank" rel="noopener" aria-label="LinkedIn">${iconeLinkedin}</a>
            </div>
          </div>
          ${menuGrupos.slice(0, 3).map(([t, links]) => `
            <div><h4>${t}</h4><ul class="footer__links">${links.map(([x, u]) => `<li><a href="${u}">${x}</a></li>`).join("")}</ul></div>`).join("")}
        </div>
        <div class="footer__bottom">
          <span>© ${new Date().getFullYear()} ${E.nomeCurto} · ${E.endereco}</span>
          <span>Projeto de demonstração · dados em memória</span>
        </div>
      </div>`;
    document.body.append(footer);
  }

  function montarFlutuantes() {
    // Botão WhatsApp
    const w = document.createElement("a");
    w.className = "whats-float";
    w.href = linkWhats();
    w.target = "_blank";
    w.rel = "noopener";
    w.setAttribute("aria-label", "Conversar no WhatsApp");
    w.innerHTML = iconeWhats;
    document.body.append(w);

    // Toast
    const t = document.createElement("div");
    t.className = "toast";
    t.setAttribute("role", "status");
    t.innerHTML = `<i data-lucide="check-circle-2"></i><span></span>`;
    document.body.append(t);
  }

  let timerToast;
  function toast(msg) {
    const t = document.querySelector(".toast");
    t.querySelector("span").textContent = msg;
    t.classList.add("is-visible");
    clearTimeout(timerToast);
    timerToast = setTimeout(() => t.classList.remove("is-visible"), 3200);
  }

  /** Atualiza o contador de favoritos no header. */
  function atualizarContadorFav() {
    const badge = document.querySelector("[data-fav-count]");
    const n = DB.totalFavoritos();
    badge.textContent = n;
    badge.hidden = n === 0;
  }

  /** Delegação de eventos: um único listener cuida de TODOS os botões de favorito. */
  function ativarFavoritos() {
    document.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-fav]");
      if (!btn) return;
      e.preventDefault();
      const ativo = DB.alternarFavorito(Number(btn.dataset.fav));
      document.querySelectorAll(`[data-fav="${btn.dataset.fav}"]`).forEach((b) => {
        b.classList.toggle("is-active", ativo);
        b.setAttribute("aria-pressed", ativo);
      });
      atualizarContadorFav();
      toast(ativo ? "Imóvel salvo nos favoritos" : "Removido dos favoritos");
    });
  }

  /** Revela elementos .reveal quando entram na tela. */
  let observer;
  function revelar(raiz = document) {
    observer ??= new IntersectionObserver((entradas) => {
      entradas.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add("is-visible"); observer.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    raiz.querySelectorAll(".reveal:not(.is-visible)").forEach((el) => observer.observe(el));
  }

  /** Recria ícones Lucide e animações após inserir HTML dinâmico. */
  function atualizarUI(raiz = document) {
    if (window.lucide) lucide.createIcons();
    revelar(raiz);
  }

  /** Validação simples de formulários: campos [required] e e-mail. Retorna os dados ou null. */
  function validarFormulario(form) {
    let valido = true;
    form.querySelectorAll(".field").forEach((f) => {
      const campo = f.querySelector("input, select, textarea");
      if (!campo) return;
      const vazio = campo.required && !campo.value.trim();
      const emailRuim = campo.type === "email" && campo.value && !/^\S+@\S+\.\S+$/.test(campo.value);
      const erro = vazio || emailRuim;
      f.classList.toggle("has-error", erro);
      campo.setAttribute("aria-invalid", erro);
      if (erro && valido) campo.focus();
      if (erro) valido = false;
    });
    return valido ? Object.fromEntries(new FormData(form)) : null;
  }

  /** Liga um formulário ao banco: valida, salva, mostra toast e limpa. */
  function conectarFormulario(form, origem, mensagemOk) {
    if (!form) return;
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const dados = validarFormulario(form);
      if (!dados) return;
      DB.salvarMensagem({ origem, ...dados });
      form.reset();
      toast(mensagemOk || "Recebemos sua mensagem! Retornaremos em breve.");
    });
  }

  // Imagem quebrada → mostra fundo neutro em vez do ícone quebrado
  document.addEventListener("error", (e) => {
    if (e.target.tagName === "IMG") { e.target.style.visibility = "hidden"; }
  }, true);

  /* -------------- Inicialização comum a todas as páginas -------------- */
  document.addEventListener("DOMContentLoaded", () => {
    montarHeader();
    montarDrawer();
    montarBusca();
    montarRodape();
    montarFlutuantes();
    ativarFavoritos();
    atualizarContadorFav();
  });

  // Exporta o que as páginas precisam
  window.UI = {
    moeda, dataBR, esc, linkWhats, precoImovel, rotuloFinalidade,
    renderCardImovel, renderCardArtigo, renderEstrelas, renderVazio,
    toast, atualizarUI, conectarFormulario, iconeInsta,
  };
})();
