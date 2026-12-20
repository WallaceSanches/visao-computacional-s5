// Filtros aplicados às deteções: confiança mínima e categorias.

import { CONFIANCA_PREDEFINIDA, MAXIMO_OBJETOS } from './config.js';
import { aoMudarIdioma, escrever } from './i18n.js';
import { listarCategorias, ordenarPorNome, traduzirCategoria } from './translations.js';

const CHAVE = 'filtros';
// Tempo sem alterações até um ajuste ser considerado definitivo.
const CONFIRMACAO_MS = 500;

// As deteções chegam ordenadas da maior para a menor confiança.
export function filtrarDetecoes(detecoes, { confianca, ignoradas }) {
  return detecoes
    .filter((d) => d.confianca > confianca / 100 && !ignoradas.has(d.categoria))
    .slice(0, MAXIMO_OBJETOS);
}

// Ignora valores inválidos, porque o armazenamento do browser pode ser alterado.
export function lerFiltros(texto) {
  let dados = null;
  try {
    dados = JSON.parse(texto);
  } catch {
    // Mantém os valores predefinidos.
  }
  const { confianca, ignoradas } = dados ?? {};
  const validas = new Set(listarCategorias().map((c) => c.categoria));
  return {
    confianca:
      Number.isInteger(confianca) && confianca >= 0 && confianca <= 100
        ? confianca
        : CONFIANCA_PREDEFINIDA,
    ignoradas: new Set(Array.isArray(ignoradas) ? ignoradas.filter((c) => validas.has(c)) : []),
  };
}

// Permite encontrar "Cão" escrevendo "cao".
export function normalizar(texto) {
  return texto
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim();
}

// Liga o painel de filtros. "aoMudar" é chamada a cada alteração e "aoConfirmar" quando o
// ajuste termina: os valores intermédios não podem encher o histórico nem disparar alertas.
export function iniciarFiltros({ aoMudar, aoConfirmar }) {
  const elemento = (id) => document.getElementById(id);
  const controlo = elemento('controlo-confianca');
  const valor = elemento('valor-confianca');
  const resumo = elemento('resumo-filtros');
  const resumoCategorias = elemento('resumo-categorias');
  const procura = elemento('procurar-categoria');
  const lista = elemento('lista-categorias');
  const semCategorias = elemento('sem-categorias');
  const botaoRepor = elemento('botao-repor-filtros');

  const filtros = lerFiltros(localStorage.getItem(CHAVE));
  let confirmados = { ...filtros };
  let espera = null;

  const opcoes = listarCategorias().map(({ categoria }) => {
    const caixa = document.createElement('input');
    caixa.type = 'checkbox';
    caixa.value = categoria;
    const texto = document.createElement('span');
    const rotulo = document.createElement('label');
    rotulo.append(caixa, texto);
    return { caixa, rotulo, texto, nome: '' };
  });

  // Escreve os nomes no idioma atual, por ordem alfabética.
  function mostrarNomes() {
    for (const opcao of opcoes) {
      opcao.nome = traduzirCategoria(opcao.caixa.value);
      opcao.texto.textContent = opcao.nome;
    }
    lista.append(...ordenarPorNome(opcoes).map((o) => o.rotulo));
    procurar();
  }

  function procurar() {
    const texto = normalizar(procura.value);
    for (const { nome, rotulo } of opcoes) rotulo.hidden = !normalizar(nome).includes(texto);
    semCategorias.hidden = opcoes.some((o) => !o.rotulo.hidden);
  }

  function mostrar() {
    const total = opcoes.length;
    const ativas = total - filtros.ignoradas.size;
    const percentagem = `${filtros.confianca}%`;

    controlo.value = filtros.confianca;
    controlo.setAttribute('aria-valuetext', percentagem);
    valor.textContent = percentagem;
    for (const { caixa } of opcoes) caixa.checked = !filtros.ignoradas.has(caixa.value);

    const valores = { ativas, total, percentagem };
    escrever(resumoCategorias, ativas === total ? 'todas ({total})' : '{ativas} de {total}', valores);
    if (ativas === 0) escrever(resumo, 'Nenhuma categoria selecionada nos filtros.');
    else if (ativas === total) escrever(resumo, 'Confiança superior a {percentagem}.', valores);
    else escrever(resumo, 'Confiança superior a {percentagem} em {ativas} de {total} categorias.', valores);
    botaoRepor.disabled = filtros.confianca === CONFIANCA_PREDEFINIDA && ativas === total;
  }

  function mudar(alteracoes) {
    Object.assign(filtros, alteracoes);
    localStorage.setItem(CHAVE, JSON.stringify({ ...filtros, ignoradas: [...filtros.ignoradas] }));
    mostrar();
    aoMudar();

    clearTimeout(espera);
    espera = setTimeout(() => {
      confirmados = { ...filtros };
      aoConfirmar();
    }, CONFIRMACAO_MS);
  }

  controlo.addEventListener('input', () => mudar({ confianca: Number(controlo.value) }));

  lista.addEventListener('change', ({ target }) => {
    // Um conjunto novo a cada alteração: "confirmados" guarda o anterior.
    const ignoradas = new Set(filtros.ignoradas);
    if (target.checked) ignoradas.delete(target.value);
    else ignoradas.add(target.value);
    mudar({ ignoradas });
  });

  elemento('categorias-todas').addEventListener('click', () => mudar({ ignoradas: new Set() }));
  elemento('categorias-nenhuma').addEventListener('click', () =>
    mudar({ ignoradas: new Set(opcoes.map((o) => o.caixa.value)) }),
  );

  procura.addEventListener('input', procurar);

  botaoRepor.addEventListener('click', () => {
    mudar({ confianca: CONFIANCA_PREDEFINIDA, ignoradas: new Set() });
    controlo.focus(); // O botão fica inativo: o foco não se pode perder.
  });

  mostrarNomes();
  mostrar();
  aoMudarIdioma(mostrarNomes);

  return {
    // Confiança mínima atual, em percentagem.
    confianca: () => filtros.confianca,
    // Filtros atuais, para a imagem e para a lista.
    aplicar: (detecoes) => filtrarDetecoes(detecoes, filtros),
    // Filtros do último ajuste terminado, para os alertas e para o histórico.
    aplicarConfirmados: (detecoes) => filtrarDetecoes(detecoes, confirmados),
  };
}
