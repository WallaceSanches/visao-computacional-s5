// Relatório: uma folha com a imagem, os objetos, a linha do tempo e a descrição. É criado pela
// janela de impressão do browser, que também o guarda em PDF.

import { formatarConfianca } from './drawing.js';
import { nomeComData } from './export.js';
import { regiao, t } from './i18n.js';
import { criarElemento } from './results.js';
import { criarGrafico, dividirEmPeriodos } from './timeline.js';

// Só conta o que foi visto com a câmara, desde que foi ligada. Um só instante não tem duração
// para mostrar.
export function escolherPeriodo(registos, desde) {
  const daSessao = registos.filter((r) => r.origem !== 'imagem' && r.inicio >= desde);
  const [periodo] = dividirEmPeriodos(daSessao);
  return periodo?.fim > periodo?.inicio ? periodo : null;
}

// "obterDados" devolve o que está à vista nesse momento:
// - captura: canvas com a imagem e as caixas, ou null;
// - nome: nome do ficheiro de imagem, ou null com a câmara;
// - tapadas: true no modo privacidade;
// - grupos: objetos agrupados por categoria;
// - periodo: período da linha do tempo, ou null;
// - descricao: { texto, lang, aviso }, ou null.
export function iniciarRelatorio({ obterDados }) {
  const elemento = (id) => document.getElementById(id);
  const imagem = elemento('folha-imagem');
  // O nome proposto para o PDF é o título da página. É alterado o próprio texto, e não
  // document.title, que o trocaria por outro desconhecido de i18n.js.
  const titulo = document.querySelector('title').firstChild;
  let tituloOriginal = null;

  function mostrarImagem(captura) {
    imagem.hidden = !captura;
    imagem.width = captura?.width ?? 0;
    imagem.height = captura?.height ?? 0;
    if (captura) imagem.getContext('2d').drawImage(captura, 0, 0);
  }

  function preencher() {
    const { captura, nome, tapadas, grupos, periodo, descricao } = obterDados();
    const origem = nome === null ? t('Câmara') : t('Imagem: {nome}', { nome });
    const data = new Date().toLocaleString(regiao(), { dateStyle: 'long', timeStyle: 'short' });
    elemento('folha-origem').textContent = captura
      ? `${origem}, ${data}`
      : t('Ainda não há nenhuma imagem para apresentar.');
    elemento('folha-tapadas').hidden = !tapadas;
    mostrarImagem(captura);

    elemento('folha-lista').hidden = !captura;
    elemento('folha-tabela').hidden = grupos.length === 0;
    elemento('folha-sem-objetos').hidden = grupos.length > 0;
    elemento('folha-objetos').replaceChildren(
      ...grupos.map(({ nome: objeto, confiancas }) => {
        const valores = [objeto, confiancas.length, confiancas.map(formatarConfianca).join(', ')];
        return criarElemento('tr', '', ...valores.map((valor) => criarElemento('td', '', valor)));
      }),
    );

    elemento('folha-tempo').hidden = !periodo;
    elemento('folha-grafico').replaceChildren(...(periodo ? criarGrafico(periodo) : []));

    elemento('folha-descricao').hidden = !descricao;
    elemento('folha-texto').textContent = descricao?.texto ?? '';
    elemento('folha-texto').lang = descricao?.lang ?? '';
    elemento('folha-modelo').textContent = descricao?.aviso ?? '';
  }

  elemento('botao-relatorio').addEventListener('click', () => window.print());

  // Estes eventos também ocorrem com Ctrl+P.
  window.addEventListener('beforeprint', () => {
    preencher();
    tituloOriginal ??= titulo.data;
    titulo.data = nomeComData('relatorio');
  });
  window.addEventListener('afterprint', () => {
    titulo.data = tituloOriginal;
    tituloOriginal = null;
    mostrarImagem(null); // Apaga a cópia, para a imagem não ficar em memória.
  });
}
