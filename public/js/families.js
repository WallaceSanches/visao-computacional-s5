// Família de cada categoria, segundo a organização do COCO, e o ícone que a representa. Os
// desenhos estão em visao.html, nos símbolos "familia-…".

import { listarCategorias } from './translations.js';

// As categorias do COCO estão ordenadas por família. Cada família começa na categoria indicada.
const PRIMEIRA_CATEGORIA = {
  person: 'pessoa',
  bicycle: 'veiculo',
  'traffic light': 'rua',
  bird: 'animal',
  backpack: 'acessorio',
  frisbee: 'desporto',
  bottle: 'cozinha',
  banana: 'comida',
  chair: 'mobilia',
  tv: 'eletronica',
  microwave: 'eletrodomestico',
  book: 'casa',
};

const familias = new Map();
let familiaAtual = '';
for (const { categoria } of listarCategorias()) {
  familiaAtual = PRIMEIRA_CATEGORIA[categoria] ?? familiaAtual;
  familias.set(categoria, familiaAtual);
}

export const familiaDaCategoria = (categoria) => familias.get(categoria);

// Ícone para as listas da página.
export function criarIcone(categoria) {
  const [svg, uso] = ['svg', 'use'].map((nome) =>
    document.createElementNS('http://www.w3.org/2000/svg', nome),
  );
  svg.setAttribute('aria-hidden', 'true');
  uso.setAttribute('href', `#familia-${familiaDaCategoria(categoria)}`);
  svg.append(uso);
  return svg;
}

const desenhos = new Map();

// O mesmo ícone, para o canvas. Ocupa uma área de 24 × 24 e só é lido da página uma vez.
export function desenhoDaFamilia(categoria) {
  const familia = familiaDaCategoria(categoria);
  if (!desenhos.has(familia)) {
    const traco = document.querySelector(`#familia-${familia} path`);
    desenhos.set(familia, new Path2D(traco.getAttribute('d')));
  }
  return desenhos.get(familia);
}
