import { test } from 'node:test';
import assert from 'node:assert/strict';
import { separarEtiquetas } from '../public/js/drawing.js';

const ALTURA = 28;
const etiqueta = (x, y, largura = 100) => ({ x, y, largura });

test('as etiquetas que não se tocam ficam onde estavam', () => {
  const etiquetas = [etiqueta(0, 0), etiqueta(120, 0), etiqueta(0, 40)];
  assert.deepEqual(separarEtiquetas(etiquetas, 600), etiquetas);
});

test('as etiquetas sobrepostas descem até haver espaço', () => {
  const colocadas = separarEtiquetas([etiqueta(0, 10), etiqueta(50, 12), etiqueta(20, 5)], 600);
  assert.equal(colocadas[0].y, 10);
  for (const [i, a] of colocadas.entries()) {
    for (const b of colocadas.slice(i + 1)) {
      assert.ok(Math.abs(a.y - b.y) >= ALTURA, `${a.y} e ${b.y}`);
    }
  }
});

test('sem espaço por baixo, a etiqueta sobe; sem espaço nenhum, fica onde estava', () => {
  const alturas = (etiquetas, altura) => separarEtiquetas(etiquetas, altura).map(({ y }) => y);
  assert.deepEqual(alturas([etiqueta(0, 60), etiqueta(0, 62)], 100), [60, 27]);
  assert.deepEqual(alturas([etiqueta(0, 10), etiqueta(0, 12)], 50), [10, 12]);
});

test('as etiquetas não ficam por baixo dos comandos', () => {
  const selo = { x: 0, y: 12, largura: 160, altura: 40 };
  const comandos = { x: 100, y: 520, largura: 400, altura: 68 };
  const etiquetas = [etiqueta(4, 10), etiqueta(200, 10), etiqueta(200, 540)];
  const colocadas = separarEtiquetas(etiquetas, 600, [selo, comandos]);
  assert.deepEqual(colocadas.map(({ y }) => y), [57, 10, 487]);
});
