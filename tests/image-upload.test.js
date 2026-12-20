import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ErroImagem, validarFicheiro } from '../public/js/image-upload.js';

const ficheiro = (bytes, nome, type = '') => new File([new Uint8Array(bytes)], nome, { type });
const texto = (valor) => [...new TextEncoder().encode(valor)];

test('aceita JPEG, PNG e WebP pelo conteúdo', async () => {
  const jpeg = [0xff, 0xd8, 0xff, 0xe0];
  const png = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  const webp = [...texto('RIFF'), 1, 2, 3, 4, ...texto('WEBP')];
  assert.equal(await validarFicheiro(ficheiro(jpeg, 'a.jpg')), 'jpeg');
  assert.equal(await validarFicheiro(ficheiro(png, 'a.png')), 'png');
  assert.equal(await validarFicheiro(ficheiro(webp, 'a.webp')), 'webp');
});

test('recusa outros formatos, mesmo com extensão e tipo falsos', async () => {
  const conteudos = [
    '<svg xmlns="http://www.w3.org/2000/svg"/>',
    '<script>alert(1)</script>',
    'GIF89a',
    'RIFF0000WAVE',
  ];
  for (const conteudo of conteudos) {
    const falso = ficheiro(texto(conteudo), 'foto.jpg', 'image/jpeg');
    await assert.rejects(validarFicheiro(falso), ErroImagem, conteudo);
  }
});

test('recusa ficheiros vazios ou acima de 10 MB', async () => {
  await assert.rejects(validarFicheiro(ficheiro([], 'a.jpg')), /vazio/);
  const grande = { size: 10 * 1024 * 1024 + 1 };
  await assert.rejects(validarFicheiro(grande), (erro) => {
    assert.match(erro.message, /demasiado grande/);
    assert.deepEqual(erro.valores, { maximo: 10 });
    return true;
  });
});
