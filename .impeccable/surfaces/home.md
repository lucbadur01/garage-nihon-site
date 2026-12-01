# Surface brief: home (/)

Modo: **Persuade**. Plano aprovado pelo dono em 01/12/2026. Fatos do produto ficam no `PRODUCT.md`; aqui fica só a estratégia desta página.

## Público, tarefa e ação

O público é formado por donos de carros de alto padrão em Campinas que tratam o carro como patrimônio. Eles chegam desconfiados e comparando opções. Precisam sair acreditando que o carro vai estar nas melhores mãos.
A ação principal é pedir orçamento pelo WhatsApp (5519998085212), com mensagem já preenchida sem erro de digitação. Ela fica sempre a um toque: no cabeçalho, numa barra fixa no celular depois do hero, no fim de cada capítulo e no fechamento.

## Sequência aprovada

0. **Cabeçalho:** logo horizontal exatamente como está e o botão "Orçamento".
1. **Hero fixo (cerca de 3 telas de scroll):** BMW 330 preta do vídeo real, recortada e na frente de uma palavra gigante. Com o scroll a palavra troca entre PPF, VITRIFICAÇÃO e INSULFILM e o carro se aproxima. Linha fixa: "Tudo para o seu carro. Campinas, desde 1991." O palco aceita depois uma sequência de quadros de vídeo desenhada em canvas e controlada pelo scroll, sem refazer a seção.
2. **Capítulo PPF:** uma faixa de luz passa sobre o capô e revela a pintura protegida. A versão sem brilho é gerada a partir da própria foto.
3. **Capítulo Vitrificação:** o reflexo hexagonal no capô do Hellcat vai de embaçado e raso a nítido e profundo.
4. **Capítulo Insulfilm:** os vidros do Lucid Air escurecem aos poucos. A máscara é tirada da própria imagem, não é um polígono genérico.
5. **Marcas e prova:** logos em branco de 3M, GYEON, Liqui Moly, AVG e BLAM, mais Dimension. "35 anos · 15 prêmios" escrito como uma frase, não como blocos de números.
6. **Processo:** WhatsApp, avaliação, proposta com garantia, aplicação em setor exclusivo, entrega. As etapas entram uma a uma.
7. **Galeria:** McLaren com PPF fosco num antes e depois de arrastar, seguida de uma fileira horizontal com as fotos reais.
8. **Avaliações reais do Google:** uma de cada vez, com o nome do cliente como aparece no Google e sem nota fixa.
9. **Fechamento:** fachada de 2026, endereço com link do mapa, horário e o botão grande do WhatsApp.

## Fora de escopo e proibido

Degradê roxo, brilho em botão, fonte serifada itálica, card dentro de card, grade de cards de serviço, lorem ipsum, número ou prêmio inventado, nota do Google, "mais de 30 anos" e a marca Across.

## Direction contract

THESIS: o site é um único filme em que o carro entra exposto e sai protegido. Cada serviço é uma cena no mesmo palco, não um card numa grade de serviços.

OWN-WORLD: palco preto-azulado `#0F1318` e quase preto `#0A0C0F`, luz branca fria das fotos do estúdio e reflexo hexagonal como única textura, sempre fotográfico e nunca desenhado. Vermelho `#C51319` só no logo, nas ações do WhatsApp e no item ativo. Bebas Neue gigante com −0.02em, Montserrat 400/500/600 no texto. Sem bordas arredondadas grandes, sem sombras decorativas, sem brilho.

STORY: o visitante vê o carro real no estúdio real, entende os três serviços na pele da pintura e dos vidros, reconhece as marcas, sabe como é o atendimento, vê os trabalhos e as vozes dos clientes, e pede orçamento.

FIRST VIEWPORT: em tela cheia preta, a palavra do serviço em Bebas Neue ocupa cerca de 90% da largura e fica no terço médio, com o carro recortado na frente cobrindo a metade de baixo dela. O logo fica no topo à esquerda, "Orçamento" no topo à direita e a linha "Tudo para o seu carro. Campinas, desde 1991." embaixo à esquerda. No celular, a palavra cabe na largura e o carro ocupa a faixa central.

FORM: filme de scroll com cenas fixas (pinned scrollytelling). seed: none (pinned): "O site inteiro conta uma história só, guiada pelo scroll: o carro chega exposto e sai protegido. Cada serviço é um capítulo desse filme, não um card numa grade."

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Mídia atual (01/12/2026)

- **Hero:** quadros do vídeo da Ferrari 812 Superfast girando, em `public/hero/ferrari/`. Para trocar o vídeo, gere quadros com os mesmos nomes ou ajuste `COUNT` em `src/components/hero/Hero.astro`.
- **Capítulos:** por enquanto usam fotos reais da loja, com o "antes" simulado a partir da própria foto e a legenda "Simulação sobre foto real da loja". Quando chegarem os vídeos da Ferrari de cada capítulo, passe `film={{ desktop: [...], mobile: [...] }}` para o `<Chapter>` em `src/pages/index.astro`. O scroll passa a avançar os quadros e o resto do capítulo não muda.

## Build

Code-led: não há geração de imagem nesta sessão. Movimento com springs sem quique na interface e quique só após gesto com impulso. Animação só em transform e opacity. Botão pressionado em scale(0.97) por 100 ms. Com movimento reduzido, cada cena vira esmaecer. Mobile primeiro e leve no 4G.
