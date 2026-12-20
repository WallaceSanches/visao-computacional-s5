import { test } from 'node:test';
import assert from 'node:assert/strict';
import { criarDetetorPresenca, lerConfiguracao } from '../public/js/alerts.js';
import { corDaCategoria } from '../public/js/colors.js';
import { listarCategorias } from '../public/js/translations.js';

test('cada uma das 80 categorias tem uma cor própria e estável', () => {
  const cores = listarCategorias().map(({ categoria }) => corDaCategoria(categoria));
  assert.equal(new Set(cores).size, 80);
  assert.equal(corDaCategoria('dog'), corDaCategoria('dog'));
});

test('um objeto só surge ou desaparece uma vez, e não enquanto está presente', () => {
  const presenca = criarDetetorPresenca(2000);
  // "+" indica um objeto que surgiu e "-" um que desapareceu.
  const avaliar = (categorias, agora) => {
    const { surgiram, desapareceram } = presenca.avaliar(categorias, agora);
    return [...surgiram.map((c) => `+${c}`), ...desapareceram.map((c) => `-${c}`)].join(' ');
  };
  assert.equal(avaliar(['dog', 'dog'], 0), '+dog');
  assert.equal(avaliar(['dog'], 1500), '');
  assert.equal(avaliar([], 2000), '');
  assert.equal(avaliar(['dog'], 3900), '', 'falha breve da deteção');
  assert.equal(avaliar(['cat'], 4000), '+cat');
  assert.equal(avaliar(['cat'], 5900), '', 'ainda não passaram 2 segundos sem o cão');
  assert.equal(avaliar(['cat'], 6000), '-dog');
  assert.equal(avaliar(['cat'], 9000), '');
  assert.equal(avaliar(['cat', 'dog'], 9100), '+dog');
  assert.equal(avaliar(['cat', 'dog'], 60_000), '', 'uma pausa na análise não é uma ausência');
  presenca.reiniciar();
  assert.equal(avaliar(['dog'], 60_100), '+dog');
});

test('uma configuração inválida é substituída por valores seguros', () => {
  const predefinida = { ativo: false, visual: false, volume: 50, categorias: [] };
  const adulterada = '{"ativo":"sim","visual":1,"volume":"x","categorias":"dog"}';
  for (const texto of [null, '', '{', '[]', adulterada]) {
    assert.deepEqual(lerConfiguracao(texto), predefinida);
  }
  // Uma configuração guardada antes de existirem alertas visuais continua válida.
  assert.deepEqual(lerConfiguracao('{"ativo":true,"volume":0,"categorias":["dog","dog","<b>"]}'), {
    ativo: true,
    visual: false,
    volume: 0,
    categorias: ['dog'],
  });
});
