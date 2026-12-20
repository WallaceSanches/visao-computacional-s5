// Ciclo de análise contínua, sincronizado com o ecrã através de requestAnimationFrame().

// Margem para pequenas variações no instante em que o browser chama cada passo.
const TOLERANCIA_MS = 4;
const PERIODO_FPS_MS = 1000;

// "analisar" faz uma análise e devolve uma promessa: true se foi concluída.
// "aoMedirFps" recebe, a cada segundo, o número de análises por segundo.
export function criarCiclo({ analisar, aoMedirFps, fpsMaximo }) {
  const intervalo = 1000 / fpsMaximo - TOLERANCIA_MS;
  let idPasso = null;
  let ocupado = false;
  let ultimaAnalise = -Infinity;
  let inicioMedicao = null;
  let analises = 0;

  async function passo(agora) {
    idPasso = requestAnimationFrame(passo);
    medirFps(agora);

    // Nunca começa uma análise sem a anterior ter terminado, nem acima do ritmo máximo.
    if (ocupado || agora - ultimaAnalise < intervalo) return;
    ultimaAnalise = agora;
    ocupado = true;
    try {
      if (await analisar()) analises += 1;
    } finally {
      ocupado = false;
    }
  }

  function medirFps(agora) {
    inicioMedicao ??= agora;
    const decorrido = agora - inicioMedicao;
    if (decorrido < PERIODO_FPS_MS) return;
    // Um período muito longo indica que o separador esteve escondido: é ignorado.
    if (decorrido < 2 * PERIODO_FPS_MS) aoMedirFps((analises * 1000) / decorrido);
    inicioMedicao = agora;
    analises = 0;
  }

  return {
    iniciar() {
      if (idPasso !== null) return; // Já está a correr: evita dois ciclos em simultâneo.
      inicioMedicao = null;
      analises = 0;
      idPasso = requestAnimationFrame(passo);
    },
    parar() {
      if (idPasso !== null) cancelAnimationFrame(idPasso);
      idPasso = null;
    },
  };
}
