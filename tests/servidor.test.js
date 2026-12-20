import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { request } from 'node:http';
import { criarApp } from '../server/app.js';

let servidor;
let base;

before(async () => {
  servidor = criarApp().listen(0, '127.0.0.1');
  await once(servidor, 'listening');
  base = `http://127.0.0.1:${servidor.address().port}`;
});

after(() => servidor.close());

test('GET /api/estado responde 200 com estado ok', async () => {
  const resposta = await fetch(`${base}/api/estado`);
  assert.equal(resposta.status, 200);
  assert.deepEqual(await resposta.json(), { estado: 'ok' });
});

test('as respostas incluem os cabeçalhos de segurança', async () => {
  const { headers } = await fetch(`${base}/api/estado`);
  const csp = headers.get('content-security-policy');
  assert.match(csp, /default-src 'self'/);
  assert.doesNotMatch(csp, /unsafe|https?:|data:/, 'só são aceites ficheiros desta origem');
  assert.equal(headers.get('x-content-type-options'), 'nosniff');
  assert.match(headers.get('permissions-policy'), /camera=\(self\)/);
  assert.equal(headers.get('x-powered-by'), null);
});

test('só responde a pedidos dirigidos a este computador', async () => {
  // fetch() não permite alterar o cabeçalho Host.
  const pedir = async (anfitriao) => {
    const pedido = request(`${base}/api/estado`, { headers: { Host: anfitriao } }).end();
    const [resposta] = await once(pedido, 'response');
    resposta.resume();
    return resposta.statusCode;
  };
  assert.equal(await pedir('localhost:3000'), 200);
  assert.equal(await pedir('127.0.0.1:3000'), 200);
  assert.equal(await pedir('exemplo.pt:3000'), 403);
  assert.equal(await pedir('localhost.exemplo.pt'), 403);
});

test('ficheiros fora de public/ não são servidos', async () => {
  for (const caminho of ['/.env', '/package.json', '/server.js', '/..%2fpackage.json']) {
    const resposta = await fetch(base + caminho);
    assert.ok(resposta.status >= 400, `${caminho} devolveu ${resposta.status}`);
  }
});

test('a página principal é servida em / e em /visao.html', async () => {
  for (const caminho of ['/', '/visao.html']) {
    const resposta = await fetch(base + caminho);
    assert.equal(resposta.status, 200);
    assert.match(resposta.headers.get('content-type'), /text\/html/);
    const html = await resposta.text();
    assert.match(html, /<video id="video"/);
    assert.match(html, /<canvas id="canvas"/);
  }
});

test('as bibliotecas são servidas, mas o resto de node_modules não', async () => {
  for (const caminho of ['/vendor/tf.min.js', '/vendor/coco-ssd.min.js']) {
    const resposta = await fetch(base + caminho);
    assert.equal(resposta.status, 200, caminho);
    assert.match(resposta.headers.get('content-type'), /javascript/);
    await resposta.arrayBuffer();
  }
  for (const caminho of ['/vendor/', '/node_modules/express/package.json']) {
    assert.equal((await fetch(base + caminho)).status, 404, caminho);
  }
});

test('os ficheiros do modelo estão completos', async () => {
  const pasta = `${base}/models/ssdlite_mobilenet_v2`;
  const { weightsManifest } = await (await fetch(`${pasta}/model.json`)).json();
  const bytesPorTipo = { float32: 4, int32: 4, uint16: 2, uint8: 1, bool: 1 };

  for (const { paths, weights } of weightsManifest) {
    let esperado = 0;
    for (const { shape, dtype, quantization } of weights) {
      const bytes = bytesPorTipo[quantization?.dtype ?? dtype];
      esperado += shape.reduce((total, n) => total * n, 1) * bytes;
    }
    let recebido = 0;
    for (const ficheiro of paths) {
      const resposta = await fetch(`${pasta}/${ficheiro}`);
      assert.equal(resposta.status, 200, ficheiro);
      recebido += (await resposta.arrayBuffer()).byteLength;
    }
    assert.equal(recebido, esperado);
  }
});

test('a fotografia de exemplo é servida como JPEG', async () => {
  const resposta = await fetch(`${base}/assets/example.jpg`);
  assert.equal(resposta.status, 200);
  assert.match(resposta.headers.get('content-type'), /image\/jpeg/);
  const bytes = new Uint8Array(await resposta.arrayBuffer());
  assert.deepEqual([...bytes.subarray(0, 3)], [0xff, 0xd8, 0xff]);
});
