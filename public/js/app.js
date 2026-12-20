// Ponto de entrada: liga a interface aos módulos da aplicação.

import { iniciarAlertas } from './alerts.js';
import { iniciarCaixas } from './boxes.js';
import {
  ativarCamara,
  desativarCamara,
  descreverErro,
  escolherCamara,
  idCamaraAtiva,
  listarCamaras,
} from './camera.js';
import { CONFIANCA_PESSOAS, FPS_MAXIMO } from './config.js';
import { obterConsentimento, pedirConsentimento, retirarConsentimento } from './consent.js';
import { iniciarDecisao } from './decision.js';
import { iniciarDescricao } from './description.js';
import { carregarModelo, detetarObjetos, modeloPronto } from './detection.js';
import { formatarConfianca } from './drawing.js';
import { MENSAGENS, obterExemplo } from './environment.js';
import { descarregar } from './export.js';
import { iniciarFiltros } from './filters.js';
import { iniciarEcraInteiro } from './fullscreen.js';
import { iniciarHistorico } from './history.js';
import { aoMudarIdioma, escrever, formatarNumero, iniciarIdioma, regiao, t } from './i18n.js';
import { ErroImagem, lerImagem, mostrarImagem } from './image-upload.js';
import { iniciarDesempenho } from './metrics.js';
import { iniciarMonitorizacao } from './monitoring.js';
import { iniciarPrivacidade } from './privacy.js';
import { criarCiclo } from './realtime.js';
import { escolherPeriodo, iniciarRelatorio } from './report.js';
import { agruparPorCategoria, criarItemGrupo } from './results.js';
import { iniciarSeparadores } from './tabs.js';
import { iniciarCronologia } from './timeline.js';

const CHAVE_CAMARA = 'camara-escolhida';

const elemento = (id) => document.getElementById(id);

// Antes de tudo o resto: recolhe os textos da página tal como estão no HTML.
iniciarIdioma(elemento('botao-idioma'));

const palco = elemento('palco');
const video = elemento('video');
const imagem = elemento('imagem');
const entrada = elemento('entrada');
const ferramentas = elemento('ferramentas');
const mensagemPalco = elemento('mensagem-palco');
const mensagemErro = elemento('mensagem-erro');
const mensagemErroCamara = elemento('mensagem-erro-camara');
const mensagemErroImagem = elemento('mensagem-erro-imagem');
const botaoRepetir = elemento('botao-repetir-modelo');

const botaoAtivar = elemento('botao-ativar'); // No ecrã de entrada.
const botaoCamara = elemento('botao-camara'); // Na barra de comandos.
const botaoPausar = elemento('botao-pausar');
const botaoDetetar = elemento('botao-detetar');
const botaoGuardar = elemento('botao-guardar');
const botaoLimpar = elemento('botao-limpar');

const escolhaCamara = elemento('escolha-camara');
const selecaoCamara = elemento('selecao-camara');
const ficheiroImagem = elemento('ficheiro-imagem');
const nomeImagem = elemento('nome-imagem');

const fps = elemento('fps');
const resolucao = elemento('resolucao');
const semObjetos = elemento('sem-objetos');

// --- Partes da aplicação ---

const desempenho = iniciarDesempenho();
const caixas = iniciarCaixas();
const separadores = iniciarSeparadores({ aoMudar: mostrarSeparador });
const decisao = iniciarDecisao({ aoMudar: apresentarDetecoes });
const descricao = iniciarDescricao({ obterFonte: fonteVisivel });
const filtros = iniciarFiltros({ aoMudar: apresentarDetecoes, aoConfirmar: registarDetecoes });
const alertas = iniciarAlertas({ aoMudarVigiados: () => monitorizacao.atualizar() });
const historico = iniciarHistorico({ aoMudar: () => cronologia.atualizar() });
const cronologia = iniciarCronologia({
  registos: historico.registos,
  aberta: () => separadores.aberto('tempo'),
});
const monitorizacao = iniciarMonitorizacao({
  vigiados: alertas.vigiados,
  podeIniciar: analiseContinua,
  aoMudar(ativa) {
    historico.terminar(); // A monitorização tem registos próprios.
    if (ativa) alertas.reiniciar(); // Começa por avisar do que já está à vista.
  },
});
const privacidade = iniciarPrivacidade({ aoMudar: mudarPrivacidade });
iniciarEcraInteiro(palco);

