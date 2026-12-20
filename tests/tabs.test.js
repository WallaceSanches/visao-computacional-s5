import { test } from 'node:test';
import assert from 'node:assert/strict';
import { proximoSeparador } from '../public/js/tabs.js';

test('as setas percorrem os separadores em círculo', () => {
  assert.equal(proximoSeparador('ArrowDown', 0, 8), 1);
  assert.equal(proximoSeparador('ArrowRight', 7, 8), 0);
  assert.equal(proximoSeparador('ArrowUp', 0, 8), 7);
  assert.equal(proximoSeparador('ArrowLeft', 3, 8), 2);
  assert.equal(proximoSeparador('Home', 5, 8), 0);
  assert.equal(proximoSeparador('End', 5, 8), 7);
});

test('as outras teclas mantêm o seu efeito habitual', () => {
  for (const tecla of ['Tab', 'Enter', ' ', 'a']) assert.equal(proximoSeparador(tecla, 2, 8), null);
});
