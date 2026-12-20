// Validação e leitura de imagens escolhidas pelo utilizador.

import { LADO_MAXIMO_IMAGEM, TAMANHO_MAXIMO_IMAGEM_MB } from './config.js';

// Erros com uma mensagem própria para apresentar ao utilizador. "valores" preenche os
// nomes entre chavetas.
export class ErroImagem extends Error {
  constructor(mensagem, valores = {}) {
    super(mensagem);
    this.valores = valores;
  }
}

// O tipo é reconhecido pelos primeiros bytes do ficheiro. A extensão e o tipo
// indicados pelo sistema podem ser falsos, por isso não são usados.
function identificarFormato(bytes) {
  const comeca = (inicio, ...valores) => valores.every((v, i) => bytes[inicio + i] === v);
  if (comeca(0, 0xff, 0xd8, 0xff)) return 'jpeg';
  if (comeca(0, 0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) return 'png';
  // "RIFF" no início e "WEBP" a partir do nono byte.
  if (comeca(0, 0x52, 0x49, 0x46, 0x46) && comeca(8, 0x57, 0x45, 0x42, 0x50)) return 'webp';
  return null;
}

export async function validarFicheiro(ficheiro) {
  if (ficheiro.size === 0) throw new ErroImagem('O ficheiro está vazio.');
  if (ficheiro.size > TAMANHO_MAXIMO_IMAGEM_MB * 1024 * 1024) {
    throw new ErroImagem('A imagem é demasiado grande. O máximo é {maximo} MB.', {
      maximo: TAMANHO_MAXIMO_IMAGEM_MB,
    });
  }
  const bytes = new Uint8Array(await ficheiro.slice(0, 12).arrayBuffer());
  const formato = identificarFormato(bytes);
  if (!formato) throw new ErroImagem('Formato não suportado. Usa uma imagem JPEG, PNG ou WebP.');
  return formato;
}

// Devolve a imagem descodificada, já com a rotação indicada pela máquina fotográfica.
export async function lerImagem(ficheiro) {
  await validarFicheiro(ficheiro);
  try {
    return await createImageBitmap(ficheiro);
  } catch {
    throw new ErroImagem('Não foi possível abrir a imagem. O ficheiro pode estar danificado.');
  }
}

// Desenha a imagem no canvas, reduzida se for maior do que o limite.
export function mostrarImagem(canvas, imagem) {
  const escala = Math.min(1, LADO_MAXIMO_IMAGEM / Math.max(imagem.width, imagem.height));
  canvas.width = Math.max(1, Math.round(imagem.width * escala));
  canvas.height = Math.max(1, Math.round(imagem.height * escala));
  canvas.getContext('2d').drawImage(imagem, 0, 0, canvas.width, canvas.height);
}
