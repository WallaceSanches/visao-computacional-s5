// Alertas sonoros e visuais para os objetos escolhidos pelo utilizador.

import { AUSENCIA_MS } from './config.js';
import { aoMudarIdioma, escrever, regiao, t } from './i18n.js';
import { listarCategorias, ordenarPorNome, traduzirCategoria } from './translations.js';

const CHAVE = 'alerta-sonoro';
const DURACAO_AVISO_MS = 4000;
// Frequências, em hertz, de cada som: sobe quando um objeto surge e desce quando desaparece.
const SOM_SURGIU = [880, 1175];
const SOM_DESAPARECEU = [1175, 880];

// Segue os objetos à vista. Uma falha breve da deteção não conta como ausência: o tempo
// começa na primeira análise em que o objeto não é visto.
export function criarDetetorPresenca(ausenciaMs = AUSENCIA_MS) {
  // categoria → instante em que deixou de ser vista, ou null se estiver à vista.
  const presentes = new Map();
  return {
    // Devolve as categorias que acabaram de surgir e as que acabaram de desaparecer.
    avaliar(categorias, agora) {
      const vistas = new Set(categorias);
      const surgiram = [...vistas].filter((c) => !presentes.has(c));
      for (const categoria of vistas) presentes.set(categoria, null);

      const desapareceram = [];
      for (const [categoria, desde] of presentes) {
        if (vistas.has(categoria)) continue;
        if (desde === null) {
          presentes.set(categoria, agora);
        } else if (agora - desde >= ausenciaMs) {
          presentes.delete(categoria);
          desapareceram.push(categoria);
        }
      }
      return { surgiram, desapareceram };
    },
    reiniciar() {
      presentes.clear();
    },
  };
}

// Ignora valores inválidos, porque o armazenamento do browser pode ser alterado.
export function lerConfiguracao(texto) {
  let dados = null;
  try {
    dados = JSON.parse(texto);
  } catch {
    // Mantém os valores predefinidos.
  }
  const validas = new Set(listarCategorias().map((c) => c.categoria));
  const categorias = Array.isArray(dados?.categorias) ? dados.categorias : [];
  const volume = Number(dados?.volume ?? 50);
  return {
    ativo: dados?.ativo === true, // Alerta sonoro.
    visual: dados?.visual === true,
    volume: volume >= 0 && volume <= 100 ? volume : 50,
    categorias: [...new Set(categorias)].filter((c) => validas.has(c)),
  };
}

let contextoAudio = null;
let aIniciarSom = false;

// O som é gerado pela Web Audio API: não precisa de nenhum ficheiro.
async function tocarSom(volume, frequencias) {
  // O browser só permite som depois de um clique ou tecla. Até lá, resume() fica à
  // espera: sem esta verificação, os alertas acumulados tocariam todos juntos.
  if (aIniciarSom) return;
  aIniciarSom = true;
  try {
    contextoAudio ??= new AudioContext();
    await contextoAudio.resume();
  } finally {
    aIniciarSom = false;
  }
  const inicio = contextoAudio.currentTime;
  frequencias.forEach((frequencia, i) => {
    const oscilador = contextoAudio.createOscillator();
    const ganho = contextoAudio.createGain();
    const instante = inicio + i * 0.16;
    oscilador.frequency.value = frequencia;
    // Subida e descida graduais, para não se ouvirem estalos.
    ganho.gain.setValueAtTime(0, instante);
    ganho.gain.linearRampToValueAtTime((volume / 100) * 0.5, instante + 0.02);
    ganho.gain.linearRampToValueAtTime(0, instante + 0.15);
    oscilador.connect(ganho).connect(contextoAudio.destination);
    oscilador.start(instante);
    oscilador.stop(instante + 0.16);
  });
}

// Texto do alerta, no idioma atual.
function descreverAlerta({ surgiram, desapareceram }) {
  const nomes = (categorias) => categorias.map(traduzirCategoria).join(', ');
  const partes = [];
  if (surgiram.length > 0) partes.push(t('Surgiu: {nomes}', { nomes: nomes(surgiram) }));
  if (desapareceram.length > 0) {
    partes.push(t('Desapareceu: {nomes}', { nomes: nomes(desapareceram) }));
  }
  return partes.join('. ');
}

