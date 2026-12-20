// Tradução dos textos da interface para inglês: texto em português → texto em inglês.
// As palavras entre chavetas são substituídas por valores e têm de existir nos dois idiomas.
// tests/i18n.test.js verifica se faltam ou sobram textos.

export const TEXTOS_EN = {
  // Topo
  'Visão Computacional S5 — Deteção de Objetos': 'Computer Vision S5 — Object Detection',
  'Visão Computacional S5': 'Computer Vision S5',
  'Deteção de objetos em tempo real no browser': 'Real-time object detection in the browser',
  Modelo: 'Model',
  'Por carregar': 'Not loaded',
  'A carregar o modelo': 'Loading the model',
  'A carregar…': 'Loading…',
  'Pronto (placa gráfica)': 'Ready (graphics card)',
  'Pronto (processador)': 'Ready (processor)',
  Erro: 'Error',
  Câmara: 'Camera',
  Desligada: 'Off',
  'A ligar…': 'Starting…',
  Ligada: 'On',

  // Ecrã de entrada
  'O que queres analisar?': 'What do you want to analyse?',
  'JPEG, PNG ou WebP, até 10 MB': 'JPEG, PNG or WebP, up to 10 MB',
  'Ver um exemplo': 'See an example',
  'Uma fotografia já incluída': 'A photo that is already included',
  'A carregar o modelo de deteção…': 'Loading the detection model…',
  'Modelo de deteção pronto': 'Detection model ready',
  'O modelo de deteção não foi carregado': 'The detection model was not loaded',
  'As imagens são analisadas neste computador. Também podes arrastar uma imagem para aqui.':
    'Images are analysed on this computer. You can also drag an image here.',
  'Projeto S5 — Visão Computacional.': 'Project S5 — Computer Vision.',

  // Visualização e comandos
  Visualização: 'View',
  'Imagem da webcam': 'Webcam image',
  'Imagem carregada': 'Opened image',
  'Imagem com as pessoas tapadas': 'Image with the people covered',
  'A aguardar o acesso à câmara…': 'Waiting for access to the camera…',
  'Ver em ecrã inteiro': 'View full screen',
  'Sair do ecrã inteiro': 'Exit full screen',
  'Ecrã inteiro': 'Full screen',
  'Tentar novamente': 'Try again',
  'Fechar aviso': 'Close notice',
  'Controlos da câmara e da análise': 'Camera and analysis controls',
  Ativar: 'Turn on',
  Desativar: 'Turn off',
  'Ativar câmara': 'Turn on camera',
  'Desativar câmara': 'Turn off camera',
  Pausar: 'Pause',
  Retomar: 'Resume',
  'Pausar análise': 'Pause analysis',
  'Retomar análise': 'Resume analysis',
  Detetar: 'Detect',
  'Detetar objetos': 'Detect objects',
  Guardar: 'Save',
  'Guardar imagem': 'Save image',
  'Câmara {numero}': 'Camera {numero}',
  Imagem: 'Image',
  'Imagem: {nome}': 'Image: {nome}',
  'Carregar imagem': 'Open image',
  'Remover imagem': 'Remove image',
  '{original} (analisada a {reduzida})': '{original} (analysed at {reduzida})',

  // Separadores
  Painéis: 'Panels',
  Histórico: 'History',
  Tempo: 'Time',
  Decisão: 'Decision',
  Descrição: 'Describe',

  // Resultados
  Resultados: 'Results',
  objeto: 'object',
  objetos: 'objects',
  'Confiança média': 'Average confidence',
  'FPS da análise': 'Analysis FPS',
  Resolução: 'Resolution',
  'Objetos identificados': 'Identified objects',
  '1 objeto': '1 object',
  '{n} objetos': '{n} objects',
  'Ainda não foram identificados objetos.': 'No objects identified yet.',
  'Nenhum objeto reconhecido com os filtros atuais.': 'No objects recognised with the current filters.',
  'Limpar resultados': 'Clear results',

  // Filtros
  Filtros: 'Filters',
  'Confiança mínima': 'Minimum confidence',
  'Um valor mais baixo mostra mais objetos, mas também mais erros.':
    'A lower value shows more objects, but also more mistakes.',
  'Categorias:': 'Categories:',
  'todas ({total})': 'all ({total})',
  '{ativas} de {total}': '{ativas} of {total}',
  'Procurar categoria': 'Find a category',
  Todas: 'All',
  Nenhuma: 'None',
  'Nenhuma categoria com esse nome.': 'No category with that name.',
  'Categorias apresentadas': 'Categories shown',
  'Repor filtros': 'Reset filters',
  'Nenhuma categoria selecionada nos filtros.': 'No category selected in the filters.',
  'Confiança superior a {percentagem}.': 'Confidence above {percentagem}.',
  'Confiança superior a {percentagem} em {ativas} de {total} categorias.':
    'Confidence above {percentagem} in {ativas} of {total} categories.',

  // Alertas
  Alertas: 'Alerts',
  'Quando surgir um objeto vigiado que os filtros aceitem:':
    'When a watched object that passes the filters appears:',
  'Tocar um som': 'Play a sound',
  'Mostrar um aviso na imagem': 'Show a notice on the image',
  'Objetos vigiados': 'Watched objects',
  'Escolher objeto': 'Choose an object',
  Adicionar: 'Add',
  'Adiciona pelo menos um objeto.': 'Add at least one object.',
  'Remover {nome} dos alertas': 'Remove {nome} from the alerts',
  Volume: 'Volume',
  'Testar som': 'Test sound',
  'Surgiu: {nomes}': 'Appeared: {nomes}',
  'Desapareceu: {nomes}': 'Disappeared: {nomes}',
  'Último alerta às {hora}. {alerta}': 'Last alert at {hora}. {alerta}',

  // Monitorização
  Monitorização: 'Monitoring',
  'Avisa quando um objeto vigiado surge ou desaparece. Usa este modo só num espaço em que tenhas autorização.':
    'Alerts you when a watched object appears or disappears. Use this mode only in a place where you have permission.',
  'Para iniciar, ativa a câmara e adiciona um objeto vigiado, exceto "Pessoa".':
    'To start, turn on the camera and add a watched object other than "Person".',
  'Objetos a vigiar: {nomes}.': 'Objects to watch: {nomes}.',
  'Duração máxima': 'Maximum duration',
  '15 minutos': '15 minutes',
  '30 minutos': '30 minutes',
  '1 hora': '1 hour',
  '2 horas': '2 hours',
  'Iniciar monitorização': 'Start monitoring',
  'Terminar monitorização': 'Stop monitoring',
  'A monitorizar, termina em {tempo}': 'Monitoring on, ends in {tempo}',
  'A monitorização começou às {hora}.': 'Monitoring started at {hora}.',
  'A monitorização terminou às {hora}.': 'Monitoring stopped at {hora}.',
  'A análise esteve suspensa até às {hora}, porque a página não estava visível.':
    'The analysis was suspended until {hora} because the page was not visible.',
  'Iniciar a monitorização?': 'Start monitoring?',
  'Este modo destina-se a vigiar objetos, num espaço em que tenhas autorização para usar uma câmara.':
    'This mode is meant for watching objects, in a place where you have permission to use a camera.',
  'Só são apresentados e registados os objetos vigiados. As pessoas não são assinaladas nem registadas, mas aparecem no vídeo em direto. O modo privacidade tapa-as.':
    'Only watched objects are shown and recorded. People are not marked or recorded, but they do appear in the live video. Privacy mode covers them.',
  'O vídeo não é gravado nem enviado. Se o histórico estiver ligado, guarda o nome dos objetos, a data e a hora.':
    'The video is neither recorded nor sent. If the history is on, it stores the names of the objects, the date and the time.',
  'Para parar, usa o botão "Terminar monitorização" ou desliga a câmara.':
    'To stop, use the "Stop monitoring" button or turn the camera off.',
  'Mantém esta página visível. O browser suspende a análise se mudares de separador ou minimizares a janela.':
    'Keep this page visible. The browser suspends the analysis if you switch tabs or minimise the window.',
  'O modelo comete erros. Não uses este modo como sistema de segurança.':
    'The model makes mistakes. Do not use this mode as a security system.',
  'Tenho autorização para usar a câmara neste espaço e informei as pessoas que o usam.':
    'I have permission to use the camera in this place and I have informed the people who use it.',
  Iniciar: 'Start',
  Cancelar: 'Cancel',

  // Como o modelo decide
  'Como o modelo decide': 'How the model decides',
  'Ativa a câmara ou carrega uma imagem para veres o caminho até ao resultado.':
    'Turn on the camera or open an image to see the path to the result.',
  'caixas propostas pelo modelo': 'boxes proposed by the model',
  'com confiança superior a {percentagem}': 'with confidence above {percentagem}',
  'depois de juntar as repetidas': 'after merging the repeated ones',
  'Só muda esta explicação. Os filtros ficam como estão.':
    'It only changes this explanation. The filters stay as they are.',
  'Juntar as caixas repetidas': 'Merge the repeated boxes',
  'Duas caixas com mais de 50% de sobreposição contam como o mesmo objeto. Fica a de maior confiança.':
    'Two boxes that overlap by more than 50% count as the same object. The one with the highest confidence stays.',

  // Desempenho
  Desempenho: 'Performance',
  'Tempo por análise': 'Time per analysis',
  'Análises feitas': 'Analyses done',
  'Memória do modelo': 'Model memory',
  'Arranque do modelo': 'Model start-up',
  'O tempo por análise é a média das últimas 15.':
    'The time per analysis is the average of the last 15.',

  // Descrição da cena
  'Descrição da cena': 'Scene description',
  'Descrever Cena com IA': 'Describe Scene with AI',
  'Ao clicar, a imagem atual é enviada à OpenRouter e ao fornecedor do modelo de IA. Não envies imagens com dados pessoais ou palavras-passe.':
    'When you click, the current image is sent to OpenRouter and to the AI model provider. Do not send images with personal data or passwords.',
  'A IA está a analisar a imagem…': 'The AI is analysing the image…',
  'Copiar descrição': 'Copy description',
  Copiado: 'Copied',
  'Pedida às {hora}. {aviso}': 'Requested at {hora}. {aviso}',
  'Texto gerado por IA ({modelo}). Pode conter erros.':
    'Text generated by AI ({modelo}). It may contain mistakes.',
  'Texto gerado por IA ({modelo}). Pode conter erros. A resposta ficou incompleta por ter atingido o limite.':
    'Text generated by AI ({modelo}). It may contain mistakes. The answer is incomplete because it reached the limit.',

  // Histórico
  'Histórico de deteções': 'Detection history',
  'Registar os objetos detetados': 'Record detected objects',
  'Cada registo indica quando um objeto esteve à vista, com a quantidade e a confiança máximas. Guarda apenas texto neste browser, nunca imagens.':
    'Each record shows when an object was in view, with its maximum quantity and confidence. Only text is stored, in this browser, never images.',
  'Exportar CSV': 'Export CSV',
  'Exportar JSON': 'Export JSON',
  'Apagar histórico': 'Delete history',
  '1 registo.': '1 record.',
  '{n} registos.': '{n} records.',
  '{n} registos, o máximo: os mais antigos são apagados.':
    '{n} records, the maximum: the oldest ones are deleted.',
  'Tabela de registos': 'Table of records',
  Início: 'Start',
  Fim: 'End',
  Objeto: 'Object',
  'Confiança máxima (%)': 'Maximum confidence (%)',
  'Quantidade máxima': 'Maximum quantity',
  Duração: 'Duration',
  Origem: 'Source',
  'Os objetos detetados aparecem aqui.': 'Detected objects appear here.',
  'Apagar todo o histórico?': 'Delete the whole history?',
  'Esta ação não pode ser anulada. Exporta primeiro os registos de que precisares.':
    'This action cannot be undone. Export the records you need first.',
  'Com a câmara ligada, os objetos à vista voltam a ser registados.':
    'With the camera on, the objects in view are recorded again.',
  Apagar: 'Delete',

  // Linha do tempo
  'Linha do tempo': 'Timeline',
  'Mostra quando cada objeto esteve à vista, com os registos do histórico.':
    'Shows when each object was in view, using the history records.',
  'Ainda não há registos. Ativa a câmara ou carrega uma imagem, com o histórico ligado.':
    'There are no records yet. Turn on the camera or open an image, with the history on.',
  Período: 'Period',
  '1 vez': 'once',
  '{n} vezes': '{n} times',
  'um instante': 'a moment',

  // Relatório
  Relatório: 'Report',
  'Relatório em PDF': 'PDF report',
  'Relatório de deteção': 'Detection report',
  'Ainda não há nenhuma imagem para apresentar.': 'There is no image to show yet.',
  'Modo privacidade ligado: as pessoas encontradas pelo modelo estão tapadas e não constam da tabela.':
    'Privacy mode on: the people found by the model are covered and are not listed in the table.',
  Quantidade: 'Quantity',
  Confiança: 'Confidence',
  'A deteção foi feita no próprio computador, com TensorFlow.js e COCO-SSD. O modelo comete erros.':
    'The detection ran on the computer itself, with TensorFlow.js and COCO-SSD. The model makes mistakes.',

  // Modo privacidade
  Privacidade: 'Privacy',
  'Modo privacidade': 'Privacy mode',
  'Tapa as pessoas com um mosaico no ecrã, nas imagens guardadas, no relatório e na imagem enviada à IA. As pessoas também deixam de aparecer nos resultados, nos alertas e no histórico.':
    'Covers people with a mosaic on the screen, in saved images, in the report and in the image sent to the AI. People also no longer appear in the results, alerts and history.',
  'Com a câmara, só são mostradas imagens já analisadas e tapadas.':
    'With the camera, only images that have already been analysed and covered are shown.',
  'O modelo pode não encontrar uma pessoa. Confirma a imagem antes de a partilhares.':
    'The model may miss a person. Check the image before you share it.',
  'No modo privacidade, a imagem só aparece depois de analisada.':
    'In privacy mode, the image only appears after it has been analysed.',
  'Há pessoas tapadas. Também ficam tapadas nas imagens guardadas, no relatório e na imagem enviada à IA.':
    'There are people covered. They are also covered in saved images, in the report and in the image sent to the AI.',
  'O modelo não encontrou pessoas. Confirma a imagem antes de a partilhares.':
    'The model did not find any people. Check the image before you share it.',

  // Dados e consentimento
  'Os teus dados': 'Your data',
  'A deteção de objetos é feita neste computador. As imagens só são guardadas se clicares em "Guardar imagem" ou criares um relatório. Só são enviadas para um serviço externo se pedires a descrição da cena com IA.':
    'Object detection runs on this computer. Images are only saved if you click "Save image" or create a report. They are only sent to an external service if you ask for the AI scene description.',
  'O histórico guarda neste browser o nome dos objetos, a data e a hora. Retirar o consentimento desliga a câmara e apaga os registos feitos com ela.':
    'The history stores the names of the objects, the date and the time in this browser. Withdrawing consent turns the camera off and deletes the records made with it.',
  'Autorizaste o uso da webcam em {data}.': 'You allowed the use of the webcam on {data}.',
  'Ainda não autorizaste o uso da webcam.': 'You have not allowed the use of the webcam yet.',
  'Retirar consentimento': 'Withdraw consent',
  'Autorizas o uso da webcam?': 'Do you allow the use of the webcam?',
  'A imagem da webcam é usada apenas para detetar objetos nesta página.':
    'The webcam image is used only to detect objects on this page.',
  'A deteção é feita neste computador. O vídeo não é gravado. Só é guardada uma imagem se clicares em "Guardar imagem" ou criares um relatório.':
    'Detection runs on this computer. The video is not recorded. An image is only saved if you click "Save image" or create a report.',
  'Uma imagem só sai do computador se clicares em "Descrever Cena com IA". Nesse caso, é enviada à OpenRouter e ao fornecedor do modelo, que podem estar fora da União Europeia.':
    'An image only leaves the computer if you click "Describe Scene with AI". In that case, it is sent to OpenRouter and to the model provider, which may be outside the European Union.',
  'O nome dos objetos, a data e a hora ficam num histórico guardado só neste browser. Podes desligar, exportar ou apagar esse histórico.':
    'The names of the objects, the date and the time are kept in a history stored only in this browser. You can turn off, export or delete that history.',
  'O microfone não é usado e não há reconhecimento facial.':
    'The microphone is not used and there is no facial recognition.',
  'Se outras pessoas puderem aparecer na imagem, informa-as e pede-lhes autorização antes de continuar. O modo privacidade pode tapá-las com um mosaico.':
    'If other people may appear in the image, inform them and ask for their permission before continuing. Privacy mode can cover them with a mosaic.',
  'Podes desligar a câmara a qualquer momento e retirar o consentimento no separador Privacidade.':
    'You can turn the camera off at any time and withdraw consent in the Privacy tab.',
  'Aceitar e ativar': 'Accept and turn on',
  Recusar: 'Decline',

  // Erros da página
  'Não foi possível carregar o modelo de deteção. Confirma que o servidor está ativo e tenta novamente.':
    'The detection model could not be loaded. Check that the server is running and try again.',
  'A ligação à câmara foi interrompida. Verifica o cabo e a autorização.':
    'The connection to the camera was lost. Check the cable and the permission.',
  'A câmara não foi ativada, porque o consentimento foi recusado.':
    'The camera was not turned on because consent was declined.',
  'O acesso à câmara foi recusado. Autoriza a câmara no ícone à esquerda do endereço e tenta novamente.':
    'Access to the camera was denied. Allow the camera using the icon to the left of the address and try again.',
  'Não foi encontrada nenhuma câmara. Verifica se está ligada ao computador.':
    'No camera was found. Check that it is connected to the computer.',
  'A câmara está a ser usada por outra aplicação ou não responde. Fecha as outras aplicações e tenta novamente.':
    'The camera is being used by another application or is not responding. Close the other applications and try again.',
  'A câmara escolhida já não está disponível. Escolhe outra na lista.':
    'The chosen camera is no longer available. Choose another one from the list.',
  'Este browser não permite usar a câmara nesta página. Usa http://localhost:3000.':
    'This browser does not allow the camera to be used on this page. Use http://localhost:3000.',
  'Não foi possível ativar a câmara. Tenta novamente.':
    'The camera could not be turned on. Try again.',
  'O ficheiro está vazio.': 'The file is empty.',
  'A imagem é demasiado grande. O máximo é {maximo} MB.':
    'The image is too large. The maximum is {maximo} MB.',
  'Formato não suportado. Usa uma imagem JPEG, PNG ou WebP.':
    'Unsupported format. Use a JPEG, PNG or WebP image.',
  'Não foi possível abrir a imagem. O ficheiro pode estar danificado.':
    'The image could not be opened. The file may be damaged.',
  'Não foi possível ler o ficheiro.': 'The file could not be read.',
  'Larga um único ficheiro de imagem.': 'Drop a single image file.',
  'A análise da imagem falhou. Clica em "Detetar objetos" para tentar de novo.':
    'The image analysis failed. Click "Detect objects" to try again.',
  'A análise falhou e ficou em pausa. Clica em "Retomar análise" para tentar de novo.':
    'The analysis failed and was paused. Click "Resume analysis" to try again.',
  'Não foi possível guardar a imagem.': 'The image could not be saved.',
  'Não foi possível captar a imagem.': 'The image could not be captured.',
  'O servidor não responde. Confirma que está ativo e tenta novamente.':
    'The server is not responding. Check that it is running and try again.',
  'Não foi possível obter a descrição.': 'The description could not be obtained.',
  'Não foi possível copiar. Seleciona o texto e usa Ctrl+C.':
    'The text could not be copied. Select it and press Ctrl+C.',

  // Erros enviados pelo servidor
  'O serviço de IA recusou o pedido. A imagem ou o modelo configurado podem não ser compatíveis.':
    'The AI service rejected the request. The image or the configured model may not be compatible.',
  'A chave da OpenRouter é inválida ou foi desativada. Verifica OPENROUTER_API_KEY no ficheiro .env.':
    'The OpenRouter key is invalid or has been disabled. Check OPENROUTER_API_KEY in the .env file.',
  'A conta da OpenRouter não tem saldo suficiente para este pedido.':
    'The OpenRouter account does not have enough credit for this request.',
  'O serviço de IA não autorizou o pedido. A chave pode ter restrições ou a imagem ter sido bloqueada.':
    'The AI service did not authorise the request. The key may be restricted or the image may have been blocked.',
  'O modelo configurado não está disponível. Verifica OPENROUTER_MODEL no ficheiro .env.':
    'The configured model is not available. Check OPENROUTER_MODEL in the .env file.',
  'O serviço de IA demorou demasiado a responder. Tenta novamente.':
    'The AI service took too long to respond. Try again.',
  'A imagem é demasiado grande para ser descrita.': 'The image is too large to be described.',
  'Foram feitos demasiados pedidos ao serviço de IA. Espera um pouco e tenta novamente.':
    'Too many requests were made to the AI service. Wait a moment and try again.',
  'O serviço de IA teve um erro interno. Tenta novamente mais tarde.':
    'The AI service had an internal error. Try again later.',
  'O modelo de IA está temporariamente indisponível. Tenta novamente mais tarde.':
    'The AI model is temporarily unavailable. Try again later.',
  'Nenhum fornecedor do modelo está disponível neste momento. Tenta novamente mais tarde.':
    'No provider of the model is available at the moment. Try again later.',
  'O modelo de IA não devolveu nenhuma descrição. Tenta novamente.':
    'The AI model did not return a description. Try again.',
  'Não foi possível contactar o serviço de IA. Verifica a ligação à Internet.':
    'The AI service could not be reached. Check the Internet connection.',
  'Atingiste o limite de descrições por minuto. Espera um pouco e tenta novamente.':
    'You have reached the limit of descriptions per minute. Wait a moment and try again.',
  'A descrição com IA não está configurada. Define OPENROUTER_API_KEY no ficheiro .env.':
    'The AI description is not configured. Set OPENROUTER_API_KEY in the .env file.',
  'O pedido tem de conter uma imagem JPEG válida.': 'The request must contain a valid JPEG image.',
  'O pedido é inválido.': 'The request is invalid.',

  // Só na versão de ficheiro único (single-file/)
  Guia: 'Guide',
  'Guia de avaliação': 'Assessment guide',
  'Como testar cada passo do enunciado. A aplicação está toda neste ficheiro. Não precisa de instalação nem de Internet, exceto no passo 8.':
    'How to test each step of the assignment. The whole application is in this file. It needs no installation and no Internet connection, except in step 8.',
  'Código:': 'Code:',
  'Estrutura HTML': 'HTML structure',
  'O vídeo da câmara fica por baixo. Por cima, um canvas transparente mostra as caixas.':
    'The camera video is at the bottom. On top of it, a transparent canvas shows the boxes.',
  'TensorFlow.js e COCO-SSD': 'TensorFlow.js and COCO-SSD',
  'No topo da página, o estado do modelo passa de "A carregar…" a "Pronto". A primeira abertura é a mais demorada.':
    'At the top of the page, the model status changes from "Loading…" to "Ready". The first time takes the longest.',
  'Ativar a câmara': 'Turning the camera on',
  'Clicar em "Ativar câmara", aceitar o consentimento e autorizar a câmara no browser.':
    'Click "Turn on camera", accept the consent notice and allow the camera in the browser.',
  'Deteção de objetos': 'Object detection',
  'Mostrar à câmara um telemóvel, uma garrafa ou uma chávena. Cada objeto recebe uma caixa, o nome e a confiança.':
    'Show the camera a mobile phone, a bottle or a cup. Each object gets a box, its name and the confidence.',
  'Deteção em tempo real': 'Real-time detection',
  'As caixas acompanham o movimento. Em Resultados, "FPS da análise" indica as análises feitas por segundo, até 15.':
    'The boxes follow the movement. In Results, "Analysis FPS" shows the number of analyses per second, up to 15.',
  'Clicar em "Ver um exemplo" ou escolher uma fotografia em "Carregar imagem".':
    'Click "See an example" or choose a photo with "Open image".',
  'Interface visual': 'Visual interface',
  'Estreitar a janela: a página adapta-se até à largura de um telemóvel.':
    'Make the window narrower: the page adapts down to the width of a mobile phone.',
  'Descrever a cena (bónus)': 'Describing the scene (bonus)',
  'Com uma imagem ou com a câmara, abrir Descrição, escrever uma chave da OpenRouter e clicar em "Descrever Cena com IA".':
    'With an image or the camera, open Describe, enter an OpenRouter key and click "Describe Scene with AI".',
  Refinamentos: 'Refinements',
  'Cores por tipo de objeto, confiança mínima nos Filtros, som nos Alertas e consentimento antes de usar a câmara.':
    'A colour for each type of object, minimum confidence in Filters, sound in Alerts and consent before using the camera.',
  'Diferenças em relação ao enunciado': 'Differences from the assignment',
  'Passo 8.1: a chave da API não está no código, onde qualquer pessoa a podia ler. Nesta versão, é escrita na página e não fica guardada. No projeto completo, está num servidor Node.js.':
    'Step 8.1: the API key is not in the code, where anyone could read it. In this version, it is entered on the page and is not stored. In the full project, it is kept on a Node.js server.',
  'Passo 8.3: é usado o Gemini 3.5 Flash Lite, porque o Gemini 2.0 Flash já não está disponível na OpenRouter.':
    'Step 8.3: Gemini 3.5 Flash Lite is used because Gemini 2.0 Flash is no longer available on OpenRouter.',
  'Além do enunciado': 'Beyond the assignment',
  'Modo privacidade: tapa com um mosaico as pessoas que o modelo encontra, no ecrã e em todas as imagens que saem da página.':
    'Privacy mode: covers the people the model finds with a mosaic, on the screen and in every image that leaves the page.',
  'Decisão: mostra o caminho desde as 1917 caixas propostas pelo modelo até ao resultado.':
    'Decision: shows the path from the 1917 boxes proposed by the model to the result.',
  'Histórico e Tempo: mostram quando cada objeto esteve à vista. O histórico pode ser exportado para CSV e JSON.':
    'History and Time: show when each object was in view. The history can be exported to CSV and JSON.',
  'Relatório em PDF, captura da imagem, monitorização de objetos, ecrã inteiro e interface em inglês.':
    'PDF report, image capture, object monitoring, full screen and an English interface.',
  'Código e créditos': 'Code and credits',
  'Para ler o código, usar Ctrl+U no browser ou abrir este ficheiro num editor. O código do projeto vem antes das bibliotecas, com comentários e com o nome do ficheiro de origem de cada parte.':
    'To read the code, press Ctrl+U in the browser or open this file in an editor. The project code comes before the libraries, with comments and the source file name of each part.',
  'A política de segurança só deixa executar o código original: se for alterado, o browser bloqueia-o.':
    'The security policy only allows the original code to run: if it is changed, the browser blocks it.',
  'TensorFlow.js e COCO-SSD: Google, licença Apache 2.0. Fotografia de exemplo: Snappa.io, StockSnap, licença CC0.':
    'TensorFlow.js and COCO-SSD: Google, Apache 2.0 licence. Sample photo: Snappa.io, StockSnap, CC0 licence.',
  'Chave da OpenRouter': 'OpenRouter key',
  'Modelo de visão': 'Vision model',
  'A chave fica só nesta página, até a fechares, e é enviada apenas à OpenRouter.':
    'The key stays only on this page until you close it, and is sent only to OpenRouter.',
  'Criar uma chave': 'Create a key',
  'Não foi possível carregar o modelo de deteção. Tenta novamente ou abre o ficheiro noutro browser.':
    'The detection model could not be loaded. Try again or open the file in another browser.',
  'Este browser não permite usar a câmara num ficheiro local. Abre-o no Google Chrome ou no Microsoft Edge.':
    'This browser does not allow the camera to be used in a local file. Open it in Google Chrome or Microsoft Edge.',
  'Escreve primeiro uma chave da OpenRouter.': 'Enter an OpenRouter key first.',
  'A chave da OpenRouter é inválida ou foi desativada.':
    'The OpenRouter key is invalid or has been disabled.',
  'Este modelo não está disponível na OpenRouter. Indica outro que aceite imagens.':
    'This model is not available on OpenRouter. Enter another one that accepts images.',
};
