import { test } from 'node:test';
import assert from 'node:assert/strict';
import { criarSeguidor, diferenca } from '../public/js/tracking.js';

const cao = (x, confianca = 0.8) => ({ categoria: 'dog', confianca, caixa: [x, 0, 100, 100] });
const posicoesX = (seguidor, agora) => seguidor.posicoes(agora).map(({ caixa }) => Math.round(caixa[0]));

test('a diferença entre duas caixas tem em conta a posição e o tamanho', () => {
  assert.equal(diferenca([0, 0, 100, 100], [0, 0, 100, 100]), 0);
  assert.equal(diferenca([0, 0, 100, 100], [50, 0, 100, 100]), 0.25);
  assert.ok(diferenca([0, 0, 100, 100], [0, 0, 50, 50]) > diferenca([0, 0, 100, 100], [0, 0, 90, 90]));
});

test('a caixa desliza até à nova posição durante o intervalo entre análises', () => {
  const seguidor = criarSeguidor();
  seguidor.atualizar([cao(0)], 1000);
  seguidor.atualizar([cao(60)], 1100);
  assert.deepEqual(posicoesX(seguidor, 1100), [0]);
  assert.deepEqual(posicoesX(seguidor, 1150), [30]);
  assert.deepEqual(posicoesX(seguidor, 1200), [60]);
  assert.equal(seguidor.emMovimento(1150), true);
  assert.equal(seguidor.emMovimento(1250), false);
});

test('dois objetos da mesma categoria não trocam de caixa', () => {
  const seguidor = criarSeguidor();
  seguidor.atualizar([cao(0), cao(300)], 1000);
  seguidor.atualizar([cao(340), cao(40)], 1100); // A ordem depende da confiança e pode mudar.
  assert.deepEqual(posicoesX(seguidor, 1150), [20, 320]);
});

test('objetos de outra categoria ou muito afastados são novos e surgem no sítio certo', () => {
  const seguidor = criarSeguidor();
  seguidor.atualizar([cao(0)], 1000);
  seguidor.atualizar([{ ...cao(10), categoria: 'cat' }, cao(500)], 1100);
  assert.deepEqual(posicoesX(seguidor, 1100), [0, 10, 500]);
  const [perdido, ...novos] = seguidor.posicoes(1150);
  assert.equal(perdido.opacidade, 1);
  for (const { opacidade } of novos) assert.ok(opacidade > 0 && opacidade < 1);
});

test('uma falha numa só análise não faz a caixa desaparecer', () => {
  const seguidor = criarSeguidor();
  seguidor.atualizar([cao(0)], 1000);
  seguidor.atualizar([], 1070);
  assert.equal(seguidor.posicoes(1150)[0].opacidade, 1);
  seguidor.atualizar([cao(0)], 1140);
  assert.equal(seguidor.posicoes(1140).length, 1);

  // Sem voltar a ser visto, desvanece e é esquecido.
  seguidor.atualizar([], 1200);
  assert.ok(seguidor.posicoes(1380)[0].opacidade < 1);
  seguidor.atualizar([], 1500);
  assert.deepEqual(seguidor.posicoes(1500), []);
});

test('a caixa de um objeto parado não treme', () => {
  const seguidor = criarSeguidor();
  seguidor.atualizar([cao(0)], 1000);
  seguidor.atualizar([cao(2)], 1100);
  const [{ caixa }] = seguidor.posicoes(1200);
  assert.ok(caixa[0] > 0 && caixa[0] < 1, `${caixa[0]} píxeis em vez de 2`);
});

test('numa imagem, as caixas ficam logo no sítio certo', () => {
  const seguidor = criarSeguidor();
  seguidor.atualizar([cao(0)], 1000, false);
  seguidor.atualizar([cao(50, 0.6)], 1100, false);
  assert.deepEqual(seguidor.posicoes(1100), [{ ...cao(50, 0.6), opacidade: 1 }]);
  assert.equal(seguidor.emMovimento(1250), false);
  seguidor.limpar();
  assert.deepEqual(seguidor.posicoes(1300), []);
});
