import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../app.js',import.meta.url),'utf8');
const ui={};
vm.runInNewContext(source.slice(source.indexOf('function purchaseNumber('),source.indexOf('function renderLabInventory(')),ui);
test('compras admiten cantidades con coma y precios en centavos',()=>{
  assert.equal(ui.purchaseNumber('5000',3),5000);
  assert.equal(ui.purchaseNumber('1,125',3),1.125);
  assert.equal(ui.purchaseNumber('12500,50',2),12500.5);
});
test('compras rechazan formatos ambiguos, negativos y exceso de decimales',()=>{
  for(const n of ['','5.000','-3','12,456','3e4','1,2,3'])assert.ok(Number.isNaN(ui.purchaseNumber(n,2)));
});
