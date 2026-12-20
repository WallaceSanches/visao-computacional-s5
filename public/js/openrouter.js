// Captura da imagem a descrever. O pedido é feito em environment.js.

import { LADO_MAXIMO_DESCRICAO } from './config.js';

// Erros com uma mensagem própria para apresentar ao utilizador.
export class ErroDescricao extends Error {}

// Copia a imagem atual, sem as caixas, e converte-a para JPEG.
export function capturarImagem(fonte) {
  const largura = fonte.videoWidth || fonte.width;
  const altura = fonte.videoHeight || fonte.height;
  const escala = Math.min(1, LADO_MAXIMO_DESCRICAO / Math.max(largura, altura));

  const copia = document.createElement('canvas');
  copia.width = Math.max(1, Math.round(largura * escala));
  copia.height = Math.max(1, Math.round(altura * escala));
  const ctx = copia.getContext('2d');
  ctx.fillStyle = '#fff'; // O JPEG não tem transparência.
  ctx.fillRect(0, 0, copia.width, copia.height);
  ctx.drawImage(fonte, 0, 0, copia.width, copia.height);

  return new Promise((resolver, rejeitar) => {
    copia.toBlob(
      (blob) => (blob ? resolver(blob) : rejeitar(new ErroDescricao('Não foi possível captar a imagem.'))),
      'image/jpeg',
      0.85,
    );
  });
}
