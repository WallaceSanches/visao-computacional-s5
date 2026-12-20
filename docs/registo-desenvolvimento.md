# Registo de desenvolvimento

Estados usados nos testes: **executado** (corrido, com resultado observado), **simulado** (com dados ou dispositivos fictícios) e **pendente** (por validar no computador do autor).

| Etapa | Implementação | Validação pelo autor |
|---|---|---|
| 0. Preparação do ambiente | Concluída | Confirmada |
| 1 a 9. Passos obrigatórios | Concluída | Confirmada |
| Adicionais, grupo 1 | Concluída | Confirmada |
| Adicionais, grupo 2 | Concluída | Pendente |
| Versão num só ficheiro | Concluída | Pendente |
| Versão 2.0 | Concluída | Confirmada com servidor; o ficheiro único está pendente |
| Documentação final | Concluída, exceto as capturas do autor | Pendente |

Os passos e o grupo 1 foram confirmados pelo autor à medida que foram feitos, com as interfaces anteriores à versão 2.0.

As capturas de ecrã e os registos dos testes estão em [evidencias](../evidencias/README.md).

## Etapa 0 — Preparação do ambiente (2026-12-18)

### Ambiente

| Componente | Resultado |
|---|---|
| Node.js | 26.14.0 |
| npm | 11.21.3 |
| PowerShell | 7.6.11 |
| Git | 2.56.1 (instalado depois da verificação inicial) |
| Google Chrome / Microsoft Edge | 159 / 159 |
| Webcam externa (a usar no projeto) | "USB Camera" (USB 0C45:636B), reconhecida pelo Windows sem erros |
| Webcam do portátil | "USB2.0 HD UVC WebCam" (USB 322E:2103), reconhecida pelo Windows sem erros |
| Permissão de câmara no Windows | Autorizada, incluindo aplicações de ambiente de trabalho |

### Comandos executados

```powershell
npm install express helmet
npm test
npm audit
```

### Ficheiros criados

`package.json`, `package-lock.json`, `server.js`, `server/app.js`, `tests/servidor.test.js`, `.env.example`, `.gitignore`, `README.md` e este registo.

### Decisões

- **`server/app.js` separado de `server.js`**: permite testar a aplicação numa porta livre, sem ocupar a 3000.
- **Servidor limitado a `127.0.0.1`**: não fica acessível a partir da rede local.
- **Variáveis de ambiente lidas pelo próprio Node.js** (`--env-file-if-exists`): evita a dependência `dotenv`.

### Controlos de segurança

- Cabeçalhos HTTP com Helmet, incluindo Content-Security-Policy.
- Permissions-Policy: câmara só para esta origem; microfone e localização bloqueados.
- Só a pasta `public/` é servida ao browser.
- `.env` excluído do Git.

### Testes

| Teste | Estado | Resultado |
|---|---|---|
| Testes automáticos do servidor (3) | Executado | 3 aprovados |
| Arranque na porta 3000 e `GET /api/estado` | Executado | 200, `{"estado":"ok"}` |
| `npm audit` | Executado | 0 vulnerabilidades |
| Imagem real da webcam externa | Executado pelo autor | Imagem visível no Windows |
| Abertura de `/api/estado` no browser | Executado pelo autor | `{"estado":"ok"}` |

### Problemas e limitações

- O Git não estava instalado na verificação inicial. Resolvido: versão 2.56.1 reconhecida no terminal, com os 3 testes e o `npm audit` repetidos sem falhas. Falta definir `user.name` e `user.email` antes do primeiro commit.
- A resolução real da webcam externa ficou confirmada no Passo 7: 1920 × 1080.
- Existem duas webcams e o browser pode escolher a do portátil. A seleção da câmara, prevista como funcionalidade adicional, passa para o Passo 3.
- O Gemini 2.0 Flash, indicado no documento académico, não consta do catálogo da OpenRouter consultado nesta data. O substituto será escolhido no Passo 8.1.

## Passo 1 — Estrutura HTML (2026-12-18)

### Ficheiros

- Criados: `public/visao.html`, `public/css/style.css`, `public/assets/icons/favicon.svg`.
- Alterados: `server/app.js` (o endereço `/` passa a abrir `visao.html`) e `tests/servidor.test.js` (novo teste da página).

### Decisões

- **Vídeo e canvas na mesma área, ambos com `object-fit: contain`**: se tiverem a mesma resolução interna, as caixas coincidem com a imagem.
- **Controlos desativados**: cada um é ativado no passo em que a função é implementada.
- **CSS mínimo**: o visual completo fica para o Passo 7.

### Testes

| Teste | Estado | Resultado |
|---|---|---|
| Testes automáticos do servidor (4) | Executado | 4 aprovados |
| Posição do canvas sobre o vídeo, a 1280 e 390 px de largura (Chrome sem janela) | Executado | Posição e dimensões iguais |
| Deslocamento horizontal e `id` repetidos | Executado | Nenhum |
| Erros na consola do browser | Executado | Nenhum |
| Validação visual no computador do autor | Executado pelo autor | Confirmada |
| Alinhamento das caixas com imagem real | Executado pelo autor, no Passo 4 | Confirmado |

## Passo 2 — TensorFlow.js e COCO-SSD (2026-12-18)

### Comandos executados

```powershell
npm install @tensorflow/tfjs@4.22.0 @tensorflow-models/coco-ssd@2.2.3
npm test
npm audit
```

### Ficheiros

- Criados: `public/js/app.js`, `public/js/detection.js` e `public/models/ssdlite_mobilenet_v2/` (modelo, cerca de 18 MB, obtido de `storage.googleapis.com/tfjs-models`).
- Alterados: `public/visao.html`, `server/app.js`, `tests/servidor.test.js`, `package.json` e `package-lock.json`.

### Decisões

- **Bibliotecas e modelo servidos localmente**: não há pedidos a servidores externos e a Content-Security-Policy mantém-se restrita à própria origem.
- **Variante `lite_mobilenet_v2`**: a mais leve das três (18 MB, contra 27 e 67 MB), adequada a tempo real.
- **`tf.es2017.min.js`**: versão para browsers atuais, sem criação dinâmica de código, que a Content-Security-Policy bloquearia.
- **Só dois ficheiros de `node_modules`** são acessíveis a partir do browser.

### Testes

| Teste | Estado | Resultado |
|---|---|---|
| Testes automáticos do servidor (6) | Executado | 6 aprovados |
| `npm audit` | Executado | 0 vulnerabilidades |
| Carregamento do modelo (Chrome sem janela) | Executado | Pronto, motor WebGL, sem pedidos externos |
| Inferência com imagem preta | Executado | 0 objetos, sem tensores retidos na memória |
| Falha do modelo e botão "Tentar novamente" | Simulado (pedido bloqueado) | Mensagem de erro e recuperação corretas |
| Falha da biblioteca | Simulado (pedido bloqueado) | Mensagem de erro correta |
| Carregamento no browser do autor | Executado pelo autor | "Pronto (placa gráfica)" e ficheiros do modelo servidos de `localhost` |
| Deteção de objetos reais | Executado pelo autor, no Passo 4 | Confirmada |

### Limitações

- O modelo reconhece apenas 80 categorias e pode falhar com objetos pequenos, tapados ou com pouca luz.
- A versão mais recente do COCO-SSD é de 2023. Continua compatível com a versão atual do TensorFlow.js.

