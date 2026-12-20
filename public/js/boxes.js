// Camada das caixas: o canvas transparente por cima da imagem. Só volta a desenhar quando alguma
// coisa muda.

import { desenharCandidatas, desenharDetecoes } from './drawing.js';
import { criarSeguidor } from './tracking.js';

// Numa imagem guardada, as caixas são desenhadas como se ela tivesse este tamanho no ecrã. Uma
// imagem mais pequena é ampliada, para o texto ser legível.
const LADO_DA_CAPTURA = 960;
// Num ecrã mais estreito do que isto, o texto e os traços são reduzidos até 20%, para não taparem
// a imagem.
const LARGURA_NORMAL = 600;
// Elementos da página que ficam por cima da imagem. As etiquetas desviam-se deles.
const POR_CIMA = '.palco-selo, .palco-erros :is(p, button), .palco-aviso, .ferramentas';

export function iniciarCaixas() {
  const quadro = document.getElementById('quadro');
  const canvas = document.getElementById('canvas');
  const porCima = document.querySelectorAll(POR_CIMA);
  const menosMovimento = matchMedia('(prefers-reduced-motion: reduce)');
  const seguidor = criarSeguidor();
  let analisada = null; // Imagem da última análise: { largura, altura }.
  let detetadas = []; // Resultado dessa análise.
  let candidatas = null; // Caixas a mostrar em vez das deteções, ou null.
  let ocupadas = []; // Zonas do canvas tapadas por esses elementos.
  let pedido = null;

  // "ampliacao" é o número de píxeis do desenho por cada píxel da imagem analisada.
  function preencher(ctx, ampliacao, { caixas, comEtiquetas }, tapadas) {
    const noEcra = caixas.map((item) => ({ ...item, caixa: item.caixa.map((v) => v * ampliacao) }));
    const desenharCaixas = comEtiquetas ? desenharDetecoes : desenharCandidatas;
    desenharCaixas(ctx, noEcra, {
      largura: analisada.largura * ampliacao,
      altura: analisada.altura * ampliacao,
      ocupadas: tapadas,
    });
  }

  function desenhar() {
    const ctx = canvas.getContext('2d');
    ctx.reset();
    if (!analisada) return;
    const reducao = Math.max(0.8, Math.min(1, canvas.clientWidth / LARGURA_NORMAL));
    const largura = canvas.clientWidth / reducao;
    const altura = canvas.clientHeight / reducao;
    // A imagem é mostrada inteira e ao centro, como define "object-fit: contain".
    const ampliacao = Math.min(largura / analisada.largura, altura / analisada.altura);
    const margemX = (largura - analisada.largura * ampliacao) / 2;
    const margemY = (altura - analisada.altura * ampliacao) / 2;
    ctx.scale(canvas.width / largura, canvas.height / altura);
    ctx.translate(margemX, margemY);
    const tapadas = ocupadas.map((zona) => ({
      x: zona.x / reducao - margemX,
      y: zona.y / reducao - margemY,
      largura: zona.largura / reducao,
      altura: zona.altura / reducao,
    }));
    const deslizantes = { caixas: seguidor.posicoes(performance.now()), comEtiquetas: true };
    preencher(ctx, ampliacao, candidatas ?? deslizantes, tapadas);
  }

  function passo() {
    desenhar();
    pedido = seguidor.emMovimento(performance.now()) ? requestAnimationFrame(passo) : null;
  }

  function pedirDesenho() {
    pedido ??= requestAnimationFrame(passo);
  }

  // Um elemento escondido não tem tamanho, e não conta.
  function medirOcupadas() {
    const origem = canvas.getBoundingClientRect();
    ocupadas = Array.from(porCima, (elemento) => elemento.getBoundingClientRect())
      .filter(({ width, height }) => width && height)
      .map(({ x, y, width, height }) => ({
        x: x - origem.x,
        y: y - origem.y,
        largura: width,
        altura: height,
      }));
  }

  // Também é chamado quando um elemento aparece, desaparece ou muda de tamanho.
  const observador = new ResizeObserver(() => {
    // O canvas tem um ponto por cada ponto do ecrã, para o texto ficar nítido.
    canvas.width = Math.round(canvas.clientWidth * devicePixelRatio);
    canvas.height = Math.round(canvas.clientHeight * devicePixelRatio);
    medirOcupadas();
    desenhar();
  });
  for (const elemento of [quadro, ...porCima]) observador.observe(elemento);

  return {
    // "tamanho" é o da imagem analisada. Com "deslizar", as caixas acompanham o objeto desde a
    // posição anterior. Numa imagem parada, ficam logo no sítio certo.
    mostrar(detecoes, tamanho, deslizar) {
      analisada = { largura: tamanho.largura, altura: tamanho.altura };
      detetadas = detecoes;
      seguidor.atualizar(detecoes, performance.now(), deslizar && !menosMovimento.matches);
      pedirDesenho();
    },

    // { caixas, comEtiquetas } ou null, para voltar a mostrar as deteções.
    mostrarCandidatas(novas) {
      candidatas = novas;
      pedirDesenho();
    },

    limpar() {
      analisada = null;
      detetadas = [];
      candidatas = null;
      seguidor.limpar();
      pedirDesenho();
    },

    // Junta a imagem e as caixas num canvas novo, na resolução da análise. São as caixas da
    // última análise, as mesmas da lista, e não as que ainda estão a deslizar ou a desvanecer.
    capturar(fonte, { comCandidatas = true } = {}) {
      const largura = fonte.videoWidth || fonte.width;
      const altura = fonte.videoHeight || fonte.height;
      const ampliacao = LADO_DA_CAPTURA / Math.max(largura, altura);
      const pontosPorPixel = Math.max(1, 1 / ampliacao);
      const captura = document.createElement('canvas');
      captura.width = Math.round(largura * ampliacao * pontosPorPixel);
      captura.height = Math.round(altura * ampliacao * pontosPorPixel);
      const ctx = captura.getContext('2d');
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(fonte, 0, 0, captura.width, captura.height);
      ctx.scale(pontosPorPixel, pontosPorPixel);
      const ultimas = { caixas: detetadas, comEtiquetas: true };
      if (analisada) preencher(ctx, ampliacao, (comCandidatas && candidatas) || ultimas);
      return captura;
    },
  };
}
