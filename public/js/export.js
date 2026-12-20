// Exportação do histórico de deteções em CSV e JSON.

import { t } from './i18n.js';
import { traduzirCategoria } from './translations.js';

export const NOMES_ORIGEM = { camara: 'Câmara', monitorizacao: 'Monitorização', imagem: 'Imagem' };

const doisDigitos = (n) => String(n).padStart(2, '0');

// Data e hora locais no formato AAAA-MM-DD HH:MM:SS, que o Excel reconhece como data.
export function dataHoraLocal(milissegundos) {
  const d = new Date(milissegundos);
  const data = [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(doisDigitos).join('-');
  const hora = [d.getHours(), d.getMinutes(), d.getSeconds()].map(doisDigitos).join(':');
  return `${data} ${hora}`;
}

// O ponto e vírgula, o CRLF e a marca inicial (BOM) fazem o Excel em português abrir o
// ficheiro já em colunas e com os acentos corretos. Os valores vêm todos de listas
// conhecidas ou são números, por isso não contêm separadores nem fórmulas.
export function paraCsv(registos) {
  const cabecalho = [
    t('Início'),
    t('Fim'),
    t('Objeto'),
    t('Quantidade máxima'),
    t('Confiança máxima (%)'),
    t('Origem'),
  ];
  const linhas = registos.map((r) => [
    dataHoraLocal(r.inicio),
    dataHoraLocal(r.fim),
    traduzirCategoria(r.categoria),
    r.quantidade,
    Math.round(r.confianca * 100),
    t(NOMES_ORIGEM[r.origem]),
  ]);
  return `\uFEFF${[cabecalho, ...linhas].map((linha) => `${linha.join(';')}\r\n`).join('')}`;
}

// No JSON, as datas ficam no formato ISO 8601, em UTC, para serem lidas por outros programas.
export function paraJson(registos, agora = new Date()) {
  const dados = {
    exportadoEm: agora.toISOString(),
    total: registos.length,
    registos: registos.map((r) => ({
      inicio: new Date(r.inicio).toISOString(),
      fim: new Date(r.fim).toISOString(),
      categoria: r.categoria,
      objeto: traduzirCategoria(r.categoria),
      quantidadeMaxima: r.quantidade,
      confiancaMaxima: r.confianca,
      origem: r.origem,
    })),
  };
  return JSON.stringify(dados, null, 2);
}

// Nome com a data e a hora, por exemplo "detecoes_2026-01-31_10-20-30".
export function nomeComData(prefixo) {
  return `${prefixo}_${dataHoraLocal(Date.now()).replace(' ', '_').replaceAll(':', '-')}`;
}

// O ficheiro é criado no próprio browser: nada passa pelo servidor.
export function descarregar(conteudo, prefixo, extensao) {
  const endereco = URL.createObjectURL(conteudo);
  const ligacao = document.createElement('a');
  ligacao.href = endereco;
  ligacao.download = `${nomeComData(prefixo)}.${extensao}`;
  ligacao.click();
  // Dá tempo ao browser para iniciar a transferência antes de libertar a memória.
  setTimeout(() => URL.revokeObjectURL(endereco), 10_000);
}
