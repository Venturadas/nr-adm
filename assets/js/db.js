/* =====================================================================
   db.js — BANCO DE DADOS EM MEMÓRIA
   ---------------------------------------------------------------------
   O QUE É: um "banco" simples feito com arrays JavaScript. Ele vive só
   enquanto a aba está aberta (recarregou a página = dados voltam ao
   estado inicial). Serve para DEMONSTRAÇÃO, sem precisar de servidor.

   POR QUE ASSIM: separamos os DADOS (tabelas) da API de acesso (funções
   como listarImoveis, buscarImovel, salvarMensagem). As páginas só
   conversam com a API — quando houver um back-end de verdade (ex.: Spring
   Boot), basta trocar o corpo dessas funções por chamadas fetch().
   ===================================================================== */

(function () {
  "use strict";

  // Helper para montar URLs de imagens de exemplo (Unsplash)
  const img = (id, w = 1200) =>
    `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=70`;

  /* ---------------------------------------------------------------
     TABELA: empresa — dados institucionais (fonte: site original)
     --------------------------------------------------------------- */
  const empresa = {
    nome: "N & R Administradora de Bens e Condomínios",
    nomeCurto: "NR ADM",
    slogan: "Administração de condomínios e imóveis com quem conhece Santos.",
    fundador: "Waldyr Nóbrega",
    anosMercado: 30,
    condominios: 100,
    creci: "CRECI 23840-J",
    telefone: "(13) 3284-6547",
    telefones: ["(13) 3284-6547", "(13) 97404-3131", "(13) 97420-9254", "(13) 99774-8689"],
    whatsapp: "5513997748689",          // usado no link wa.me
    whatsappTexto: "(13) 99774-8689",
    unidade: { nome: "Unidade Gonzaga", rua: "Rua Paraguai, 153", bairro: "Gonzaga", cidade: "Santos/SP" },
    // Aviso exibido no banner da home (o horário final é exemplo)
    aviso: { titulo: "Nosso novo horário de atendimento", texto: "A partir de 16/12/2026 atendemos das 9h às 17h, de segunda a sexta." },
    parceiraSeguros: "Dorina Mustaro",
    email: "contato@nradm.com.br",
    endereco: "Rua Paraguai, 153 — Gonzaga, Santos/SP",
    mapaUrl:
      "https://www.google.com/maps?q=Rua+Paraguai,+153,+Gonzaga,+Santos+SP&output=embed",
    horario: [
      { dia: "Segunda a sexta", hora: "9h às 17h" },
      { dia: "Plantão de vendas (sáb. e dom.)", hora: "10h às 17h" },
    ],
    redes: {
      instagram: "https://www.instagram.com/nradm/",
      facebook: "https://www.facebook.com/nradm/",
      linkedin: "https://br.linkedin.com/company/nradm",
    },
  };

  /* ---------------------------------------------------------------
     TABELA: institucional — Missão, Visão e Valores
     --------------------------------------------------------------- */
  const institucional = {
    historia: [
      "A NR ADM surgiu do arrojo empresarial de Waldyr Nóbrega, que há quase 30 anos atua no mercado imobiliário da Baixada Santista.",
      "Começamos administrando poucos prédios no Gonzaga e hoje cuidamos de mais de 100 condomínios, além de uma carteira de imóveis para venda e locação em Santos, São Vicente, Praia Grande e Bertioga.",
      "Nosso diferencial é o atendimento próximo: síndicos, condôminos e proprietários falam com pessoas que conhecem a sua história.",
    ],
    missao: "Administrar condomínios e imóveis com transparência, agilidade e respeito, trazendo tranquilidade a síndicos, proprietários e moradores.",
    visao: "Ser a administradora de referência da Baixada Santista em confiança e qualidade de atendimento.",
    valores: ["Transparência", "Ética", "Proximidade", "Responsabilidade", "Inovação"],
  };

  /* ---------------------------------------------------------------
     TABELA: vagas — "Faça parte da nossa equipe"
     --------------------------------------------------------------- */
  const vagas = [
    { titulo: "Corretor(a) de imóveis", tipo: "Autônomo · CRECI ativo" },
    { titulo: "Assistente de condomínios", tipo: "CLT · Presencial (Gonzaga)" },
    { titulo: "Auxiliar financeiro", tipo: "CLT · Presencial (Gonzaga)" },
  ];

  /* ---------------------------------------------------------------
     TABELA: servicos
     --------------------------------------------------------------- */
  const servicos = [
    {
      id: "condominios",
      icone: "building-2",
      titulo: "Administração de Condomínios",
      resumo:
        "Gestão financeira, administrativa e de pessoal para síndicos que querem tranquilidade.",
      itens: [
        "Prestação de contas mensal e transparente",
        "Emissão de boletos e controle de inadimplência",
        "Folha de pagamento e encargos dos funcionários",
        "Assessoria em assembleias e convocações",
        "Gestão de manutenções e fornecedores",
      ],
    },
    {
      id: "locacao",
      icone: "key-round",
      titulo: "Locação de Imóveis",
      resumo:
        "Do anúncio à entrega das chaves: análise de cadastro, contrato e repasse garantido.",
      itens: [
        "Avaliação do valor de aluguel",
        "Análise cadastral do inquilino",
        "Vistoria de entrada e saída com fotos",
        "Cobrança e repasse mensal ao proprietário",
      ],
    },
    {
      id: "vendas",
      icone: "home",
      titulo: "Compra e Venda",
      resumo:
        "Avaliação de mercado, divulgação e acompanhamento até a escritura.",
      itens: [
        "Avaliação gratuita do imóvel",
        "Fotos e divulgação nos principais portais",
        "Plantão de vendas aos fins de semana",
        "Suporte documental e financiamento",
      ],
    },
    {
      id: "juridico",
      icone: "scale",
      titulo: "Departamento Jurídico",
      resumo:
        "Cobranças, ações de despejo, convenções e regimentos internos com segurança jurídica.",
      itens: [
        "Cobrança extrajudicial e judicial",
        "Revisão de convenção e regimento interno",
        "Ações de despejo e renovatórias",
        "Pareceres para o síndico",
      ],
    },
    {
      id: "seguros",
      icone: "shield-check",
      titulo: "Seguros com Dorina Mustaro",
      resumo:
        "Seguro condomínio, fiança locatícia e residencial com a corretora parceira Dorina Mustaro.",
      itens: [
        "Seguro obrigatório do condomínio",
        "Seguro fiança e título de capitalização",
        "Seguro residencial e incêndio",
      ],
    },
    {
      id: "bens",
      icone: "briefcase",
      titulo: "Administração de Bens",
      resumo:
        "Cuidamos da sua carteira de imóveis para você ter renda sem dor de cabeça.",
      itens: [
        "Gestão de múltiplos imóveis",
        "Pagamento de IPTU, condomínio e contas",
        "Relatórios de rendimento",
      ],
    },
  ];

  /* ---------------------------------------------------------------
     TABELA: imoveis
     Os primeiros registros foram inspirados nos anúncios reais do site
     (códigos AP0009, AD0001, SO0007...). Os demais são fictícios.
     --------------------------------------------------------------- */
  const imoveis = [
    {
      id: 1, codigo: "SO0007", tipo: "Sobrado", finalidade: "venda",
      titulo: "Sobrado amplo no Gonzaga", bairro: "Gonzaga", cidade: "Santos",
      precoVenda: 750000, precoAluguel: null, condominio: 0, iptu: 2100,
      quartos: 3, suites: 1, banheiros: 3, vagas: 2, area: 120, destaque: true,
      descricao: "Sobrado bem localizado no coração do Gonzaga, a poucos minutos da praia e do comércio. Sala para dois ambientes, cozinha planejada, quintal e churrasqueira.",
      caracteristicas: ["Churrasqueira", "Quintal", "Cozinha planejada", "Próximo à praia"],
      imagens: [img("1568605114967-8130f3a36994"), img("1484154218962-a197022b5858"), img("1493809842364-78817add7ffb")],
    },
    {
      id: 2, codigo: "AD0001", tipo: "Apartamento duplex", finalidade: "locacao",
      titulo: "Duplex de alto padrão no Boqueirão", bairro: "Boqueirão", cidade: "Santos",
      precoVenda: null, precoAluguel: 10000, condominio: 2400, iptu: 650,
      quartos: 3, suites: 3, banheiros: 4, vagas: 3, area: 152, destaque: true,
      descricao: "Duplex com vista para o mar, terraço gourmet, três suítes e lazer completo no prédio. Ideal para quem busca conforto a uma quadra da praia.",
      caracteristicas: ["Vista para o mar", "Terraço gourmet", "Piscina", "Academia", "Portaria 24h"],
      imagens: [img("1522708323590-d24dbb6b0267"), img("1502672260266-1c1ef2d93688"), img("1507089947368-19c1da9775ae")],
    },
    {
      id: 3, codigo: "AP0009", tipo: "Apartamento", finalidade: "venda",
      titulo: "Apartamento de 3 quartos no Centro", bairro: "Centro", cidade: "São Vicente",
      precoVenda: 300000, precoAluguel: null, condominio: 650, iptu: 90,
      quartos: 3, suites: 1, banheiros: 2, vagas: 1, area: 88, destaque: true,
      descricao: "Apartamento espaçoso, bem ventilado, próximo a escolas, mercados e transporte público. Ótimo custo-benefício.",
      caracteristicas: ["Elevador", "Salão de festas", "Próximo ao comércio"],
      imagens: [img("1560448204-e02f11c3d0e2"), img("1493809842364-78817add7ffb")],
    },
    {
      id: 4, codigo: "AP0138", tipo: "Apartamento", finalidade: "venda",
      titulo: "Apartamento 91 m² no Gonzaga", bairro: "Gonzaga", cidade: "Santos",
      precoVenda: 500000, precoAluguel: null, condominio: 980, iptu: 180,
      quartos: 2, suites: 1, banheiros: 2, vagas: 1, area: 91, destaque: false,
      descricao: "Apartamento reformado com sala ampla e varanda, em prédio com portaria. A duas quadras da praia.",
      caracteristicas: ["Varanda", "Reformado", "Portaria"],
      imagens: [img("1502672260266-1c1ef2d93688"), img("1484154218962-a197022b5858")],
    },
    {
      id: 5, codigo: "CA0038", tipo: "Casa", finalidade: "ambos",
      titulo: "Casa térrea no Estuário", bairro: "Estuário", cidade: "Santos",
      precoVenda: 750000, precoAluguel: 4800, condominio: 0, iptu: 1500,
      quartos: 3, suites: 1, banheiros: 2, vagas: 2, area: 160, destaque: true,
      descricao: "Casa térrea com garagem para dois carros, edícula e quintal arborizado. Disponível para venda ou locação.",
      caracteristicas: ["Edícula", "Quintal", "Garagem coberta"],
      imagens: [img("1570129477492-45c003edd2be"), img("1600585154340-be6161a56a0c")],
    },
    {
      id: 6, codigo: "AP0411", tipo: "Apartamento", finalidade: "venda",
      titulo: "2 quartos na Vila Belmiro", bairro: "Vila Belmiro", cidade: "Santos",
      precoVenda: 295000, precoAluguel: null, condominio: 520, iptu: 70,
      quartos: 2, suites: 0, banheiros: 1, vagas: 1, area: 62, destaque: false,
      descricao: "Apartamento aconchegante em rua tranquila, perto da Vila Belmiro e com fácil acesso ao canal 2.",
      caracteristicas: ["Rua tranquila", "Vaga demarcada"],
      imagens: [img("1493809842364-78817add7ffb"), img("1560448204-e02f11c3d0e2")],
    },
    {
      id: 7, codigo: "AP0459", tipo: "Apartamento", finalidade: "venda",
      titulo: "1 quarto no José Menino", bairro: "José Menino", cidade: "Santos",
      precoVenda: 235000, precoAluguel: null, condominio: 430, iptu: 55,
      quartos: 1, suites: 0, banheiros: 1, vagas: 0, area: 45, destaque: false,
      descricao: "Ótimo para investimento ou primeiro imóvel. Próximo à praia e ao Orquidário.",
      caracteristicas: ["Próximo à praia", "Ótimo para investir"],
      imagens: [img("1484154218962-a197022b5858"), img("1507089947368-19c1da9775ae")],
    },
    {
      id: 8, codigo: "AP0520", tipo: "Apartamento", finalidade: "locacao",
      titulo: "Apartamento mobiliado na Ponta da Praia", bairro: "Ponta da Praia", cidade: "Santos",
      precoVenda: null, precoAluguel: 3200, condominio: 780, iptu: 120,
      quartos: 2, suites: 1, banheiros: 2, vagas: 1, area: 75, destaque: true,
      descricao: "Mobiliado e pronto para morar, com varanda e vista parcial do canal. Prédio com piscina.",
      caracteristicas: ["Mobiliado", "Piscina", "Varanda"],
      imagens: [img("1507089947368-19c1da9775ae"), img("1522708323590-d24dbb6b0267")],
    },
    {
      id: 9, codigo: "SL0012", tipo: "Sala comercial", finalidade: "locacao",
      titulo: "Sala comercial na Ana Costa", bairro: "Gonzaga", cidade: "Santos",
      precoVenda: null, precoAluguel: 2500, condominio: 600, iptu: 150,
      quartos: 0, suites: 0, banheiros: 1, vagas: 1, area: 40, destaque: false,
      descricao: "Sala em edifício comercial na Av. Ana Costa, com recepção e estacionamento rotativo.",
      caracteristicas: ["Recepção", "Ar-condicionado", "Estacionamento"],
      imagens: [img("1497366216548-37526070297c"), img("1486406146926-c627a92ad1ab")],
    },
    {
      id: 10, codigo: "CA0051", tipo: "Casa", finalidade: "venda",
      titulo: "Casa com piscina no Embaré", bairro: "Embaré", cidade: "Santos",
      precoVenda: 1350000, precoAluguel: null, condominio: 0, iptu: 3200,
      quartos: 4, suites: 2, banheiros: 4, vagas: 3, area: 240, destaque: false,
      descricao: "Casa de alto padrão com piscina, área gourmet e quatro dormitórios, a três quadras da praia.",
      caracteristicas: ["Piscina", "Área gourmet", "Suíte master"],
      imagens: [img("1600596542815-ffad4c1539a9"), img("1613490493576-7fde63acd811")],
    },
    // --- Imóveis extras (fictícios) para encher as vitrines por faixa de preço ---
    {
      id: 11, codigo: "AP0557", tipo: "Apartamento", finalidade: "locacao",
      titulo: "2 quartos com sacada no Embaré", bairro: "Embaré", cidade: "Santos",
      precoVenda: null, precoAluguel: 2300, condominio: 650, iptu: 90,
      quartos: 2, suites: 1, banheiros: 2, vagas: 1, area: 78, destaque: true,
      descricao: "Apartamento claro, com sacada e armários planejados. Sem taxas de intermediação: alugue direto com a NR.",
      caracteristicas: ["Sacada", "Armários planejados", "Sem taxas"],
      imagens: [img("1502005229762-cf1b2da7c5d6"), img("1560448204-e02f11c3d0e2")],
    },
    {
      id: 12, codigo: "AP0601", tipo: "Apartamento", finalidade: "locacao",
      titulo: "Apartamento 1 quarto na Aparecida", bairro: "Aparecida", cidade: "Santos",
      precoVenda: null, precoAluguel: 1400, condominio: 380, iptu: 45,
      quartos: 1, suites: 0, banheiros: 1, vagas: 0, area: 48, destaque: false,
      descricao: "Ideal para quem mora sozinho ou casal. Próximo à praia da Aparecida e ao comércio.",
      caracteristicas: ["Próximo à praia", "Sem taxas"],
      imagens: [img("1505691938895-1758d7feb511"), img("1484154218962-a197022b5858")],
    },
    {
      id: 13, codigo: "AP0612", tipo: "Apartamento", finalidade: "locacao",
      titulo: "2 quartos na Vila Matias", bairro: "Vila Matias", cidade: "Santos",
      precoVenda: null, precoAluguel: 1500, condominio: 350, iptu: 40,
      quartos: 2, suites: 0, banheiros: 1, vagas: 1, area: 60, destaque: false,
      descricao: "Apartamento reformado, perto do Mercado Municipal e de linhas de ônibus.",
      caracteristicas: ["Reformado", "Vaga"],
      imagens: [img("1493809842364-78817add7ffb"), img("1502672260266-1c1ef2d93688")],
    },
    {
      id: 14, codigo: "AP0630", tipo: "Apartamento", finalidade: "locacao",
      titulo: "Apartamento no Centro de São Vicente", bairro: "Centro", cidade: "São Vicente",
      precoVenda: null, precoAluguel: 1300, condominio: 300, iptu: 35,
      quartos: 1, suites: 0, banheiros: 1, vagas: 0, area: 50, destaque: false,
      descricao: "A uma quadra da praia do Gonzaguinha. Sem taxas para o inquilino.",
      caracteristicas: ["Próximo à praia", "Sem taxas"],
      imagens: [img("1484154218962-a197022b5858"), img("1505691938895-1758d7feb511")],
    },
    {
      id: 15, codigo: "AP0644", tipo: "Apartamento", finalidade: "locacao",
      titulo: "Cobertura na Riviera de São Lourenço", bairro: "Riviera de São Lourenço", cidade: "Bertioga",
      precoVenda: null, precoAluguel: 6500, condominio: 1800, iptu: 400,
      quartos: 3, suites: 2, banheiros: 3, vagas: 2, area: 140, destaque: true,
      descricao: "Cobertura com piscina privativa, a poucos passos da praia na Riviera.",
      caracteristicas: ["Piscina privativa", "Churrasqueira", "Vista para o mar"],
      imagens: [img("1512917774080-9991f1c4c750"), img("1600585154340-be6161a56a0c")],
    },
    {
      id: 16, codigo: "AP0702", tipo: "Apartamento", finalidade: "venda",
      titulo: "Apartamento no Valongo", bairro: "Valongo", cidade: "Santos",
      precoVenda: 260000, precoAluguel: null, condominio: 400, iptu: 60,
      quartos: 2, suites: 0, banheiros: 1, vagas: 1, area: 65, destaque: true,
      descricao: "No Centro Histórico, próximo ao bondinho e à revitalização do porto.",
      caracteristicas: ["Centro histórico", "Vaga"],
      imagens: [img("1560185007-cde436f6a4d0"), img("1560448204-e02f11c3d0e2")],
    },
    {
      id: 17, codigo: "AP0715", tipo: "Apartamento", finalidade: "venda",
      titulo: "3 quartos no Campo Grande", bairro: "Campo Grande", cidade: "Santos",
      precoVenda: 580000, precoAluguel: null, condominio: 850, iptu: 160,
      quartos: 3, suites: 1, banheiros: 2, vagas: 2, area: 105, destaque: true,
      descricao: "Planta ampla, duas vagas e lazer com piscina. Bairro residencial e arborizado.",
      caracteristicas: ["Piscina", "Duas vagas", "Salão de festas"],
      imagens: [img("1600210492486-724fe5c67fb0"), img("1600566753190-17f0baa2a6c3")],
    },
    {
      id: 18, codigo: "AP0720", tipo: "Apartamento", finalidade: "venda",
      titulo: "2 quartos no Boqueirão — Praia Grande", bairro: "Boqueirão", cidade: "Praia Grande",
      precoVenda: 320000, precoAluguel: null, condominio: 500, iptu: 70,
      quartos: 2, suites: 1, banheiros: 2, vagas: 1, area: 70, destaque: false,
      descricao: "A 100 metros da praia, com lazer completo e sacada gourmet.",
      caracteristicas: ["Sacada gourmet", "Piscina", "Próximo à praia"],
      imagens: [img("1600607687939-ce8a6c25118c"), img("1484154218962-a197022b5858")],
    },
  ];

  /* ---------------------------------------------------------------
     TABELA: artigos (blog / notícias)
     --------------------------------------------------------------- */
  const artigos = [
    {
      id: 1, slug: "prestacao-de-contas", categoria: "Condomínio", data: "2026-12-02",
      titulo: "Prestação de contas: o que o síndico precisa apresentar",
      resumo: "Entenda quais documentos compõem uma prestação de contas transparente e como evitar conflitos na assembleia.",
      capa: img("1554224155-6726b3ff858f", 900),
      conteudo: [
        "A prestação de contas é um dos momentos mais importantes da gestão condominial. É ali que os condôminos verificam como o dinheiro foi aplicado.",
        "Ela deve conter balancete mensal, extratos bancários, comprovantes de pagamento e relatório de inadimplência. Com uma administradora, esses documentos ficam organizados e disponíveis a qualquer momento.",
        "Dica: envie a pasta de contas com antecedência para o conselho fiscal. Isso reduz dúvidas e torna a assembleia mais rápida.",
      ],
    },
    {
      id: 2, slug: "inadimplencia", categoria: "Jurídico", data: "2026-11-18",
      titulo: "Inadimplência no condomínio: como agir sem constrangimento",
      resumo: "Os passos da cobrança amigável à judicial, respeitando a lei e a boa convivência.",
      capa: img("1450101499163-c8848c66ca85", 900),
      conteudo: [
        "A inadimplência afeta todos os moradores, pois o orçamento é dividido entre as unidades.",
        "O primeiro passo é a cobrança amigável, por carta ou e-mail. Persistindo o débito, o departamento jurídico pode propor acordo ou ação de execução, já que a cota condominial é título executivo.",
        "Nunca exponha o nome do devedor em murais ou grupos: isso pode gerar indenização por danos morais.",
      ],
    },
    {
      id: 3, slug: "vistoria-locacao", categoria: "Locação", data: "2026-10-30",
      titulo: "Vistoria de entrada: por que ela protege inquilino e proprietário",
      resumo: "Um laudo bem feito, com fotos, evita discussões na devolução das chaves.",
      capa: img("1560448204-e02f11c3d0e2", 900),
      conteudo: [
        "A vistoria registra o estado do imóvel antes da mudança: pintura, pisos, instalações e eletrodomésticos.",
        "Na saída, comparamos o laudo inicial com o estado atual. Assim fica claro o que é desgaste natural e o que precisa ser reparado.",
      ],
    },
    {
      id: 4, slug: "investir-santos", categoria: "Mercado", data: "2026-10-12",
      titulo: "Vale a pena investir em imóveis em Santos em 2027?",
      resumo: "Bairros em valorização, procura por locação e o que observar antes de comprar.",
      capa: img("1486406146926-c627a92ad1ab", 900),
      conteudo: [
        "Santos segue entre as cidades com maior qualidade de vida do país, o que mantém a procura por imóveis aquecida.",
        "Bairros como Gonzaga, Boqueirão e Ponta da Praia têm alta demanda para locação. Já a Zona Noroeste e o Centro oferecem preços de entrada mais baixos.",
        "Antes de comprar, analise condomínio, IPTU, documentação e potencial de aluguel. Nossa equipe faz essa avaliação gratuitamente.",
      ],
    },
  ];

  /* ---------------------------------------------------------------
     TABELA: depoimentos (com nota de 1 a 5)
     --------------------------------------------------------------- */
  const depoimentos = [
    { nome: "Mariana C.", papel: "Síndica · Ed. Atlântico", nota: 5, texto: "Desde que mudamos para a NR, a prestação de contas ficou clara e as assembleias muito mais tranquilas." },
    { nome: "Roberto A.", papel: "Proprietário", nota: 5, texto: "Aluguei meu apartamento em menos de um mês. O repasse cai sempre em dia." },
    { nome: "Luciana P.", papel: "Inquilina", nota: 4, texto: "Atendimento rápido e vistoria muito bem feita. Recomendo." },
    { nome: "Carlos M.", papel: "Síndico · Res. Gonzaga", nota: 5, texto: "Equipe experiente e jurídico próprio. Resolveram a inadimplência do prédio." },
    { nome: "Fernanda S.", papel: "Compradora", nota: 5, texto: "Me acompanharam em toda a documentação do financiamento. Excelente!" },
  ];

  /* ---------------------------------------------------------------
     TABELA: instagram — posts de exemplo para o feed
     --------------------------------------------------------------- */
  const instagram = [
    { imagem: img("1522708323590-d24dbb6b0267", 600), legenda: "Duplex no Boqueirão com vista para o mar 🌊", curtidas: 214 },
    { imagem: img("1568605114967-8130f3a36994", 600), legenda: "Sobrado no Gonzaga: chegou novidade!", curtidas: 187 },
    { imagem: img("1556761175-5973dc0f32e7", 600), legenda: "Nossa equipe reunida em mais uma assembleia", curtidas: 96 },
    { imagem: img("1600596542815-ffad4c1539a9", 600), legenda: "Casa com piscina no Embaré ☀️", curtidas: 302 },
    { imagem: img("1507089947368-19c1da9775ae", 600), legenda: "Mobiliado e pronto para morar", curtidas: 158 },
    { imagem: img("1486406146926-c627a92ad1ab", 600), legenda: "Mais de 100 condomínios administrados 🏢", curtidas: 241 },
  ];

  /* ---------------------------------------------------------------
     TABELAS GRAVÁVEIS — começam vazias e recebem dados dos formulários
     --------------------------------------------------------------- */
  // Como o site tem várias páginas HTML, cada navegação recria a memória.
  // Por isso estas duas tabelas são espelhadas no sessionStorage (memória
  // da aba do navegador, apagada ao fechá-la) — continua sem servidor.
  const carregar = (chave, padrao) => {
    try { return JSON.parse(sessionStorage.getItem(chave)) ?? padrao; } catch { return padrao; }
  };
  const persistir = () => {
    try {
      sessionStorage.setItem("nr_mensagens", JSON.stringify(mensagens));
      sessionStorage.setItem("nr_favoritos", JSON.stringify([...favoritos]));
    } catch { /* modo privado sem storage: segue só em memória */ }
  };
  const mensagens = carregar("nr_mensagens", []);           // formulários enviados
  const favoritos = new Set(carregar("nr_favoritos", []));  // ids de imóveis favoritados

  /* =================================================================
     API PÚBLICA — único ponto de acesso aos dados pelas páginas
     ================================================================= */

  // Normaliza texto para busca sem acentos e sem diferenciar maiúsculas
  const normalizar = (t) =>
    String(t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

  window.DB = {
    empresa,
    institucional,
    vagas,
    servicos,
    depoimentos,
    instagram,

    /** Lista imóveis aplicando filtros opcionais e ordenação. */
    listarImoveis(filtros = {}) {
      const { finalidade, tipo, bairro, cidade, codigo, quartos, precoMax, termo, ordem, destaque } = filtros;
      let lista = imoveis.filter((i) => {
        // "ambos" aparece tanto em venda quanto em locação
        if (finalidade && i.finalidade !== finalidade && i.finalidade !== "ambos") return false;
        if (tipo && i.tipo !== tipo) return false;
        if (bairro && i.bairro !== bairro) return false;
        if (cidade && i.cidade !== cidade) return false;
        if (codigo && !normalizar(i.codigo).includes(normalizar(codigo))) return false;
        if (quartos && i.quartos < Number(quartos)) return false;
        if (destaque && !i.destaque) return false;
        if (precoMax) {
          const preco = finalidade === "locacao" ? i.precoAluguel : i.precoVenda ?? i.precoAluguel;
          if (preco > Number(precoMax)) return false;
        }
        if (termo) {
          const alvo = normalizar(`${i.titulo} ${i.bairro} ${i.cidade} ${i.tipo} ${i.codigo}`);
          if (!alvo.includes(normalizar(termo))) return false;
        }
        return true;
      });

      // Ordenação: usa o preço principal de cada imóvel
      const preco = (i) => i.precoVenda ?? i.precoAluguel;
      if (ordem === "menor") lista.sort((a, b) => preco(a) - preco(b));
      if (ordem === "maior") lista.sort((a, b) => preco(b) - preco(a));
      if (ordem === "area") lista.sort((a, b) => b.area - a.area);
      return lista;
    },

    buscarImovel: (id) => imoveis.find((i) => i.id === Number(id)),

    /** Conta imóveis agrupando por um campo (ex.: bairro) — usado nos chips da home. */
    contarPor(campo) {
      const mapa = {};
      imoveis.forEach((i) => {
        // bairro precisa da cidade junto (existe "Centro" em Santos e em São Vicente)
        const chave = campo === "bairro" ? `${i.bairro}|${i.cidade}` : i[campo];
        mapa[chave] = (mapa[chave] || 0) + 1;
      });
      return Object.entries(mapa)
        .map(([chave, total]) => ({ chave, total }))
        .sort((a, b) => b.total - a.total);
    },

    /** Valores distintos de um campo — usado para montar os <select> de filtro. */
    distintos: (campo) => [...new Set(imoveis.map((i) => i[campo]))].sort(),

    listarArtigos: (categoria) =>
      artigos
        .filter((a) => !categoria || a.categoria === categoria)
        .sort((a, b) => b.data.localeCompare(a.data)),

    buscarArtigo: (id) => artigos.find((a) => a.id === Number(id)),

    /** Busca global: procura em imóveis, artigos e serviços. */
    pesquisar(termo) {
      const t = normalizar(termo);
      if (t.length < 2) return [];
      const r = [];
      imoveis.forEach((i) => {
        if (normalizar(`${i.titulo} ${i.bairro} ${i.tipo} ${i.codigo}`).includes(t))
          r.push({ tipo: "Imóvel", titulo: i.titulo, sub: `${i.bairro} · ${i.codigo}`, url: `imovel.html?id=${i.id}` });
      });
      artigos.forEach((a) => {
        if (normalizar(`${a.titulo} ${a.resumo} ${a.categoria}`).includes(t))
          r.push({ tipo: "Artigo", titulo: a.titulo, sub: a.categoria, url: `artigo.html?id=${a.id}` });
      });
      servicos.forEach((s) => {
        if (normalizar(`${s.titulo} ${s.resumo}`).includes(t))
          r.push({ tipo: "Serviço", titulo: s.titulo, sub: "Serviços", url: `servicos.html#${s.id}` });
      });
      return r.slice(0, 8);
    },

    /** Média das notas dos depoimentos (ex.: 4.8). */
    notaMedia: () =>
      depoimentos.reduce((s, d) => s + d.nota, 0) / depoimentos.length,

    /** Grava uma mensagem de formulário e devolve o registro com id e data. */
    salvarMensagem(dados) {
      const registro = { id: mensagens.length + 1, criadoEm: new Date(), ...dados };
      mensagens.push(registro);
      persistir();
      console.table(mensagens); // facilita ver o "banco" no DevTools
      return registro;
    },
    listarMensagens: () => [...mensagens],

    // Favoritos: alterna e consulta
    alternarFavorito(id) {
      favoritos.has(id) ? favoritos.delete(id) : favoritos.add(id);
      persistir();
      return favoritos.has(id);
    },
    ehFavorito: (id) => favoritos.has(id),
    listarFavoritos: () => imoveis.filter((i) => favoritos.has(i.id)),
    totalFavoritos: () => favoritos.size,
  };
})();
