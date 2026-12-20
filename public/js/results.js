// Lista dos objetos identificados, agrupados e contados por categoria.

import { corDaCategoria } from './colors.js';
import { formatarConfianca } from './drawing.js';
import { criarIcone } from './families.js';
import { t } from './i18n.js';
import { ordenarPorNome, traduzirCategoria } from './translations.js';

// A ordem alfabética mantém cada categoria no mesmo sítio quando as percentagens oscilam.
export function agruparPorCategoria(detecoes) {
  const grupos = [...Map.groupBy(detecoes, (d) => d.categoria)].map(([categoria, objetos]) => ({
    categoria,
    nome: traduzirCategoria(categoria),
    confiancas: objetos.map((o) => o.confianca),
  }));
  return ordenarPorNome(grupos);
}

// append() insere o texto como texto e nunca como HTML (proteção contra XSS).
export function criarElemento(etiqueta, classe, ...conteudo) {
  const novo = document.createElement(etiqueta);
  novo.className = classe;
  novo.append(...conteudo);
  return novo;
}

function criarBarra(confianca) {
  const barra = document.createElement('progress');
  barra.value = confianca;
  barra.setAttribute('aria-hidden', 'true'); // Repete a percentagem já escrita.
  return barra;
}

// Com um só objeto, a percentagem fica junto ao nome. Com vários, cada um tem a sua linha.
export function criarItemGrupo({ categoria, nome, confiancas }) {
  const n = confiancas.length;
  const valor = n === 1 ? formatarConfianca(confiancas[0]) : t('{n} objetos', { n });
  const titulo = criarElemento(
    'div',
    'grupo-titulo',
    criarIcone(categoria),
    criarElemento('span', '', nome),
    criarElemento('span', '', valor),
  );
  const barras =
    n === 1
      ? [criarBarra(confiancas[0])]
      : confiancas.map((confianca) =>
          criarElemento('div', 'grupo-objeto', criarBarra(confianca), formatarConfianca(confianca)),
        );

  const item = criarElemento('li', 'grupo', titulo, ...barras);
  item.style.setProperty('--cor', corDaCategoria(categoria));
  return item;
}
