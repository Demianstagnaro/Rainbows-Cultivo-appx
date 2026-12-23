import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const src=readFileSync(new URL('../app.js',import.meta.url),'utf8');
const chunk=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)));
const ui={state:{medranoDispensarioLots:[],medranoLabItems:[]},parse:d=>new Date(d+'T12:00:00Z')};
vm.runInNewContext([
 chunk('function escapeHtml(value)','\n}'),
 '}',
 chunk('const medranoLabOrderTypes=', 'function medranoPreparationActions'),
 chunk('function medranoOrderItemName(', 'function medranoOrderItemTable('),
 chunk('function medranoPickupCode(', 'function findEditableMedranoOrder(')
].join('\n'),ui);
const order={id:'f239a17d-1111-4222-8333-999999999999',fecha:'2026-12-23',multiple:true,nombre_paciente:'Ana Pérez',tokens_total:9999,
 items:[{tipo:'cremas',nombre:'Crema <prueba>',cantidad:2,unidad:'unidades',numero_lote:'CR26-001',origen_id:'a'},
 {tipo:'flores',nombre:'Flor',cantidad:1.25,unidad:'g',numero_lote:'F1C10',origen_id:'b'}]};
test('etiqueta de retiro discreta por defecto y estable al reimprimir',()=>{
 const first=ui.pickupTicket(order);
 assert.match(first,/A\. P\./);assert.match(first,/#F239A17D/);assert.match(first,/23\/12\/2026/);
 assert.doesNotMatch(first,/Ana|Pérez|Crema|Flor|9999|CR26-001|1111/);
 assert.equal(first,ui.pickupTicket({...order,pago_estado:'pagada'}));
});
test('detalle opcional con cantidad, unidad, lotes y texto escapado',()=>{
 const before=JSON.stringify(order);
 const html=ui.pickupTicket(order,{fullName:true,details:true});
 for(const value of ['Ana Pérez','Crema &lt;prueba&gt;','2 unidades','1,25 g','CR26-001','F1C10'])assert.ok(html.includes(value));
 assert.doesNotMatch(html,/9999|<prueba>/);assert.equal(JSON.stringify(order),before);
});
test('pedido en elaboración y comanda simple',()=>{
 const custom={...order,items:[{tipo:'aceites',nombre:'Aceite',cantidad:1,unidad:'unidad',pedido_laboratorio:true,receta:{presentacion_ml:30}}]};
 assert.match(ui.pickupTicket(custom,{details:true}),/30 ml.*Preparación pendiente/);
 assert.match(ui.pickupTicket({...order,multiple:false,producto:'Otro',cantidad:4},{details:true}),/Otro.*4/);
});
test('se imprime desde las dos áreas sin exigir cobro y se excluyen entregadas y eliminadas',()=>{
 for(const area of ['administracion','dispensario']){
  assert.match(ui.medranoOrderActionsHtml(order,area),/data-print-pickup/);
  assert.match(ui.medranoOrderActionsHtml({...order,pago_estado:'pagada'},area),/data-print-pickup/);
  for(const field of ['eliminada_at','dispensada_at'])assert.doesNotMatch(ui.medranoOrderActionsHtml({...order,[field]:'2026-12-23'},area),/data-print-pickup/);
 }
});