## Passo 3 — Ativação da webcam (2026-12-18)

### Ficheiros

- Criados: `public/js/camera.js` e `public/js/config.js`.
- Alterados: `public/js/app.js`, `public/visao.html` e `public/css/style.css`.

### Decisões

- **Câmara externa como preferida**, reconhecida pelo identificador USB `0c45:636b` em `config.js`. A escolha feita na lista fica guardada no browser e tem prioridade.
- **1920 × 1080 pedido como valor ideal**: se a câmara não o suportar, o browser usa a resolução mais próxima. A página mostra a resolução real.
- **Canvas com a resolução real do vídeo**, para as caixas coincidirem com a imagem.
- **Pedidos numerados**: se a câmara for desativada ou trocada durante o arranque, o pedido anterior é ignorado e o dispositivo libertado.

### Controlos de segurança e privacidade

- A câmara só é ativada por ação do utilizador e com autorização do browser. O microfone nunca é pedido.
- Ao desativar, todas as faixas de vídeo são terminadas e o dispositivo é libertado.

### Testes

| Teste | Estado | Resultado |
|---|---|---|
| Testes automáticos do servidor (6) | Executado | 6 aprovados |
| Ativar, trocar, desativar e recordar a câmara | Simulado (câmaras fictícias do Chrome) | Correto; só a câmara escolhida fica ativa |
| Primeira utilização, com nomes escondidos | Simulado | Troca para a câmara externa após a autorização |
| Cancelar durante o arranque | Simulado | Nenhuma câmara fica ativa |
| Câmara desligada do USB | Simulado | Mensagem correta e câmara desligada |
| Permissão recusada, sem câmara, câmara ocupada | Simulado | Mensagens corretas e recuperação |
| Webcam externa real | Executado pelo autor | Funcionamento confirmado; 1920 × 1080 |

### Limitações

- Na primeira utilização, o browser esconde os nomes das câmaras até haver autorização. A câmara do portátil pode ligar-se por instantes antes da troca para a externa.

## Passo 4 — Deteção de objetos (2026-12-18)

### Ficheiros

- Criados: `public/js/drawing.js`, `public/js/translations.js` e `tests/translations.test.js`.
- Alterados: `public/js/detection.js`, `public/js/app.js`, `public/js/config.js` e `public/visao.html`.

### Decisões

- **Botão "Detetar objetos"**: analisa uma imagem de cada vez. A análise contínua é feita no Passo 5.
- **Desenho separado em `drawing.js`**: a deteção não depende da forma como os resultados são apresentados.
- **Confiança mínima de 50%** e máximo de 20 objetos, definidos em `config.js`.
- **Espessura e texto ajustados à escala do ecrã**, para as caixas serem legíveis em qualquer resolução.
- **Resultados ultrapassados ignorados**: se a câmara for desligada ou trocada durante a análise, as caixas não são desenhadas.

### Controlos de segurança e privacidade

- A análise é feita no browser; nenhuma imagem é enviada ou guardada.
- Os nomes são inseridos com `textContent`, nunca como HTML.

### Testes

| Teste | Estado | Resultado |
|---|---|---|
| Testes automáticos (8), incluindo as 80 traduções | Executado | 8 aprovados |
| Deteção em duas fotografias de exemplo do COCO-SSD | Simulado (fotografias em vez da webcam) | 3 objetos (2 cães, 1 pessoa) e 6 objetos (4 papagaios, 2 pessoas) |
| Alinhamento das caixas a 1200 × 798 e 1920 × 1080, em janela larga e estreita | Simulado | Caixas sobre os objetos |
| Memória após 5 análises | Simulado | Sem tensores retidos |
| Desligar a câmara durante a análise | Simulado | Resultados limpos |
| Objetos reais com a webcam externa | Executado pelo autor | Funcionamento confirmado |

### Limitações

- As etiquetas podem sobrepor-se quando há objetos muito próximos.
- As caixas correspondem ao instante da análise. Se o objeto se mover, só são atualizadas na análise seguinte.
- O modelo pode omitir objetos ou identificá-los mal; a confiança é uma estimativa.

## Passo 5 — Deteção em tempo real (2026-12-18)

### Ficheiros

- Criados: `public/js/realtime.js` e `tests/realtime.test.js`.
- Alterados: `public/js/app.js` e `public/js/config.js`.

### Decisões

- **Início automático**: a análise começa quando a câmara e o modelo estão prontos.
- **Uma análise de cada vez**: um novo ciclo não começa sem o anterior terminar.
- **Máximo de 15 análises por segundo** (`FPS_MAXIMO`), para poupar processador, placa gráfica e bateria.
- **Análise em resolução total**: a redução da imagem só poupava cerca de 5 ms por análise (ver medição).
- **"Detetar objetos" passa a funcionar só em pausa**, porque a análise contínua o torna desnecessário no resto do tempo.
- **Ao pausar, as caixas são removidas**, porque deixariam de corresponder à imagem. A câmara continua ligada.
- **Em caso de erro, a análise fica em pausa**, para não repetir a falha continuamente.

### Medição do tempo de análise

Mediana de 20 análises por resolução, em Chrome sem janela, com Intel Iris Xe.

| Largura da imagem | Fotografia 1 | Fotografia 2 |
|---|---|---|
| 1920 px | 37,0 ms (6 objetos) | 33,9 ms (3 objetos) |
| 960 px | 32,2 ms (5 objetos) | 28,4 ms (3 objetos) |
| 640 px | 31,8 ms (5 objetos) | 27,1 ms (3 objetos) |
| 480 px | 31,2 ms (4 objetos) | 27,7 ms (3 objetos) |

### Testes

| Teste | Estado | Resultado |
|---|---|---|
| Testes automáticos (11), incluindo ritmo, sobreposição e paragem do ciclo | Executado | 11 aprovados |
| Análise contínua a 1920 × 1080 | Simulado (fotografia em vez da webcam) | 12,6 a 15,5 FPS, sem análises simultâneas |
| Memória durante 6 segundos de análise | Simulado | Número de tensores constante (262) |
| Pausar, analisar uma imagem e retomar | Simulado | Correto |
| Trocar, desativar e reativar a câmara | Simulado | O ciclo termina e recomeça corretamente |
| Falha durante a análise | Simulado | Pausa, mensagem de erro e recuperação |
| Fluidez com a webcam externa | Executado pelo autor | Funcionamento confirmado; 14,8 FPS a 1920 × 1080 |

### Limitações

- O indicador FPS conta análises por segundo, não os quadros do vídeo.
- Com o separador escondido, o browser suspende `requestAnimationFrame()` e a análise para até o separador voltar a estar visível. A câmara continua ligada.

## Passo 6 — Carregamento de imagens (2026-12-18)

### Ficheiros

- Criados: `public/js/image-upload.js` e `tests/image-upload.test.js`.
- Alterados: `public/js/app.js`, `public/js/config.js`, `public/visao.html` e `public/css/style.css`.

### Decisões

- **Imagem desenhada num canvas**: dispensa endereços `blob:`, por isso a Content-Security-Policy não precisou de ser alargada.
- **Abrir uma imagem desliga a câmara**, e ativar a câmara remove a imagem. Um ficheiro inválido não altera o que está a ser apresentado.
- **Imagens grandes reduzidas** para um máximo de 1920 píxeis de lado antes da análise.
- **Arrastar e largar** na área de visualização, um ficheiro de cada vez.

