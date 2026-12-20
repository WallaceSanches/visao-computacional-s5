// Consentimento para usar a webcam. Fica guardado apenas neste browser.

import { perguntar } from './dialog.js';

const CHAVE = 'consentimento-camara';
// Aumentar sempre que o texto do aviso mudar, para voltar a pedir o consentimento.
const VERSAO = 4;

export function obterConsentimento() {
  try {
    const registo = JSON.parse(localStorage.getItem(CHAVE));
    return registo?.versao === VERSAO ? registo : null;
  } catch {
    return null;
  }
}

export function retirarConsentimento() {
  localStorage.removeItem(CHAVE);
}

// Devolve true se o consentimento já existia ou foi dado agora.
// Fechar a janela ou premir Esc conta como recusa.
export async function pedirConsentimento(dialogo) {
  if (obterConsentimento()) return true;
  if ((await perguntar(dialogo)) !== 'aceitar') return false;
  const registo = { versao: VERSAO, data: new Date().toISOString() };
  localStorage.setItem(CHAVE, JSON.stringify(registo));
  return true;
}
