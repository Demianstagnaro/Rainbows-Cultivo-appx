import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const src=readFileSync(new URL('../app.js', import.meta.url),'utf8');
const body=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)));
function form(rows){
  const values={'lab-production-type':'otra_produccion','lab-production-name':'Muestra','lab-production-unit':'unidades','other-family':'Nueva','other-expected':'3','lab-production-detail':'Ensayo'};
  const fields=Object.fromEntries(Object.entries(values).map(([k,value])=>[k,{value}]));
  const calls=[],state={medranoLabMaterials:[],medranoLabItems:rows.map(r=>({id:r.id,cantidad:10,activo:true}))};
  const db={rpc:async(name,args)=>{calls.push({name,args});return {data:null}}};
  const run=Function('$','db','state','labProductionMaterialsValue','closeDialog','refreshMedranoModules',
    body('function medranoReserved(','function medranoTotalReserved(')+body('async function saveLabProduction','function labProductionExpected')+body('async function finishLabProduction','function openMedranoLabJobDialog')+';return {saveLabProduction,finishLabProduction}');
  return {...run(id=>fields[id]||{},db,state,()=>rows,()=>{},()=>{}),calls,state,fields};
}
test('Otro preparado conserva unidad, familia, planificación y lotes',async()=>{
  const rows=[{id:'a',cantidad:1.25},{id:'b',cantidad:3}];
  const ui=form(rows);
  await ui.saveLabProduction();
  assert.deepEqual(ui.calls,[{name:'guardar_otro_v106',args:{p_id:null,p_familia:'Nueva',p_nombre:'Muestra',p_unidad:'unidades',p_previsto:3,p_insumos:rows,p_detalle:'Ensayo'}}]);
});
test('No guarda un mismo lote dos veces ni unidades fraccionarias',async()=>{
  const ui=form([{id:'a',cantidad:1},{id:'a',cantidad:2}]);
  await assert.rejects(ui.saveLabProduction(),/lote/);
  ui.fields['other-expected'].value='1.5';
  await assert.rejects(ui.saveLabProduction(),/cantidad prevista/);
  assert.deepEqual(ui.calls,[]);
});
test('Al repetir una fórmula se reutiliza la ficha sin volver a nombrarla',async()=>{
  for(const disabled of [true,false]){
    const ui=form([]);
    ui.state.finishMedranoLabJob={tipo:'crema',id:'abc',resultado_unidad:'unidades',resultado_metadata:{unidades_previstas:3}};
    ui.fields['lab-production-return']={value:'2'};
    ui.state.commercialChoice={job:ui.state.finishMedranoLabJob,key:'clave'};
    ui.fields['formula-product']={value:disabled?'existente':'new'};
    ui.fields['formula-alias']={value:' Nombre ',disabled};
    await ui.finishLabProduction();
    assert.deepEqual(ui.calls,[{name:'cerrar_producto_v113',args:{p_clave:'clave',p_producto:disabled?'existente':null,p_id:'abc',p_retorno:2,p_nombre:disabled?null:'Nombre'}}]);
  }
});
test('Cada ficha conserva su categoría comercial y el vínculo de precio',()=>{
  const state={medranoProductCatalog:[{id:'test',categoria:'cremas',familia_v106:'Nueva',precio_de_v106:'ref',nombre:'Producto',unidad:'unidades',tokens_por_unidad:15}]};
  const rows=Function('state','stockLotSizes','formatMeasurementText',body('const medranoCatalogCategoryLabels','function medranoMoneyInputFormat')+';return medranoTokenPriceRows()')(state,{},String);
  assert.equal(rows[0].category,'Nueva');assert.equal(rows[0].parent,'ref');assert.equal(rows[0].tokens,15);
});

test('aceites agrupa lotes de igual precio sin mezclar Rosin, BHO, concentraciones ni orígenes pendientes',()=>{
  const stock=[100,100,0,50,null,null,100,100].map((share,i)=>({
    id:String(i),lote:'L'+i,activo:true,categoria:'aceites',catalogo_producto_id:'A',
    concentracion_denominador:i===6?30:20,presentacion_cantidad:20,rosin_pct:share,tokens_por_unidad:i===7?11:10
  }));
  const rows=Function('state','medranoOilPriceDimensions','resinLabel',
    body('function oilPriceRows','const medranoCatalogCategoryLabels')+";return oilPriceRows({id:'A'},{name:'Aceite'})")({medranoLabItems:stock},()=>null,String);
  assert.equal(rows.length,7);
  assert.deepEqual(rows[0].lots,['L0','L1']);
  assert.equal(rows.filter(r=>r.share==null).length,2);
  assert.equal(rows.flatMap(r=>r.lots).length,8);
});
test('no cierra el trabajo sin seleccionar una ficha o crear una nueva',async()=>{
  const ui=form([]);
  ui.state.finishMedranoLabJob={tipo:'crema',id:'abc',resultado_unidad:'unidades'};
  ui.state.commercialChoice={job:ui.state.finishMedranoLabJob,key:'clave'};
  ui.fields['lab-production-return']={value:'2'};
  ui.fields['formula-product']={value:''};
  await assert.rejects(ui.finishLabProduction(),/producto comercial/);
  assert.equal(ui.calls.length,0);
});
