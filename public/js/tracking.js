// Acompanha cada objeto de uma análise para a seguinte. As análises são no máximo 15 por segundo.
// Entre elas, a caixa desliza até à nova posição, em vez de saltar.

// Acima desta diferença, duas caixas da mesma categoria são consideradas objetos distintos.
const DIFERENCA_MAXIMA = 0.6;
// O movimento dura o mesmo que o intervalo entre análises, dentro destes limites.
const DURACAO_MINIMA_MS = 40;
const DURACAO_MAXIMA_MS = 150;
const ENTRADA_MS = 120;
// Quando um objeto deixa de ser encontrado, a caixa espera um instante e desvanece. Assim, não
// pisca se o modelo falhar uma só análise.
const ESPERA_MS = 100;
const SAIDA_MS = 150;

const limitar = (valor, minimo, maximo) => Math.min(maximo, Math.max(minimo, valor));
const misturar = (de, para, parte) => de.map((v, i) => v + (para[i] - v) * parte);

// Diferença de posição e de tamanho entre duas caixas [x, y, largura, altura], em relação ao
// tamanho delas: 0 se forem iguais.
export function diferenca([x1, y1, l1, a1], [x2, y2, l2, a2]) {
  const centros = Math.abs(x1 + l1 / 2 - x2 - l2 / 2) + Math.abs(y1 + a1 / 2 - y2 - a2 / 2);
  const tamanhos = Math.abs(l1 - l2) + Math.abs(a1 - a2);
  return (2 * (centros + tamanhos)) / (l1 + a1 + l2 + a2);
}

export function criarSeguidor() {
  let objetos = [];
  let ultimaAnalise = -Infinity;

  function posicao(objeto, agora) {
    const parte = limitar((agora - objeto.inicio) / objeto.duracao, 0, 1);
    return misturar(objeto.origem, objeto.destino, parte);
  }

  function opacidade({ surgiu, perdido }, agora) {
    const entrada = (agora - surgiu) / ENTRADA_MS;
    const saida = perdido === null ? 1 : 1 - (agora - perdido - ESPERA_MS) / SAIDA_MS;
    return limitar(Math.min(entrada, saida), 0, 1);
  }

  // Junta cada deteção ao objeto conhecido mais parecido da mesma categoria.
  function emparelhar(detecoes) {
    const pares = objetos
      .flatMap((objeto) =>
        detecoes
          .filter((d) => d.categoria === objeto.categoria)
          .map((detecao) => ({ objeto, detecao, valor: diferenca(objeto.destino, detecao.caixa) })),
      )
      .filter(({ valor }) => valor <= DIFERENCA_MAXIMA)
      .sort((a, b) => a.valor - b.valor);
    const escolhidos = new Map(); // deteção → par
    const usados = new Set();
    for (const par of pares) {
      if (escolhidos.has(par.detecao) || usados.has(par.objeto)) continue;
      escolhidos.set(par.detecao, par);
      usados.add(par.objeto);
    }
    return escolhidos;
  }

  return {
    // Recebe o resultado de uma análise. Sem "deslizar", as caixas ficam logo no sítio certo.
    atualizar(detecoes, agora, deslizar = true) {
      const duracao = limitar(agora - ultimaAnalise, DURACAO_MINIMA_MS, DURACAO_MAXIMA_MS);
      ultimaAnalise = agora;
      const surgiu = deslizar ? agora : -Infinity;
      const novo = ({ categoria, confianca, caixa }) => ({
        ...{ categoria, confianca, origem: caixa, destino: caixa },
        ...{ inicio: agora, duracao, surgiu, perdido: null },
      });
      if (!deslizar) {
        objetos = detecoes.map(novo);
        return;
      }

      const pares = emparelhar(detecoes);
      for (const objeto of objetos) objeto.perdido ??= agora;
      for (const detecao of detecoes) {
        const par = pares.get(detecao);
        if (!par) {
          objetos.push(novo(detecao));
          continue;
        }
        const { objeto, valor } = par;
        objeto.origem = posicao(objeto, agora);
        // O modelo nunca devolve duas vezes a mesma caixa. As diferenças mínimas são atenuadas,
        // para a caixa de um objeto parado não tremer.
        objeto.destino = misturar(objeto.destino, detecao.caixa, limitar(0.25 + valor * 8, 0, 1));
        Object.assign(objeto, { confianca: detecao.confianca, inicio: agora, duracao, perdido: null });
      }
      objetos = objetos.filter((objeto) => opacidade(objeto, agora) > 0 || objeto.perdido === null);
    },

    // Caixas a desenhar neste instante, pela ordem em que os objetos surgiram.
    posicoes: (agora) =>
      objetos.map((objeto) => ({
        categoria: objeto.categoria,
        confianca: objeto.confianca,
        caixa: posicao(objeto, agora),
        opacidade: opacidade(objeto, agora),
      })),

    // Indica se o desenho ainda vai mudar sem uma nova análise.
    emMovimento: (agora) =>
      objetos.some(
        (o) =>
          agora < o.inicio + o.duracao ||
          agora < o.surgiu + ENTRADA_MS ||
          (o.perdido !== null && agora < o.perdido + ESPERA_MS + SAIDA_MS),
      ),

    limpar() {
      objetos = [];
      ultimaAnalise = -Infinity;
    },
  };
}
