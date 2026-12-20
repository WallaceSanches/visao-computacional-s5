import { beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { carregarModelo, detetarObjetos } from '../public/js/detection.js';
import { obterModelo } from '../public/js/environment.js';

// São usadas as bibliotecas verdadeiras.
const require = createRequire(import.meta.url);
const tf = require('@tensorflow/tfjs');
const { ObjectDetection } = require('@tensorflow-models/coco-ssd');
tf.enableProdMode(); // Sem avisos na consola.
globalThis.tf = tf;

const PUBLICA = new URL('../public/', import.meta.url);
let pedidos;

// Os ficheiros do modelo são lidos do disco, como se viessem do servidor.
beforeEach((t) => {
  pedidos = [];
  t.mock.method(globalThis, 'fetch', async (endereco) => {
    pedidos.push(endereco);
    return new Response(readFileSync(new URL(endereco, PUBLICA)));
  });
});

test('cada ficheiro do modelo só é pedido uma vez, mesmo com dois carregamentos', async () => {
  const origem = await obterModelo();
  for (let i = 0; i < 2; i += 1) {
    const modelo = await tf.loadGraphModel(origem);
    assert.deepEqual(modelo.inputs[0].shape, [-1, -1, -1, 3]);
    modelo.dispose();
  }
  const pasta = 'models/ssdlite_mobilenet_v2/';
  const ficheiros = readdirSync(new URL(pasta, PUBLICA)).filter((nome) => nome !== 'LICENSE');
  assert.deepEqual(pedidos.sort(), ficheiros.map((nome) => pasta + nome).sort());
});

const imagem = { width: 200, height: 100, data: new Uint8Array(200 * 100 * 4) };

// O modelo é substituído por um falso, que devolve caixas conhecidas. "confiancas" associa a
// posição de cada categoria na saída do modelo (0 = pessoa, 1 = bicicleta, 17 = cão) ao seu
// valor e "limites" é [yMin, xMin, yMax, xMax].
async function usarModeloFalso(caixas) {
  const pontuacoes = caixas.map(({ confiancas }) =>
    Array.from({ length: 90 }, (_, i) => confiancas[i] ?? 0),
  );
  const detetor = new ObjectDetection('lite_mobilenet_v2');
  detetor.model = {
    executeAsync: async () => [
      tf.tensor3d([pontuacoes]),
      tf.tensor4d([caixas.map(({ limites }) => [limites])]),
    ],
  };
  globalThis.cocoSsd = { load: async () => detetor };
  await carregarModelo();
  return detetor;
}

test('objetos vizinhos são mantidos e caixas repetidas contam uma só vez', async () => {
  const detetor = await usarModeloFalso([
    { confiancas: { 0: 0.9 }, limites: [0, 0, 1, 0.5] },
    { confiancas: { 0: 0.8 }, limites: [0, 0.01, 1, 0.51] }, // A mesma pessoa.
    { confiancas: { 17: 0.3 }, limites: [0, 0.4, 1, 0.9] }, // Um cão, um pouco sobreposto.
    { confiancas: {}, limites: [0, 0, 0.1, 0.1] }, // Nenhum objeto.
  ]);
  const antes = tf.memory().numTensors;
  const { detecoes, largura, altura } = await detetarObjetos(imagem);
  assert.equal(tf.memory().numTensors, antes, 'toda a memória é libertada');
  assert.deepEqual([largura, altura], [200, 100]);

  assert.deepEqual(
    detecoes.map((d) => [d.categoria, d.confianca.toFixed(2), d.caixa.map(Math.round)]),
    [
      ['person', '0.90', [0, 0, 100, 100]],
      ['dog', '0.30', [80, 0, 100, 100]],
    ],
  );

  // Razão para não usar detect(): com a confiança a 5%, a biblioteca perde o cão.
  const daBiblioteca = await detetor.detect(imagem, 100, 0.05);
  assert.deepEqual(daBiblioteca.map((d) => d.class), ['person']);
});

test('as caixas propostas indicam quais foram escolhidas e onde pode estar uma pessoa', async () => {
  await usarModeloFalso([
    { confiancas: { 0: 0.6, 1: 0.8 }, limites: [0, 0, 1, 0.5] }, // Uma pessoa numa bicicleta.
    { confiancas: { 1: 0.4 }, limites: [0, 0, 1, 0.4] }, // A mesma bicicleta.
    { confiancas: { 0: 0.2 }, limites: [0, 0.5, 1, 1] },
  ]);
  const { candidatas } = await detetarObjetos(imagem);
  const resumir = (minimo) =>
    candidatas.acimaDe(minimo).map((c) => [c.categoria, c.confianca.toFixed(1), c.escolhida]);

  assert.equal(candidatas.total, 3);
  assert.deepEqual(resumir(0.3), [['bicycle', '0.8', true], ['bicycle', '0.4', false]]);
  assert.deepEqual(resumir(0.9), []);
  // A pessoa não é a categoria com maior confiança na primeira caixa, mas tem de ser tapada.
  assert.deepEqual(candidatas.pessoas(0.3), [[0, 0, 100, 100]]);
  assert.deepEqual(candidatas.pessoas(0.1), [[0, 0, 100, 100], [100, 0, 100, 100]]);
});
