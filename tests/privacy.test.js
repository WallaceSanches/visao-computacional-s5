import { test } from 'node:test';
import assert from 'node:assert/strict';
import { celulasDasCaixas, criarGrelha, criarMemoriaDeCelulas } from '../public/js/privacy.js';

test('as células são quase quadradas e cobrem a imagem toda', () => {
  const grelhas = [[1920, 1080], [960, 640], [480, 640], [1281, 719], [3000, 100]];
  for (const [largura, altura] of grelhas) {
    const { colunas, linhas } = criarGrelha(largura, altura);
    assert.equal(Math.min(colunas, linhas), 10);
    const proporcao = largura / colunas / (altura / linhas);
    assert.ok(Math.abs(proporcao - 1) < 0.06, `${largura} × ${altura}: ${proporcao}`);
  }
});

test('cada caixa fica coberta por inteiro, com uma margem', () => {
  const grelha = criarGrelha(1000, 1000); // 10 × 10 células de 100 píxeis.
  const celulas = (...caixas) => [...celulasDasCaixas(caixas, grelha)].sort((a, b) => a - b);
  assert.deepEqual(celulas([110, 110, 80, 80]), [11]);
  // Com a margem, esta caixa passa às células vizinhas.
  assert.deepEqual(celulas([101, 110, 98, 80]), [10, 11, 12]);
  assert.deepEqual(celulas([150, 150, 100, 10]), [11, 12]);
  // Uma caixa que sai da imagem só conta na parte visível.
  assert.deepEqual(celulas([-50, -50, 100, 100]), [0]);
  assert.deepEqual(celulas([950, 950, 100, 100]), [99]);
  assert.deepEqual(celulas(), []);
});

test('uma célula continua tapada durante 700 ms depois de a pessoa deixar de ser vista', () => {
  const memoria = criarMemoriaDeCelulas();
  assert.deepEqual([...memoria.atualizar(new Set([1, 2]), 1000)], [1, 2]);
  assert.deepEqual([...memoria.atualizar(new Set([2]), 1600)], [1, 2]);
  assert.deepEqual([...memoria.atualizar(new Set(), 1700)], [2]);
  assert.deepEqual([...memoria.atualizar(new Set(), 2300)], []);
  memoria.atualizar(new Set([5]), 3000);
  memoria.esquecer(); // Outra câmara ou outra imagem.
  assert.deepEqual([...memoria.atualizar(new Set(), 3001)], []);
});