function mostrarSeparador() {
  if (separadores.aberto('tempo')) cronologia.mostrar();
  if (separadores.aberto('decisao')) decisao.abrir(filtros.confianca());
  else caixas.mostrarCandidatas(null);
  apresentarDetecoes();
}

// O atributo data-estado define a cor do indicador (ver style.css).
function mostrarEstado(indicador, texto, estado) {
  escrever(indicador, texto);
  indicador.dataset.estado = estado;
}

// --- Modelo ---

// O estado aparece no topo e, com mais detalhe, no ecrã de entrada.
function mostrarModelo(estado, texto, detalhe) {
  mostrarEstado(elemento('estado-modelo'), texto, estado);
  mostrarEstado(elemento('entrada-modelo'), detalhe, estado);
  elemento('progresso-modelo').hidden = estado !== 'espera';
}

async function prepararModelo() {
  mostrarModelo('espera', 'A carregar…', 'A carregar o modelo de deteção…');
  const inicio = performance.now();

  try {
    const motor = await carregarModelo();
    desempenho.registarCarregamento(performance.now() - inicio);
    const pronto = motor === 'webgl' ? 'Pronto (placa gráfica)' : 'Pronto (processador)';
    mostrarModelo('ativo', pronto, 'Modelo de deteção pronto');
  } catch (erro) {
    // O detalhe técnico fica na consola; o utilizador recebe uma mensagem clara.
    console.error('Falha ao carregar o modelo:', erro);
    mostrarModelo('erro', 'Erro', 'O modelo de deteção não foi carregado');
    escrever(mensagemErro, MENSAGENS.falhaModelo);
    botaoRepetir.hidden = false;
  } finally {
    atualizarAnalise();
  }
}

// Recarregar a página volta a pedir também as bibliotecas, caso tenham sido elas a falhar.
botaoRepetir.addEventListener('click', () => location.reload());

elemento('botao-fechar-erros').addEventListener('click', () => {
  for (const mensagem of [mensagemErro, mensagemErroCamara, mensagemErroImagem]) escrever(mensagem, '');
  (entrada.hidden ? botaoCamara : botaoAtivar).focus(); // O botão fica escondido.
});

// --- O que está à vista ---

let camaraLigada = false; // Também enquanto se espera pela autorização.
let imagemAberta = false;

const camaraComImagem = () => video.srcObject !== null && video.videoWidth > 0;

// Só o que está à vista pode ser guardado, impresso ou enviado à IA. No modo privacidade, é
// sempre a cópia com as pessoas tapadas, ou null antes da primeira análise.
function fonteVisivel() {
  if (privacidade.ativa()) return privacidade.imagem();
  if (imagemAberta) return imagem;
  return camaraComImagem() ? video : null;
}

// Mostra o ecrã de entrada, uma mensagem de espera ou a imagem com os comandos.
function mostrarFonte() {
  const fonte = fonteVisivel();
  const aberta = camaraLigada || imagemAberta;

  if (!aberta) palco.dataset.fonte = 'nenhuma';
  else if (!fonte) palco.dataset.fonte = 'espera';
  else if (fonte === video) palco.dataset.fonte = 'video';
  else palco.dataset.fonte = fonte === imagem ? 'imagem' : 'tapada';

  entrada.hidden = aberta;
  ferramentas.hidden = !aberta;
  elemento('imagem-aberta').hidden = !imagemAberta;
  escolhaCamara.hidden = imagemAberta || selecaoCamara.length === 0;
  mensagemPalco.hidden = !aberta || fonte !== null;
  escrever(
    mensagemPalco,
    imagemAberta || camaraComImagem()
      ? 'No modo privacidade, a imagem só aparece depois de analisada.'
      : 'A aguardar o acesso à câmara…',
  );
}

// --- Câmara ---

const CORES_CAMARA = { Desligada: 'inativo', 'A ligar…': 'espera', Ligada: 'ativo' };
let inicioCamara = 0; // Instante em que a câmara foi ligada, para o relatório.

function mostrarCamara(estado) {
  camaraLigada = estado !== 'Desligada';
  mostrarEstado(elemento('estado-camara'), estado, CORES_CAMARA[estado]);
  botaoCamara.toggleAttribute('data-ligada', camaraLigada);
  elemento('icone-botao-camara').setAttribute('href', camaraLigada ? '#icone-desligar' : '#icone-camara');
  escrever(elemento('curto-botao-camara'), camaraLigada ? 'Desativar' : 'Ativar');
  escrever(elemento('texto-botao-camara'), camaraLigada ? 'Desativar câmara' : 'Ativar câmara');
}

