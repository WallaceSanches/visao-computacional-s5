import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { familiaDaCategoria } from '../public/js/families.js';
import { listarCategorias } from '../public/js/translations.js';

test('cada categoria pertence à família definida pelo COCO', () => {
  const totais = {};
  for (const { categoria } of listarCategorias()) {
    const familia = familiaDaCategoria(categoria);
    totais[familia] = (totais[familia] ?? 0) + 1;
  }
  assert.deepEqual(totais, {
    ...{ pessoa: 1, veiculo: 8, rua: 5, animal: 10, acessorio: 5, desporto: 10 },
    ...{ cozinha: 7, comida: 10, mobilia: 6, eletronica: 6, eletrodomestico: 5, casa: 7 },
  });
  assert.equal(familiaDaCategoria('giraffe'), 'animal');
  assert.equal(familiaDaCategoria('toilet'), 'mobilia');
  assert.equal(familiaDaCategoria('cell phone'), 'eletronica');
});

test('cada família tem um ícone na página, com um só traço', () => {
  const html = readFileSync(new URL('../public/visao.html', import.meta.url), 'utf8');
  const familias = new Set(listarCategorias().map(({ categoria }) => familiaDaCategoria(categoria)));
  for (const familia of familias) {
    const conteudo = html.match(new RegExp(`<symbol id="familia-${familia}"[^>]*>(.*)</symbol>`))?.[1];
    assert.match(conteudo, /^<path d="[^"]+"\/>$/, familia);
  }
});
