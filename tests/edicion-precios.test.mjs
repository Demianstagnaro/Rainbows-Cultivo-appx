import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const app=fs.readFileSync(new URL('../app.js',import.meta.url),'utf8');
const code=app.slice(app.indexOf('function readTokenPrice('),app.indexOf('function openMedranoCatalogDialog('));
const read=Function(code+';return readTokenPrice')();
test('precios admite coma y punto decimal',()=>{
 for(const s of ['3,25','3.25',' 3,25 '])assert.equal(read(s),3.25);
 assert.equal(read('0'),0);assert.equal(read(',5'),0.5);
});
test('un precio vacío, negativo o ambiguo no se convierte en cero',()=>{
 for(const s of ['',null,' ','-1','1.234','3,4.5','1e4','0,'])assert.throws(()=>read(s));
});
test('confirma el precio solo si coincide con la lista recargada',async()=>{
 const input={value:'3,25'},status={},row={querySelector:s=>s==='strong'?{textContent:'Producto'}:input};
 const button={closest:()=>row,dataset:{tokenType:'cremas',tokenId:'id'}};
 const state={medranoProductCatalog:[{id:'id',tokens_por_unidad:1}]};
 const calls=[];
 const save=Function('db','currentRole','app','refreshMedranoModules','state','$','formatTokens','formatMoney',code+';return saveMedranoTokenPrice')({rpc:async(name,p)=>{calls.push(p);return {}}},()=> 'administrador',{querySelector:()=>null},async()=>{},state,()=>status,String,String);
 await assert.rejects(save(button),/verificar/);
 assert.equal(status.textContent,undefined);
 assert.equal(calls[0].p_tokens,3.25);
 state.medranoProductCatalog[0].tokens_por_unidad='3.25';
 await save(button);assert.match(status.textContent,/Guardado/);assert.equal(input.disabled,false);
});