// Liga o painel de alertas e devolve as funções usadas pela deteção. "aoMudarVigiados" é
// chamada quando a lista de objetos vigiados é alterada.
export function iniciarAlertas({ aoMudarVigiados }) {
  const elemento = (id) => document.getElementById(id);
  const ativo = elemento('alerta-ativo');
  const visual = elemento('alerta-visual');
  const volume = elemento('alerta-volume');
  const selecao = elemento('alerta-selecao');
  const lista = elemento('alerta-lista');
  const semObjetos = elemento('alerta-vazio');
  const ultimo = elemento('alerta-ultimo');
  const palco = elemento('palco');
  const aviso = elemento('aviso-alerta');

  const configuracao = lerConfiguracao(localStorage.getItem(CHAVE));
  const presenca = criarDetetorPresenca();
  let fimAviso = null;

  const tocar = (frequencias) =>
    tocarSom(configuracao.volume, frequencias).catch((erro) =>
      console.error('Falha ao tocar o alerta:', erro),
    );

  function guardar() {
    localStorage.setItem(CHAVE, JSON.stringify(configuracao));
  }

  function mostrarLista() {
    lista.replaceChildren(
      ...configuracao.categorias.map((categoria) => {
        const nome = traduzirCategoria(categoria);
        const item = document.createElement('li');
        const botao = document.createElement('button');
        botao.type = 'button';
        botao.className = 'etiqueta';
        botao.textContent = `${nome} ×`;
        botao.setAttribute('aria-label', t('Remover {nome} dos alertas', { nome }));
        botao.addEventListener('click', () => {
          mudarVigiados(configuracao.categorias.filter((c) => c !== categoria));
          selecao.focus(); // O botão deixou de existir: o foco não se pode perder.
        });
        item.append(botao);
        return item;
      }),
    );
    semObjetos.hidden = configuracao.categorias.length > 0;
  }

  function mudarVigiados(categorias) {
    configuracao.categorias = categorias;
    guardar();
    mostrarLista();
    aoMudarVigiados();
  }

  // A primeira opção, "Escolher objeto", está no HTML e mantém-se.
  function mostrarOpcoes() {
    const escolhida = selecao.value;
    const opcoes = ordenarPorNome(listarCategorias()).map((c) => new Option(c.nome, c.categoria));
    selecao.replaceChildren(selecao.options[0], ...opcoes);
    selecao.value = escolhida;
  }

  function mostrarAviso(alerta) {
    escrever(aviso, '{alerta}', () => ({ alerta: descreverAlerta(alerta) }));
    aviso.hidden = false;
    palco.classList.add('em-alerta');
    clearTimeout(fimAviso);
    fimAviso = setTimeout(esconderAviso, DURACAO_AVISO_MS);
  }

  function esconderAviso() {
    clearTimeout(fimAviso);
    aviso.hidden = true;
    palco.classList.remove('em-alerta');
  }

  ativo.checked = configuracao.ativo;
  visual.checked = configuracao.visual;
  volume.value = configuracao.volume;
  mostrarOpcoes();
  mostrarLista();
  aoMudarIdioma(() => {
    mostrarOpcoes();
    mostrarLista();
  });

  for (const [caixa, tipo] of [[ativo, 'ativo'], [visual, 'visual']]) {
    caixa.addEventListener('change', () => {
      // Com os alertas desligados, as presenças não são seguidas: recomeça do início.
      if (!configuracao.ativo && !configuracao.visual) presenca.reiniciar();
      configuracao[tipo] = caixa.checked;
      guardar();
    });
  }
  volume.addEventListener('change', () => {
    configuracao.volume = Number(volume.value);
    guardar();
  });
  elemento('alerta-testar').addEventListener('click', () => tocar(SOM_SURGIU));
  elemento('alerta-adicionar').addEventListener('click', () => {
    if (!selecao.value || configuracao.categorias.includes(selecao.value)) return;
    mudarVigiados([...configuracao.categorias, selecao.value]);
  });

  return {
    vigiados: () => configuracao.categorias,

    // Na monitorização, o desaparecimento também dá alerta e o aviso visual aparece sempre.
    avaliar(detecoes, emMonitorizacao) {
      if (!configuracao.ativo && !configuracao.visual && !emMonitorizacao) return;
      const vigiada = (categoria) => configuracao.categorias.includes(categoria);
      const vistas = detecoes.map((d) => d.categoria).filter(vigiada);
      const { surgiram, desapareceram } = presenca.avaliar(vistas, performance.now());
      const alerta = {
        surgiram,
        // Um objeto retirado da lista deixa de ser visto, mas não desapareceu.
        desapareceram: emMonitorizacao ? desapareceram.filter(vigiada) : [],
      };
      if (alerta.surgiram.length + alerta.desapareceram.length === 0) return;

      if (configuracao.ativo) tocar(surgiram.length > 0 ? SOM_SURGIU : SOM_DESAPARECEU);
      if (configuracao.visual || emMonitorizacao) mostrarAviso(alerta);
      const hora = new Date();
      escrever(ultimo, 'Último alerta às {hora}. {alerta}', () => ({
        hora: hora.toLocaleTimeString(regiao()),
        alerta: descreverAlerta(alerta),
      }));
    },
    reiniciar() {
      presenca.reiniciar();
      esconderAviso();
    },
  };
}
