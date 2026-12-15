# NR ADM — novo site (demonstração)

Redesign do site da **N & R Administradora de Bens e Condomínios** (Santos/SP), usando o site atual como inspiração: visual mais limpo, responsivo e com recursos novos.

## Stack
- **HTML + CSS + JavaScript puros**: sem build, abre direto no navegador.
- **Lucide** (ícones, em `assets/vendor`) e **Google Fonts** (Red Hat Display e Inter).
- **Banco de dados em memória** (`assets/js/db.js`). Favoritos e mensagens enviadas ficam no `sessionStorage` da aba.

## Estrutura
```
index.html      Home: busca, aviso, vitrines de venda e locação, bairros, serviços, avaliações, Instagram, artigos e unidade
imoveis.html    Listagem com filtros ao vivo, ordenação e favoritos (?favoritos=1)
imovel.html     Detalhe: galeria, simulador de financiamento, agendar visita, semelhantes
servicos.html   Condomínios, locação, vendas, jurídico, seguros e administração de bens
sobre.html      Quem somos, missão, visão, valores e depoimentos
blog.html / artigo.html   Artigos com filtro por categoria
contato.html    Formulário, unidade com mapa e "Faça parte da equipe"
anuncie.html    Cadastre seu imóvel e encomende seu imóvel
assets/js/db.js          Camada de dados (tabelas + API)
assets/js/components.js  Header, menu, busca global (Ctrl+K), rodapé, cards, toast
assets/js/app.js         Lógica de cada página (escolhida pelo <body data-page>)
assets/css/style.css     Tokens de design + componentes, mobile-first
```

## Como rodar
Abra o `index.html` no navegador, ou rode um servidor local:
```bash
python3 -m http.server 8080
```
Depois acesse http://localhost:8080.

Para ver o "banco": abra o DevTools e use o console, por exemplo `DB.listarMensagens()`.

> Imagens de exemplo vêm do Unsplash e alguns dados são fictícios. A área VIP de clientes ficou de fora de propósito.
