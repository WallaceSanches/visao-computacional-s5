// Linha do tempo: mostra quando cada objeto esteve à vista, com os registos do histórico.

import { corDaCategoria } from './colors.js';
import { formatarDuracao } from './history.js';
import { aoMudarIdioma, regiao, t } from './i18n.js';
import { criarElemento } from './results.js';
import { traduzirCategoria } from './translations.js';

// Uma pausa maior do que esta separa dois períodos de utilização.
const PAUSA_MAXIMA_MS = 15 * 60_000;
const MOSTRAR_SEGUNDOS_ATE_MS = 5 * 60_000;
const ATUALIZACAO_MS = 1000;

// Junta os registos em períodos de utilização, do mais recente para o mais antigo.
export function dividirEmPeriodos(registos) {
  const periodos = [];
  for (const registo of registos.toSorted((a, b) => a.inicio - b.inicio)) {
    const anterior = periodos.at(-1);
    if (anterior && registo.inicio - anterior.fim <= PAUSA_MAXIMA_MS) {
      anterior.fim = Math.max(anterior.fim, registo.fim);
      anterior.registos.push(registo);
    } else {
      periodos.push({ inicio: registo.inicio, fim: registo.fim, registos: [registo] });
    }
  }
  return periodos.reverse();
}

// Os registos da monitorização e da câmara podem tocar-se: o tempo em comum só conta uma vez.
function juntarIntervalos(registos) {
  const intervalos = [];
  for (const { inicio, fim } of registos.toSorted((a, b) => a.inicio - b.inicio)) {
    const anterior = intervalos.at(-1);
    if (anterior && inicio <= anterior.fim) anterior.fim = Math.max(anterior.fim, fim);
    else intervalos.push({ inicio, fim });
  }
  return intervalos;
}

// Uma linha por categoria, da que esteve mais tempo à vista para a que esteve menos. As posições
// são percentagens do período.
export function criarLinhas({ inicio, fim, registos }) {
  const percentagem = (ms) => (fim > inicio ? (100 * ms) / (fim - inicio) : 0);
  return [...Map.groupBy(registos, (r) => r.categoria)]
    .map(([categoria, doObjeto]) => {
      const intervalos = juntarIntervalos(doObjeto);
      return {
        categoria,
        total: intervalos.reduce((soma, i) => soma + i.fim - i.inicio, 0),
        faixas: intervalos.map((i) => ({
          inicio: percentagem(i.inicio - inicio),
          largura: percentagem(i.fim - i.inicio),
        })),
      };
    })
    .sort((a, b) => b.total - a.total);
}

function criarLinha({ categoria, total, faixas }) {
  const n = faixas.length;
  const vezes = n === 1 ? t('1 vez') : t('{n} vezes', { n });
  let detalhe = `${formatarDuracao(total)}, ${vezes}`;
  if (total === 0) detalhe = n === 1 ? t('um instante') : vezes; // Só análises únicas.
  const faixa = criarElemento(
    'div',
    'faixa',
    ...faixas.map(({ inicio, largura }) => {
      const marca = document.createElement('span');
      marca.style.setProperty('--inicio', `${inicio}%`);
      marca.style.setProperty('--largura', `${largura}%`);
      return marca;
    }),
  );
  const titulo = criarElemento(
    'p',
    'titulo-valor',
    criarElemento('strong', 'com-cor', traduzirCategoria(categoria)),
    criarElemento('span', 'ajuda', detalhe),
  );
  const linha = criarElemento('li', '', titulo, faixa);
  linha.style.setProperty('--cor', corDaCategoria(categoria));
  return linha;
}

// Elementos do gráfico de um período. Também é usado no relatório.
export function criarGrafico(periodo) {
  const { inicio, fim } = periodo;
  const opcoes = {
    hour: '2-digit',
    minute: '2-digit',
    ...(fim - inicio < MOSTRAR_SEGUNDOS_ATE_MS && { second: '2-digit' }),
  };
  const instantes = fim > inicio ? [inicio, (inicio + fim) / 2, fim] : [inicio];
  const horas = instantes.map((ms) =>
    criarElemento('span', '', new Date(ms).toLocaleTimeString(regiao(), opcoes)),
  );
  return [
    criarElemento('ul', 'linhas', ...criarLinhas(periodo).map(criarLinha)),
    criarElemento('div', 'horas', ...horas),
  ];
}

// "registos" é a lista do histórico, sempre atualizada, e "aberta" indica se o separador está à
// vista.
export function iniciarCronologia({ registos, aberta }) {
  const elemento = (id) => document.getElementById(id);
  const selecao = elemento('tempo-sessao');
  const escolha = elemento('tempo-escolha');
  const grafico = elemento('tempo-grafico');
  const vazio = elemento('tempo-vazio');
  let escolhido = null; // Início do período escolhido, ou null para acompanhar o mais recente.
  let espera = null;

  function nomear({ inicio, fim }) {
    const data = new Date(inicio).toLocaleDateString(regiao());
    const [de, ate] = [inicio, fim].map((ms) =>
      new Date(ms).toLocaleTimeString(regiao(), { hour: '2-digit', minute: '2-digit' }),
    );
    return de === ate ? `${data}, ${de}` : `${data}, ${de} – ${ate}`;
  }

  function mostrar() {
    const periodos = dividirEmPeriodos(registos);
    vazio.hidden = periodos.length > 0;
    escolha.hidden = periodos.length === 0;
    const atual = periodos.find((p) => p.inicio === escolhido) ?? periodos[0];

    // Reconstruir a lista fecharia o menu que o utilizador tivesse aberto.
    const opcoes = periodos.map((p) => new Option(nomear(p), p.inicio));
    const mudou =
      opcoes.length !== selecao.length || opcoes.some((o, i) => o.text !== selecao.options[i].text);
    if (mudou) selecao.replaceChildren(...opcoes);
    if (atual) selecao.value = atual.inicio;
    grafico.replaceChildren(...(atual ? criarGrafico(atual) : []));
  }

  selecao.addEventListener('change', () => {
    escolhido = selecao.selectedIndex === 0 ? null : Number(selecao.value);
    mostrar();
  });
  aoMudarIdioma(mostrar);

  return {
    mostrar,
    // Com a câmara, o histórico muda várias vezes por segundo: o gráfico só muda uma.
    atualizar() {
      if (!aberta()) return;
      espera ??= setTimeout(() => {
        espera = null;
        mostrar();
      }, ATUALIZACAO_MS);
    },
  };
}