### Controlos de segurança e privacidade

- O formato é verificado pelos primeiros bytes do ficheiro, não pela extensão nem pelo tipo declarado.
- Tamanho máximo de 10 MB.
- O nome do ficheiro é apresentado como texto, nunca como HTML.
- A imagem é lida e analisada no browser, sem ser enviada nem guardada.

### Testes

| Teste | Estado | Resultado |
|---|---|---|
| Testes automáticos (14), incluindo formatos falsos e tamanho | Executado | 14 aprovados |
| JPEG, PNG e WebP de exemplo (Chrome sem janela) | Executado | Abertos e analisados; caixas alinhadas |
| Imagem de 4000 × 2660 | Executado | Reduzida para 1920 × 1277 e analisada |
| Fotografia com rotação EXIF | Executado | Apresentada na orientação correta |
| SVG disfarçado de JPEG, JPEG danificado e ficheiro acima de 10 MB | Executado | Recusados, com mensagem clara |
| Nome de ficheiro com código HTML | Executado | Apresentado como texto |
| Arrastar e largar, incluindo dois ficheiros | Simulado (evento gerado por código) | Correto |
| Alternar entre câmara e imagem | Simulado (câmara fictícia) | A câmara é libertada ao abrir a imagem |
| Repetição dos testes do Passo 5 | Simulado | Sem regressões |
| Imagens do autor e arrastar com o rato | Executado pelo autor | Funcionamento confirmado |

### Limitações

- A dimensão em píxeis só é conhecida depois de abrir a imagem. Um ficheiro pequeno mas com dimensões enormes pode ocupar muita memória no browser.
- Os formatos HEIC (iPhone), GIF e AVIF não são aceites.

## Passo 7 — Interface visual (2026-12-18)

### Ficheiros

- Alterados: `public/visao.html`, `public/css/style.css` e `public/js/app.js`.

### Decisões

- **Tema escuro** em azul-escuro e preto, com ciano para as ações e verde para os estados ativos. As cores estão definidas em variáveis no início de `style.css`.
- **Painel lateral de resultados** a partir de 960 px de largura; abaixo disso, os painéis ficam em coluna.
- **Novo indicador de confiança média** e barra de confiança por objeto.
- **Ícones SVG incluídos na página e tipo de letra do sistema**: sem bibliotecas nem pedidos externos.
- **Estados indicados por texto e cor**, para não dependerem só da cor.
- **A lógica de deteção não foi alterada**; em `app.js` mudou apenas a apresentação.

### Testes

| Teste | Estado | Resultado |
|---|---|---|
| Testes automáticos (14) | Executado | 14 aprovados |
| Larguras de 1440, 820 e 360 px (Chrome sem janela) | Executado | Sem deslocamento horizontal nem texto cortado |
| Contraste do texto, fora da área de vídeo | Executado | Todos os textos com pelo menos 4,5:1 |
| Altura dos botões e da lista | Executado | Pelo menos 44 px |
| Alinhamento do canvas com o vídeo | Executado | Posição e dimensões iguais |
| Repetição dos testes dos Passos 5 e 6 | Simulado | Sem regressões |
| Validação visual no computador do autor | Executado pelo autor | Confirmada |
| Telemóvel real | Pendente | O servidor só aceita ligações do próprio computador |

### Limitações

- No teste do autor, um monitor foi identificado como "Computador portátil" (78%), um exemplo de erro do modelo.
- Em ecrãs estreitos, as etiquetas de objetos próximos podem sobrepor-se. A lista de resultados mostra sempre todos os objetos.

## Passo 8 — Descrição da cena com IA (2026-12-18)

### Comandos executados

```powershell
npm install express-rate-limit@8.7.6
npm test
npm audit
```

### Ficheiros

- Criados: `server/openrouter.js`, `public/js/openrouter.js`, `tests/openrouter.test.js` e `.env` (local, excluído do Git).
- Alterados: `server.js`, `server/app.js`, `.env.example`, `public/visao.html`, `public/css/style.css`, `public/js/app.js`, `public/js/config.js`, `package.json` e `package-lock.json`.

### Decisões

- **Modelo `google/gemini-3.5-flash-lite`** em substituição do Gemini 2.0 Flash, que já não consta do catálogo da OpenRouter. É da mesma família, aceita imagens, custa 0,30 USD por milhão de tokens de entrada e 2,50 USD de saída, e não tinha data de fim anunciada na data da consulta. Pode ser trocado em `OPENROUTER_MODEL`.
- **Imagem enviada em JPEG, com 1280 píxeis de lado máximo e sem as caixas**, para reduzir custo e não influenciar a descrição.
- **Instruções ao modelo**: português de Portugal, posições relativas, contexto, separação entre observações e incertezas, e proibição de inventar ou identificar pessoas.
- **Mudar de imagem ou voltar a ativar a câmara cancela o pedido em curso** e remove a descrição anterior.

### Controlos de segurança e privacidade

- A chave API existe apenas no servidor, lida do ficheiro `.env`.
- A imagem só é enviada depois do clique no botão, com aviso visível junto dele.
- Pede-se à OpenRouter que use apenas fornecedores que não recolhem os dados (`data_collection: deny`).
- Máximo de 10 pedidos por minuto, imagem até 2 MB e limite de 45 segundos por pedido.
- Só são aceites imagens JPEG, verificadas pelo conteúdo. Não há autorização CORS para outros sites.
- A resposta da IA é apresentada como texto, nunca como HTML.
- Os registos do servidor não incluem a imagem nem a chave.

### Testes

| Teste | Estado | Resultado |
|---|---|---|
| Testes automáticos (22), dos quais 8 da descrição | Executado, com OpenRouter simulada | 22 aprovados |
| `npm audit` | Executado | 0 vulnerabilidades |
| Códigos 400, 401, 402, 403, 404, 429, 500, 502 e 503 | Simulado | Mensagens claras, sem detalhes internos |
| Envio, indicador, descrição, cópia e cancelamento no browser | Simulado | Correto; nenhum envio antes do clique |
| OpenRouter real com uma chave falsa | Executado | Erro 401 e mensagem correta |
| `.env` pedido pelo browser | Executado | 404 |
| Repetição dos testes dos Passos 5, 6 e 7 | Simulado | Sem regressões |
| Descrição real com a chave do autor | Executado pelo autor | Funcionamento confirmado |

### Limitações e RGPD

- A descrição pode conter erros ou omissões.
- Ao pedir a descrição, a imagem sai do computador e pode ser tratada fora da União Europeia. Imagens com pessoas identificáveis são dados pessoais e exigem uma base legal, como o consentimento.
- `data_collection: deny` depende das políticas declaradas pelos fornecedores; não é uma garantia técnica.

## Passo 9 — Testes e refinamentos (2026-12-18)

### Ficheiros

- Criados: `public/js/alerts.js`, `public/js/colors.js`, `public/js/consent.js` e `tests/alerts.test.js`.
- Alterados: `public/visao.html`, `public/css/style.css`, `public/js/app.js`, `public/js/drawing.js` e `public/js/translations.js`.

### Refinamentos

