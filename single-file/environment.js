// Ocupa o lugar de public/js/environment.js na versão de ficheiro único. Não há servidor: o
// modelo e a fotografia de exemplo estão na própria página e a descrição é pedida diretamente à
// OpenRouter, com a chave de quem usa a página.

import { ErroDescricao } from '../public/js/openrouter.js';
import { ErroOpenRouter, MODELO_PREDEFINIDO, pedirDescricao as pedirAOpenRouter } from '../shared/openrouter.js';

export const MENSAGENS = {
  falhaModelo:
    'Não foi possível carregar o modelo de deteção. Tenta novamente ou abre o ficheiro noutro browser.',
  camaraIndisponivel:
    'Este browser não permite usar a câmara num ficheiro local. Abre-o no Google Chrome ou no Microsoft Edge.',
};

// Substituem as mensagens que se referem ao ficheiro .env, que aqui não existe.
const MENSAGENS_CHAVE = {
  401: 'A chave da OpenRouter é inválida ou foi desativada.',
  404: 'Este modelo não está disponível na OpenRouter. Indica outro que aceite imagens.',
};

// Lê dados binários guardados em base64 num elemento <script> que o browser não executa.
function lerDados(id) {
  const binario = atob(document.getElementById(id).textContent);
  const bytes = new Uint8Array(binario.length);
  for (let i = 0; i < binario.length; i += 1) bytes[i] = binario.charCodeAt(i);
  return bytes;
}

// Um browser não deixa uma página local ler outros ficheiros do disco. Por isso, o modelo é
// entregue ao TensorFlow.js já em memória, em vez de ser pedido por um endereço.
export async function obterModelo() {
  const estrutura = JSON.parse(document.getElementById('modelo-estrutura').textContent);
  const pesos = new Blob([lerDados('modelo-pesos')])
    .stream()
    .pipeThrough(new DecompressionStream('gzip'));
  const weightData = await new Response(pesos).arrayBuffer();
  return globalThis.tf.io.fromMemory({ ...estrutura, weightData });
}

export async function obterExemplo() {
  return new File([lerDados('fotografia-exemplo')], 'exemplo.jpg');
}

// Devolve a imagem num endereço "data:image/jpeg;base64,…".
function paraEndereco(imagem) {
  return new Promise((resolver, rejeitar) => {
    const leitor = new FileReader();
    leitor.onload = () => resolver(leitor.result);
    leitor.onerror = () => rejeitar(leitor.error);
    leitor.readAsDataURL(imagem);
  });
}

// A chave não é guardada: existe apenas no campo da página, até esta ser fechada.
export async function pedirDescricao(imagem, idioma, sinal) {
  const campoChave = document.getElementById('chave-openrouter');
  const chave = campoChave.value.trim();
  if (!chave) {
    campoChave.focus();
    throw new ErroDescricao('Escreve primeiro uma chave da OpenRouter.');
  }
  // Uma chave só tem letras, algarismos e sinais. Um cabeçalho HTTP não aceita outros caracteres.
  if (!/^[\x21-\x7e]+$/.test(chave)) throw new ErroDescricao(MENSAGENS_CHAVE[401]);

  try {
    return await pedirAOpenRouter({
      imagem: await paraEndereco(imagem),
      idioma,
      chave,
      modelo: document.getElementById('modelo-ia').value.trim() || MODELO_PREDEFINIDO,
      sinal,
    });
  } catch (erro) {
    if (!(erro instanceof ErroOpenRouter)) throw erro;
    throw new ErroDescricao(MENSAGENS_CHAVE[erro.codigo] ?? erro.message);
  }
}
