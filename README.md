# Estúdio de Uniformes

Demonstração de portfólio de um site de uniformes com personalizador 2.5D separado. Não é a versão de produção do cliente. A página pública foi reconstituída sem identidade, imagens ou contatos comerciais do cliente; a versão histórica do site com 3D não foi publicada.

## Teste em sua máquina

Requisitos: Node.js e npm. A primeira instalação de dependências usa a internet. O Studio exportado não precisa de rede.

~~~sh
cd Studio
npm ci
npm run build
npm test
~~~

Abra Site/index.html para navegar pela página demonstrativa ou Studio/K3-Studio-Offline.html para ir direto ao editor. A versão web é Studio/K3-Studio.html com seus recursos estáticos; use um servidor HTTP de desenvolvimento, não há backend. O teste automatizado usa Chrome instalado: npm test. PNG, HTML gerado e evidências de QA não entram nos commits.

## Fluxo técnico

1. Site/index.html mostra o catálogo demonstrativo e abre o Studio.
2. Studio/index.html e studio.css definem a interface. src/ui.js liga eventos de seleção, zoom, arraste, desfazer/refazer e troca de vista.
3. src/catalog.js fornece opções e valores iniciais. src/state.js trata alterações e usa localStorage somente após Salvar. O escudo importado é validado e convertido dentro do navegador, sem upload.
4. src/maps.js define máscaras e coordena a estampa entre vistas. src/renderer.js combina máscara, luz e tecido usando Canvas 2D. As chapas desta demonstração são SVGs sintéticos, sem fotos.
5. src/export.js exporta PNG transparente de 1122 × 1402. src/quote.js monta opcionalmente um link do WhatsApp só se o operador configurar um destinatário no atributo data-quote-phone. Está desabilitado nesta demo. Quando configurado, somente clicar abre o serviço e entrega o texto do orçamento (modelo, cor e opções informadas); PNG e escudo não são anexados automaticamente.

## Créditos

As fontes Barlow e Barlow Condensed são distribuídas sob SIL Open Font License, incluída em Studio/assets. As ilustrações SVG neutras foram criadas para a demonstração. Não há imagens do cliente, histórico comercial ou dados de atendimento.

Documentação: [Canvas API](https://developer.mozilla.org/docs/Web/API/Canvas_API), [localStorage](https://developer.mozilla.org/docs/Web/API/Window/localStorage), [esbuild](https://esbuild.github.io/), [Playwright](https://playwright.dev/).

## English summary

An anonymized sportswear customization prototype. The studio lets visitors edit colors, patterns, and shirt details and export a PNG in the browser. The demo does not use a real customer identity.
