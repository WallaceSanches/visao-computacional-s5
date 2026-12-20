import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resumirCandidatas } from '../public/js/decision.js';

const candidatas = {
  total: 1917,
  acimaDe: (minimo) =>
    [
      { categoria: 'person', confianca: 0.9, escolhida: true },
      { categoria: 'person', confianca: 0.7, escolhida: false },
      { categoria: 'cup', confianca: 0.6, escolhida: true },
      { categoria: 'cup', confianca: 0.2, escolhida: true },
    ].filter(({ confianca }) => confianca > minimo),
};

test('o resumo conta as caixas propostas, as aceites e as que ficam', () => {
  const contar = (...argumentos) => {
    const { total, acima, finais } = resumirCandidatas(candidatas, ...argumentos);
    return [total, acima.length, finais.length];
  };
  assert.deepEqual(contar(0.5), [1917, 3, 2]);
  assert.deepEqual(contar(0.1), [1917, 4, 3]);
  assert.deepEqual(contar(0.95), [1917, 0, 0]);
  // No modo privacidade, as caixas das pessoas não são mostradas.
  assert.deepEqual(contar(0.5, (categoria) => categoria !== 'person'), [1917, 1, 1]);
});
