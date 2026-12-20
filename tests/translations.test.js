import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { traduzirCategoria } from '../public/js/translations.js';

const require = createRequire(import.meta.url);
const { CLASSES } = require('@tensorflow-models/coco-ssd/dist/classes.js');

test('as 80 categorias do modelo têm traduções únicas', () => {
  const categorias = Object.values(CLASSES).map((c) => c.displayName);
  assert.equal(categorias.length, 80);
  // As traduções começam por maiúscula: devolver o nome original indica uma falta.
  const emFalta = categorias.filter((c) => traduzirCategoria(c) === c);
  assert.deepEqual(emFalta, []);
  assert.equal(new Set(categorias.map(traduzirCategoria)).size, 80);
});

test('uma categoria desconhecida mantém o nome original', () => {
  assert.equal(traduzirCategoria('robot'), 'robot');
});