async function atualizarListaCamaras() {
  const camaras = await listarCamaras();
  if (camaras.length === 0) return; // Ainda sem autorização: a lista continua escondida.

  selecaoCamara.replaceChildren(
    ...camaras.map((c, i) => new Option(c.label || t('Câmara {numero}', { numero: i + 1 }), c.deviceId)),
  );
  // Mostra a câmara em uso ou, se estiver desligada, a que será ativada.
  const id = idCamaraAtiva() || (await escolherCamara(localStorage.getItem(CHAVE_CAMARA)));
  if (id) selecaoCamara.value = id;
  mostrarFonte();
}

async function ligarCamara() {
  escrever(mensagemErroCamara, '');
  esquecerImagem();
  // A autorização foi dada para a câmara anterior, que podia estar noutro local.
  monitorizacao.terminar();
  desativarCamara(video);
  esquecerAnalise();
  inicioCamara = Date.now();
  mostrarCamara('A ligar…');
  atualizarAnalise();

  try {
    const ativa = await ativarCamara(video, localStorage.getItem(CHAVE_CAMARA), () =>
      desligarCamara('A ligação à câmara foi interrompida. Verifica o cabo e a autorização.'),
    );
    if (ativa) {
      mostrarCamara('Ligada');
      atualizarAnalise();
    }
  } catch (erro) {
    console.error('Falha ao ativar a câmara:', erro);
    desligarCamara(descreverErro(erro));
  }
  await atualizarListaCamaras();
}

function desligarCamara(mensagem = '') {
  desativarCamara(video);
  pausado = false;
  esquecerAnalise();
  escrever(resolucao, '—');
  escrever(mensagemErroCamara, mensagem);
  mostrarCamara('Desligada');
  atualizarAnalise();
}

// Ocorre quando se conhece a resolução real do vídeo e sempre que ela muda.
video.addEventListener('resize', () => {
  if (!camaraComImagem()) return;
  escrever(resolucao, `${video.videoWidth} × ${video.videoHeight}`);
  porAnalisar = privacidade.ativa(); // Em pausa, não apareceria nenhuma imagem.
  atualizarAnalise();
});

async function pedirCamara() {
  const aceitou = await pedirConsentimento(elemento('dialogo-consentimento'));
  mostrarConsentimento();
  if (aceitou) ligarCamara();
  else escrever(mensagemErroCamara, 'A câmara não foi ativada, porque o consentimento foi recusado.');
}

botaoAtivar.addEventListener('click', pedirCamara);
botaoCamara.addEventListener('click', () => (camaraLigada ? desligarCamara() : pedirCamara()));

selecaoCamara.addEventListener('change', () => {
  localStorage.setItem(CHAVE_CAMARA, selecaoCamara.value);
  // Com a câmara desligada, guarda apenas a escolha para a próxima ativação.
  if (camaraLigada) ligarCamara();
});

// Atualiza a lista quando uma câmara é ligada ou desligada do computador.
navigator.mediaDevices?.addEventListener('devicechange', atualizarListaCamaras);

function mostrarConsentimento() {
  const consentimento = obterConsentimento();
  const estado = elemento('estado-consentimento');
  if (consentimento) {
    escrever(estado, 'Autorizaste o uso da webcam em {data}.', () => ({
      data: new Date(consentimento.data).toLocaleDateString(regiao()),
    }));
  } else {
    escrever(estado, 'Ainda não autorizaste o uso da webcam.');
  }
  elemento('botao-retirar-consentimento').hidden = !consentimento;
}

elemento('botao-retirar-consentimento').addEventListener('click', () => {
  retirarConsentimento();
  if (camaraLigada) desligarCamara();
  historico.apagarDaCamara();
  mostrarConsentimento();
  elemento('privacidade-ativa').focus(); // O botão fica escondido: o foco não se pode perder.
});

// --- Imagem carregada ---

// Muda a cada pedido, para ignorar uma imagem que acabe de abrir tarde demais.
let pedidoImagem = 0;