- **Cores por categoria**: cada uma das 80 categorias tem uma cor fixa, igual na caixa e na lista.
- **Confiança mínima superior a 50%**: já era aplicada desde o Passo 4; passou a ser indicada na página.
- **Alerta sonoro**: o utilizador escolhe os objetos, o volume e se o alerta está ativo. Toca quando o objeto surge e só volta a tocar depois de ele desaparecer durante 2 segundos. O som é gerado pela Web Audio API, sem ficheiros.
- **Consentimento para a webcam**: pedido antes da primeira ativação, com a finalidade, o destino das imagens e os direitos do utilizador. Pode ser recusado ou retirado.

### Controlos de segurança e privacidade

- Sem consentimento, a câmara não chega a ser pedida ao browser.
- Retirar o consentimento desliga a câmara de imediato.
- O consentimento (data e versão do texto), a câmara escolhida e as definições do alerta ficam só no browser. Não são guardadas imagens nem deteções.

### Testes previstos no documento académico

| Teste | Nos testes automáticos e no Chrome sem janela | No computador do autor |
|---|---|---|
| Abrir a página e carregar o modelo | Executado, correto | Confirmado |
| Ativar a webcam e autorizar o acesso | Simulado (câmaras fictícias), correto | Confirmado |
| Detetar objetos em tempo real | Simulado (fotografia em vez da webcam), correto | Confirmado, 14,8 FPS |
| Carregar imagens | Executado, correto | Confirmado |
| Descrever a cena com IA | Simulado (OpenRouter simulada), correto | Confirmado |
| Cores por categoria | Executado, 80 cores diferentes | Confirmado |
| Confiança superior a 50% | Executado, correto | Confirmado |
| Alerta sonoro | Simulado, 1 som por aparecimento | Confirmado |
| Aceitar, recusar e retirar o consentimento | Simulado, correto | Confirmado |

Outros resultados: 25 testes automáticos aprovados, `npm audit` com 0 vulnerabilidades e testes dos Passos 5 a 8 repetidos sem regressões.

### Problemas encontrados e soluções

- O browser bloqueia o som até haver um clique ou uma tecla. Os alertas bloqueados podiam acumular-se e tocar todos juntos; passou a ficar no máximo um em espera.

### Limitações

- Com 80 categorias, algumas cores são parecidas. O nome do objeto aparece sempre junto da caixa.
- O alerta depende da deteção: um objeto não reconhecido não gera som, e um erro do modelo pode gerar um alerta falso. Não deve ser usado como sistema de segurança.
- O consentimento de quem usa a página não abrange outras pessoas que apareçam na imagem.

## Adicionais, grupo 1 — Filtros, histórico e exportação (2026-12-18)

### Ficheiros

- Criados: `public/js/filters.js`, `public/js/results.js`, `public/js/history.js`, `public/js/export.js`, `public/js/dialog.js` e os testes `detection`, `filters`, `results`, `history` e `export` em `tests/`.
- Alterados: `public/visao.html`, `public/css/style.css`, `public/js/app.js`, `public/js/detection.js`, `public/js/config.js`, `public/js/consent.js`, `public/js/alerts.js`, `package.json` e `package-lock.json`.

### Comandos executados

```powershell
npm install --save-exact --ignore-scripts @tensorflow-models/coco-ssd@2.2.3
npm test
npm audit
```

### Funcionalidades

- **Confiança mínima** de 0 a 100%, em passos de 5. O valor inicial continua a ser 50%.
- **Seleção de categorias**, com procura sem acentos.
- **Contagem por categoria** na lista de resultados.
- **Histórico local** com data, hora, objeto, confiança máxima, quantidade máxima, duração e origem (câmara ou imagem). Pode ser desligado ou apagado.
- **Exportação** em CSV e JSON, criada no próprio browser.

### Decisões

- **Filtros aplicados depois da deteção**: o modelo devolve até 100 candidatos e os filtros escolhem os que aparecem. Mudar um filtro atualiza logo a página, sem nova análise.
- **Alertas e histórico só usam filtros com o ajuste terminado** (500 ms sem alterações), para os valores intermédios não gerarem registos nem sons.
- **Com uma imagem ou a câmara em pausa, o histórico acompanha os filtros**: o novo resultado substitui o anterior e mantém a hora da análise. Assim, os registos dessa análise coincidem com o que é apresentado e com o que é exportado.
- **Um registo por presença, e não por análise**: a 15 análises por segundo, um registo por análise daria 900 por minuto para cada objeto. O registo termina quando o objeto desaparece durante 2 segundos.
- **Com a câmara, um objeto só é registado à terceira análise**, para ignorar erros momentâneos do modelo.
- **CSV com ponto e vírgula, CRLF e marca UTF-8 (BOM)**, para abrir em colunas e com acentos no Excel em português. No JSON, as datas estão em UTC (ISO 8601).

### Controlos de segurança e privacidade

- O histórico fica só no browser (`localStorage`), com um máximo de 500 registos. Não inclui imagens nem nomes de ficheiros.
- O texto do consentimento passou a referir o histórico. Por isso, o consentimento volta a ser pedido.
- Retirar o consentimento desliga a câmara e apaga os registos feitos com ela.
- Os filtros e o histórico guardados são validados ao ler: valores adulterados são ignorados e nunca são apresentados como HTML.
- O CSV só contém nomes de listas conhecidas, datas e números, o que impede a injeção de fórmulas.
- A versão da biblioteca COCO-SSD está fixada em 2.2.3, porque a deteção usa funções internas dela.

### Testes

| Teste | Estado | Resultado |
|---|---|---|
| Testes automáticos (42), dos quais 17 novos | Executado | 42 aprovados |
| `npm audit` | Executado | 0 vulnerabilidades |
| Comparação com a biblioteca a 50%, em 2 fotografias | Executado | Resultados iguais |
| Filtros, contagem, histórico, exportação e consentimento no Chrome sem janela (46 verificações) | Simulado (fotografia em vez da webcam) | Todas corretas |
| Histórico apagado noutro separador | Simulado (segunda página na mesma janela) | Apagado também no primeiro |
| CSV exportado, aberto no Excel 16 deste computador | Executado | 6 colunas, acentos corretos e datas reconhecidas |
| Ritmo a 1920 × 1080, com a deteção anterior e com a nova | Simulado (fotografia em vez da webcam) | 14,8 FPS e 14,7 a 15 FPS |
| O mesmo, com o computador mais carregado | Simulado (fotografia em vez da webcam) | 10,6 a 11,3 FPS e 10,5 a 11,9 FPS: a descida não depende da versão |
| Disposição a 1440, 820 e 360 píxeis | Executado | Sem deslocamento horizontal; contraste e áreas de toque adequados |
| Repetição dos testes dos Passos 5 a 9 | Simulado | Sem regressões |
| Filtros, histórico e exportação com a webcam externa | Executado pelo autor | Funcionamento confirmado |

### Problemas encontrados e soluções

- **A biblioteca usa um só valor para a confiança mínima e para a sobreposição entre caixas.** Com a confiança a 5%, uma pessoa detetada com 61% desaparecia do resultado. A seleção das caixas passou a ser feita em `detection.js`, com a sobreposição fixa em 50%.
- **A primeira versão dessa alteração baixou o ritmo de 15 para 13,7 FPS**, por ler os resultados da placa gráfica de forma assíncrona. Com a leitura direta, o ritmo voltou ao valor anterior.
- **Com uma imagem aberta ou em pausa, mudar um filtro repetia o alerta e criava registos a mais.** A análise contínua e a análise única passaram a ser registadas de forma diferente, e só uma análise pode dar alerta.

