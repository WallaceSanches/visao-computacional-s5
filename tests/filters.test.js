import { test } from 'node:test';
import assert from 'node:assert/strict';
import { filtrarDetecoes, lerFiltros, normalizar } from '../public/js/filters.js';

test('só passam objetos acima da confiança mínima e de categorias selecionadas', () => {
  const detecoes = [
    { categoria: 'person', confianca: 0.9 },
    { categoria: 'dog', confianca: 0.51 },
    { categoria: 'dog', confianca: 0.5 },
    { categoria: 'cat', confianca: 0.04 },
  ];
  const filtrar = (confianca, ...ignoradas) =>
    filtrarDetecoes(detecoes, { confianca, ignoradas: new Set(ignoradas) }).map((d) => d.confianca);

  assert.deepEqual(filtrar(50), [0.9, 0.51], 'superior a 50%, e não igual');
  assert.deepEqual(filtrar(0), [0.9, 0.51, 0.5, 0.04]);
  assert.deepEqual(filtrar(100), []);
  assert.deepEqual(filtrar(50, 'person'), [0.51]);
});

test('o limite de 20 objetos é aplicado depois dos filtros', () => {
  const pessoas = Array(25).fill({ categoria: 'person', confianca: 0.9 });
  const detecoes = [...pessoas, { categoria: 'dog', confianca: 0.8 }];
  assert.equal(filtrarDetecoes(detecoes, { confianca: 50, ignoradas: new Set() }).length, 20);
  assert.equal(filtrarDetecoes(detecoes, { confianca: 50, ignoradas: new Set(['person']) }).length, 1);
});

test('filtros guardados inválidos são substituídos por valores seguros', () => {
  const predefinidos = { confianca: 50, ignoradas: new Set() };
  for (const texto of [null, '', '{', 'null', '[]', '{"confianca":"90","ignoradas":"dog"}', '{"confianca":101}']) {
    assert.deepEqual(lerFiltros(texto), predefinidos);
  }
  assert.deepEqual(lerFiltros('{"confianca":0,"ignoradas":["dog","<b>",7]}'), {
    confianca: 0,
    ignoradas: new Set(['dog']),
  });
});

test('a procura de categorias ignora acentos, maiúsculas e espaços', () => {
  assert.equal(normalizar(' CÃO '), 'cao');
  assert.ok(normalizar('Lava-loiça ou lavatório').includes(normalizar('LOICA')));
});
