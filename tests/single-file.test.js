import { test as teste } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';

// A criação do ficheiro usa Float16Array, que só existe a partir do Node.js 24.
const skip = globalThis.Float16Array ? false : 'requer o Node.js 24 ou superior';
const test = (nome, funcao) => teste(nome, { skip }, funcao);

const raiz = new URL('../', import.meta.url);
const html = skip ? '' : await (await import('../single-file/build.js')).criarFicheiroUnico();

const extrair = (expressao) => html.match(expressao)?.[1] ?? '';
const estilos = extrair(/<style>(.*?)<\/style>/s);
const codigo = extrair(/<script type="module">(.*?)<\/script>/s);
const pagina = html.replace(/<(script|style)\b[^>]*>.*?<\/\1>|<!--.*?-->/gs, '');

test('o ficheiro único não precisa de outros ficheiros', () => {
  const enderecos = [...pagina.matchAll(/\s(?:src|href)="([^"]*)"/g)].map(([, endereco]) => endereco);
  assert.ok(enderecos.length > 10);
  assert.deepEqual(
    enderecos.filter((endereco) => !/^(#|data:)/.test(endereco)),
    ['https://openrouter.ai/settings/keys'], // Só é aberto se o utilizador clicar.
  );
  assert.doesNotMatch(codigo, /^\s*import\b|\bimport\(/m);
  assert.doesNotMatch(estilos, /url\(|@import/);
});

test('a política de segurança só deixa executar o código original', () => {
  const politica = extrair(/http-equiv="Content-Security-Policy" content="([^"]*)"/);
  const hashes = (expressao) =>
    [...html.matchAll(expressao)].map(
      ([, texto]) => `'sha256-${createHash('sha256').update(texto).digest('base64')}'`,
    );
  // O módulo do projeto, o TensorFlow.js e o COCO-SSD. Os outros scripts só têm dados.
  const scripts = hashes(/<script(?: type="module")?>(.*?)<\/script>/gs);
  assert.equal(scripts.length, 3);
  assert.deepEqual(politica.split('; '), [
    "default-src 'none'",
    `script-src ${scripts.join(' ')}`,
    `style-src ${hashes(/<style>(.*?)<\/style>/gs).join(' ')}`,
    'img-src data:',
    'connect-src https://openrouter.ai/api/v1/chat/completions',
    "base-uri 'none'",
    "form-action 'none'",
  ]);
});

test('os pesos incluídos são os do modelo original, com 16 bits', () => {
  const pasta = 'public/models/ssdlite_mobilenet_v2/';
  const original = JSON.parse(readFileSync(new URL(`${pasta}model.json`, raiz)));
  const [{ paths, weights }] = original.weightsManifest;
  const pesosOriginais = Buffer.concat(paths.map((nome) => readFileSync(new URL(pasta + nome, raiz))));

  const estrutura = JSON.parse(extrair(/id="modelo-estrutura">([^<]*)/));
  const pesos = gunzipSync(Buffer.from(extrair(/id="modelo-pesos">([^<]*)/), 'base64'));
  assert.deepEqual(estrutura.modelTopology, original.modelTopology);
  assert.equal(estrutura.weightSpecs.length, weights.length);

  const ler = (dados, inicio, Tipo, total) =>
    new Tipo(new Uint8Array(dados.subarray(inicio, inicio + total * Tipo.BYTES_PER_ELEMENT)).buffer);
  let lidosOriginais = 0;
  let lidos = 0;
  estrutura.weightSpecs.forEach(({ quantization, ...especificacao }, i) => {
    assert.deepEqual(especificacao, weights[i]);
    const total = especificacao.shape.reduce((produto, n) => produto * n, 1);
    const Tipo = especificacao.dtype === 'int32' ? Int32Array : Float32Array;
    const TipoReduzido = quantization?.dtype === 'float16' ? Float16Array : Tipo;
    const antes = ler(pesosOriginais, lidosOriginais, Tipo, total);
    const depois = ler(pesos, lidos, TipoReduzido, total);
    lidosOriginais += antes.byteLength;
    lidos += depois.byteLength;
    // O erro máximo de um número de 16 bits é 0,05%. Perto de zero, é um valor fixo.
    const iguais = antes.every((v, n) => Math.abs(v - depois[n]) <= Math.max(Math.abs(v) * 2 ** -11, 2 ** -25));
    assert.ok(iguais, especificacao.name);
  });
  assert.equal(lidosOriginais, pesosOriginais.length);
  assert.equal(lidos, pesos.length);
});

test('os elementos e as funções referidos existem na página', () => {
  const ids = new Set([...html.matchAll(/\sid="([\w-]+)"/g)].map(([, id]) => id));
  const usados = [...codigo.matchAll(/(?:getElementById|elemento|lerDados)\('([\w-]+)'\)/g)].map(([, id]) => id);
  assert.ok(usados.length > 80);
  assert.deepEqual(usados.filter((id) => !ids.has(id)), []);

  // Os nomes que o guia de avaliação manda procurar no código.
  const nomes = [...pagina.matchAll(/<code[^>]*>([^<]*)<\/code>/g)].map(([, nome]) => nome);
  assert.ok(nomes.length > 10);
  for (const nome of nomes) {
    if (nome.startsWith('#')) assert.ok(ids.has(nome.slice(1)), nome);
    else if (nome !== '&lt;style&gt;') assert.match(codigo, new RegExp(`\\b${nome}\\(`), nome);
  }
});

test('o ficheiro não revela chaves nem dados do computador onde foi criado', () => {
  const projeto = pagina + estilos + codigo + extrair(/id="modelo-estrutura">([^<]*)/);
  assert.ok(!html.includes('sk-or-')); // O início das chaves da OpenRouter.
  assert.equal(projeto.match(/\b[a-z]:[\\/]|file:\/\/|[\w.+-]+@[\w-]+\.\w+/i)?.[0], undefined);
});
