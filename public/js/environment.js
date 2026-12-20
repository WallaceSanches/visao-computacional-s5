// O que depende do servidor: de onde vêm o modelo e a fotografia de exemplo e quem contacta a
// OpenRouter. Na versão de ficheiro único, este módulo é trocado por single-file/environment.js.

import { ErroDescricao } from './openrouter.js';

export const MENSAGENS = {
  falhaModelo:
    'Não foi possível carregar o modelo de deteção. Confirma que o servidor está ativo e tenta novamente.',
  camaraIndisponivel:
    'Este browser não permite usar a câmara nesta página. Usa http://localhost:3000.',
};

// Lê o modelo para a memória, porque detection.js o carrega duas vezes: assim, os ficheiros só
// são pedidos uma vez.
export async function obterModelo() {
  const { io } = globalThis.tf;
  return io.fromMemory(await io.http('models/ssdlite_mobilenet_v2/model.json').load());
}

export async function obterExemplo() {
  const resposta = await fetch('assets/example.jpg');
  if (!resposta.ok) throw new Error(`Resposta ${resposta.status}`);
  return new File([await resposta.blob()], 'exemplo.jpg');
}

// A imagem vai para o nosso servidor, que contacta a OpenRouter. O browser não conhece
// nenhuma chave. "idioma" é "pt" ou "en".
export async function pedirDescricao(imagem, idioma, sinal) {
  let resposta;
  try {
    resposta = await fetch(`api/descrever?idioma=${idioma}`, {
      method: 'POST',
      headers: { 'Content-Type': 'image/jpeg' },
      body: imagem,
      signal: sinal,
    });
  } catch (erro) {
    if (sinal.aborted) throw erro;
    throw new ErroDescricao('O servidor não responde. Confirma que está ativo e tenta novamente.');
  }

  const dados = await resposta.json().catch(() => ({}));
  if (!resposta.ok) throw new ErroDescricao(dados.erro ?? 'Não foi possível obter a descrição.');
  return dados;
}
