import { test } from 'node:test';
import assert from 'node:assert/strict';
import { agruparPorCategoria } from '../public/js/results.js';

test('os objetos são agrupados por categoria, por ordem alfabética', () => {
  const detecoes = [
    { categoria: 'person', confianca: 0.9 },
    { categoria: 'car', confianca: 0.8 },
    { categoria: 'person', confianca: 0.7 },
    { categoria: 'dog', confianca: 0.6 },
  ];
  // "Cão" fica antes de "Carro": os acentos não alteram a ordem das letras.
  assert.deepEqual(agruparPorCategoria(detecoes), [
    { categoria: 'dog', nome: 'Cão', confiancas: [0.6] },
    { categoria: 'car', nome: 'Carro', confiancas: [0.8] },
    { categoria: 'person', nome: 'Pessoa', confiancas: [0.9, 0.7] },
  ]);
  assert.deepEqual(agruparPorCategoria([]), []);
});
