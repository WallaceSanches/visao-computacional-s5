// Carregamento do modelo COCO-SSD e deteção de objetos.

import { obterModelo } from './environment.js';

// São pedidos mais objetos do que os apresentados, para os filtros terem por onde escolher.
const MAXIMO_CANDIDATOS = 100;
// Duas caixas mais sobrepostas do que isto são consideradas o mesmo objeto (0 a 1).
const SOBREPOSICAO_MAXIMA = 0.5;
// Posição da categoria "person" na saída do modelo.
const POSICAO_PESSOA = 0;

let modelo = null;

// Devolve o nome do motor de cálculo usado: "webgl" (placa gráfica) ou "cpu".
export async function carregarModelo() {
  // As bibliotecas são carregadas em visao.html e ficam disponíveis como globais.
  const { tf, cocoSsd } = globalThis;
  if (!tf || !cocoSsd) {
    throw new Error('As bibliotecas TensorFlow.js ou COCO-SSD não foram carregadas.');
  }

  await tf.ready();
  const opcoes = { base: 'lite_mobilenet_v2', modelUrl: await obterModelo() };
  const carregar = () => cocoSsd.load(opcoes);
  if (tf.getBackend() === 'webgl') await compilarEmParalelo(tf, carregar);
  // load() também faz uma primeira inferência com uma imagem vazia ("aquecimento").
  modelo = await carregar();
  return tf.getBackend();
}

// Na primeira abertura, a placa gráfica tem de compilar cerca de 260 pequenos programas. Um a
// um, paravam a página durante 7 a 14 segundos. Aqui são pedidos todos de uma vez, através de um
// carregamento que não faz cálculos, e compilados em paralelo: medido, 3 segundos, e nenhuma
// paragem chega a meio segundo.
// A opção ainda é experimental no TensorFlow.js. Se falhar, load() compila-os da forma habitual.
async function compilarEmParalelo(tf, carregar) {
  const motor = tf.backend();
  tf.env().set('ENGINE_COMPILE_ONLY', true);
  try {
    const descartavel = await carregar();
    descartavel.dispose();
    await motor.checkCompileCompletionAsync();
  } catch (erro) {
    console.warn('Compilação em paralelo indisponível:', erro);
  } finally {
    tf.env().set('ENGINE_COMPILE_ONLY', false);
    motor.getUniformLocations(); // Completa os programas já pedidos, mesmo em caso de erro.
  }
}

export function modeloPronto() {
  return modelo !== null;
}

// "fonte" pode ser um vídeo, uma imagem ou um canvas. Devolve os objetos encontrados e as caixas
// que o modelo propôs, de onde eles foram escolhidos.
//
// Faz o mesmo que modelo.detect(), mas com a sobreposição máxima fixa. A biblioteca usa um
// só valor para a confiança mínima e para a sobreposição: com a confiança a 5%, duas caixas
// que mal se tocassem contariam como uma, e desapareceriam objetos bem visíveis.
// Depende de funções internas da biblioteca. Por isso, a versão 2.2.3 está fixada em
// package.json e o resultado é verificado em tests/detection.test.js.
export async function detetarObjetos(fonte) {
  const { tf } = globalThis;
  const tensores = [];
  try {
    const entrada = tf.tidy(() => tf.expandDims(tf.browser.fromPixels(fonte)));
    tensores.push(entrada);
    const [, altura, largura] = entrada.shape;

    const saidas = await modelo.model.executeAsync(entrada);
    tensores.push(...saidas);
    const [, numCaixas, numCategorias] = saidas[0].shape;
    // A leitura assíncrona, com data(), atrasa cada análise: medido, de 15 para 13,7 FPS.
    const [pontuacoes, caixas] = saidas.map((saida) => saida.dataSync());

    // Para cada caixa, fica só a categoria com maior confiança.
    const [maximos, categorias] = modelo.calculateMaxScores(pontuacoes, numCaixas, numCategorias);
    const tensorCaixas = tf.tensor2d(caixas, [numCaixas, 4]);
    tensores.push(tensorCaixas);
    const selecao = await tf.image.nonMaxSuppressionAsync(
      tensorCaixas,
      maximos,
      MAXIMO_CANDIDATOS,
      SOBREPOSICAO_MAXIMA,
      0, // Confiança mínima: é aplicada depois, pelos filtros.
    );
    tensores.push(selecao);
    const escolhidas = [...(await selecao.data())];

    const descrever = (indices) =>
      modelo
        .buildDetectedObjects(largura, altura, caixas, maximos, indices, categorias)
        // Cada caixa é [x, y, largura, altura].
        .map(({ class: categoria, score: confianca, bbox: caixa }) => ({ categoria, confianca, caixa }));
    const indicesOnde = (aceitar) => [...Array(numCaixas).keys()].filter(aceitar);

    return {
      largura,
      altura,
      detecoes: descrever(escolhidas),
      // As contas só são feitas se forem pedidas. "minimo" é a confiança, de 0 a 1.
      candidatas: {
        total: numCaixas,
        // Da maior para a menor confiança, como as deteções.
        acimaDe(minimo) {
          const indices = indicesOnde((i) => maximos[i] > minimo).sort((a, b) => maximos[b] - maximos[a]);
          return descrever(indices).map((candidata, n) => ({
            ...candidata,
            escolhida: escolhidas.includes(indices[n]),
          }));
        },
        // Todas as caixas onde pode estar uma pessoa, mesmo que outra categoria tenha maior
        // confiança: numa bicicleta, a caixa de quem a conduz pode não ser escolhida.
        pessoas(minimo) {
          const indices = indicesOnde((i) => pontuacoes[i * numCategorias + POSICAO_PESSOA] > minimo);
          return descrever(indices).map(({ caixa }) => caixa);
        },
      },
    };
  } finally {
    tf.dispose(tensores); // Liberta a memória da placa gráfica, mesmo em caso de erro.
  }
}
