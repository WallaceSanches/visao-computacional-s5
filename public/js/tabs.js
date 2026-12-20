// Separadores do painel lateral, segundo o padrão "Tabs" do W3C: as setas mudam de separador e a
// tecla Tab passa para o painel.

// Posição do separador a abrir com a tecla, ou null se ela não mudar nada.
export function proximoSeparador(tecla, atual, total) {
  switch (tecla) {
    case 'ArrowDown':
    case 'ArrowRight':
      return (atual + 1) % total;
    case 'ArrowUp':
    case 'ArrowLeft':
      return (atual - 1 + total) % total;
    case 'Home':
      return 0;
    case 'End':
      return total - 1;
    default:
      return null;
  }
}

// Abre o primeiro separador. "aoMudar" é chamada sempre que o utilizador abre outro.
export function iniciarSeparadores({ aoMudar }) {
  const lista = document.getElementById('separadores');
  const separadores = [...lista.children];
  let aberto;

  function abrir(escolhido) {
    aberto = escolhido;
    for (const separador of separadores) {
      const ativo = separador === aberto;
      separador.setAttribute('aria-selected', ativo);
      separador.tabIndex = ativo ? 0 : -1;
      document.getElementById(separador.getAttribute('aria-controls')).hidden = !ativo;
    }
  }

  lista.addEventListener('click', ({ target }) => {
    const separador = target.closest('button');
    if (!separador || separador === aberto) return;
    abrir(separador);
    aoMudar();
  });

  lista.addEventListener('keydown', (evento) => {
    const posicao = proximoSeparador(evento.key, separadores.indexOf(aberto), separadores.length);
    if (posicao === null) return;
    evento.preventDefault(); // As setas não devem percorrer a página.
    separadores[posicao].focus();
    separadores[posicao].click();
  });

  // A lista é vertical num computador e horizontal num ecrã estreito (ver style.css).
  const vertical = matchMedia('(min-width: 1000px)');
  const orientar = () =>
    lista.setAttribute('aria-orientation', vertical.matches ? 'vertical' : 'horizontal');
  vertical.addEventListener('change', orientar);
  orientar();
  abrir(separadores[0]);

  return {
    // "nome" é o fim do identificador: "decisao" para "separador-decisao".
    aberto: (nome) => aberto.id === `separador-${nome}`,
  };
}
