import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {randomUUID} from 'node:crypto';
const app=readFileSync(new URL('../app.js',import.meta.url),'utf8');
test('arqueo exige efectivo y digital ingresados por el operador, acepta cero explícito',async()=>{
 const fields=new Map(),calls=[];
 const $=id=>{if(!fields.has(id))fields.set(id,{value:'999',showModal(){}});return fields.get(id)};
 const code=app.slice(app.indexOf('function updateMedranoCashClosingDifference'),app.indexOf('function fechaComprobante'));
 const api=vm.runInNewContext(code+'\n({openMedranoCashClosingDialog,saveMedranoCashClosing})',{$,state:{},currentRole:()=>'administrador',medranoCashTodayKey:()=>'2026-11-30',medranoCashClosingForDay:()=>false,confirm:()=>true,medranoMoneyInputNumber:Number,db:{rpc:async(n,p)=>{calls.push([n,p]);return {}}},closeDialog(){},refreshMedranoModules(){}});
 api.openMedranoCashClosingDialog();
 assert.equal($('medrano-cash-closing-cash').value,'');
 await assert.rejects(api.saveMedranoCashClosing(),/ambos/);
 $('medrano-cash-closing-cash').value='0';$('medrano-cash-closing-digital').value='0';
 await api.saveMedranoCashClosing();assert.equal(calls.length,1);assert.equal(calls[0][1].p_efectivo_real,0);
});
test('un reintento tras recargar conserva el intento y una operación confirmada libera su clave',async()=>{
 const ids=[],storage=new Map();
 const sessionStorage={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)};
 const rpc=async(_,p)=>{ids.push(p.p_intento);if(ids.length===1)throw Error('sin respuesta');return {data:{numero:1}}};
 const create=()=>vm.runInNewContext(app.slice(app.indexOf('function fechaComprobante'),app.indexOf('async function saveMedranoCashMovement'))+'\nregistrarCajaConReintento',{crypto:{randomUUID},sessionStorage,state:{session:{user:{id:'A'}}},db:{rpc}});
 await assert.rejects(create()('ingreso',{}),/sin respuesta/);
 await create()('ingreso',{});await create()('ingreso',{});
 assert.equal(ids[0],ids[1]);assert.notEqual(ids[1],ids[2]);
});
