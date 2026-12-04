import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const app=readFileSync(new URL('../app.js',import.meta.url),'utf8');
const dialog=app.slice(app.indexOf('function openMedranoMultiDialog('),app.indexOf('function openMedranoOrderDialog('));
test('crear, perder respuesta y recargar la misma pestaña recupera una sola comanda',async()=>{
  const stored=new Map(),orders=new Set(),requests=[];
  const sessionStorage={getItem:key=>stored.get(key),setItem:(key,value)=>stored.set(key,value),removeItem:key=>stored.delete(key)};
  function tab(){
    const fields=new Map(),line={querySelector:key=>({value:key.includes('type')?'flores':key.includes('quantity')?'2':'lot'})};
    const $=id=>{
      if(!fields.has(id))fields.set(id,{value:'',querySelectorAll:()=>[line],showModal(){}});
      return fields.get(id);
    };
    const state={session:{user:{id:'operador'}},medranoMultiReady:true,medranoCajaReady:true};
    return vm.runInNewContext(dialog+'\n({open:openMedranoMultiDialog,save:saveMedranoMultiOrder,$})',{
      $,state,sessionStorage,crypto:{randomUUID},canManageMedrano:()=>true,medranoSortedPatients:()=>[],
      ymd:()=> '2026-12-01',today:()=>new Date(),updateMedranoMultiTotal(){},addMedranoMultiLine(){},
      medranoOrderAvailability:()=>({available:9}),medranoCatalog:()=>[{id:'lot',tokens:1,unit:'g'}],
      closeDialog(){},refreshMedranoModules(){},db:{rpc:async(_,args)=>{
        requests.push(args.p_solicitud);orders.add(args.p_solicitud);
        if(requests.length===1)throw Error('respuesta perdida');
        return {data:'confirmada'};
      }}
    });
  }
  const first=tab();first.open();first.$('medrano-multi-patient').value='paciente';
  await assert.rejects(first.save(),/Reintentar/);
  const next=tab();next.open();
  assert.equal(next.$('medrano-multi-patient').value,'paciente');
  await next.save();
  assert.equal(requests.length,2);assert.equal(orders.size,1);assert.equal(stored.size,0);
});
