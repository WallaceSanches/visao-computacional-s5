import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { t } from '../public/js/i18n.js';
import { TEXTOS_EN } from '../public/js/texts-en.js';

const raiz = new URL('../', import.meta.url);
const ler = (caminho) => readFileSync(new URL(caminho, raiz), 'utf8');
const lerPasta = (pasta, aceitar) =>
  readdirSync(new URL(pasta, raiz)).filter(aceitar).map((nome) => ler(pasta + nome)).join('\n');

// Inclui os textos que só existem na versão de ficheiro único.
const html = [ler('public/visao.html'), lerPasta('single-file/', (nome) => nome.endsWith('.html'))]
  .join('\n')
  .replace(/<!--.*?-->/gs, '');
const codigo = [
  lerPasta('public/js/', (nome) => !['texts-en.js', 'translations.js'].includes(nome)),
  lerPasta('single-file/', (nome) => nome.endsWith('.js') && nome !== 'build.js'),
]
  .join('\n')
  .replace(/\/\/ .*$/gm, '') // Comentários.
  .replace(/console\.(error|warn)\([^;]*;/g, ''); // Mensagens técnicas, só para a consola.

// Textos visíveis e rótulos para leitores de ecrã, exceto os marcados com translate="no".
function textosDoHtml() {
  const traduzivel = html.replace(/<(\w+)[^>]*translate="no"[^>]*>.*?<\/\1>/gs, '\n');
  const rotulos = [...traduzivel.matchAll(/aria-label="([^"]*)"/g)].map(([, texto]) => texto);
  return [...traduzivel.replace(/<[^>]*>/g, '\n').split('\n'), ...rotulos]
    .map((texto) => texto.trim())
    .filter((texto) => /\p{L}/u.test(texto));
}

// Textos do código que parecem frases: têm espaços ou começam por maiúscula.
function textosDoCodigo() {
  const semTraducao = [
    'Português', // Nomes dos idiomas, escritos no próprio idioma.
    'English',
    'Content-Type',
    'NotSupportedError',
    'getUserMedia indisponível',
    'As bibliotecas TensorFlow.js ou COCO-SSD não foram carregadas.',
    'script, style, [translate="no"]', // Seletores CSS.
    '.palco-selo, .palco-erros :is(p, button), .palco-aviso, .ferramentas',
    'traffic light', // Categoria do modelo.
    ...['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft', 'Home', 'End'], // Teclas.
    '(min-width: 1000px)', // Condições CSS.
    '(prefers-reduced-motion: reduce)',
  ];
  return [...codigo.matchAll(/'([^'\n]*)'/g)]
    .map(([, texto]) => texto)
    .filter((texto) => /^\p{Lu}\p{Ll}|\p{L}\S* \S*\p{L}/u.test(texto) && !semTraducao.includes(texto));
}

test('todos os textos da página têm tradução para inglês', () => {
  const textos = [...textosDoHtml(), ...textosDoCodigo()];
  assert.ok(textos.length > 150);
  assert.deepEqual([...new Set(textos)].filter((texto) => !Object.hasOwn(TEXTOS_EN, texto)), []);
});

test('a tradução não tem textos a mais e mantém os mesmos valores', () => {
  const fontes = html + codigo + ler('server/openrouter.js') + ler('shared/openrouter.js');
  const valores = (texto) => (texto.match(/\{\w+\}/g) ?? []).sort();
  for (const [portugues, ingles] of Object.entries(TEXTOS_EN)) {
    assert.ok(fontes.includes(portugues), `sem utilização: ${portugues}`);
    assert.deepEqual(valores(ingles), valores(portugues), portugues);
  }
});

test('os valores substituem os nomes entre chavetas', () => {
  assert.equal(t('{ativas} de {total}', { ativas: 0, total: 80 }), '0 de 80');
  assert.equal(t('Imagem: {nome}', { nome: '$& {total}' }), 'Imagem: $& {total}');
  assert.equal(t(''), '');
});
