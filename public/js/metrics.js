// Indicadores de desempenho da análise.

import { aoMudarIdioma, formatarNumero } from './i18n.js';

// Com 15 análises por segundo, a média corresponde ao último segundo.
const ANALISES_RECENTES = 15;

export function iniciarDesempenho() {
  const elemento = (id) => document.getElementById(id);
  const recentes = []; // Duração das últimas análises, em milissegundos.
  let total = 0;
  let carregamento = null;

  function mostrar() {
    if (carregamento !== null) {
      elemento('tempo-carregamento').textContent = `${formatarNumero(carregamento / 1000, 1)} s`;
    }
    if (total === 0) return;
    const media = recentes.reduce((soma, ms) => soma + ms, 0) / recentes.length;
    elemento('tempo-analise').textContent = `${formatarNumero(media)} ms`;
    elemento('total-analises').textContent = formatarNumero(total);
    // Com a placa gráfica, numBytesInGPU é a memória ocupada nela.
    const { numBytesInGPU, numBytes } = globalThis.tf.memory();
    elemento('memoria').textContent = `${formatarNumero((numBytesInGPU ?? numBytes) / 1024 ** 2)} MB`;
  }

  aoMudarIdioma(mostrar);

  return {
    registarCarregamento(ms) {
      carregamento = ms;
      mostrar();
    },
    registarAnalise(ms) {
      total += 1;
      recentes.push(ms);
      if (recentes.length > ANALISES_RECENTES) recentes.shift();
    },
    mostrar,
  };
}
