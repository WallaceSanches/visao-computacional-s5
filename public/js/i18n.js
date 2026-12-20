// Interface em português e em inglês.
// Os textos são escritos em português, no HTML e no código. Quando o idioma é o inglês,
// são substituídos pela tradução que está em texts-en.js.

import { TEXTOS_EN } from './texts-en.js';

const CHAVE = 'idioma';

let idioma = 'pt';
const ouvintes = [];
// Textos que mudam durante a utilização: elemento → função que o volta a escrever.
const dinamicos = new Map();

export const idiomaAtual = () => idioma;

// Região usada nos formatos de data e número e na ordem alfabética.
export const regiao = () => (idioma === 'en' ? 'en-GB' : 'pt-PT');

export function formatarNumero(valor, casas = 0) {
  return valor.toLocaleString(regiao(), { minimumFractionDigits: casas, maximumFractionDigits: casas });
}

// Devolve o texto no idioma atual, com {nome} substituído pelo valor indicado.
export function t(texto, valores = {}) {
  const traduzido = idioma === 'en' ? (TEXTOS_EN[texto] ?? texto) : texto;
  return traduzido.replace(/\{(\w+)\}/g, (_, nome) => valores[nome]);
}

// Escreve um texto e volta a escrevê-lo quando o idioma muda. "valores" pode ser uma
// função, se também depender do idioma. O texto nunca é interpretado como HTML.
export function escrever(elemento, texto, valores = {}) {
  const atualizar = () => {
    const novo = t(texto, typeof valores === 'function' ? valores() : valores);
    if (elemento.textContent !== novo) elemento.textContent = novo;
  };
  dinamicos.set(elemento, atualizar);
  atualizar();
}

// Para listas e tabelas, que têm de ser construídas de novo.
export function aoMudarIdioma(funcao) {
  ouvintes.push(funcao);
}

// Textos fixos do HTML, exceto os marcados com translate="no". Na versão de ficheiro único, o
// código e o modelo estão dentro da página e também ficam de fora.
function recolherTextosFixos() {
  const fixos = [];
  const percurso = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_TEXT);
  while (percurso.nextNode()) {
    const no = percurso.currentNode;
    if (no.parentElement.closest('script, style, [translate="no"]')) continue;
    const original = no.data;
    const texto = original.trim();
    if (!texto) continue;
    fixos.push(() => {
      no.data = original.replace(texto, () => t(texto));
    });
  }
  for (const elemento of document.querySelectorAll('[aria-label]')) {
    const texto = elemento.getAttribute('aria-label');
    fixos.push(() => elemento.setAttribute('aria-label', t(texto)));
  }
  return fixos;
}

// Tem de ser chamada antes de qualquer texto da página ser alterado.
export function iniciarIdioma(botao) {
  const fixos = recolherTextosFixos();

  function aplicar() {
    document.documentElement.lang = regiao();
    // O botão indica o idioma para o qual muda, escrito nesse idioma.
    botao.textContent = idioma === 'pt' ? 'English' : 'Português';
    botao.lang = idioma === 'pt' ? 'en' : 'pt-PT';
    for (const atualizar of [...fixos, ...dinamicos.values(), ...ouvintes]) atualizar();
  }

  botao.addEventListener('click', () => {
    idioma = idioma === 'pt' ? 'en' : 'pt';
    localStorage.setItem(CHAVE, idioma);
    aplicar();
  });

  idioma = localStorage.getItem(CHAVE) === 'en' ? 'en' : 'pt';
  aplicar();
}
