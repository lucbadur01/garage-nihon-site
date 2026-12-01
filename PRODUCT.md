# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

Site responsivo. Prioridade entre celular e desktop não foi definida; a ação principal (abrir o WhatsApp) acontece majoritariamente no celular, então todo fluxo de orçamento precisa funcionar perfeitamente em telas pequenas.

## Stack

Definido pelo dono do projeto:
- **Astro** como base, gerando HTML/CSS estático.
- **React** apenas nas partes animadas, como ilhas do Astro (`client:*`). O resto do site fica em componentes `.astro`, sem JavaScript no cliente.
- **Motion** (motion.dev) para animação, dentro dessas ilhas React.
- **Lenis** para scroll suave.

Destino de deploy ainda não definido (qualquer host estático serve: Vercel, Netlify, Cloudflare Pages).

## Users

Donos de carros de alto padrão em Campinas e região que tratam o carro como patrimônio. Eles chegam ao site para avaliar se podem confiar o veículo à Garage Nihon e, se a resposta for sim, pedem um orçamento pelo WhatsApp. São exigentes, comparam com outras estéticas premium e querem sinais concretos de cuidado e procedência antes de entrar em contato.

## Product Purpose

Site institucional da Garage Nihon, centro automotivo premium em Campinas. Ele existe para transmitir confiança no cuidado com o carro e converter a visita em pedido de orçamento via WhatsApp. Sucesso = mais conversas qualificadas iniciadas no WhatsApp.

## Positioning

- **Centro automotivo completo em um só lugar:** mecânica, estética automotiva, películas (insulfilm), PPF, vitrificação, detailing, som, acessórios, martelinho e performance. O cliente centraliza todos os cuidados com o veículo.
- **Procedência certificada:** 3M Pro Shop e GYEON Certified Detailer, além de certificações AVG, Liqui Moly e BLAM. Trabalha com produtos de procedência e com a tecnologia adequada a cada veículo.
- **Valores japoneses como método:** "Nihon" faz referência ao Japão. A marca se associa à atenção aos detalhes, disciplina, organização, cuidado e busca pela excelência, que é como se propõe a cuidar de cada carro e atender cada cliente.

## Operating Context

- O visitante pesquisa (Google, Instagram, indicação), avalia o site e decide se abre o WhatsApp.
- O orçamento é feito pelo WhatsApp, não por formulário no site.
- O cliente leva o carro à loja física em Campinas; a visita presencial faz parte da decisão.

## Capabilities and Constraints

- Serviços: PPF, insulfilm/películas, vitrificação, detailing, estética automotiva, mecânica, som, acessórios, martelinho, performance.
- **Garantia:** varia por produto e serviço, conforme as condições de cada fabricante. É apresentada ao cliente antes da contratação. O site não deve prometer prazos ou coberturas genéricas.
- **Ambiente fechado/climatizado:** NÃO CONFIRMADO. Não afirmar até a equipe confirmar.
- Idioma do site: português (pt-BR).
- Em aberto: prioridade celular vs. desktop, destino de deploy, se haverá tabela de preços (assumir que não; não inventar preços).

## Brand Commitments

- Nome e logo da Garage Nihon já existem e devem ser preservados.
- Voz: cordial, próxima e segura ("Será um prazer recebê-lo na Garage Nihon"), explicando com clareza em vez de exagerar.
- A referência japonesa deve aparecer como valores (detalhe, disciplina, organização, cuidado, excelência), nunca com emblemas de carga histórica/militar, como o padrão de raios da bandeira do Sol Nascente.

## Evidence on Hand

Coletado do site atual em 01/12/2026. Inventário em `assets/README.md`, textos originais em `assets/content/textos-site-atual.md`.
- **Logo:** `assets/brand/` (cabeçalho: `logo-nihon-horizontal.png`). Usar exatamente como está, sem redesenhar.
- **Contato:** WhatsApp (19) 99808-5212 (`5519998085212`), Av. Brasil, 1923 - Jardim Brasil - Campinas/SP.
- **Horário:** segunda a sexta, 8h às 18h; sábado, 8h às 13h.
- **História (fonte: site atual, confirmada pelo dono):** em 1991 Eduardo, sócio fundador, volta do Japão e monta com o irmão André uma auto elétrica. Em 1999 surge a Nihon Sound. Usar "desde 1991" e "35 anos" (1991 a 2026). Não usar "mais de 30 anos", para não ficar incoerente.
- **Avaliações:** 4 avaliações reais do Google publicadas no site atual, citadas com o nome do cliente como aparece no Google. Não mostrar nota fixa: usar "avaliações reais no Google".
- **Certificações com prova no site:** Autorizada 3M Películas (desde 2022) e Dimension Customs (revestimento cerâmico). Liqui Moly, K&N, Fuchs e Mahovi aparecem como marcas usadas na mecânica.
- **Mídia real:** fotos de trabalhos e da fachada em `assets/photos/`. Vídeo real de PPF numa BMW 330 M Sport preta, filmado no estúdio da loja, em `assets/video/`, com 20 quadros em `assets/photos/frames-video/`.

- **Fotos atuais do Instagram:** `assets/photos/instagram/` (McLaren antes e depois, Hellcat, Lucid Air, fachada 2026).
- **Logos de marcas parceiras:** 3M, GYEON, Liqui Moly, AVG (avgprotection.com.br) e BLAM (blam-audio.com.br, som) em `assets/certifications/logos/`. Across saiu: não usar. A fachada mostra placas de 3M, AVG e Liqui Moly.
- **McLaren antes e depois:** o serviço foi PPF fosco.
- **Processo de atendimento (confirmado):** WhatsApp, avaliação do carro, proposta com opções e garantia antes de fechar, aplicação em setor exclusivo, entrega.
- **Insulfilm:** texto pesquisado em `assets/content/texto-insulfilm.md`.
- **Confirmado pelo dono (01/12/2026):** "15 prêmios recebidos" e "o melhor e o primeiro AutoShop de Campinas/SP" podem ser usados.


Não fabricar depoimentos, notas de avaliação, número de carros atendidos, anos de mercado, preços, prazos de garantia ou condições do ambiente.

## Product Principles

1. **Confiança por evidência:** certificações, fotos reais e procedência dos produtos convencem mais do que adjetivos.
2. **Todo caminho termina no WhatsApp:** em qualquer ponto do site, pedir orçamento está a um toque de distância.
3. **Clareza antes de contratar:** garantia, produtos e processo são explicados com honestidade, sem promessas genéricas.
4. **Cuidado visível nos detalhes:** o próprio site precisa demonstrar a atenção ao detalhe que a marca promete ao carro.
