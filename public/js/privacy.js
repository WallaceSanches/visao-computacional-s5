// Modo privacidade: tapa as pessoas com um mosaico. O que fica à vista é uma cópia da imagem
// analisada, já tapada. O vídeo em direto nunca é mostrado, porque chegaria ao ecrã antes de o
// modelo encontrar as pessoas. A mesma cópia é usada para guardar, imprimir e enviar à IA.

import { escrever } from './i18n.js';

const CHAVE = 'modo-privacidade';
// Células do mosaico no lado menor da imagem. Com mais células, um rosto perto da câmara podia
// continuar a ser reconhecível.
const CELULAS = 10;
// Margem à volta de cada caixa, em relação ao tamanho dela, para o cabelo e as mãos.
const MARGEM = 0.05;
// Uma célula continua tapada durante este tempo, depois de o modelo deixar de ver a pessoa. Uma
// falha numa só análise chegava para a mostrar.
const PERMANENCIA_MS = 700;

// Divide a imagem em células quase quadradas, sem sobras nas margens.
export function criarGrelha(largura, altura) {
  const lado = Math.min(largura, altura) / CELULAS;
  return {
    largura,
    altura,
    colunas: Math.round(largura / lado),
    linhas: Math.round(altura / lado),
  };
}

// Células tocadas pelas caixas [x, y, largura, altura], contadas da esquerda para a direita e de
// cima para baixo.
export function celulasDasCaixas(caixas, { largura, altura, colunas, linhas }) {
  const intervalo = (inicio, tamanho, total, celulas) => [
    Math.max(0, Math.floor(((inicio - tamanho * MARGEM) / total) * celulas)),
    Math.min(celulas, Math.ceil(((inicio + tamanho * (1 + MARGEM)) / total) * celulas)),
  ];
  const tocadas = new Set();
  for (const [x, y, l, a] of caixas) {
    const [primeiraColuna, fimColunas] = intervalo(x, l, largura, colunas);
    const [primeiraLinha, fimLinhas] = intervalo(y, a, altura, linhas);
    for (let linha = primeiraLinha; linha < fimLinhas; linha += 1) {
      for (let coluna = primeiraColuna; coluna < fimColunas; coluna += 1) {
        tocadas.add(linha * colunas + coluna);
      }
    }
  }
  return tocadas;
}

// Decide que células estão tapadas em cada instante.
export function criarMemoriaDeCelulas() {
  const vistas = new Map(); // célula → último instante em que o modelo lá viu uma pessoa
  return {
    atualizar(celulas, agora) {
      for (const celula of celulas) vistas.set(celula, agora);
      for (const [celula, instante] of vistas) {
        if (agora - instante >= PERMANENCIA_MS) vistas.delete(celula);
      }
      return new Set(vistas.keys());
    },
    esquecer: () => vistas.clear(),
  };
}

function ajustarTamanho(canvas, largura, altura) {
  // Mudar o tamanho cria um canvas novo: só se faz quando é preciso.
  if (canvas.width !== largura) canvas.width = largura;
  if (canvas.height !== altura) canvas.height = altura;
}

// Liga os comandos do modo privacidade. "aoMudar" é chamada quando ele é ligado ou desligado.
export function iniciarPrivacidade({ aoMudar }) {
  const elemento = (id) => document.getElementById(id);
  const botao = elemento('botao-privacidade');
  const opcao = elemento('privacidade-ativa');
  const selo = elemento('selo-privacidade');
  const aviso = elemento('aviso-tapadas');
  const visivel = elemento('imagem-tapada');
  const original = document.createElement('canvas');
  const mosaico = document.createElement('canvas');
  const memoria = criarMemoriaDeCelulas();

  let ativa = localStorage.getItem(CHAVE) === 'sim';
  let pronta = false; // Só é verdadeiro quando há uma imagem já tapada.

  function mostrar() {
    botao.setAttribute('aria-pressed', ativa);
    opcao.checked = ativa;
    selo.hidden = !ativa;
    aviso.hidden = !pronta;
  }

  // Apaga as cópias, para a imagem anterior não ficar em memória.
  function esquecer() {
    pronta = false;
    memoria.esquecer();
    for (const canvas of [original, mosaico, visivel]) ajustarTamanho(canvas, 0, 0);
    mostrar();
  }

  function mudar(valor) {
    ativa = valor;
    localStorage.setItem(CHAVE, ativa ? 'sim' : 'nao');
    esquecer();
    aoMudar();
  }

  botao.addEventListener('click', () => mudar(!ativa));
  opcao.addEventListener('change', () => mudar(opcao.checked));
  mostrar();

  return {
    ativa: () => ativa,

    // Guarda a imagem a analisar. Só fica à vista depois de tapar().
    captar(fonte) {
      ajustarTamanho(original, fonte.videoWidth || fonte.width, fonte.videoHeight || fonte.height);
      const ctx = original.getContext('2d');
      ctx.fillStyle = '#000'; // Numa imagem com transparência, o mosaico deixava ver o que tapa.
      ctx.fillRect(0, 0, original.width, original.height);
      ctx.drawImage(fonte, 0, 0);
      return original;
    },

    // Mostra a imagem captada com um mosaico nas zonas indicadas.
    tapar(caixas, agora = performance.now()) {
      const { width, height } = original;
      const grelha = criarGrelha(width, height);
      const { colunas, linhas } = grelha;
      const tapadas = memoria.atualizar(celulasDasCaixas(caixas, grelha), agora);

      // A imagem reduzida a um píxel por célula, só com as células a tapar.
      ajustarTamanho(mosaico, colunas, linhas);
      const reduzida = mosaico.getContext('2d');
      reduzida.imageSmoothingQuality = 'high'; // Faz a média de cada célula.
      reduzida.drawImage(original, 0, 0, colunas, linhas);
      for (let i = 0; i < colunas * linhas; i += 1) {
        if (!tapadas.has(i)) reduzida.clearRect(i % colunas, Math.floor(i / colunas), 1, 1);
      }

      ajustarTamanho(visivel, width, height);
      const ctx = visivel.getContext('2d');
      ctx.drawImage(original, 0, 0);
      ctx.imageSmoothingEnabled = false; // Mantém os quadrados nítidos ao ampliar.
      ctx.drawImage(mosaico, 0, 0, width, height);
      pronta = true;
      escrever(
        aviso,
        tapadas.size > 0
          ? 'Há pessoas tapadas. Também ficam tapadas nas imagens guardadas, no relatório e na imagem enviada à IA.'
          : 'O modelo não encontrou pessoas. Confirma a imagem antes de a partilhares.',
      );
      mostrar();
    },

    // Imagem já tapada, ou null se ainda não existir.
    imagem: () => (pronta ? visivel : null),
    esquecer,
  };
}
