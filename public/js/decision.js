// Separador "Decisão": mostra o caminho desde as caixas propostas pelo modelo até ao resultado.

import { escrever, formatarNumero } from './i18n.js';

// Com a câmara, os números mudariam 15 vezes por segundo e não se conseguiam ler.
const ATUALIZACAO_MS = 250;

// "candidatas" vem de detection.js, "minimo" é a confiança, de 0 a 1, e "permitida" indica se
// uma categoria pode ser mostrada.
export function resumirCandidatas(candidatas, minimo, permitida = () => true) {
  const acima = candidatas.acimaDe(minimo).filter(({ categoria }) => permitida(categoria));
  return { total: candidatas.total, acima, finais: acima.filter((c) => c.escolhida) };
}

// "aoMudar" é chamada quando o utilizador mexe nos comandos deste separador.
export function iniciarDecisao({ aoMudar }) {
  const elemento = (id) => document.getElementById(id);
  const passos = elemento('decisao-passos');
  const vazia = elemento('decisao-vazia');
  const controlo = elemento('decisao-confianca');
  const juntar = elemento('decisao-juntar');
  let ultimaEscrita = -Infinity;

  function escreverNumeros({ total, acima, finais }) {
    const percentagem = `${controlo.value}%`;
    escrever(elemento('decisao-valor'), '{valor}', { valor: percentagem });
    controlo.setAttribute('aria-valuetext', percentagem);
    escrever(elemento('decisao-texto'), 'com confiança superior a {percentagem}', { percentagem });
    const numeros = { total, acima: acima.length, finais: finais.length };
    for (const [nome, n] of Object.entries(numeros)) {
      escrever(elemento(`decisao-${nome}`), '{valor}', () => ({ valor: formatarNumero(n) }));
    }
    elemento('decisao-barra-acima').value = acima.length / total;
    elemento('decisao-barra-finais').value = finais.length / total;
  }

  for (const comando of [controlo, juntar]) {
    comando.addEventListener('input', () => {
      ultimaEscrita = -Infinity; // Responde logo a quem mexe no comando.
      aoMudar();
    });
  }

  return {
    // Ao abrir o separador, parte da confiança mínima que está nos filtros.
    abrir(confianca) {
      controlo.value = confianca; // O browser ajusta o valor aos limites do controlo.
      ultimaEscrita = -Infinity;
    },

    // Mostra uma análise e devolve as caixas a desenhar. Sem análise, devolve null.
    mostrar(candidatas, permitida) {
      vazia.hidden = candidatas !== null;
      passos.hidden = candidatas === null;
      if (!candidatas) return null;
      const resumo = resumirCandidatas(candidatas, controlo.value / 100, permitida);
      const agora = performance.now();
      if (agora - ultimaEscrita >= ATUALIZACAO_MS) {
        ultimaEscrita = agora;
        escreverNumeros(resumo);
      }
      return { caixas: juntar.checked ? resumo.finais : resumo.acima, comEtiquetas: juntar.checked };
    },
  };
}