// "origem" é um ficheiro ou a promessa de um.
async function abrirImagem(origem) {
  pedidoImagem += 1;
  const pedido = pedidoImagem;
  escrever(mensagemErroImagem, '');

  let ficheiro;
  let lida;
  try {
    ficheiro = await origem;
    lida = await lerImagem(ficheiro);
  } catch (erro) {
    if (pedido !== pedidoImagem) return;
    // Um ficheiro inválido não altera o que está a ser apresentado.
    if (erro instanceof ErroImagem) {
      escrever(mensagemErroImagem, erro.message, erro.valores);
    } else {
      console.error('Falha ao ler a imagem:', erro);
      escrever(mensagemErroImagem, 'Não foi possível ler o ficheiro.');
    }
    return;
  }
  if (pedido !== pedidoImagem) {
    lida.close();
    return;
  }

  imagemAberta = true;
  mostrarImagem(imagem, lida);
  nomeImagem.textContent = ficheiro.name;
  desligarCamara();
  descricao.limpar();
  const original = `${lida.width} × ${lida.height}`;
  if (imagem.width === lida.width) {
    escrever(resolucao, original);
  } else {
    const reduzida = `${imagem.width} × ${imagem.height}`;
    escrever(resolucao, '{original} (analisada a {reduzida})', { original, reduzida });
  }
  lida.close(); // Liberta a memória da imagem original.
  porAnalisar = true;
  atualizarAnalise();
}

function esquecerImagem() {
  pedidoImagem += 1;
  imagemAberta = false;
  // Apaga o conteúdo, para a imagem não ficar em memória.
  imagem.width = 0;
  imagem.height = 0;
  descricao.limpar();
  escrever(mensagemErroImagem, '');
}

for (const id of ['entrada-carregar', 'botao-carregar']) {
  elemento(id).addEventListener('click', () => ficheiroImagem.click());
}

ficheiroImagem.addEventListener('change', () => {
  const [ficheiro] = ficheiroImagem.files;
  if (ficheiro) abrirImagem(ficheiro);
  ficheiroImagem.value = ''; // Permite voltar a escolher o mesmo ficheiro.
});

elemento('botao-exemplo').addEventListener('click', () => abrirImagem(obterExemplo()));

elemento('botao-remover-imagem').addEventListener('click', () => {
  esquecerImagem();
  desligarCamara();
});

// Sem isto, largar um ficheiro fora da área faria o browser sair da página.
window.addEventListener('dragover', (evento) => evento.preventDefault());
window.addEventListener('drop', (evento) => evento.preventDefault());

palco.addEventListener('dragover', () => palco.classList.add('a-arrastar'));
palco.addEventListener('dragleave', ({ relatedTarget }) => {
  // Também ocorre ao passar por cima dos elementos que estão dentro da área.
  if (!palco.contains(relatedTarget)) palco.classList.remove('a-arrastar');
});
palco.addEventListener('drop', (evento) => {
  palco.classList.remove('a-arrastar');
  const { files } = evento.dataTransfer;
  if (files.length === 1) abrirImagem(files[0]);
  else escrever(mensagemErroImagem, 'Larga um único ficheiro de imagem.');
});

// --- Deteção ---

// Última análise, antes dos filtros, ou null. "continua" indica se foi feita com a câmara em
// tempo real.
let ultima = null;
let aDetetar = false;
// Muda sempre que os resultados são limpos, para ignorar análises já ultrapassadas.
let versaoResultados = 0;
// Escolha do utilizador: com a análise em pausa, a câmara continua ligada.
let pausado = false;
// Pede uma análise única, que é feita assim que for possível.
let porAnalisar = false;

const ciclo = criarCiclo({
  analisar: detetar,
  aoMedirFps: (valor) => {
    escrever(fps, '{valor}', () => ({ valor: formatarNumero(valor, 1) }));
    desempenho.mostrar();
  },
  fpsMaximo: FPS_MAXIMO,
});

function podeAnalisar() {
  return modeloPronto() && (imagemAberta || camaraComImagem());
}

// Com a câmara, a análise é contínua, exceto em pausa. Uma imagem é analisada uma vez.
function analiseContinua() {
  return podeAnalisar() && !imagemAberta && !pausado;
}

function atualizarAnalise() {
  // Guardado no início, porque o browser retira o foco assim que o elemento é escondido.
  const comFoco = document.activeElement;
  if (analiseContinua()) {
    ciclo.iniciar();
  } else {
    ciclo.parar();
    escrever(fps, '—');
  }
  monitorizacao.atualizar();
  atualizarComandos();
  mostrarFonte();
  // Se o botão usado ficou escondido, o foco passa para o botão equivalente.
  if (comFoco?.closest('[hidden]')) (entrada.hidden ? botaoCamara : botaoAtivar).focus();
  // Se houver uma análise em curso, esta função volta a ser chamada quando ela terminar.
  if (!porAnalisar || !podeAnalisar() || aDetetar) return;
  porAnalisar = false;
  if (!analiseContinua()) detetar();
}

