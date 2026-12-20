// Uma cor fixa por categoria, usada nas caixas e na lista de resultados.

import { listarCategorias } from './translations.js';

// Este ângulo espalha os tons pelo círculo de cores, afastando categorias seguidas.
const ANGULO = 137.508;
const TOM_INICIAL = 200;
// Quatro luminosidades distinguem categorias com tons parecidos, como a chávena e a televisão.
// Nenhuma é escura, para o texto das etiquetas ser sempre legível.
const LUMINOSIDADES = [0.8, 0.64, 0.9, 0.72];

const indices = new Map(listarCategorias().map(({ categoria }, i) => [categoria, i]));

export function corDaCategoria(categoria) {
  const i = indices.get(categoria) ?? 0;
  const tom = ((TOM_INICIAL + i * ANGULO) % 360).toFixed(1);
  return `oklch(${LUMINOSIDADES[i % LUMINOSIDADES.length]} 0.15 ${tom})`;
}