### Limitações

- Valores baixos de confiança mostram mais objetos errados ou repetidos. São apresentados no máximo 20.
- O histórico depende do browser: perde-se ao limpar os dados do site e não passa para outro browser.
- Com a página aberta em duas janelas a analisar em simultâneo, a duração de alguns registos pode ficar incompleta.
- Um CSV não guarda a largura das colunas: no Excel, as datas podem aparecer como `########` até se alargar a coluna.
- O registo da categoria "Pessoa" com data e hora pode ser um dado pessoal, se for possível saber de quem se trata. Nesse caso aplicam-se as regras do RGPD, incluindo aos ficheiros exportados.

## Adicionais, grupo 2 — Idioma, captura, alertas visuais, monitorização e desempenho (2026-12-18)

### Ficheiros

- Criados em `public/js/`: `i18n.js`, `texts-en.js`, `monitoring.js`, `metrics.js` e `fullscreen.js`. Testes novos: `i18n` e `monitoring`.
- Alterados: `public/visao.html`, `public/css/style.css`, `server/app.js`, `server/openrouter.js` e a maioria dos módulos de `public/js/`, para os textos passarem a existir nos dois idiomas.
- Sem dependências novas.

### Funcionalidades

- **Português e inglês**: a mudança é imediata e a escolha fica guardada. Abrange textos, mensagens de erro, datas, números, nomes dos objetos, cabeçalhos do CSV e a descrição pedida à IA.
- **Guardar imagem**: cria um PNG com as caixas, na resolução da análise.
- **Ecrã inteiro** da área de visualização.
- **Limpar resultados**, com uma imagem aberta ou com a análise em pausa.
- **Alerta visual**: aviso e moldura na imagem durante 4 segundos, independente do alerta sonoro.
- **Monitorização**: avisa quando um objeto vigiado surge ou desaparece, durante 15, 30, 60 ou 120 minutos.
- **Indicadores de desempenho**: tempo por análise, análises feitas, memória do modelo e tempo de arranque.

### Decisões

- **O texto em português é a chave da tradução.** O código continua legível e só existe um ficheiro por idioma acrescentado. Um teste automático confirma que nenhum texto ficou por traduzir.
- **A monitorização usa os objetos vigiados do painel de alertas**, para haver uma só lista.
- **O ecrã é mantido ligado durante a monitorização** (Screen Wake Lock API), porque o browser suspende a análise quando a página deixa de estar visível.
- **O aviso visual não pisca**, para não prejudicar pessoas com epilepsia fotossensível.
- **O CSV mantém o ponto e vírgula em inglês, e o JSON mantém as mesmas chaves nos dois idiomas**, para os ficheiros terem sempre a mesma estrutura.

### Alterações a funcionalidades já validadas

| Alteração | Justificação |
|---|---|
| Alertas, Monitorização e Desempenho ficam numa linha própria, abaixo da descrição | Com sete painéis na coluna lateral, a página tinha 2705 píxeis de altura e a tabela do histórico ficava quase vazia. Passou a cerca de 2140 |
| A ausência de um objeto conta a partir da primeira análise em que não é visto | Antes, uma interrupção da análise, como um separador escondido, contava como ausência e repetia o alerta |
| O último alerta indica se o objeto surgiu ou desapareceu | A monitorização avisa das duas situações |
| Os FPS usam a vírgula decimal em português e o ponto em inglês | Coerência com o idioma escolhido |
| O consentimento volta a ser pedido | O texto mudou: passou a referir a função "Guardar imagem" |

### Controlos de segurança e privacidade

- A monitorização só começa com a câmara ligada, com pelo menos um objeto vigiado que não seja "Pessoa" e depois de o utilizador declarar que tem autorização. A declaração é pedida de cada vez.
- Neste modo, as pessoas nunca são assinaladas nem registadas.
- A monitorização termina sozinha ao fim do tempo, em pausa, ao desligar ou trocar a câmara, ao abrir uma imagem ou sem objetos para vigiar. Um selo na imagem mostra que está ativa e quanto tempo falta.
- A imagem só é guardada quando se clica no botão. O ficheiro é criado no browser e não passa pelo servidor.
- Retirar o consentimento apaga também os registos da monitorização.
- O idioma pedido à IA é validado no servidor: só "pt" e "en" são aceites, e nenhum outro valor chega ao modelo.
- **Content-Security-Policy mais restrita**: só são aceites ficheiros desta origem. Os valores predefinidos do Helmet ainda permitiam estilos no HTML e tipos de letra de outros sites.
- **Verificação do cabeçalho `Host`**: o servidor recusa, com o código 403, pedidos dirigidos a outro nome que não `localhost` ou `127.0.0.1`. Impede que um site use um domínio a apontar para este computador (*DNS rebinding*) para gastar a chave API.

### Testes

| Teste | Estado | Resultado |
|---|---|---|
| Testes automáticos (50), dos quais 8 novos | Executado | 50 aprovados |
| `npm audit` | Executado | 0 vulnerabilidades |
| Idioma, captura, ecrã inteiro, limpeza e indicadores no Chrome sem janela (31 verificações) | Simulado (fotografia em vez da webcam) | Todas corretas |
| Alerta visual e monitorização (36 verificações) | Simulado (câmara fictícia que muda de cena) | Todas corretas |
| Posição dos avisos sobre a imagem, a 1440, 960 e 360 píxeis (14 verificações) | Simulado | Todas corretas |
| Descrição com IA nos dois idiomas (7 verificações) | Simulado (OpenRouter simulada) | Todas corretas |
| Disposição nos dois idiomas, a 1440, 1000, 820 e 360 píxeis | Executado | Sem deslocamento horizontal nem texto cortado; contraste de pelo menos 4,5:1; botões com pelo menos 44 píxeis |
| Pedidos de rede de uma sessão completa | Executado | 32 pedidos, todos para `localhost` |
| Repetição dos testes dos Passos 5 a 9 e do grupo 1 | Simulado | Sem regressões |
| Ritmo a 1920 × 1080 com a versão final | Simulado (fotografia em vez da webcam) | 14,8 a 15,3 FPS e número de tensores constante (262) |
| Funcionalidades do grupo 2 com a webcam externa | Pendente | Por validar pelo autor |

Num perfil do Chrome, o código do projeto ocupou 2% do tempo de cada análise. O resto pertence ao TensorFlow.js e à leitura dos resultados da placa gráfica.

### Problemas encontrados e soluções

- **O selo da monitorização tapava a etiqueta de um objeto** no canto superior esquerdo. Os avisos passaram para baixo, porque as etiquetas aparecem por cima das caixas.
- **Um alerta com muitos objetos tapava a imagem num ecrã estreito.** O aviso ocupa agora duas linhas, no máximo. O texto completo aparece no painel de alertas.
- **Terminar a monitorização repetia o alerta dos objetos à vista.** Os alertas passaram a recomeçar só no início deste modo.
- **O ecrã inteiro falhava no teste automático.** A causa era o próprio teste: no Chrome sem janela, a página tem de ser trazida para a frente.

### Limitações

