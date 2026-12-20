// Abre uma janela <dialog> e devolve o valor do botão escolhido.
// Fechar a janela ou premir Esc devolve ''.
export function perguntar(dialogo) {
  return new Promise((resolver) => {
    dialogo.returnValue = '';
    dialogo.addEventListener('close', () => resolver(dialogo.returnValue), { once: true });
    dialogo.showModal();
  });
}
