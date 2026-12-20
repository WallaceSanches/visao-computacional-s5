// Modo de monitorização de objetos. Só começa depois de o utilizador declarar que tem
// autorização, dura um tempo limitado e nunca inclui pessoas.

import { perguntar } from './dialog.js';
import { escrever, regiao } from './i18n.js';
import { traduzirCategoria } from './translations.js';

export const semPessoas = (categorias) => categorias.filter((c) => c !== 'person');

// 65 000 milissegundos → "1:05".
export function formatarTempo(milissegundos) {
  const segundos = Math.ceil(milissegundos / 1000);
  return `${Math.floor(segundos / 60)}:${String(segundos % 60).padStart(2, '0')}`;
}

// "vigiados" devolve os objetos escolhidos no painel de alertas, "podeIniciar" indica se a
// câmara está a ser analisada e "aoMudar" recebe true quando o modo começa e false quando
// termina.
// Termina sozinha ao fim do tempo, em pausa, sem câmara ou sem objetos para vigiar.
export function iniciarMonitorizacao({ vigiados, podeIniciar, aoMudar }) {
  const elemento = (id) => document.getElementById(id);
  const duracao = elemento('monitorizacao-duracao');
  const botaoIniciar = elemento('monitorizacao-iniciar');
  const botaoTerminar = elemento('monitorizacao-terminar');
  const objetos = elemento('monitorizacao-objetos');
  const estado = elemento('monitorizacao-estado');
  const selo = elemento('selo-monitorizacao');
  const dialogo = elemento('dialogo-monitorizacao');

  let fim = null; // Instante em que termina, ou null se estiver inativa.
  let relogio = null;
  let bloqueioEcra = null;

  const ativa = () => fim !== null;
  const categorias = () => semPessoas(vigiados());

  function atualizar() {
    const escolhidas = categorias();
    const pronta = podeIniciar() && escolhidas.length > 0;
    if (ativa() && !pronta) {
      terminar(); // Volta a chamar esta função.
      return;
    }

    botaoIniciar.hidden = ativa();
    botaoIniciar.disabled = !pronta;
    botaoTerminar.hidden = !ativa();
    duracao.disabled = ativa();
    if (pronta) {
      escrever(objetos, 'Objetos a vigiar: {nomes}.', () => ({
        nomes: escolhidas.map(traduzirCategoria).join(', '),
      }));
    } else {
      escrever(objetos, 'Para iniciar, ativa a câmara e adiciona um objeto vigiado, exceto "Pessoa".');
    }
  }

  function mostrarTempo() {
    const restante = fim - Date.now();
    if (restante <= 0) terminar();
    else escrever(selo, 'A monitorizar, termina em {tempo}', { tempo: formatarTempo(restante) });
  }

  // Evita que o ecrã se desligue, o que suspenderia a análise.
  async function manterEcraLigado() {
    try {
      const bloqueio = await navigator.wakeLock?.request('screen');
      if (ativa()) bloqueioEcra = bloqueio;
      else bloqueio?.release();
    } catch {
      // Nem todos os browsers o permitem: a monitorização continua.
    }
  }

  function anunciar(texto) {
    const hora = new Date();
    escrever(estado, texto, () => ({ hora: hora.toLocaleTimeString(regiao()) }));
  }

  function comecar() {
    fim = Date.now() + Number(duracao.value) * 60_000;
    relogio = setInterval(mostrarTempo, 1000);
    mostrarTempo();
    selo.hidden = false;
    anunciar('A monitorização começou às {hora}.');
    atualizar();
    aoMudar(true);
    manterEcraLigado();
    botaoTerminar.focus();
  }

  function terminar() {
    if (!ativa()) return;
    const tinhaFoco = document.activeElement === botaoTerminar;
    fim = null;
    clearInterval(relogio);
    selo.hidden = true;
    bloqueioEcra?.release();
    bloqueioEcra = null;
    anunciar('A monitorização terminou às {hora}.');
    atualizar();
    aoMudar(false);
    if (tinhaFoco) botaoIniciar.focus(); // O botão fica escondido: o foco não se pode perder.
  }

  botaoIniciar.addEventListener('click', async () => {
    dialogo.querySelector('form').reset(); // A declaração é pedida de cada vez.
    const resposta = await perguntar(dialogo);
    // A câmara pode ter sido desligada com a janela aberta.
    if (resposta === 'iniciar' && podeIniciar()) comecar();
  });

  botaoTerminar.addEventListener('click', terminar);

  // Com a página escondida, o browser suspende a análise e deixa de manter o ecrã ligado.
  document.addEventListener('visibilitychange', () => {
    if (!ativa() || document.visibilityState !== 'visible') return;
    anunciar('A análise esteve suspensa até às {hora}, porque a página não estava visível.');
    manterEcraLigado();
  });

  return {
    ativa,
    // Objetos a considerar neste modo, ou null se estiver inativo.
    categorias: () => (ativa() ? categorias() : null),
    atualizar,
    terminar,
  };
}
