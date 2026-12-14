import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const app=fs.readFileSync(new URL('../app.js',import.meta.url),'utf8');
function prices(rosin,bho){
  const state={medranoProductCatalog:[
    {categoria:'resina',nombre:'Rosin',tokens_por_unidad:rosin},
    {categoria:'resina',nombre:'Resina BHO',tokens_por_unidad:bho}
  ]};
  return vm.runInNewContext(app.slice(app.indexOf('function resinRate('),app.indexOf('function medranoCustomOilRecipeValid('))+';medranoCustomOilPrice',{state});
}
test('precios independientes por origen, mezcla, volumen y concentración',()=>{
  const price=prices(20,10);
  for(const concentracion of [5,10,20,30]){
    for(const presentacion_ml of [10,20,30]){
      for(const [rosin_pct,rate] of [[100,20],[0,10],[25,12.5],[50,15]]){
        const expected=Math.round(rate*presentacion_ml*100/concentracion)/100;
        assert.equal(price({rosin_pct,presentacion_ml,concentracion}).tokens,expected);
      }
    }
  }
});
test('evita cotizar con porcentajes inválidos o precios ausentes',()=>{
  const recipe={concentracion:10,presentacion_ml:30};
  for(const rosin_pct of [-1,101,undefined,NaN])assert.equal(prices(20,10)({...recipe,rosin_pct}),null);
  assert.equal(prices(20,20)(recipe).tokens,60);
  assert.equal(prices(20,0)({...recipe,rosin_pct:50}),null);
  assert.equal(prices(20,0)({...recipe,rosin_pct:100}).tokens,60);
});
test('ayuda por sede, sección y tema, con guía de voz independiente',()=>{
  const guides=vm.runInNewContext(app.slice(app.indexOf('const helpSections='),app.indexOf('let helpPath='))+';helpSections');
  for(const site of ['Palestina','Medrano']){
    assert.ok(Object.keys(guides[site]).length>=6);
    for(const section of Object.values(guides[site])){
      assert.ok(Object.values(section).length);
      for(const page of Object.values(section))assert.ok(page.length>40);
    }
  }
  assert.match(app,/if\(state.medranoView==='help'\)return renderHelp/);
  assert.match(app,/if\(site==='Comando por voz'\)\{\s*renderVoiceHelp/);
});
