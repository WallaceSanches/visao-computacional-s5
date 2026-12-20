// Mostra a área de visualização em ecrã inteiro.

import { escrever } from './i18n.js';

export function iniciarEcraInteiro(palco) {
  const elemento = (id) => document.getElementById(id);
  const botao = elemento('botao-ecra-inteiro');

  botao.hidden = !document.fullscreenEnabled; // Nem todos os browsers o permitem.

  botao.addEventListener('click', async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await palco.requestFullscreen();
    } catch (erro) {
      console.error('Falha ao mudar o ecrã inteiro:', erro);
    }
  });

  // Também ocorre ao sair com a tecla Esc.
  document.addEventListener('fullscreenchange', () => {
    const ativo = document.fullscreenElement === palco;
    escrever(elemento('texto-ecra-inteiro'), ativo ? 'Sair do ecrã inteiro' : 'Ver em ecrã inteiro');
    elemento('icone-ecra-inteiro').setAttribute('href', ativo ? '#icone-reduzir' : '#icone-expandir');
  });
}
