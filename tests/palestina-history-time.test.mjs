import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

for (const file of ['palestina-cash.js', 'palestina-payroll.js']) {
  test(file + ' muestra mañana, tarde y medianoche en hora argentina', () => {
    const source = readFileSync(new URL('../' + file, import.meta.url), 'utf8');
    const expression = source.match(/new Date\(a\.fecha\)\.toLocaleString\([^)]*\)/)?.[0];
    assert.ok(expression, 'formato de fecha del historial');
    for (const [utc, local] of [['07', '04'], ['19', '16'], ['03', '00']]) {
      const fecha = '2026-12-09T' + utc + ':51:30Z';
      assert.match(runInNewContext(expression, {a: {fecha}}), new RegExp('\\b' + local + ':51:30\\b'));
    }
  });
}