function atualizarComandos() {
  const semImagem = fonteVisivel() === null;
  botaoPausar.hidden = !camaraLigada;
  botaoPausar.disabled = !podeAnalisar();
  elemento('icone-botao-pausar').setAttribute('href', pausado ? '#icone-retomar' : '#icone-pausar');
  escrever(elemento('curto-botao-pausar'), pausado ? 'Retomar' : 'Pausar');
  escrever(elemento('texto-botao-pausar'), pausado ? 'Retomar análise' : 'Pausar análise');
  // Com a câmara em pausa ou uma imagem carregada, a análise é feita a pedido.
  botaoDetetar.disabled = !podeAnalisar() || analiseContinua();
  botaoGuardar.disabled = semImagem;
  elemento('botao-relatorio').disabled = semImagem;
  // Na análise contínua, os resultados seriam logo substituídos.
  botaoLimpar.hidden = ultima === null || analiseContinua();
  descricao.atualizar();
}

function limparResultados() {
  versaoResultados += 1;
  ultima = null;
  alertas.reiniciar();
  historico.terminar();
  caixas.limpar();
  decisao.mostrar(null);
  mostrarTotais([]);
  elemento('lista-objetos').replaceChildren();
  escrever(semObjetos, 'Ainda não foram identificados objetos.');
  semObjetos.hidden = false;
}

// Quando a câmara ou a imagem mudam, também desaparece a cópia com as pessoas tapadas.
function esquecerAnalise() {
  limparResultados();
  privacidade.esquecer();
}

// Na monitorização, só contam os objetos vigiados. No modo privacidade, nunca contam pessoas.
function permitida(categoria) {
  if (privacidade.ativa() && categoria === 'person') return false;
  return monitorizacao.categorias()?.includes(categoria) ?? true;
}

const detecoesPermitidas = () => ultima.detecoes.filter(({ categoria }) => permitida(categoria));

function mostrarTotais(detecoes) {
  const n = detecoes.length;
  elemento('contador-objetos').textContent = n;
  escrever(elemento('unidade-objetos'), n === 1 ? 'objeto' : 'objetos');
  const soma = detecoes.reduce((total, { confianca }) => total + confianca, 0);
  elemento('confianca-media').textContent = n > 0 ? formatarConfianca(soma / n) : '—';
}

// Mostra a última análise com os filtros atuais, sem repetir a deteção. "nova" indica que
// acabou de ser feita com a câmara em tempo real: só nesse caso as caixas deslizam.
function apresentarDetecoes({ nova = false } = {}) {
  if (!ultima) return;
  const detecoes = filtros.aplicar(detecoesPermitidas());
  caixas.mostrar(detecoes, ultima, nova);
  if (separadores.aberto('decisao')) {
    caixas.mostrarCandidatas(decisao.mostrar(ultima.candidatas, permitida));
  }
  mostrarTotais(detecoes);
  elemento('lista-objetos').replaceChildren(...agruparPorCategoria(detecoes).map(criarItemGrupo));
  escrever(semObjetos, 'Nenhum objeto reconhecido com os filtros atuais.');
  semObjetos.hidden = detecoes.length > 0;
}

// Atualiza o histórico depois de uma análise ou quando termina um ajuste dos filtros.
function registarDetecoes() {
  if (!ultima) return;
  const detecoes = filtros.aplicarConfirmados(detecoesPermitidas());
  if (analiseContinua()) {
    historico.registar(detecoes, monitorizacao.ativa() ? 'monitorizacao' : 'camara');
  } else if (!ultima.continua) {
    historico.registarUnica(detecoes, imagemAberta ? 'imagem' : 'camara');
  }
}

