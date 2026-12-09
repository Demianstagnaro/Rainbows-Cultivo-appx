import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {randomUUID} from 'node:crypto';
import vm from 'node:vm';
import {payrollEstimate} from '../palestina-payroll.js';
const src=readFileSync(new URL('../app.js',import.meta.url),'utf8');
test('hora del comprobante distingue mañana, tarde y medianoche en Buenos Aires',()=>{
 const format=vm.runInNewContext(src.slice(src.indexOf('function fechaComprobante'),src.indexOf('async function resolverIntentoPendiente'))+';fechaComprobante');
 for(const [utc,h] of [['07','04'],['19','16'],['03','00']])assert.match(format('2026-12-04T'+utc+':51:30Z'),new RegExp(h+':51:30'));
});
test('media jornada guarda horas a centésimos y mantiene la mitad exacta del sueldo',()=>{
 for(const [base,h] of [[7.75,3.88],[8.25,4.13],[8.33,4.17]])assert.deepEqual(payrollEstimate({jornada:14843.93,horas:base},'media',0),{hours:h,amount:7421.97});
});
test('envío confirmado sin respuesta conserva su solicitud al reabrir y permite un envío nuevo después',async()=>{
 const code=src.slice(src.indexOf('let stockTransferForm='),src.indexOf('function stockMovementSelectableItems'))+src.slice(src.indexOf('async function saveStockMovement'),src.indexOf('function renderHistory'));
 const stored=new Map(),ids=new Set(),calls=[],cycle={id:'cycle',sala:'Flora 1',ciclo:2},item={id:'item',numero_lote:'L',nombre_historico:'Ensayo'};
 const localStorage={get length(){return stored.size},key:i=>[...stored.keys()][i],getItem:k=>stored.get(k),setItem:(k,v)=>stored.set(k,v),removeItem:k=>stored.delete(k)};
 function tab(){
  const fields=new Map();
  const $=id=>{if(!fields.has(id))fields.set(id,{value:'',showModal(){}});return fields.get(id)};
  const state={session:{user:{id:'A'}},stockItems:[item],stockCycles:[cycle]};
  const rpc=async(name,args)=>{assert.equal(name,'crear_transferencia_medrano_v95');calls.push(args);ids.add(args.p_solicitud);if(calls.length===1)throw Error('Sin conexión');return {data:'envío'}};
  const api=vm.runInNewContext(code+';({openStockMovement,saveStockMovement})',{state,$,localStorage,crypto:{randomUUID},db:{rpc},confirm:()=>true,canManagePalestina:()=>true,updateStockMovementItems(){},escapeHtml:String,ymd:()=>'2026-12-04',today:()=>0,closeDialog(){},refresh(){},isMedranoDestination:()=>true,formatGrams:String,stockItemCurrent:()=>100,selectedStockMovementRows:()=>[{dataset:{itemId:'item'},querySelector:()=>({value:'40'})}]});
  return {api,$};
 }
 const a=tab();a.api.openStockMovement();a.$('stock-movement-cycle').value=cycle.id;
 await assert.rejects(a.api.saveStockMovement(),/conexión/);
 const b=tab();assert.equal(b.api.openStockMovement(),false);
 await b.api.saveStockMovement();assert.equal(ids.size,1);assert.equal(stored.size,0);
 b.api.openStockMovement();b.$('stock-movement-cycle').value=cycle.id;await b.api.saveStockMovement();
 assert.equal(calls.length,3);assert.equal(ids.size,2);
});
