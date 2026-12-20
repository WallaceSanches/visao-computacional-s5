import { beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { criarCiclo } from '../public/js/realtime.js';

// Substitui o relógio do ecrã por um controlado pelo teste.
let agendado;
let agora;

beforeEach(() => {
  agendado = null;
  agora = 0;
  globalThis.requestAnimationFrame = (funcao) => {
    agendado = funcao;
    return 1;
  };
  globalThis.cancelAnimationFrame = () => {
    agendado = null;
  };
});

async function avancar(ms) {
  for (const fim = agora + ms; agora < fim; ) {
    agora += 1000 / 60;
    agendado?.(agora);
    await new Promise(setImmediate);
  }
}

test('respeita o ritmo máximo e mede os FPS', async () => {
  const medicoes = [];
  const ciclo = criarCiclo({
    analisar: async () => true,
    aoMedirFps: (fps) => medicoes.push(fps),
    fpsMaximo: 15,
  });
  ciclo.iniciar();
  await avancar(3100);
  assert.ok(medicoes.length >= 2);
  for (const fps of medicoes) assert.ok(fps > 13.5 && fps < 16, `FPS: ${fps}`);
});

test('não começa uma análise sem a anterior terminar', async () => {
  let chamadas = 0;
  let terminar;
  const analisar = () => {
    chamadas += 1;
    return new Promise((resolver) => (terminar = resolver));
  };
  const ciclo = criarCiclo({ analisar, aoMedirFps() {}, fpsMaximo: 15 });
  ciclo.iniciar();
  await avancar(500);
  assert.equal(chamadas, 1);
  terminar(true);
  await avancar(100);
  assert.equal(chamadas, 2);
});

test('depois de parar não há mais análises', async () => {
  let chamadas = 0;
  const analisar = async () => Boolean((chamadas += 1));
  const ciclo = criarCiclo({ analisar, aoMedirFps() {}, fpsMaximo: 15 });
  ciclo.iniciar();
  await avancar(300);
  ciclo.parar();
  const total = chamadas;
  assert.ok(total > 0);
  await avancar(300);
  assert.equal(chamadas, total);
});
