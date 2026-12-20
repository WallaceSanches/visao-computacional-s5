// Histórico local das deteções. Guarda texto e números neste browser, nunca imagens.

import { corDaCategoria } from './colors.js';
import { AUSENCIA_MS } from './config.js';
import { perguntar } from './dialog.js';
import { formatarConfianca } from './drawing.js';
import { descarregar, NOMES_ORIGEM, paraCsv, paraJson } from './export.js';
import { aoMudarIdioma, escrever, regiao, t } from './i18n.js';
import { agruparPorCategoria, criarElemento } from './results.js';
import { listarCategorias, traduzirCategoria } from './translations.js';

const CHAVE = 'historico';
const GRAVACAO_MS = 2000;
// Na análise contínua, ignora objetos vistos em menos análises: quase sempre são erros.
const ANALISES_MINIMAS = 3;
// Ao atingir o limite, são apagados os registos mais antigos.
export const MAXIMO_REGISTOS = 500;

// Evita guardar casas decimais sem significado.
const maiorConfianca = (confiancas) => Math.round(Math.max(...confiancas) * 1000) / 1000;

// "registos" está ordenado do mais antigo para o mais recente.
export function criarHistorico(registos = []) {
  // Categorias à vista na análise contínua: categoria → { registo, analises }.
  const presentes = new Map();
  // Instante da análise única que está a ser apresentada, ou null.
  let momento = null;

  return {
    registos,

    // Análise contínua, com ou sem monitorização: cada registo cobre o tempo em que uma
    // categoria esteve à vista, sem interrupções. Devolve os registos novos ou alterados.
    registar(detecoes, origem, agora = Date.now()) {
      const alterados = [];
      for (const { categoria, confiancas } of agruparPorCategoria(detecoes)) {
        let presenca = presentes.get(categoria);
        if (!presenca || agora - presenca.registo.fim >= AUSENCIA_MS) {
          const inicial = { inicio: agora, fim: agora, quantidade: 0, confianca: 0 };
          presenca = { registo: { categoria, origem, ...inicial }, analises: 0 };
          presentes.set(categoria, presenca);
        }

        const { registo } = presenca;
        registo.fim = Math.max(registo.fim, agora);
        registo.quantidade = Math.max(registo.quantidade, confiancas.length);
        registo.confianca = Math.max(registo.confianca, maiorConfianca(confiancas));

        presenca.analises += 1;
        if (presenca.analises === ANALISES_MINIMAS) {
          registos.push(registo);
          if (registos.length > MAXIMO_REGISTOS) registos.shift();
        }
        if (presenca.analises >= ANALISES_MINIMAS) alterados.push(registo);
      }
      return alterados;
    },

    // Análise única, de uma imagem ou da câmara em pausa. Se os filtros mudarem, o novo
    // resultado substitui o anterior: o histórico coincide com o que é apresentado.
    registarUnica(detecoes, origem, agora = Date.now()) {
      momento ??= agora;
      const anteriores = registos.filter((r) => r.inicio !== momento);
      const novos = agruparPorCategoria(detecoes).map(({ categoria, confiancas }) => ({
        categoria,
        origem,
        inicio: momento,
        fim: momento,
        quantidade: confiancas.length,
        confianca: maiorConfianca(confiancas),
      }));
      registos.splice(0, registos.length, ...[...anteriores, ...novos].slice(-MAXIMO_REGISTOS));
    },

    // O que surgir a seguir dá origem a registos novos.
    terminar() {
      presentes.clear();
      momento = null;
    },

    // Um objeto à vista continua no mesmo registo, se este se mantiver na lista nova.
    // Caso contrário, volta a ser registado.
    substituir(novos) {
      registos.splice(0, registos.length, ...novos);
      for (const [categoria, presenca] of presentes) {
        const { inicio } = presenca.registo;
        const igual = registos.find((r) => r.categoria === categoria && r.inicio === inicio);
        if (igual) presenca.registo = igual;
        else presentes.delete(categoria);
      }
    },
  };
}

const dataValida = (valor) =>
  typeof valor === 'number' && !Number.isNaN(new Date(valor).getTime());

// O armazenamento do browser pode ser alterado: só são aceites registos válidos.
export function lerHistorico(texto) {
  let dados = null;
  try {
    dados = JSON.parse(texto);
  } catch {
    // Começa com um histórico vazio.
  }
  const categorias = new Set(listarCategorias().map((c) => c.categoria));
  const valido = (r) =>
    categorias.has(r?.categoria) &&
    Object.hasOwn(NOMES_ORIGEM, r.origem) &&
    dataValida(r.inicio) &&
    dataValida(r.fim) &&
    r.fim >= r.inicio &&
    Number.isInteger(r.quantidade) &&
    r.quantidade > 0 &&
    typeof r.confianca === 'number' &&
    r.confianca >= 0 &&
    r.confianca <= 1;
  const registos = Array.isArray(dados?.registos) ? dados.registos.filter(valido) : [];
  return { ativo: dados?.ativo !== false, registos: registos.slice(-MAXIMO_REGISTOS) };
}

export function formatarDuracao(milissegundos) {
  if (milissegundos === 0) return '—'; // Análise única.
  if (milissegundos < 1000) return '< 1 s';
  const segundos = Math.floor(milissegundos / 1000);
  const minutos = Math.floor(segundos / 60);
  const horas = Math.floor(minutos / 60);
  if (horas > 0) return `${horas} h ${minutos % 60} min`;
  if (minutos > 0) return `${minutos} min ${segundos % 60} s`;
  return `${segundos} s`;
}