- A monitorização para enquanto a página estiver escondida e não deve ser usada como sistema de segurança.
- O texto da IA fica no idioma em que foi pedido.
- Com a câmara em direto, a imagem guardada pode ser ligeiramente mais recente do que as caixas.
- Em inglês, os textos em português podem ver-se por um instante ao abrir a página.
- O primeiro arranque num browser demorou 10 a 13 segundos nos testes, porque a placa gráfica tem de preparar o modelo. Os seguintes demoraram 1 a 2 segundos.
- O ritmo depende da carga da placa gráfica: com outras janelas do Chrome a usá-la, desceu para 10 a 13,6 FPS.

## Documentação final (2026-12-18)

### Ficheiros

- `docs/relatorio-tecnico.docx` e `docs/relatorio-tecnico.pdf`: relatório técnico.
- `README.md`: apresentação do projeto para o GitHub.
- `evidencias/`: capturas automáticas da versão final, resultados dos testes e lista das capturas por recolher.
- `public/models/ssdlite_mobilenet_v2/LICENSE`: licença do modelo, distribuída com os ficheiros.
- `package.json`: versão 1.0.0 e licença MIT.
- `LICENSE`: licença MIT, para o código do projeto.
- `.gitattributes`: impede o Git de alterar os fins de linha e os ficheiros do modelo.
- `.gitignore`: exclui também a pasta `.vscode` e os ficheiros temporários do Word.

### Testes

| Teste | Estado | Resultado |
|---|---|---|
| Instalação numa cópia só com os ficheiros a publicar (`npm ci`, testes e arranque) | Executado | 50 testes aprovados e aplicação a responder |
| Procura de chaves, endereços de e-mail e caminhos pessoais nos ficheiros de texto a publicar | Executado | Nada encontrado |
| Excertos de código do relatório comparados com o código do projeto | Executado | Iguais; só foi acrescentada uma quebra de linha |
| Ligações do README, das evidências e do relatório | Executado | Todas disponíveis |
| Ensaio da publicação numa pasta temporária: commit, envio e clonagem, com a conversão de fins de linha do Windows ativa | Executado | Clone igual ao original; 50 testes aprovados e aplicação a responder |

## Versão num só ficheiro (2026-12-19)

### Objetivo

Entregar o projeto ao instrutor num único ficheiro, que ele possa abrir e avaliar no seu computador sem instalar nada.

### Ficheiros

- Criados em `single-file/`: `build.js`, que cria o ficheiro, e as partes que só existem nesta versão (`main.js`, `environment.js`, `storage.js`, `guide.html`, `key-fields.html`, `sample-button.html`, `style.css` e `example.jpg`).
- Criados: `shared/openrouter.js` (pedido à OpenRouter), `public/js/environment.js` (o que depende do servidor) e `tests/single-file.test.js`.
- Alterados: `server/openrouter.js`, `public/visao.html`, `public/css/style.css`, oito módulos de `public/js/`, três testes, `package.json` (versão 1.1.0) e `.gitignore`.
- Gerado, fora do Git: `entrega/visao.html`, com 11,5 MB.

### Comandos

```powershell
npm install --save-dev rollup
npm run build
npm test
npm audit
```

### Funcionalidades

- **Um só ficheiro HTML** com a aplicação, as bibliotecas e o modelo. Abre com um duplo clique, sem servidor nem Internet.
- **Guia de avaliação** no topo da página: como testar cada passo do enunciado, os nomes a procurar no código e as diferenças em relação ao enunciado.
- **Botão "Usar imagem de exemplo"**, para avaliar a deteção sem webcam.
- **Campos para a chave e o modelo da OpenRouter**, como no Passo 8.1 do enunciado.

### Decisões

- **As duas versões usam o mesmo código.** Só `environment.js`, que reúne o que depende do servidor, é trocado ao criar o ficheiro. O pedido à OpenRouter passou para `shared/`, para ser igual nas duas.
- **Os módulos são juntos pelo Rollup**, porque uma página local não pode importar outros ficheiros. O código não é comprimido e mantém os comentários e o nome do ficheiro de origem de cada parte, para poder ser avaliado.
- **O modelo é entregue ao TensorFlow.js já em memória**, com os pesos em 16 bits. Equivale à opção `--quantize_float16` do conversor oficial. Os pesos passaram de 18 para 9 MB, ou 7,8 MB comprimidos.
- **A chave é escrita na página por quem avalia.** Um ficheiro entregue a outra pessoa não pode conter a chave do autor, porque qualquer pessoa a podia ler.
- **O ficheiro chama-se `visao.html`**, o nome usado no Passo 9 do enunciado.

### Alterações a funcionalidades já validadas

| Alteração | Justificação |
|---|---|
| Quatro luminosidades nas cores das categorias, em vez de três | "Copo ou chávena" e "Televisão ou monitor" tinham quase a mesma cor. Os pares de categorias difíceis de distinguir passaram de 99 para 22, em 3160 |
| As etiquetas são desenhadas depois de todas as caixas | As linhas de umas caixas riscavam as etiquetas de outras |
| A altura da imagem é limitada em janelas baixas | Num portátil de 1366 × 768, os botões ficavam fora da parte visível. A 1920 × 1080, nada muda |
| A placa gráfica compila os programas do modelo em paralelo, antes da primeira análise | Na primeira abertura, a página ficava parada durante 7 a 14 segundos |
| O modelo é lido para a memória antes de ser carregado | A compilação em paralelo carrega-o duas vezes, e os ficheiros seriam pedidos duas vezes |
| Se a OpenRouter parar a meio da resposta, a mensagem indica que o tempo se esgotou | Antes, indicava que o modelo não tinha devolvido uma descrição |
| Se a aplicação não arrancar em 3 segundos, aparece um aviso com o que fazer | Sem JavaScript, ou com a página aberta sem servidor, nada explicava a falha |

### Controlos de segurança e privacidade

- **Content-Security-Policy com hashes**: só o código original é executado. Se o ficheiro for alterado, o browser bloqueia-o. A página só pode contactar a OpenRouter, e apenas depois do clique.
- **A chave existe apenas no campo da página**, até esta ser fechada. Não vai para o armazenamento do browser, para o endereço nem para a consola.
- **Um teste automático** confirma que o ficheiro não contém chaves, endereços de e-mail nem caminhos do disco.
- O consentimento, a deteção local e a ausência de gravação de imagens são iguais aos da versão com servidor.

### Testes

O ficheiro único foi ensaiado no Chrome e no Edge, com as mesmas 75 verificações em cada um. A cópia ensaiada tinha a marca que o Windows põe nos ficheiros vindos da Internet, como a que o instrutor vai receber.

