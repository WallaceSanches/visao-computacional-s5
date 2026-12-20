import { test } from 'node:test';
import assert from 'node:assert/strict';
import { paraCsv, paraJson } from '../public/js/export.js';
import { listarCategorias } from '../public/js/translations.js';

const inicio = new Date(2026, 0, 5, 9, 7, 3).getTime(); // 5 de janeiro de 2026, hora local.
const registos = [
  { categoria: 'dog', origem: 'camara', inicio, fim: inicio + 65_000, quantidade: 2, confianca: 0.876 },
  { categoria: 'traffic light', origem: 'imagem', inicio, fim: inicio, quantidade: 1, confianca: 0.5 },
];

test('o CSV abre em colunas e com acentos no Excel em português', () => {
  assert.equal(
    paraCsv(registos),
    '\uFEFFInício;Fim;Objeto;Quantidade máxima;Confiança máxima (%);Origem\r\n' +
      '2026-01-05 09:07:03;2026-01-05 09:08:08;Cão;2;88;Câmara\r\n' +
      '2026-01-05 09:07:03;2026-01-05 09:07:03;Semáforo;1;50;Imagem\r\n',
  );
});

test('nenhum nome de categoria altera as colunas do CSV ou é lido como fórmula', () => {
  for (const { nome } of listarCategorias()) assert.match(nome, /^\p{L}[^;"\r\n]*$/u);
});

test('o JSON usa datas ISO 8601 em UTC e mantém a categoria original', () => {
  const agora = new Date('2026-01-05T10:00:00Z');
  const dados = JSON.parse(paraJson(registos, agora));
  assert.equal(dados.exportadoEm, '2026-01-05T10:00:00.000Z');
  assert.equal(dados.total, 2);
  assert.deepEqual(dados.registos[0], {
    inicio: new Date(inicio).toISOString(),
    fim: new Date(inicio + 65_000).toISOString(),
    categoria: 'dog',
    objeto: 'Cão',
    quantidadeMaxima: 2,
    confiancaMaxima: 0.876,
    origem: 'camara',
  });
});