// Muda o texto só se for diferente: com a câmara, o histórico é revisto várias vezes por segundo.
function mudarTexto(elemento, texto) {
  if (elemento.textContent !== texto) elemento.textContent = texto;
}

// Liga o painel do histórico e devolve as funções usadas pela deteção. "aoMudar" é chamada
// quando os registos mudam.
export function iniciarHistorico({ aoMudar }) {
  const elemento = (id) => document.getElementById(id);
  const ativo = elemento('historico-ativo');
  const corpo = elemento('historico-corpo');
  const vazio = elemento('historico-vazio');
  const total = elemento('historico-total');
  const botaoCsv = elemento('historico-csv');
  const botaoJson = elemento('historico-json');
  const botaoApagar = elemento('historico-apagar');

  const guardado = lerHistorico(localStorage.getItem(CHAVE));
  const historico = criarHistorico(guardado.registos);
  const { registos } = historico;
  let linhas = new WeakMap(); // registo → linha da tabela
  let gravacao = null;

  function guardar() {
    clearTimeout(gravacao);
    gravacao = null;
    try {
      localStorage.setItem(CHAVE, JSON.stringify({ ativo: ativo.checked, registos }));
    } catch (erro) {
      // Sem espaço, a deteção continua e o histórico mantém-se até a página fechar.
      console.error('Não foi possível guardar o histórico:', erro);
    }
  }

  // A quantidade, a confiança e a duração são preenchidas em mostrarRegisto().
  function criarLinha({ categoria, origem, inicio }) {
    const nome = criarElemento('span', 'com-cor', traduzirCategoria(categoria));
    nome.style.setProperty('--cor', corDaCategoria(categoria));
    const data = new Date(inicio);
    const linha = document.createElement('tr');
    linha.insertCell().append(
      nome,
      criarElemento('small', 'maximos'),
      criarElemento('small', '', t(NOMES_ORIGEM[origem])),
    );
    linha.insertCell().append(
      data.toLocaleTimeString(regiao()),
      criarElemento('small', '', data.toLocaleDateString(regiao())),
    );
    linha.insertCell();
    return linha;
  }

  function mostrarRegisto(registo) {
    let linha = linhas.get(registo);
    if (!linha) {
      linha = criarLinha(registo);
      linhas.set(registo, linha);
      corpo.prepend(linha);
    }
    const { quantidade: n, confianca, inicio, fim } = registo;
    const objetos = n === 1 ? t('1 objeto') : t('{n} objetos', { n });
    mudarTexto(linha.querySelector('.maximos'), `${objetos}, ${formatarConfianca(confianca)}`);
    mudarTexto(linha.cells[2], formatarDuracao(fim - inicio));
  }

  function mostrarTotal() {
    const n = registos.length;
    if (n === 1) escrever(total, '1 registo.');
    else if (n < MAXIMO_REGISTOS) escrever(total, '{n} registos.', { n });
    else escrever(total, '{n} registos, o máximo: os mais antigos são apagados.', { n });
    vazio.hidden = n > 0;
    for (const botao of [botaoCsv, botaoJson, botaoApagar]) botao.disabled = n === 0;
  }

  function mostrarTudo() {
    corpo.replaceChildren();
    linhas = new WeakMap();
    registos.forEach(mostrarRegisto);
    mostrarTotal();
  }

  function substituir(novos) {
    historico.substituir(novos);
    mostrarTudo();
    aoMudar();
  }

  ativo.checked = guardado.ativo;
  mostrarTudo();
  aoMudarIdioma(mostrarTudo);

  ativo.addEventListener('change', () => {
    historico.terminar();
    guardar();
  });

  botaoCsv.addEventListener('click', () =>
    descarregar(new Blob([paraCsv(registos)], { type: 'text/csv;charset=utf-8' }), 'detecoes', 'csv'),
  );
  botaoJson.addEventListener('click', () =>
    descarregar(new Blob([paraJson(registos)], { type: 'application/json' }), 'detecoes', 'json'),
  );

  botaoApagar.addEventListener('click', async () => {
    if ((await perguntar(elemento('dialogo-apagar'))) !== 'apagar') return;
    substituir([]);
    guardar();
    ativo.focus(); // O botão fica inativo: o foco não se pode perder.
  });

  // Ao sair da página ou mudar de separador, grava o que estiver pendente.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden' && gravacao !== null) guardar();
  });

  // Outro separador alterou o histórico: usa a versão mais recente, para não a substituir.
  window.addEventListener('storage', ({ key, newValue }) => {
    if (key !== CHAVE) return;
    const recente = lerHistorico(newValue);
    ativo.checked = recente.ativo;
    substituir(recente.registos);
  });

  return {
    registos,
    registar(detecoes, origem) {
      if (!ativo.checked) return;
      const alterados = historico.registar(detecoes, origem);
      if (alterados.length === 0) return;
      alterados.forEach(mostrarRegisto);
      while (corpo.rows.length > registos.length) corpo.deleteRow(-1);
      mostrarTotal();
      aoMudar();
      // As alterações chegam várias vezes por segundo: são gravadas em conjunto.
      gravacao ??= setTimeout(guardar, GRAVACAO_MS);
    },
    registarUnica(detecoes, origem) {
      if (!ativo.checked) return;
      historico.registarUnica(detecoes, origem);
      mostrarTudo();
      aoMudar();
      guardar();
    },
    terminar: historico.terminar,
    apagarDaCamara() {
      substituir(registos.filter((r) => r.origem === 'imagem'));
      guardar();
    },
  };
}