| Teste | Estado | Resultado |
|---|---|---|
| Testes automáticos (57), dos quais 7 novos | Executado | 57 aprovados |
| `npm audit` | Executado | 0 vulnerabilidades |
| Percurso do instrutor: abrir, analisar a imagem de exemplo e usar a câmara (9 verificações em cada browser) | Simulado (fotografia em vez da webcam) | Todas corretas, sem nenhum pedido à rede |
| Descrição com IA: chave, modelo, idioma, erros, cancelamento e falta de Internet (31 em cada browser) | Simulado (OpenRouter simulada) | Todas corretas |
| Pedido à OpenRouter verdadeira com uma chave inventada | Executado | Erro 401, com a mensagem prevista |
| Transferências, dados mantidos entre aberturas e armazenamento bloqueado (21 em cada browser) | Simulado (fotografia em vez da webcam) | Todas corretas |
| Sem JavaScript, código alterado, sem placa gráfica, sem câmara e câmara recusada (13 em cada browser) | Simulado (opções do browser) | Todas corretas |
| As mesmas 22 fotografias nas duas versões (1 em cada browser) | Executado | Os mesmos 47 objetos acima de 50%; a confiança mudou 1 ponto, no máximo |
| Arranque do modelo num browser que nunca abriu a página | Executado | 2,8 a 2,9 s. Sem a compilação em paralelo, 12,8 a 14,4 s |
| Arranques seguintes | Executado | 0,9 a 1,3 s |
| Ritmo a 1280 × 720 | Simulado (fotografia em vez da webcam) | 14,6 a 15,5 FPS |
| Ritmo a 1920 × 1080, nas duas versões | Simulado (fotografia em vez da webcam) | 14,3 a 15,5 FPS e número de tensores constante (262) |
| Repetição das funções da versão com servidor (20 verificações) | Simulado (webcam e OpenRouter simuladas) | Sem regressões |
| Ficheiro aberto com um duplo clique, com a webcam externa | Pendente | Por validar pelo autor |
| Descrição real com IA no ficheiro único | Pendente | Por validar pelo autor, com a sua chave |

O pormenor dos ensaios está em [ficheiro-unico.txt](../evidencias/ficheiro-unico.txt).

### Problemas encontrados e soluções

- **Uma página aberta do disco não pode ler outros ficheiros.** O código, as bibliotecas, o modelo e a fotografia ficaram dentro da própria página.
- **A primeira abertura parava a página durante vários segundos**, também na versão com servidor. A causa era a compilação, um a um, de cerca de 260 programas da placa gráfica. O TensorFlow.js tem uma opção para os compilar em paralelo, ainda experimental. Se falhar, o modelo é carregado da forma habitual.
- **Os primeiros tempos medidos estavam errados**, porque tinham ficado abertos browsers de ensaios anteriores. Foram fechados e todas as medições foram repetidas.

### Limitações

- Não foi testado no Firefox nem no Safari.
- O Chrome e o Edge partilham os dados guardados entre todas as páginas abertas do disco. O histórico pode ser lido por outra página local.
- Sem servidor, não há limite de pedidos por minuto. Para avaliar a descrição com IA, convém usar uma chave própria com limite de gastos.
- Para mudar o código, é preciso alterar o projeto e repetir `npm run build`.

## Versão 2.0 (2026-12-20)

### Objetivo

Aplicar as sete melhorias que o autor escolheu, entre treze propostas. O trabalho foi feito numa pasta nova, e a versão 1.1.0 ficou como estava, pronta a entregar.

### Ficheiros

- Criados em `public/js/`: `boxes.js`, `tracking.js`, `families.js`, `tabs.js`, `privacy.js`, `decision.js`, `timeline.js`, `report.js` e `description.js`.
- Criados: `public/assets/example.jpg`, `single-file/guide-tab.html`, `single-file/guide-panel.html` e sete ficheiros de testes (`decision`, `drawing`, `families`, `privacy`, `tabs`, `timeline` e `tracking`).
- Alterados: `public/visao.html`, `public/css/style.css`, onze módulos de `public/js/`, cinco ficheiros de `single-file/`, três testes, `package.json` (versão 2.0.0) e a documentação.
- Retirados de `single-file/`: `example.jpg`, `guide.html` e `sample-button.html`.
- O servidor (`server.js`, `server/` e `shared/`) é igual ao da versão 1.1. Sem dependências novas.

### Comandos

```powershell
npm ci
npm test
npm run build
npm audit
```

### Funcionalidades

- **Imagem em destaque**: ocupa quase toda a janela, com os comandos por cima, como numa videochamada. Os resultados e as restantes funções são separadores, ao lado.
- **Caixas que acompanham o objeto**: deslizam entre duas análises, em vez de saltarem. Só são desenhados os cantos, e cada etiqueta tem o ícone da família do objeto.
- **Ecrã de entrada**: três escolhas (câmara, imagem ou exemplo) e o estado do modelo no mesmo sítio.
- **Modo privacidade**: tapa com um mosaico as pessoas que o modelo encontra, no ecrã, nas capturas, no relatório e na imagem enviada à IA.
- **Como o modelo decide**: o caminho desde as 1917 caixas propostas até ao resultado, com a confiança ajustável.
- **Linha do tempo**: quando e durante quanto tempo cada objeto esteve à vista.
- **Relatório em PDF**: uma folha com a imagem, os objetos, a linha do tempo e a descrição.

### Decisões

- **O modelo, as suas opções e o limite de 15 análises por segundo são os mesmos.** Em 22 fotografias, as versões 1.1 e 2.0 encontraram os mesmos 386 objetos, a partir de 5% de confiança.
- **A caixa demora uma análise a chegar à posição nova**, por isso vai um instante atrás do objeto. Prever o movimento evitava o atraso, mas um erro poria a caixa onde o objeto nunca esteve.
- **As caixas são desenhadas na escala do ecrã**, e não na da câmara, para o texto ter o mesmo tamanho em todas as resoluções.
- **No modo privacidade, o vídeo em direto nunca aparece.** Uma pessoa chegaria ao ecrã antes de o modelo a encontrar. Só são mostradas imagens já analisadas e tapadas.
- **Uma pessoa é tapada a partir de 20% de confiança**, e não dos 50% dos resultados, porque tapar a mais não expõe ninguém. O valor foi escolhido com 28 fotografias: a 30%, uma pessoa em primeiro plano ficava à vista; a 10%, era tapada quase toda a imagem.
- **O mosaico tem 10 quadrados no lado menor da imagem.** Foram comparados 9, 12 e 16. Com mais quadrados, um rosto perto da câmara podia ser reconhecido.
- **O separador Decisão usa a resposta completa do modelo**, sem o correr outra vez. As contas só são feitas com o separador aberto.
- **A linha do tempo é feita com os registos do histórico.** Não são guardados dados novos.
- **O relatório é criado pela janela de impressão do browser**, que também o guarda em PDF. Assim não é preciso mais uma biblioteca.

### Alterações a funcionalidades já validadas

| Alteração | Justificação |
|---|---|
| Os painéis passaram a separadores, ao lado da imagem | Numa janela de 1366 × 700, a página da versão 1.1 tinha 2111 píxeis de altura, e era preciso percorrê-la para ver os painéis. Agora cabe na janela |
| Os botões ficaram numa barra por cima da imagem, com um nome curto | A imagem pode ocupar o espaço todo. O nome completo aparece com o rato ou com o teclado e é lido pelos leitores de ecrã |
| Só são desenhados os cantos das caixas | Tapam menos a imagem |
| As etiquetas desviam-se umas das outras e dos comandos | Na versão 1.1 podiam sobrepor-se |
| Uma imagem pequena é ampliada para 960 píxeis ao ser guardada | O texto das etiquetas não se conseguia ler |
| O histórico tem três colunas, em vez de seis | O separador é mais estreito do que o painel anterior. Mostra os mesmos dados, e os ficheiros exportados não mudaram |
| Os indicadores de desempenho estão no separador Decisão | Também explicam o trabalho do modelo |
| O consentimento volta a ser pedido | O texto passou a referir o relatório e o modo privacidade |
| A fotografia de exemplo é outra e existe nas duas versões | A nova mostra uma pessoa, cadeiras e uma planta. Permite experimentar o modo privacidade e o separador Decisão sem webcam |

