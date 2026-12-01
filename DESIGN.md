---
name: Garage Nihon
description: Cinema noturno. Preto profundo, luz dura de estúdio, vermelho só na Ferrari e na ação.
colors:
  preto-cena: "#050505"
  noite: "#0e0e10"
  noite-2: "#17171a"
  branco-luz: "#f5f3ef"
  cinza-claro: "#b9b7b2"
  cinza-filme: "#8c8c8f"
  vermelho-nihon: "#c51319"
  vermelho-fundo: "#9f0b10"
  branco-acao: "#ffffff"
typography:
  display:
    fontFamily: "Big Shoulders Display, Arial Narrow, sans-serif"
    fontSize: "clamp(4rem, 12.5vw, 13rem)"
    fontWeight: 900
    lineHeight: 0.84
    letterSpacing: "-0.01em"
  headline:
    fontFamily: "Big Shoulders Display, Arial Narrow, sans-serif"
    fontSize: "clamp(3rem, 7vw, 6.5rem)"
    fontWeight: 900
    lineHeight: 0.88
    letterSpacing: "-0.01em"
  title:
    fontFamily: "Big Shoulders Display, Arial Narrow, sans-serif"
    fontSize: "clamp(2.25rem, 4.5vw, 3.75rem)"
    fontWeight: 900
    lineHeight: 0.92
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Manrope, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.62
    letterSpacing: "0.005em"
  body-strong:
    fontFamily: "Manrope, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 600
    lineHeight: 1.3
  label:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "0.6875rem"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "0.14em"
    fontFeature: "tnum"
rounded:
  hairline: "2px"
  card: "1.5rem"
  pill: "999px"
spacing:
  gutter: "clamp(1rem, 4vw, 3.5rem)"
  header: "4.25rem"
  section: "clamp(6rem, 12vw, 10rem)"
components:
  button-primary:
    backgroundColor: "{colors.vermelho-nihon}"
    textColor: "{colors.branco-acao}"
    typography: "{typography.body-strong}"
    rounded: "{rounded.pill}"
    padding: "0 1.25rem"
    height: "2.75rem"
  button-primary-hover:
    backgroundColor: "{colors.vermelho-fundo}"
  button-caption:
    backgroundColor: "{colors.branco-luz}"
    textColor: "{colors.preto-cena}"
    typography: "{typography.body-strong}"
    rounded: "{rounded.pill}"
    padding: "0.55rem 0.95rem"
  nav-pill:
    backgroundColor: "{colors.preto-cena}"
    textColor: "{colors.cinza-claro}"
    rounded: "{rounded.pill}"
    height: "3.25rem"
  step-card:
    backgroundColor: "{colors.noite-2}"
    textColor: "{colors.branco-luz}"
    rounded: "{rounded.card}"
    padding: "clamp(1.75rem, 4vw, 3.5rem)"
---

# Design System: Garage Nihon

## Overview

**Creative North Star: "Cinema noturno"**

O site é um filme rodado à noite num estúdio fechado. O carro é o único ator com cor: tudo em volta é preto, branco de luz dura e cinza de película. O vermelho Nihon aparece em dois lugares, e só neles: na pintura da Ferrari e no que a pessoa pode clicar para pedir orçamento. A tela trabalha como um enquadramento de cinema, com muito preto, um assunto iluminado e créditos discretos nas bordas.

A tipografia fala alto e curto. Títulos em Big Shoulders Display 900, condensada e em caixa alta, como letreiro de cartaz. Texto corrido em Manrope, calmo e legível em fundo escuro. Rótulos, marcadores e créditos em JetBrains Mono, espaçados como uma ficha técnica de filmagem.

