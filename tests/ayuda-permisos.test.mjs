import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../app.js',import.meta.url),'utf8');
function session(rol,activo=true){
  const state={profile:{rol,activo},site:'palestina'};
  const app={innerHTML:'',querySelectorAll:()=>[],insertAdjacentHTML(){}};
  const compile=Function('state','app','$','escapeHtml','setupHelpVoiceSettings',
    source.slice(source.indexOf('function normalizeRole('),source.indexOf('function closeDialog('))+
    source.slice(source.indexOf('const helpSections='),source.indexOf('function renderToday('))+
    ';return {guides:guidesForCurrentRole,search:q=>searchGuides(guidesForCurrentRole(),q),open(...path){helpPath=path;renderHelp();return app.innerHTML},state}');
  return compile(state,app,()=>({}),String,()=>{});
}
test('Ayuda de Administración tiene ambas sedes y los temas exclusivos',()=>{
  const ui=session('administrador');
  assert.deepEqual(Object.keys(ui.guides()),['Palestina','Medrano']);
  assert.match(ui.open('Palestina','Configuración'),/Usuarios y permisos/);
  assert.match(ui.open('Medrano','Stock Medrano'),/Control físico/);
  assert.match(ui.open('Medrano','Administración'),/Agregar productos/);
});
test('Encargado P puede consultar caja y pagos de Palestina sin Configuración ni Medrano',()=>{
  const ui=session('encargado_p');
  assert.deepEqual(Object.keys(ui.guides()),['Palestina']);
  assert.doesNotMatch(ui.open(),/Configuración|Medrano/);
  assert.match(ui.open('Palestina','Administración'),/Asistencias y sueldos/);
  assert.match(ui.open('Comando por voz'),/Stock Palestina/);
});
test('Cultivo conserva calendario, croquis y voz sin comandos de stock ni carga de cosechas',()=>{
  const ui=session('cultivo');
  assert.deepEqual(Object.keys(ui.guides().Palestina),['Hoy','Calendario','Info cultivo']);
  assert.match(ui.open('Palestina','Info cultivo'),/Croquis/);
  assert.doesNotMatch(ui.open('Comando por voz'),/stock|nueva cosecha|cuánto produjo|Medrano/i);
  assert.doesNotMatch(ui.open('Palestina','Info cultivo','Genéticas'),/dar de alta/);
});
test('Medrano consulta precios e historial sin operaciones administrativas restringidas',()=>{
  const ui=session('medrano');
  for(const site of ['palestina','medrano']){
    ui.state.site=site;
    assert.deepEqual(Object.keys(ui.guides().Medrano),['Administración','Dispensario','Laboratorio','Stock Medrano']);
    assert.doesNotMatch(ui.open(),/Palestina|por voz|data-guide="Hoy"/);
    assert.doesNotMatch(ui.open('Medrano','Stock Medrano'),/Control físico|Mínimos/);
    assert.doesNotMatch(ui.open('Medrano','Administración'),/Agregar productos|Arqueo/);
    assert.match(ui.open('Medrano','Administración','Lista de precios'),/Buscá el producto/);
    assert.doesNotMatch(ui.open('Medrano','Laboratorio','Otros preparados y precios'),/vincularlas/);
  }
});
test('Vuelve al inicio si cambia el rol y deniega rutas inválidas e inactivos',()=>{
  const ui=session('administrador');
  const path=['Palestina','Administración','Pagos'];
  assert.match(ui.open(...path),/<h2>Pagos/);
  ui.state.profile.rol='medrano';
  for(const route of [path,['Medrano','Administración','Agregar productos'],['Comando por voz'],['__proto__','constructor'],['Medrano','Laboratorio','constructor']])assert.equal(ui.open(...route),ui.open());
  assert.doesNotMatch(session('desconocido').open(),/data-guide/);
  assert.doesNotMatch(session('administrador',false).open(...path),/data-guide|Pagos/);
});
test('Todas las guías tienen introducción, tres pasos y consejo por perfil',()=>{
  for(const role of ['administrador','encargado_p','cultivo','medrano']){
    const ui=session(role);
    for(const [site,areas] of Object.entries(ui.guides()))
      for(const [area,topics] of Object.entries(areas))
        for(const [topic,text] of Object.entries(topics)){
          assert.equal(text.split('\n').filter(Boolean).length,5,topic);
          assert.equal(ui.open(site,area,topic).match(/<li>/g)?.length,3,topic);
        }
  }
});
test('El buscador reconoce tildes y respeta permisos de sede y tema',()=>{
  assert.equal(session('cultivo').search('PARAMETROS')[0][2],'Parámetros');
  assert.equal(session('medrano').search('control fisico').length,0);
  assert.equal(session('medrano').search('sueldos').length,0);
  assert.equal(session('cultivo').search('caja').length,0);
  assert.equal(session('administrador').search('control fisico')[0][2],'Control físico');
  assert.equal(session('encargado_p').search('pago semanal')[0][2],'Pagos');
});
