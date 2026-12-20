// Desenho das caixas e das etiquetas por cima da imagem. Todas as medidas estão em píxeis do
// ecrã: boxes.js converte as posições dadas pelo modelo. Assim, os traços e o texto têm sempre o
// mesmo tamanho, seja qual for a resolução da câmara.

import { corDaCategoria } from './colors.js';
import { desenhoDaFamilia } from './families.js';
import { traduzirCategoria } from './translations.js';

const COR_TEXTO = '#04121f';
// Contorno escuro, para os traços se verem sobre uma imagem clara.
const COR_CONTORNO = 'rgb(4 10 20 / 60%)';
const TRACO = 3;
const CONTORNO = 6;

const LETRA = `600 15px system-ui, sans-serif`;
const ALTURA_ETIQUETA = 28;
const MARGEM_ETIQUETA = 9;
const LADO_ICONE = 18;
const ESPACO_ICONE = 6;
// Distância entre a etiqueta e a caixa e entre duas etiquetas.
const AFASTAMENTO = 5;

const limitar = (valor, minimo, maximo) => Math.max(minimo, Math.min(maximo, valor));

export function formatarConfianca(confianca) {
  return `${Math.round(confianca * 100)}%`;
}

// Uma caixa pode sair um pouco da imagem. Os traços ficam todos à vista.
function ajustarCaixa([x, y, largura, altura], area) {
  const borda = CONTORNO / 2;
  const [x1, x2] = [x, x + largura].map((v) => limitar(v, borda, area.largura - borda));
  const [y1, y2] = [y, y + altura].map((v) => limitar(v, borda, area.altura - borda));
  return [x1, y1, x2 - x1, y2 - y1];
}

// Só os quatro cantos: indicam a caixa e tapam menos a imagem.
function tracarCantos(ctx, [x, y, largura, altura]) {
  const braco = Math.min(26, largura / 3, altura / 3);
  const raio = Math.min(10, braco);
  ctx.beginPath();
  for (const [cantoX, sentidoX] of [[x, 1], [x + largura, -1]]) {
    for (const [cantoY, sentidoY] of [[y, 1], [y + altura, -1]]) {
      ctx.moveTo(cantoX, cantoY + sentidoY * braco);
      ctx.arcTo(cantoX, cantoY, cantoX + sentidoX * braco, cantoY, raio);
      ctx.lineTo(cantoX + sentidoX * braco, cantoY);
    }
  }
}

// Primeira posição livre para uma etiqueta, a descer (sentido 1) ou a subir (sentido -1).
function procurarLugar({ x, y, largura }, obstaculos, sentido) {
  let livre = y;
  for (const outro of obstaculos.toSorted((a, b) => sentido * (a.y - b.y))) {
    const { altura = ALTURA_ETIQUETA } = outro;
    const tocam =
      x < outro.x + outro.largura &&
      outro.x < x + largura &&
      livre < outro.y + altura &&
      outro.y < livre + ALTURA_ETIQUETA;
    if (!tocam) continue;
    livre = sentido > 0 ? outro.y + altura + AFASTAMENTO : outro.y - ALTURA_ETIQUETA - AFASTAMENTO;
  }
  return livre;
}

// Desvia as etiquetas que ficariam por cima de outra ou por baixo de um comando. Se não houver
// espaço, mantêm-se onde estavam. "ocupadas" são as zonas da imagem tapadas pelos comandos.
export function separarEtiquetas(etiquetas, alturaMaxima, ocupadas = []) {
  const colocadas = [];
  for (const etiqueta of etiquetas) {
    const obstaculos = [...ocupadas, ...colocadas];
    const abaixo = procurarLugar(etiqueta, obstaculos, 1);
    const acima = procurarLugar(etiqueta, obstaculos, -1);
    let { y } = etiqueta;
    if (abaixo + ALTURA_ETIQUETA <= alturaMaxima) y = abaixo;
    else if (acima >= 0) y = acima;
    colocadas.push({ ...etiqueta, y });
  }
  return colocadas;
}

// A etiqueta fica por cima da caixa ou, se não houver espaço, dentro dela.
function criarEtiqueta(ctx, { categoria, confianca, caixa: [x, y], opacidade }, area) {
  const texto = `${traduzirCategoria(categoria)} ${formatarConfianca(confianca)}`;
  const largura = ctx.measureText(texto).width + LADO_ICONE + ESPACO_ICONE + 2 * MARGEM_ETIQUETA;
  const porCima = y - ALTURA_ETIQUETA - AFASTAMENTO;
  return {
    ...{ categoria, opacidade, texto, largura },
    x: Math.max(0, Math.min(x, area.largura - largura)),
    y: porCima >= 0 ? porCima : y + 2 * AFASTAMENTO,
  };
}

function desenharEtiqueta(ctx, { categoria, opacidade, texto, largura, x, y }) {
  const meio = y + ALTURA_ETIQUETA / 2;
  ctx.globalAlpha = opacidade;
  ctx.fillStyle = corDaCategoria(categoria);
  ctx.beginPath();
  ctx.roundRect(x, y, largura, ALTURA_ETIQUETA, ALTURA_ETIQUETA / 2);
  ctx.fill();

  ctx.save();
  ctx.translate(x + MARGEM_ETIQUETA, meio - LADO_ICONE / 2);
  ctx.scale(LADO_ICONE / 24, LADO_ICONE / 24);
  ctx.strokeStyle = COR_TEXTO;
  ctx.lineWidth = 2.2;
  ctx.stroke(desenhoDaFamilia(categoria));
  ctx.restore();

  ctx.fillStyle = COR_TEXTO;
  ctx.fillText(texto, x + MARGEM_ETIQUETA + LADO_ICONE + ESPACO_ICONE, meio);
}

// "area" é a imagem no ecrã: { largura, altura, ocupadas }.
export function desenharDetecoes(ctx, detecoes, area) {
  const visiveis = detecoes.map(({ caixa, opacidade = 1, ...resto }) => ({
    ...resto,
    opacidade,
    caixa: ajustarCaixa(caixa, area),
  }));

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const { categoria, caixa, opacidade } of visiveis) {
    ctx.globalAlpha = opacidade;
    tracarCantos(ctx, caixa);
    ctx.strokeStyle = COR_CONTORNO;
    ctx.lineWidth = CONTORNO;
    ctx.stroke();
    ctx.strokeStyle = corDaCategoria(categoria);
    ctx.lineWidth = TRACO;
    ctx.stroke();
  }

  // As etiquetas são desenhadas no fim, para não ficarem riscadas pelos cantos de outras caixas.
  ctx.font = LETRA;
  ctx.textBaseline = 'middle';
  const etiquetas = visiveis.map((detecao) => criarEtiqueta(ctx, detecao, area));
  for (const etiqueta of separarEtiquetas(etiquetas, area.altura, area.ocupadas)) {
    desenharEtiqueta(ctx, etiqueta);
  }
  ctx.globalAlpha = 1;
}

// Caixas propostas pelo modelo: quanto menor a confiança, mais ténues.
export function desenharCandidatas(ctx, candidatas, area) {
  ctx.lineWidth = 2;
  for (const { categoria, confianca, caixa } of candidatas.toSorted((a, b) => a.confianca - b.confianca)) {
    ctx.globalAlpha = Math.max(0.35, confianca);
    ctx.strokeStyle = corDaCategoria(categoria);
    ctx.strokeRect(...ajustarCaixa(caixa, area));
  }
  ctx.globalAlpha = 1;
}
