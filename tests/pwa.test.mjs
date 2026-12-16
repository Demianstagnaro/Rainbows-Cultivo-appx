import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

const read=name=>fs.readFileSync(new URL(`../${name}`,import.meta.url),'utf8');
const readBinary=name=>fs.readFileSync(new URL(`../${name}`,import.meta.url));
const app=read('app.js');
const html=read('index.html');
const manifest=JSON.parse(read('manifest.json'));
const overrides=read('rainbows-overrides.js');
const styles=read('styles.css');
const sw=read('sw.js');

test('todos los componentes declaran la versión 3.26.110',()=>{
  assert.match(app,/const APP_VERSION='3\.26\.110'/);
  assert.match(overrides,/RAINBOWS_OVERRIDES_VERSION='3\.26\.110'/);
  assert.match(sw,/const VERSION='3\.26\.110'/);
  assert.equal(manifest.start_url,'./?v=3.26.110');
  for(const asset of ['styles.css','app.js','rainbows-overrides.js','manifest.json']){
    assert.match(html,new RegExp(`${asset.replace('.','\\.')}\\?v=3\\.26\\.110`));
  }
});

test('las mejoras se cargan en la primera visita sin reescribir respuestas',()=>{
  assert.match(html,/<script defer src="rainbows-overrides\.js\?v=3\.26\.110"><\/script>/);
  assert.doesNotMatch(sw,/optimizeAppJs|html\.replace|new Response\(out/);
  assert.match(app,/RAINBOWS_PERF_CACHE_V2/);
});

test('el logo de Rainbows se entrega en todos los tamaños de icono',()=>{
  const expected={
    'favicon-48.png':[48,48],
    'apple-touch-icon.png':[180,180],
    'icon-192.png':[192,192],
    'icon-512.png':[512,512],
    'icon-maskable-512.png':[512,512],
  };
  for(const [name,[width,height]] of Object.entries(expected)){
    const png=readBinary(name);
    assert.equal(png.subarray(1,4).toString(),'PNG');
    assert.equal(png.readUInt32BE(16),width);
    assert.equal(png.readUInt32BE(20),height);
    assert.match(sw,new RegExp(`\\./${name.replace('.','\\.')}`));
  }
  assert.match(html,/rel="icon"[^>]*href="favicon-48\.png\?v=3\.26\.110"/);
  assert.match(html,/rel="apple-touch-icon"[^>]*href="apple-touch-icon\.png\?v=3\.26\.110"/);
  assert.deepEqual(manifest.icons.map(icon=>[icon.src,icon.sizes,icon.purpose]),[
    ['icon-192.png','192x192','any'],
    ['icon-512.png','512x512','any'],
    ['icon-maskable-512.png','512x512','maskable'],
  ]);
});

test('Info cultivo agrupa Enmiendas, Genéticas, Croquis, Salas y Parámetros',()=>{
  assert.match(html,/<button data-view="cultivo-info">Info cultivo<\/button>/);
  assert.doesNotMatch(html,/<button data-view="(?:rooms|genetics|amendments)">/);
  for(const view of ['next-harvests','amendments','genetics','croquis','rooms','parameters']){
    assert.match(app,new RegExp(`data-cultivo-info-view="${view}"`));
  }
  assert.match(app,/function renderParameters\(\)/);
  assert.match(app,/function renderCroquisView\(\)/);
  assert.match(app,/function renderNextHarvests\(\)/);
  assert.match(app,/data-croquis-room=/);
  assert.match(app,/state\.view==='croquis'\)renderCroquisView\(\)/);
  assert.match(overrides,/window\.renderAmendments=renderAmendments/);
  assert.doesNotMatch(overrides,/ensureAmendmentsNav/);
});

test('Croquis organiza Flora 1 y 2 en cinco columnas y conserva Flora 3',()=>{
  assert.match(app,/cols=r\.name==='Flora 3'\?4:5/);
  assert.match(styles,/grid-template-columns:repeat\(var\(--bed-columns\)/);
});

test('el caché usa las mismas URLs versionadas que el HTML',()=>{
  for(const asset of ['styles.css','app.js','rainbows-overrides.js','manifest.json','rainbows-logo.webp']){
    assert.match(sw,new RegExp(`${asset.replace('.','\\.')}\\?v=\\$\\{VERSION\\}`));
  }
  assert.match(sw,/caches\.match\(request,\{ignoreSearch:true\}\)/);
  assert.match(sw,/event\.request\.mode==='navigate'/);
  assert.match(sw,/key\.startsWith\('rainbows-'\)/);
});

test('HTML no repite IDs, no usa handlers inline y tiene CSP',()=>{
  const ids=[...html.matchAll(/\sid="([^"]+)"/g)].map(match=>match[1]);
  assert.equal(new Set(ids).size,ids.length);
  assert.doesNotMatch(html,/\son[a-z]+\s*=/i);
  assert.match(html,/http-equiv="Content-Security-Policy"/);
});

test('registro público queda oculto y el buscador tiene nombre accesible',()=>{
  assert.match(html,/id="sign-up"[^>]*hidden/);
  assert.match(html,/id="stock-movement-search"[^>]*aria-label=/);
});


test('Laboratorio agrupa Resina, Aceites, Cremas y Cápsulas',()=>{
  assert.match(app,/const medranoLaboratoryCategories=/);
  for(const category of ['Flores','Resina','Aceites','Cremas y otros preparados','Cápsulas','Insumos']){
    assert.match(app,new RegExp(`label:'${category}'`));
  }
  assert.match(app,/data-medrano-laboratory-category/);
  assert.match(app,/function renderMedranoLaboratoryStock\(/);
  assert.match(app,/key\.startsWith\('laboratorio-'\)/);
});

test('Dispensario separa Flores y Mostrador con inventario editable',()=>{
  assert.match(app,/data-dispensario-section="flores"/);
  assert.match(app,/data-dispensario-section="mostrador"/);
  assert.doesNotMatch(app,/data-dispensario-section="productos-laboratorio"|function renderMedranoDispensaryProducts\(/);
  assert.match(app,/data-medrano-stock="laboratorio"/);
  assert.match(app,/function renderMedranoCounterStock\(/);
  assert.match(app,/medrano_mostrador_productos/);
  assert.match(app,/data-save-counter/);
  assert.match(app,/data-remove-counter/);
  assert.match(html,/id="medrano-counter-dialog"/);
});
