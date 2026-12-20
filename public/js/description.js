// Descrição da cena com IA. É a única parte da aplicação que envia uma imagem para fora do
// computador, e só depois do clique no botão.

import { pedirDescricao } from './environment.js';
import { escrever, idiomaAtual, regiao, t } from './i18n.js';
import { capturarImagem, ErroDescricao } from './openrouter.js';

const AVISO = 'Texto gerado por IA ({modelo}). Pode conter erros.';
const AVISO_INCOMPLETA =
  'Texto gerado por IA ({modelo}). Pode conter erros. A resposta ficou incompleta por ter atingido o limite.';

// "obterFonte" devolve a imagem que está à vista, ou null.
export function iniciarDescricao({ obterFonte }) {
  const elemento = (id) => document.getElementById(id);
  const botao = elemento('botao-descrever');
  const aDescrever = elemento('a-descrever');
  const texto = elemento('descricao-cena');
  const acoes = elemento('acoes-descricao');
  const botaoCopiar = elemento('botao-copiar');
  const textoCopiar = elemento('texto-botao-copiar');
  const origem = elemento('origem-descricao');
  const mensagemErro = elemento('mensagem-erro-descricao');

  let pedido = null; // Pedido em curso, ou null.
  let resposta = null; // Descrição apresentada, ou null.

  function atualizar() {
    botao.disabled = pedido !== null || obterFonte() === null;
  }

  async function descrever() {
    limpar();
    const instante = new Date();
    const atual = new AbortController();
    pedido = atual;
    aDescrever.hidden = false;
    atualizar();
    texto.lang = regiao(); // O texto fica no idioma em que foi pedido.

    try {
      const captura = await capturarImagem(obterFonte());
      const recebida = await pedirDescricao(captura, idiomaAtual(), atual.signal);
      if (atual.signal.aborted) return;
      const { descricao, modelo, incompleta } = recebida;
      resposta = { descricao, modelo, instante, aviso: incompleta ? AVISO_INCOMPLETA : AVISO };
      texto.textContent = descricao;
      escrever(origem, resposta.aviso, { modelo });
      for (const parte of [texto, acoes, origem]) parte.hidden = false;
    } catch (erro) {
      if (atual.signal.aborted) return;
      if (erro instanceof ErroDescricao) {
        escrever(mensagemErro, erro.message);
      } else {
        console.error('Falha na descrição:', erro);
        escrever(mensagemErro, 'Não foi possível obter a descrição.');
      }
    } finally {
      if (pedido === atual) {
        pedido = null;
        aDescrever.hidden = true;
        atualizar();
      }
    }
  }

  // Cancela um pedido em curso e remove a descrição, que pertence à imagem anterior.
  function limpar() {
    pedido?.abort();
    pedido = null;
    resposta = null;
    texto.textContent = '';
    for (const parte of [aDescrever, texto, acoes, origem]) parte.hidden = true;
    escrever(mensagemErro, '');
    escrever(textoCopiar, 'Copiar descrição');
  }

  botao.addEventListener('click', descrever);

  botaoCopiar.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(texto.textContent);
      escrever(textoCopiar, 'Copiado');
      setTimeout(() => escrever(textoCopiar, 'Copiar descrição'), 2000);
    } catch {
      escrever(mensagemErro, 'Não foi possível copiar. Seleciona o texto e usa Ctrl+C.');
    }
  });

  return {
    atualizar,
    limpar,
    // Para o relatório: { texto, lang, aviso }, ou null. Com a câmara, a hora mostra que o texto
    // pode ser anterior à imagem impressa.
    atual: () =>
      resposta && {
        texto: resposta.descricao,
        lang: texto.lang,
        aviso: t('Pedida às {hora}. {aviso}', {
          hora: resposta.instante.toLocaleTimeString(regiao()),
          aviso: t(resposta.aviso, { modelo: resposta.modelo }),
        }),
      },
  };
}
