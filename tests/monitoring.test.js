import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatarTempo, semPessoas } from '../public/js/monitoring.js';

test('as pessoas nunca são monitorizadas', () => {
  assert.deepEqual(semPessoas(['person', 'bottle', 'cell phone']), ['bottle', 'cell phone']);
  assert.deepEqual(semPessoas(['person']), []);
});

test('o tempo que falta é apresentado em minutos e segundos', () => {
  const casos = { 1: '0:01', 59_000: '0:59', 60_000: '1:00', 65_500: '1:06', 7_200_000: '120:00' };
  for (const [ms, texto] of Object.entries(casos)) assert.equal(formatarTempo(Number(ms)), texto);
});
