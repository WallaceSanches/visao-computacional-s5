import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  criarHistorico,
  formatarDuracao,
  lerHistorico,
  MAXIMO_REGISTOS,
} from '../public/js/history.js';

const pessoa = (confianca = 0.9) => ({ categoria: 'person', confianca });
const cao = { categoria: 'dog', confianca: 0.7 };

// Simula a câmara: uma análise a cada 100 ms, entre dois instantes.
function observar(historico, detecoes, inicio, fim, origem = 'camara') {
  for (let agora = inicio; agora <= fim; agora += 100) {
    historico.registar(detecoes, origem, agora);
  }
}

test('uma presença contínua dá origem a um só registo', () => {
  const historico = criarHistorico();
  observar(historico, [pessoa(0.6)], 1000, 2000);
  observar(historico, [pessoa(0.81234), pessoa(0.7)], 2100, 3000);
  observar(historico, [], 3100, 4900); // A deteção falhou durante menos de 2 segundos.
  observar(historico, [pessoa(0.5)], 4900, 5000);
  assert.deepEqual(historico.registos, [
    { categoria: 'person', origem: 'camara', inicio: 1000, fim: 5000, quantidade: 2, confianca: 0.812 },
  ]);
});

test('um objeto que regressa passados 2 segundos tem um registo novo', () => {
  const historico = criarHistorico();
  observar(historico, [pessoa(), cao], 0, 500);
  observar(historico, [cao], 600, 2400);
  observar(historico, [pessoa(), cao], 2500, 3000);
  assert.deepEqual(
    historico.registos.map((r) => [r.categoria, r.inicio, r.fim]),
    [['dog', 0, 3000], ['person', 0, 500], ['person', 2500, 3000]],
  );
});

test('a monitorização tem registos próprios', () => {
  const historico = criarHistorico();
  observar(historico, [cao], 0, 500);
  historico.terminar(); // Início da monitorização, com o cão à vista.
  observar(historico, [cao], 600, 1000, 'monitorizacao');
  assert.deepEqual(
    historico.registos.map((r) => [r.origem, r.inicio, r.fim]),
    [['camara', 0, 500], ['monitorizacao', 600, 1000]],
  );
});

test('na análise contínua, um erro momentâneo da deteção não é registado', () => {
  const historico = criarHistorico();
  observar(historico, [cao], 0, 100);
  assert.equal(historico.registos.length, 0);
});

test('numa imagem, o resultado com outros filtros substitui o anterior', () => {
  const historico = criarHistorico();
  const resumo = () => historico.registos.map((r) => [r.categoria, r.quantidade, r.inicio, r.fim]);
  historico.registarUnica([pessoa()], 'imagem', 1000);
  historico.registarUnica([pessoa(), pessoa(0.1), cao], 'imagem', 60_000); // Confiança mais baixa.
  assert.deepEqual(resumo(), [['dog', 1, 1000, 1000], ['person', 2, 1000, 1000]]);
  historico.registarUnica([pessoa()], 'imagem', 70_000); // Regresso ao valor inicial.
  assert.deepEqual(resumo(), [['person', 1, 1000, 1000]]);

  historico.terminar(); // Outra imagem.
  historico.registarUnica([cao], 'imagem', 80_000);
  assert.deepEqual(resumo(), [['person', 1, 1000, 1000], ['dog', 1, 80_000, 80_000]]);
});

test('depois de apagar, só voltam os objetos que continuam à vista', () => {
  const historico = criarHistorico();
  observar(historico, [pessoa(), cao], 0, 1000);
  historico.substituir(historico.registos.filter((r) => r.categoria === 'dog'));
  observar(historico, [pessoa(), cao], 1100, 2000);
  assert.deepEqual(historico.registos.map((r) => [r.categoria, r.inicio, r.fim]), [
    ['dog', 0, 2000],
    ['person', 1100, 2000],
  ]);
});

test('ao atingir o limite, saem os registos mais antigos', () => {
  const historico = criarHistorico();
  for (let i = 0; i <= MAXIMO_REGISTOS; i += 1) observar(historico, [cao], i * 5000, i * 5000 + 200);
  assert.equal(historico.registos.length, MAXIMO_REGISTOS);
  assert.equal(historico.registos[0].inicio, 5000);

  historico.registarUnica([pessoa(), cao], 'imagem', 1e9);
  assert.equal(historico.registos.length, MAXIMO_REGISTOS);
  assert.equal(historico.registos[0].inicio, 15_000);
});

test('registos guardados inválidos são ignorados', () => {
  const valido = { categoria: 'dog', origem: 'imagem', inicio: 1, fim: 2, quantidade: 1, confianca: 0.5 };
  const invalidos = [
    null,
    'dog',
    { ...valido, categoria: '=1+1' },
    { ...valido, origem: 'toString' },
    { ...valido, inicio: '1' },
    { ...valido, inicio: 9e15, fim: 9e15 },
    { ...valido, fim: 0 },
    { ...valido, quantidade: 1.5 },
    { ...valido, confianca: 2 },
  ];
  const texto = JSON.stringify({ ativo: false, registos: [...invalidos, valido] });
  assert.deepEqual(lerHistorico(texto), { ativo: false, registos: [valido] });
  for (const estragado of [null, '', '{', '[]', '{"registos":7}']) {
    assert.deepEqual(lerHistorico(estragado), { ativo: true, registos: [] });
  }
});

test('a duração é apresentada em segundos, minutos ou horas', () => {
  const casos = { 0: '—', 400: '< 1 s', 59_999: '59 s', 61_000: '1 min 1 s', 3_720_000: '1 h 2 min' };
  for (const [ms, texto] of Object.entries(casos)) assert.equal(formatarDuracao(Number(ms)), texto);
});
