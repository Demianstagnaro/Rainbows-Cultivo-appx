import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {randomUUID} from 'node:crypto';
const app=readFileSync(new URL('../app.js',import.meta.url),'utf8');
test('arqueo exige efectivo y digital ingresados por el operador, acepta cero explícito',async()=>{
 const fields=new Map(),calls=[];
 const $=id=>{if(!fields.has(id))fields.set(id,{value:'999',showModal(){}});return fields.get(id)};
 const code=app.slice(app.indexOf('function updateMedranoCashClosingDifference'),app.indexOf('const intentosCajaAbiertos'));
 const api=vm.runInNewContext(code+'\n({openMedranoCashClosingDialog,saveMedranoCashClosing})',{$,state:{},currentRole:()=>'administrador',medranoCashTodayKey:()=>'2026-11-30',medranoCashClosingForDay:()=>false,confirm:()=>true,medranoMoneyInputNumber:Number,db:{rpc:async(n,p)=>{calls.push([n,p]);return {}}},closeDialog(){},refreshMedranoModules(){}});
 api.openMedranoCashClosingDialog();
 assert.equal($('medrano-cash-closing-cash').value,'');
 await assert.rejects(api.saveMedranoCashClosing(),/ambos/);
 $('medrano-cash-closing-cash').value='0';$('medrano-cash-closing-digital').value='0';
 await api.saveMedranoCashClosing();assert.equal(calls.length,1);assert.equal(calls[0][1].p_efectivo_real,0);
});
test('dos formularios independientes generan intentos distintos; un reintento conserva su identidad',async()=>{
 const ids=[];const create=()=>vm.runInNewContext(app.slice(app.indexOf('const intentosCajaAbiertos'),app.indexOf('async function saveMedranoCashMovement'))+'\nregistrarCajaConReintento',{crypto:{randomUUID},db:{rpc:async(_,p)=>{ids.push(p.p_intento);return {data:{numero:1}}}}});
 const a=create(),b=create();await a('ingreso',{});await a('ingreso',{});await b('ingreso',{});
 assert.equal(ids[0],ids[1]);assert.notEqual(ids[1],ids[2]);
});