// Analisa a imagem atual. Devolve true se a análise foi concluída.
async function detetar() {
  if (aDetetar || !podeAnalisar()) return false;
  aDetetar = true;
  const versao = versaoResultados;
  const continua = analiseContinua();
  const inicio = performance.now();

  try {
    const original = imagemAberta ? imagem : video;
    const analise = await detetarObjetos(
      privacidade.ativa() ? privacidade.captar(original) : original,
    );
    desempenho.registarAnalise(performance.now() - inicio);
    // A câmara pode ter sido desligada, trocada ou a análise pausada entretanto.
    if (versao !== versaoResultados) return false;
    if (privacidade.ativa()) privacidade.tapar(analise.candidatas.pessoas(CONFIANCA_PESSOAS / 100));
    escrever(mensagemErro, '');
    ultima = { ...analise, continua };
    // No modo privacidade, as caixas coincidem com a imagem parada que está à vista.
    apresentarDetecoes({ nova: continua && !privacidade.ativa() });
    // Mudar um filtro não faz surgir objetos: só uma análise pode dar alerta.
    alertas.avaliar(filtros.aplicarConfirmados(detecoesPermitidas()), monitorizacao.ativa());
    registarDetecoes();
    // Na análise contínua, os indicadores são atualizados uma vez por segundo.
    if (!continua) desempenho.mostrar();
    return true;
  } catch (erro) {
    console.error('Falha na deteção:', erro);
    if (versao !== versaoResultados) return false;
    limparResultados();
    if (imagemAberta) {
      escrever(mensagemErro, 'A análise da imagem falhou. Clica em "Detetar objetos" para tentar de novo.');
      return false;
    }
    // Fica em pausa, para não repetir o mesmo erro várias vezes por segundo.
    pausado = true;
    escrever(
      mensagemErro,
      'A análise falhou e ficou em pausa. Clica em "Retomar análise" para tentar de novo.',
    );
    return false;
  } finally {
    aDetetar = false;
    atualizarAnalise();
  }
}

botaoDetetar.addEventListener('click', () => {
  // Em pausa, cada clique analisa um momento diferente da câmara.
  if (pausado) historico.terminar();
  alertas.reiniciar(); // Uma análise pedida pelo utilizador pode repetir o alerta.
  detetar();
});

botaoPausar.addEventListener('click', () => {
  pausado = !pausado;
  escrever(mensagemErro, '');
  if (pausado && privacidade.ativa()) {
    // Fica à vista a última imagem analisada, com os resultados que lhe correspondem.
    versaoResultados += 1;
    historico.terminar();
    porAnalisar = fonteVisivel() === null;
  } else {
    // Remove as caixas, que deixariam de corresponder à imagem em movimento.
    limparResultados();
  }
  atualizarAnalise();
});

botaoLimpar.addEventListener('click', () => {
  limparResultados();
  descricao.limpar();
  atualizarComandos();
  botaoDetetar.focus(); // O botão fica escondido: o foco não se pode perder.
});

// A mesma imagem é analisada de novo, com ou sem as pessoas. O novo resultado substitui o
// anterior no histórico.
function mudarPrivacidade() {
  versaoResultados += 1;
  // Um texto feito com a imagem original podia descrever as pessoas que agora ficam tapadas.
  if (privacidade.ativa()) descricao.limpar();
  // Com a câmara em pausa, volta o vídeo em direto, e as caixas deixariam de coincidir.
  else if (pausado) limparResultados();
  porAnalisar = imagemAberta || privacidade.ativa();
  atualizarAnalise();
}

// --- Guardar e imprimir ---

// A imagem só é guardada a pedido, na pasta de transferências do utilizador.
botaoGuardar.addEventListener('click', () => {
  escrever(mensagemErro, '');
  caixas.capturar(fonteVisivel()).toBlob((ficheiro) => {
    if (ficheiro) descarregar(ficheiro, 'captura', 'png');
    else escrever(mensagemErro, 'Não foi possível guardar a imagem.');
  }, 'image/png');
});

iniciarRelatorio({
  obterDados() {
    const fonte = fonteVisivel();
    const registos = historico.registos.filter(({ categoria }) => permitida(categoria));
    return {
      captura: fonte && caixas.capturar(fonte, { comCandidatas: false }),
      nome: imagemAberta ? nomeImagem.textContent : null,
      tapadas: privacidade.ativa(),
      grupos: ultima ? agruparPorCategoria(filtros.aplicar(detecoesPermitidas())) : [],
      periodo: camaraLigada ? escolherPeriodo(registos, inicioCamara) : null,
      descricao: fonte && descricao.atual(),
    };
  },
});

// --- Arranque ---

aoMudarIdioma(() => {
  apresentarDetecoes();
  atualizarListaCamaras();
});
mostrarConsentimento();
botaoAtivar.disabled = false;
atualizarListaCamaras();
prepararModelo();
elemento('aviso-arranque').remove();
