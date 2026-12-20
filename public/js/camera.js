// Acesso à webcam: listar, ativar, trocar e desativar.

import { CAMARA_PREFERIDA, RESOLUCAO_PEDIDA } from './config.js';
import { MENSAGENS } from './environment.js';

const MENSAGENS_ERRO = {
  NotAllowedError:
    'O acesso à câmara foi recusado. Autoriza a câmara no ícone à esquerda do endereço e tenta novamente.',
  NotFoundError: 'Não foi encontrada nenhuma câmara. Verifica se está ligada ao computador.',
  NotReadableError:
    'A câmara está a ser usada por outra aplicação ou não responde. Fecha as outras aplicações e tenta novamente.',
  OverconstrainedError: 'A câmara escolhida já não está disponível. Escolhe outra na lista.',
  NotSupportedError: MENSAGENS.camaraIndisponivel,
};

let fluxoAtual = null;
// Cada pedido recebe um número. Se entretanto surgir outro, o anterior é ignorado.
let pedidoAtual = 0;

// As mensagens estão em português: quem as apresenta usa escrever(), que as traduz.
export function descreverErro(erro) {
  return MENSAGENS_ERRO[erro.name] ?? 'Não foi possível ativar a câmara. Tenta novamente.';
}

// Antes da autorização, o browser esconde os nomes e identificadores: a lista fica vazia.
export async function listarCamaras() {
  const dispositivos = (await navigator.mediaDevices?.enumerateDevices()) ?? [];
  return dispositivos.filter((d) => d.kind === 'videoinput' && d.deviceId);
}

export function idCamaraAtiva() {
  return fluxoAtual?.getVideoTracks()[0].getSettings().deviceId ?? '';
}

// Ordem de escolha: a guardada pelo utilizador, a preferida e, por fim, a do browser.
export async function escolherCamara(idGuardado) {
  const camaras = await listarCamaras();
  const escolhida =
    camaras.find((c) => c.deviceId === idGuardado) ??
    camaras.find((c) => c.label.toLowerCase().includes(CAMARA_PREFERIDA));
  return escolhida?.deviceId ?? '';
}

function abrir(deviceId) {
  if (!navigator.mediaDevices?.getUserMedia) {
    throw new DOMException('getUserMedia indisponível', 'NotSupportedError');
  }
  return navigator.mediaDevices.getUserMedia({
    audio: false,
    video: {
      width: { ideal: RESOLUCAO_PEDIDA.largura },
      height: { ideal: RESOLUCAO_PEDIDA.altura },
      ...(deviceId && { deviceId: { exact: deviceId } }),
    },
  });
}

function parar(fluxo) {
  fluxo?.getTracks().forEach((faixa) => faixa.stop());
}

// Devolve true se a câmara ficou ativa, ou false se o pedido foi substituído ou cancelado.
export async function ativarCamara(video, idGuardado, aoPerderLigacao) {
  desativarCamara(video);
  const pedido = pedidoAtual;
  let fluxo = null;

  try {
    const idInicial = await escolherCamara(idGuardado);
    fluxo = await abrir(idInicial);

    // Na primeira utilização, só agora se conhecem os nomes. Se o browser abriu
    // outra câmara, troca para a pretendida.
    const idPretendido = await escolherCamara(idGuardado);
    const idAberto = fluxo.getVideoTracks()[0].getSettings().deviceId;
    if (pedido === pedidoAtual && idPretendido && idPretendido !== idAberto) {
      parar(fluxo);
      fluxo = await abrir(idPretendido);
    }

    if (pedido !== pedidoAtual) {
      parar(fluxo);
      return false;
    }

    fluxoAtual = fluxo;
    // "ended" ocorre se a câmara for desligada do USB ou a autorização retirada.
    fluxo.getVideoTracks()[0].addEventListener('ended', () => {
      if (fluxoAtual === fluxo) aoPerderLigacao();
    });
    video.srcObject = fluxo;
    await video.play();
    return pedido === pedidoAtual;
  } catch (erro) {
    parar(fluxo);
    if (pedido !== pedidoAtual) return false;
    desativarCamara(video);
    throw erro;
  }
}

export function desativarCamara(video) {
  pedidoAtual += 1;
  parar(fluxoAtual); // Liberta o dispositivo: a luz da câmara apaga-se.
  fluxoAtual = null;
  video.srcObject = null;
}