A paleta antiga (preto azulado #0F1318, cinzas frios, Bebas Neue e Montserrat) está aposentada.

**Key Characteristics:**
- Preto profundo como fundo de tudo; superfícies sobem por tom (noite, noite-2), não por sombra colorida.
- Vermelho só na Ferrari e nas ações. Nada de vermelho decorativo em cartões, fundos ou bordas.
- Títulos condensados em caixa alta, gigantes, que o carro pode cobrir em parte.
- Créditos em mono nas bordas da tela: capítulos, marcadores 01 / 03, legendas de foto.

## Colors

A estratégia é contida: neutros quase acromáticos e uma única cor de força, rara e por isso forte.

### Primary
- **Vermelho Nihon** (#C51319): ação principal (pedir orçamento no WhatsApp), item ativo (barra do marcador, passo atual) e a própria pintura da Ferrari. Branco sobre ele: 6,0:1.
- **Vermelho de fundo** (#9F0B10): estado de hover da ação.

### Neutral
- **Preto cena** (#050505): fundo da página e do palco.
- **Noite** (#0E0E10): superfícies elevadas (fechamento, faixas).
- **Noite 2** (#17171A): cartões do processo.
- **Branco luz** (#F5F3EF): títulos e texto principal. Levemente quente, como luz de estúdio.
- **Cinza claro** (#B9B7B2): texto corrido secundário (10,2:1 sobre o preto cena).
- **Cinza filme** (#8C8C8F): rótulos, créditos e metadados (6,1:1 sobre o preto cena; 5,3:1 sobre Noite 2).
- **Linha** (Branco luz a 12%): divisórias e bordas finas.

### Named Rules
**A Regra do Ator Único.** A cor saturada pertence ao carro e à ação. Se um elemento vermelho não é a Ferrari nem algo clicável que leva ao orçamento, ele sai.

## Typography

**Display Font:** Big Shoulders Display 900 (fallback Arial Narrow)
**Body Font:** Manrope 400/500/600 (fallback system-ui)
**Label/Mono Font:** JetBrains Mono 500 (fallback ui-monospace)

**Character:** cartaz de cinema condensado sobre texto humanista calmo, com ficha técnica em mono.

### Hierarchy
- **Display** (900, clamp(4rem, 12.5vw, 13rem), 0.84): abertura "GARAGE / NIHON" e a palavra gigante atrás do carro.
- **Headline** (900, clamp(3rem, 7vw, 6.5rem), 0.88): títulos dos capítulos, sempre em caixa alta.
- **Title** (900, clamp(2.25rem, 4.5vw, 3.75rem), 0.92): título dos cartões do processo e de seções.
- **Body** (400, 1rem, 1.62, +0.005em): texto corrido com 45 a 60 caracteres por linha.
- **Label** (JetBrains Mono 500, 0.6875rem, +0.14em, caixa alta, números tabulares): rótulos de capítulo, marcador 01 / 03, legendas de foto, créditos de rodapé.

### Named Rules
**A Regra do Letreiro.** Display e headline sempre em caixa alta, peso 900, tracking -0.01em. Nunca em itálico e nunca em peso leve.
**A Regra da Ficha Técnica.** Tudo que é metadado (número, rótulo, legenda, crédito) usa a mono em caixa alta com tracking largo.

## Layout

- Palco de tela cheia (100svh) preso ao scroll para a abertura e os capítulos; o resto da página corre normalmente.
- Margem lateral `clamp(1rem, 4vw, 3.5rem)`; conteúdo de leitura até 78rem.
- Legendas sempre ancoradas embaixo à esquerda; marcador 01 / 03 embaixo à direita no computador e em cima à direita no celular.
- Seções separadas por `clamp(6rem, 12vw, 10rem)`, com mais espaço acima do título do que abaixo.

## Elevation & Depth

Profundidade por tom e por luz, não por sombra colorida. Os capítulos sobem com uma sombra preta suave na borda curva. O cabeçalho em pílula ganha um vidro escuro desfocado só depois que a página começa a rolar, e as bordas da tela têm desfoque progressivo.

## Shapes

- Ações e menu em pílula (999px).
- Cartões do processo com cantos de 1.5rem.
- Imagens sem arredondamento: são quadros de filme.
- Bordas finas de 1px na cor Linha.

## Components

### Botão primário
Pílula vermelha com texto branco em Manrope 600; o texto "rola" para cima no hover; pressionado em scale(0.97) por 100ms.

### Botão de legenda
Pílula Branco luz com texto preto cena, usado dentro das legendas dos capítulos.

### Menu em pílula
Logo à esquerda, links em caixa alta com tracking 0.08em ao centro, botão primário à direita.

### Cartão de passo
Fundo Noite 2, número gigante em display a 12% de opacidade, título e texto; empilha preso ao topo e escurece quando o próximo cartão passa por cima.

### Legenda de capítulo
Rótulo em mono, headline linha a linha (cada linha sai de trás de uma máscara), texto, estados antes e depois e botão de legenda.

## Do's and Don'ts

**Faça**
- Deixe o carro ser a única coisa colorida da tela.
- Use a mono para todo número e rótulo.
- Mantenha o vermelho nas ações e no item ativo.

**Não faça**
- Degradê roxo, brilho em botão, fonte serifada itálica, card dentro de card (pedidos do dono).
- Vermelho decorativo em fundos, bordas ou brilhos de cartão.
- Voltar a Bebas Neue, Montserrat ou o preto azulado antigo.
- Redesenhar o logo da Garage Nihon: ele é usado exatamente como no site atual.