### Controlos de segurança e privacidade

- **No modo privacidade, tudo o que sai da página usa a cópia tapada**: capturas, relatório e pedido à IA. As pessoas também deixam de contar nos resultados, nos alertas e no histórico.
- **Uma zona continua tapada durante 0,7 segundos** depois de o modelo deixar de ver a pessoa, porque uma falha numa só análise chegava para a mostrar.
- **Antes da primeira análise, a imagem não aparece** e não pode ser guardada, impressa nem enviada.
- **Ligar o modo privacidade apaga a descrição anterior**, que podia falar das pessoas agora tapadas.
- **A cópia da imagem usada no relatório é apagada** quando a janela de impressão se fecha.
- **A Content-Security-Policy não mudou**, e a página continua a não contactar outros endereços.

### Testes

Todas as verificações foram feitas na versão final, no Chrome e no Edge: 240 em cada um. A câmara e o serviço de IA foram simulados: a câmara, com fotografias repetidas em vídeo.

| Teste | Estado | Resultado |
|---|---|---|
| Testes automáticos (82), dos quais 25 novos | Executado | 82 aprovados |
| `npm audit` | Executado | 0 vulnerabilidades |
| Todos os comandos, com rato e teclado (39 em cada browser) | Simulado | Todas corretas |
| Ecrã de entrada, erros do modelo e arrastar ficheiros (15 em cada browser) | Simulado | Todas corretas |
| Mensagens de erro em sete tamanhos de janela (29 em cada browser) | Simulado | Todas corretas |
| Modo privacidade (23 em cada browser) | Simulado | Todas corretas. Em 28 fotografias, as 49 pessoas com mais de 50% de confiança ficaram tapadas |
| Decisão, linha do tempo e relatório (24 em cada browser) | Simulado | Todas corretas |
| Funções da versão 1.1, com servidor (24 em cada browser) | Simulado | Sem regressões |
| Contraste, tamanho dos comandos e sobreposições (6 em cada browser) | Simulado | Todas corretas |
| Versão num só ficheiro (80 em cada browser) | Simulado | Todas corretas |
| Disposição em dez larguras, de 320 a 1280 píxeis | Executado | Sem deslocamento horizontal |
| As mesmas 22 fotografias com servidor e num só ficheiro | Executado | Os mesmos 47 objetos acima de 50%; a confiança mudou 1 ponto, no máximo |
| Ritmo a 1920 × 1080, com servidor e num só ficheiro | Simulado | 14,6 a 15,5 FPS, mediana 14,8. Versão 1.1, medida na mesma altura: 14,8 a 15,5 FPS, mediana 14,8 |
| Ritmo no modo privacidade, a 1920 × 1080 | Simulado | 13,6 a 15,5 FPS, mediana 14,8 |
| Primeira abertura do ficheiro único e aberturas seguintes | Executado | 3,7 a 3,8 s e 0,9 a 1,2 s |
| Pedidos de rede de uma sessão | Executado | 44 pedidos, todos para `localhost` |
| Windows PowerShell 5.1 com os scripts sem assinatura bloqueados, usando `npm.cmd` | Executado | Instalação, 82 testes, criação do ficheiro único, `npm audit` e arranque sem erros |
| Versão 2.0 com servidor, no browser do autor e com a webcam externa | Executado | Confirmada pelo autor em 20/12/2026, a 1920 × 1080 e 14,8 FPS |
| Descrição real com IA, com servidor | Executado | Confirmada pelo autor em 20/12/2026, com o modelo `google/gemini-3.5-flash-lite` |
| Versão 2.0 num só ficheiro, com a webcam | Pendente | Por validar pelo autor |
| Descrição real com IA no ficheiro único | Pendente | Por validar pelo autor, com a sua chave |

O pormenor está em [versao-com-servidor.txt](../evidencias/versao-com-servidor.txt) e em [ficheiro-unico.txt](../evidencias/ficheiro-unico.txt).

Na fotografia de exemplo, o número de caixas acima da confiança mínima e o número de objetos que ficam, depois de juntar as repetidas, são: 13 e 5 a 50%; 17 e 5 a 40%; 20 e 5 a 30%; 27 e 6 a 20%; 63 e 15 a 10%.

### Problemas encontrados e soluções

- **Uma pessoa numa bicicleta ficava à vista no modo privacidade.** Entre caixas sobrepostas fica só a de maior confiança, e a escolhida era a da bicicleta. Passaram a ser tapadas todas as caixas em que pode estar uma pessoa.
- **Os selos e os avisos tapavam etiquetas**, em 19 de 38 situações medidas. As etiquetas passaram a desviar-se de tudo o que está por cima da imagem.
- **Num ecrã estreito, o aviso de um alerta tapava os comandos.** Passou a ficar acima deles.
- **O botão "Fechar aviso" não respondia no ecrã de entrada.** Uma camada invisível, por cima dele, recebia os cliques.
- **O foco do teclado perdia-se quando o botão usado desaparecia.** O browser retira o foco no instante em que o elemento é escondido. Agora passa para o botão equivalente.
- **Uma imagem guardada podia ter caixas que já não estavam na lista**, porque demoram um instante a desvanecer. A captura usa só o resultado da última análise.
- **O `npm start` foi bloqueado na primeira tentativa do autor**, no Windows PowerShell 5.1. O computador só aceita scripts assinados, e o `npm.ps1` não tem assinatura. Os ensaios não o mostraram, porque usaram o PowerShell 7 sem esse bloqueio. Com `npm.cmd` em vez de `npm`, os comandos funcionam sem alterar a proteção. O README e o relatório passaram a indicá-lo.
- **Alguns ensaios falharam por causa do próprio ensaio**, com vários browsers a correr ao mesmo tempo: usavam tempos fixos ou mediam um aviso que a aplicação já tinha escondido. Foram corrigidos e repetidos.

### Limitações

- O modo privacidade só tapa as pessoas que o modelo encontra. Nos ensaios, ficaram à vista mãos, partes do corpo sem o rosto e pessoas muito pequenas.
- Com esse modo, o vídeo é menos fluido: só aparecem as imagens analisadas, 15 por segundo, no máximo.
- Num movimento rápido, as caixas seguem o objeto com um pequeno atraso.
- A linha do tempo depende do histórico, que guarda os últimos 500 registos e pode estar desligado.
- Não foi testada num telemóvel real, no Firefox nem no Safari.

## Publicação (2026-12-20)

O projeto está em <https://github.com/WallaceSanches/visao-computacional-s5>, um repositório público com a licença MIT.

Antes do envio:

- Foram procurados chaves, e-mails e caminhos pessoais nos 120 ficheiros a publicar, sem resultados. O ficheiro `.env` fica de fora.
- Uma cópia limpa do repositório foi instalada com `npm ci`. Passou os 82 testes, arrancou e criou um ficheiro único igual ao do projeto.
- Duas capturas do autor não foram incluídas, por mostrarem dados pessoais.

## Pendente

- Validação do ficheiro único da versão 2.0 pelo autor, com a webcam e uma descrição real com IA.
- Validação das funções do grupo 2, como a monitorização e a interface em inglês. Duas das capturas em falta mostram-nas.
- Cinco das sete capturas do autor, listadas em [evidencias](../evidencias/README.md).
