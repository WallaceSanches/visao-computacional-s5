import { test } from 'node:test';
import assert from 'node:assert/strict';
import { escolherPeriodo } from '../public/js/report.js';
import { criarLinhas, dividirEmPeriodos } from '../public/js/timeline.js';

const MINUTO = 60_000;
const registo = (categoria, inicio, fim, origem = 'camara') => ({ categoria, inicio, fim, origem });

test('uma pausa de mais de 15 minutos separa dois períodos', () => {
  const registos = [
    registo('dog', 0, 2 * MINUTO),
    registo('cat', 30 * MINUTO, 31 * MINUTO),
    registo('person', 16 * MINUTO, 17 * MINUTO), // 14 minutos depois do cão e antes do gato.
    registo('cup', 47 * MINUTO, 48 * MINUTO),
  ];
  assert.deepEqual(
    dividirEmPeriodos(registos).map((p) => [p.inicio / MINUTO, p.fim / MINUTO, p.registos.length]),
    [[47, 48, 1], [0, 31, 3]], // O mais recente fica primeiro.
  );
  assert.deepEqual(dividirEmPeriodos([]), []);
});

test('cada objeto tem uma linha, com o tempo total e as posições em percentagem', () => {
  const registos = [
    registo('dog', 0, 100),
    registo('person', 0, 400),
    registo('person', 600, 1000),
    registo('person', 900, 1000, 'monitorizacao'), // O tempo em comum só conta uma vez.
  ];
  assert.deepEqual(criarLinhas({ inicio: 0, fim: 1000, registos }), [
    { categoria: 'person', total: 800, faixas: [{ inicio: 0, largura: 40 }, { inicio: 60, largura: 40 }] },
    { categoria: 'dog', total: 100, faixas: [{ inicio: 0, largura: 10 }] },
  ]);
});

test('um período com um só instante não dá erro', () => {
  assert.deepEqual(criarLinhas({ inicio: 5, fim: 5, registos: [registo('dog', 5, 5, 'imagem')] }), [
    { categoria: 'dog', total: 0, faixas: [{ inicio: 0, largura: 0 }] },
  ]);
});

test('o relatório só inclui o que foi visto com a câmara desde que foi ligada', () => {
  const registos = [
    registo('dog', 1000, 2000),
    registo('cat', 5000, 9000),
    registo('cup', 6000, 6000, 'imagem'),
  ];
  assert.deepEqual(escolherPeriodo(registos, 4000)?.registos, [registos[1]]);
  assert.equal(escolherPeriodo(registos, 9500), null);
  assert.equal(escolherPeriodo([registo('dog', 5000, 5000)], 4000), null); // Um só instante.
});
