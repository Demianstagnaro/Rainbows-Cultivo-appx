import {createPalestinaPayrollController} from './palestina-payroll.js?v=3.26.115';
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.110.6/+esm';

import {supplyUnit,supplyNumber,convertSupply,supplyName,recipeMaterials,consumptionPayload} from './supply-consumption.js?v=3.26.115';

import {createPalestinaCashController} from './palestina-cash.js?v=3.26.115';

const APP_VERSION='3.26.115';
const db=createClient('https://fplbxirsbwruazvygciu.supabase.co','sb_publishable_y7EwYjE0W5SEIlumNdQpzw_PBlnkWOt');
const rules=[
{name:'Flora 1',type:'flora',transplant:'2026-04-29',floraStart:'2026-05-20',automaticIrrigation:true},
{name:'Flora 2',type:'flora',transplant:'2026-06-10',floraStart:'2026-07-01',automaticIrrigation:false},
{name:'Flora 3',type:'flora',transplant:'2026-04-29',floraStart:'2026-05-20',automaticIrrigation:false},
{name:'Vege 1',type:'vege'},{name:'Vege 2',type:'vege'},{name:'Madres',type:'madres'},{name:'Esquejes',type:'esquejes'},{name:'Sala de trabajo',type:'trabajo'}];
const $=id=>document.getElementById(id),app=$('app');
const state={site:'palestina',medranoView:'today',view:'today',month:new Date(new Date().getFullYear(),new Date().getMonth(),1),day:null,room:null,roomDay:null,tab:'summary',session:null,profile:null,perfiles:[],salas:[],camas:[],plantas:[],geneticas:[],empleados:[],tareas:[],realizaciones:[],joins:[],generalTasks:[],generalJoins:[],pending:null,pendingKind:'dated',selected:new Set(),editTask:null,editGeneralTask:null,menuTask:null,menuRoom:null,editBed:null,editPlant:null,editGenetic:null,cosechas:[],cosechaDetalles:[],editHarvest:null,selectedHarvest:null,harvestYear:'todos',harvestRoom:'todas',stockCycles:[],stockItems:[],stockMovements:[],stockRoom:null,stockCycle:null,stockOverviewExpanded:false,medranoDispensarioLots:[],medranoCounterItems:[],medranoPatients:[],medranoFlowerPrices:[],medranoCategoryPrices:[],medranoProductCatalog:[],editMedranoPatient:null,medranoPatientHistoryId:null,medranoOrders:[],medranoDispensedOrders:[],medranoDeletedOrders:[],editMedranoOrder:null,pendingDeleteMedranoOrder:null,medranoOrderHistoryYear:null,medranoOrderHistoryMonth:null,stockTransfers:[],stockTransferItems:[],pendingStockTransfer:null,medranoDispensarioSection:null,medranoDispensarioRoom:null,medranoDispensarioExpanded:false,todayDay:null,dayChangeTimer:null,channel:null,backups:[],backupRuns:[],backupLoading:false,pendingVoiceRoomChange:null};
let harvestSaveInFlight=false;
let harvestSaveCommitted=false;
let harvestSaveRequestKey=null;
state.site=localStorage.getItem('rainbows_site')==='medrano'?'medrano':'palestina';
Object.assign(state,{medranoLabItems:[],medranoLabTransfers:[],medranoStockHistory:[],medranoStockHistoryComplete:false,medranoStockReady:false,medranoLoadIssues:[],editLabItem:null});
Object.assign(state,{medranoDispensaryProducts:[],medranoLabDispMovements:[],medranoDispensaryTransfersReady:false});
Object.assign(state,{medranoStockHistoryScope:null});
Object.assign(state,{medranoLabJobs:[],medranoLabJobEvents:[],medranoLabMaterials:[],medranoLabJobsReady:false,medranoProductionReady:false,editMedranoLabJob:null});
Object.assign(state,{pendingLabOrderItem:null});
Object.assign(state,{medranoMultiOrders:[],medranoMultiItems:[],medranoMultiReady:false,editMedranoMultiOrder:null,medranoCreateAttempt:null});
Object.assign(state,{medranoCajaMovements:[],medranoTokenMovements:[],medranoCashClosings:[],medranoCajaBaseReady:false,medranoCashClosingReady:false,medranoCajaReady:false,pendingMedranoPayment:null});
Object.assign(state,{medranoDateHistory:{}});
Object.assign(state,{medranoDashboardPeriod:'month',medranoDashboardMonth:''});
Object.assign(state,{medranoIntegrity:{loaded:false,loading:false,issues:[],error:null,checkedAt:null}});
Object.assign(state,{medranoStockControl:{loaded:false,loading:false,rows:[],error:null,checkedAt:null}});
Object.assign(state,{medranoTodayControlsLoading:false});
Object.assign(state,{medranoPhysicalControls:[],medranoPhysicalControlItems:[],medranoPhysicalControlReady:false,medranoPhysicalControlLoading:false,medranoPhysicalControlError:null,medranoPhysicalControlFilter:'criticos',medranoPhysicalControlSector:'todos'});
Object.assign(state,{cultivationParameters:[],cultivationMeasurements:[],cultivationParametersReady:false,cultivationParametersLoading:false,cultivationParametersError:null,cultivationParameterMonth:ymd(new Date()).slice(0,7),cultivationParameterRoom:'todas',editCultivationParameter:null});
function today(){const d=new Date();d.setHours(0,0,0,0);return d}function sd(d){const x=new Date(d);x.setHours(0,0,0,0);return x}function add(d,n){const x=new Date(d);x.setDate(x.getDate()+n);x.setHours(0,0,0,0);return x}function diff(a,b){return Math.round((sd(a)-sd(b))/86400000)}function parse(s){const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)}function ymd(d){return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`}function same(a,b){return ymd(a)===ymd(b)}function shortRoomDate(d){const wd=d.toLocaleDateString('es-AR',{weekday:'short'}).replace('.','');const cap=wd.charAt(0).toUpperCase()+wd.slice(1);return `${cap} ${String(d.getDate()).padStart(2,'0')}/${String(d.getMonth()+1).padStart(2,'0')}/${d.getFullYear()}`}
function nice(d){return d.toLocaleDateString('es-AR',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}function monthName(d){return d.toLocaleDateString('es-AR',{month:'long',year:'numeric'})}function dow(d){return['domingo','lunes','martes','miercoles','jueves','viernes','sabado'][d.getDay()]}function rr(n){return rules.find(r=>r.name===n)}function sr(n){return state.salas.find(r=>r.nombre===n)}
function requiredRoomId(name){
  const room=sr(name);
  if(!room?.id)throw new Error(`La sala “${name}” no está configurada en la base. Ejecutá la migración V3.17.0.`);
  return room.id;
}
function cycle(r,date){if(r.type!=='flora')return{label:'Permanente',stage:'permanente'};const days=77,bt=parse(r.transplant),bf=parse(r.floraStart);let c=Math.floor(diff(date,bt)/days);if(diff(date,bt)<0)c=-1;const tr=add(bt,c*days),fl=add(bf,c*days),day=diff(date,tr);if(day<0)return{label:'Pendiente',stage:'pendiente',tr,fl};if(diff(date,fl)<0){const w=Math.min(Math.floor(day/7)+1,3);return{label:`Vege S${w}`,stage:'vege',week:w,tr,fl}}const fd=diff(date,fl),w=Math.min(Math.floor(fd/7)+1,8);return{label:`Flora S${w}`,stage:'flora',week:w,tr,fl}}
function cut(date){const groups=[{dest:['Flora 1','Flora 3'],start:parse('2026-05-20'),opp:parse('2026-07-01')},{dest:['Flora 2'],start:parse('2026-07-01'),opp:parse('2026-05-20')}],active=[];for(const g of groups){const approx=Math.floor(diff(date,g.start)/77);for(let o=-2;o<=2;o++){const fl=add(g.start,(approx+o)*77),intake=add(fl,-1);/* Esquejes: Día 1 = día anterior a Flora S1 */const harvestBase=add(g.opp,56);const harvestOffset=Math.ceil(diff(intake,harvestBase)/77);let h=add(harvestBase,harvestOffset*77);while(diff(h,intake)<=0)h=add(h,77);const exit=add(h,2);if(diff(date,intake)>=0&&diff(date,exit)<0)active.push({dest:g.dest,intake,exit})}}if(!active.length)return{active:false,label:'Vacía'};active.sort((a,b)=>b.intake-a.intake);const x=active[0];return{active:true,label:`Día ${diff(date,x.intake)+1}`,dest:x.dest,exit:x.exit}}
function cloneTransfer(date){
  const groups=[
    {start:parse('2026-05-20'),opp:parse('2026-07-01')},
    {start:parse('2026-07-01'),opp:parse('2026-05-20')}
  ];
  for(const g of groups){
    const approx=Math.floor(diff(date,g.start)/77);
    for(let o=-2;o<=2;o++){
      const fl=add(g.start,(approx+o)*77),intake=add(fl,-1);
      const harvestBase=add(g.opp,56);
      const harvestOffset=Math.ceil(diff(intake,harvestBase)/77);
      let h=add(harvestBase,harvestOffset*77);
      while(diff(h,intake)<=0)h=add(h,77);
      if(same(date,add(h,2)))return true;
    }
  }
  return false;
}
function vegesOccupied(date){
  let lastTransfer=null;
  for(let i=0;i<77;i++){
    const candidate=add(date,-i);
    if(cloneTransfer(candidate)){lastTransfer=candidate;break}
  }
  if(!lastTransfer)return false;
  const emptiedAfterTransfer=rules
    .filter(r=>r.type==='flora')
    .some(r=>{
      const c=cycle(r,date);
      return diff(c.tr,lastTransfer)>0&&diff(date,c.tr)>=0;
    });
  return !emptiedAfterTransfer;
}
/* RAINBOWS_PERF_CACHE_V2 */
const __cyclePerfCache=new Map();
const __cutPerfCache=new Map();
const __cloneTransferPerfCache=new Map();
const __vegesOccupiedPerfCache=new Map();
const __rawCycle=cycle,__rawCut=cut,__rawCloneTransfer=cloneTransfer,__rawVegesOccupied=vegesOccupied;
cycle=function(r,date){const k=r.name+'|'+ymd(date);if(__cyclePerfCache.has(k))return __cyclePerfCache.get(k);const v=__rawCycle(r,date);__cyclePerfCache.set(k,v);return v};
cut=function(date){const k=ymd(date);if(__cutPerfCache.has(k))return __cutPerfCache.get(k);const v=__rawCut(date);__cutPerfCache.set(k,v);return v};
cloneTransfer=function(date){const k=ymd(date);if(__cloneTransferPerfCache.has(k))return __cloneTransferPerfCache.get(k);const v=__rawCloneTransfer(date);__cloneTransferPerfCache.set(k,v);return v};
vegesOccupied=function(date){const k=ymd(date);if(__vegesOccupiedPerfCache.has(k))return __vegesOccupiedPerfCache.get(k);const v=__rawVegesOccupied(date);__vegesOccupiedPerfCache.set(k,v);return v};
function cycleNumber(r,d){
  if(r.type!=='flora')return null;
  const synchronized=r.name==='Flora 1'||r.name==='Flora 3';
  const referenceDate=synchronized?parse('2026-07-15'):parse('2026-06-10');
  const referenceCycle=synchronized?10:9;
  return referenceCycle+Math.floor(diff(d,referenceDate)/77);
}function roomStatus(r,d){const n=cycleNumber(r,d),label=r.type==='flora'?cycle(r,d).label:stage(r,d);return n?`Ciclo ${n} · ${label}`:label}
function stage(r,d){if(r.type==='trabajo')return'Área operativa';return r.type==='esquejes'?cut(d).label:(cycle(r,d).week?`Semana ${cycle(r,d).week}`:cycle(r,d).label)}function startWeek(r,d,w){const c=cycle(r,d);return c.stage==='flora'&&c.week===w&&diff(d,c.fl)%7===0}function transplant(r,d){const c=cycle(r,d);return r.type==='flora'&&diff(d,c.tr)===0}function harvest(r,d){if(r.type!=='flora')return false;const base=parse(r.floraStart),days=diff(d,base);return days>=56&&(days-56)%77===0}function harvestCycleNumber(r,d){return cycleNumber(r,add(d,-1))}
function compactCycleLabel(r,d){const c=cycle(r,d);return c.stage==='vege'?`V S${c.week}`:c.stage==='flora'?`F S${c.week}`:c.label}
const vegeCalendarCache=new Map();
function vegeCalendarCycle(date){
  const key=ymd(date);
  if(vegeCalendarCache.has(key))return vegeCalendarCache.get(key);
  if(!vegesOccupied(date)){vegeCalendarCache.set(key,null);return null}
  let entry=null;
  for(let offset=0;offset<77;offset++){
    const candidate=add(date,-offset);
    if(cloneTransfer(candidate)){entry=candidate;break}
  }
  const next=rules.filter(room=>room.type==='flora').map(room=>{
    const current=cycle(room,date),transfer=diff(current.tr,date)>0?current.tr:add(current.tr,77);
    return {room,transfer};
  }).sort((a,b)=>a.transfer-b.transfer);
  const transfer=next[0].transfer,destinations=next.filter(item=>same(item.transfer,transfer));
  const result={entry,week:Math.floor(diff(date,entry)/7)+1,number:cycleNumber(destinations[0].room,transfer),destinations:destinations.map(item=>item.room.name),transfer};
  vegeCalendarCache.set(key,result);return result;
}
function calendarRoomState(room,date){
  if(room.type==='vege'){
    const current=vegeCalendarCycle(date),name=room.name.replace('Vege ','V');
    return current?`${name}: C${current.number} · S${current.week}`:`${name}: Vacía`;
  }
  return `${room.name.replace('Flora ','F')}: C${cycleNumber(room,date)} · ${compactCycleLabel(room,date)}`;
}
function calendarRoomMarkup(room,date,dayTasks){
  const names=new Set(dayTasks.filter(t=>t.room===room.name&&!(t.continuationDay>1)).map(t=>t.task));
  const badges=[];
  const trimming=room.type==='flora' && dayTasks.some(t=>
    t.room==='Sala de trabajo' && t.task===`Trimming - ${room.name}`
  );
  if(trimming)badges.push(`<span class="calendar-event trimming" title="Sala de trabajo · ${room.name}">Trimming</span>`);
  if(names.has('Cosecha'))badges.push('<span class="calendar-room-harvest-badge">COSECHA</span>');
  for(const [task,label,style] of [['Poda bajos','Poda bajos','prune'],['Schwazzing','Poda S4','prune'],['Esquejes','Esquejes','cut']]){
    if(names.has(task))badges.push(`<span class="calendar-event ${style}" title="${task} · ${room.name}">${label}</span>`);
  }
  return `<span class="calendar-room-state"><span>${calendarRoomState(room,date)}</span>${badges.join('')}</span>`;
}
function upcomingHarvestDates(r,from=today(),count=10){
  if(r?.type!=='flora'||count<=0)return[];
  const base=add(parse(r.floraStart),56),periods=Math.max(0,Math.ceil(diff(from,base)/77)),first=add(base,periods*77);
  return Array.from({length:count},(_,index)=>add(first,index*77));
}
function routine(date){const out=[],day=dow(date),push=(room,name,detail,keyName=name)=>{const keyRoom=room==='Vege 1'?'Veges':room;out.push({id:`${ymd(date)}|${keyRoom}|${keyName}`,key:`${ymd(date)}|${keyRoom}|${keyName}`,date:ymd(date),room,task:name,detail,type:'rutina',custom:false})};for(const r of rules){const c=r.type==='esquejes'?{cut:cut(date)}:cycle(r,date);if(r.type==='vege'&&!vegesOccupied(date))continue;if(!['esquejes','trabajo'].includes(r.type)&&!(r.name==='Flora 1'&&r.automaticIrrigation))push(r.name,'Riego','');if(r.type==='esquejes'&&c.cut.active)push(r.name,'Mantenimiento',c.cut.label);if(r.name==='Flora 1'){if(transplant(r,date))push(r.name,'Calibrar riego','');if(startWeek(r,date,1))push(r.name,'Calibrar riego','');if(startWeek(r,date,7))push(r.name,'Calibrar riego','')}if(['lunes','miercoles','viernes'].includes(day)){if(['vege','madres'].includes(r.type))push(r.name,'Fumigacion',day==='miercoles'?'ABA + OIL + Nissorun':'ABA + OIL');if(r.type==='flora'&&(c.stage==='vege'||(c.stage==='flora'&&c.week<=3)))push(r.name,'Fumigacion',day==='miercoles'?'ABA + OIL + Nissorun':'ABA + OIL')}if(day==='jueves'){if(['vege','madres'].includes(r.type))push(r.name,'KNF','');if(r.type==='flora'&&(c.stage==='vege'||(c.stage==='flora'&&c.week<=6)))push(r.name,'KNF','')}if(r.type==='flora'){if(transplant(r,date)){push(r.name,'Enmienda','');push(r.name,'Trasplante','')}
  const weeklyPlan=ymd(date)>='2026-12-14';
  const amendmentWeek=weeklyPlan ? c.week>=1 && c.week<=6 : c.week===1 || c.week===4;
  if(amendmentWeek && startWeek(r,date,c.week))push(r.name,'Enmienda','');
  if(startWeek(r,date,1))push(r.name,'Inicio flora','');
  if(same(date,add(c.fl,-1))){push(r.name,'Esquejes','');push(r.name,'Poda bajos','')}if(startWeek(r,date,4))push(r.name,'Schwazzing','');if(same(date,add(c.tr,1)))push(r.name,'Redes','');if(harvest(r,date))push(r.name,'Cosecha','')}
if(r.type==='vege'){
  if(cloneTransfer(date))push(r.name,'Trasplante',`Esquejes → ${r.name} · Enmienda completa`);
  if(ymd(date)>='2026-11-16'){
    const current=vegeCalendarCycle(date),daysSinceEntry=current?diff(date,current.entry):0;
    const interval=ymd(date)>='2026-12-14'?7:10;
    if(daysSinceEntry>0&&daysSinceEntry%interval===0)push(r.name,'Enmienda',`${daysSinceEntry/interval}ª aplicación · ${daysSinceEntry} días desde ingreso · Cada ${interval} días`);
  }else{
    // Conserva el cronograma histórico anterior al cambio.
    if(cloneTransfer(add(date,-14)))push(r.name,'Enmienda','1ª aplicación · 14 días desde ingreso');
    if(cloneTransfer(add(date,-28)))push(r.name,'Enmienda','2ª aplicación · 28 días desde ingreso');
  }
}
if(r.type==='madres'){
  const motherAmendmentStart=parse('2026-07-28');
  const daysSinceStart=diff(date,motherAmendmentStart);
  if(daysSinceStart>=0&&daysSinceStart%14===0&&date.getDay()===2){
    const amendmentNumber=Math.floor(daysSinceStart/14)%3+1;
    push(r.name,`Enmienda ${amendmentNumber}`,'','Enmienda');
  }
}
}
if(date.getDay()===1){
  const harvestDate=add(date,-12);
  for(const flora of rules.filter(x=>x.type==='flora')){
    if(harvest(flora,harvestDate)){
      const harvestedCycle=harvestCycleNumber(flora,harvestDate);
      push(
        'Sala de trabajo',
        `Trimming - ${flora.name}`,
        `Cosecha: ${harvestDate.toLocaleDateString('es-AR')} · Ciclo ${harvestedCycle}`
      );
    }
  }
}
return out}
const CONTINUE_MARKER='__RAINBOWS_CONTINUA__';
function cleanContinuationDetail(value){return String(value||'').replace(CONTINUE_MARKER,'').replace(/\s*·\s*$/,'').trim()}
function rowContinues(t){return String(t?.detalle||'').includes(CONTINUE_MARKER)}
function uiTask(t){const s=state.salas.find(x=>x.id===t.sala_id);return{id:t.id,date:t.fecha,room:s?.nombre||'',task:t.nombre,detail:cleanContinuationDetail(t.detalle),type:t.tipo,custom:true,db:t,chain:t.clave_externa?.startsWith('CONT|')?decodeURIComponent(t.clave_externa.split('|')[1]):null}}
const HISTORICAL_COMPLETION_CUTOFF='2026-07-21';
const CONTINUABLE_FROM='2026-07-22';
const CONTINUABLE_TASKS=new Set(['Trasplante','Esquejes','Poda bajos','Schwazzing']);
function isContinuable(t){const taskName=String(t?.task||'');return CONTINUABLE_TASKS.has(taskName)||taskName.startsWith('Trimming - ')}
function taskChain(t){return t.chain||t.key||(t.db?.clave_externa&&!t.db.clave_externa.startsWith('CONT|')?t.db.clave_externa:null)||(t.custom?`CUSTOM:${t.id}`:null)}
function continuationPrefix(chain){return `CONT|${encodeURIComponent(chain)}|`}
function chainRows(chain){
  if(!chain)return[];
  const prefix=continuationPrefix(chain);
  return state.tareas.filter(x=>x.clave_externa===chain||x.clave_externa?.startsWith(prefix)||(chain.startsWith('CUSTOM:')&&String(x.id)===chain.slice(7)));
}
function directRealByTaskId(id){return __realForTaskPerf(id)}
function real(t){return directRealByTaskId(t.db?.id||t.id)}
function chainFinishedDate(chain){
  if(__chainFinishedPerfCache.has(chain))return __chainFinishedPerfCache.get(chain);
  const finals=chainRows(chain)
    .filter(x=>x.estado==='realizada'&&directRealByTaskId(x.id)&&!rowContinues(x))
    .sort((a,b)=>String(a.fecha).localeCompare(String(b.fecha)));
  const value=finals.length?finals[0].fecha:null;
  __chainFinishedPerfCache.set(chain,value);
  return value;
}
function withContinuationDay(t,dayNumber){
  const parts=String(t.detail||'').split(' · ').filter(Boolean).filter(x=>!/^Día \d+$/.test(x));
  parts.push(`Día ${dayNumber}`);
  return{...t,detail:parts.join(' · '),continuationDay:dayNumber};
}
const __baseTasksPerfCache=new Map();
const __tasksPerfCache=new Map();
const __continuationOriginsPerfCache=new Map();
const __chainFinishedPerfCache=new Map();
let __taskRowsByDatePerf=null;
let __realByTaskPerf=null;
function __resetDataPerfCaches(){__baseTasksPerfCache.clear();__tasksPerfCache.clear();__continuationOriginsPerfCache.clear();__chainFinishedPerfCache.clear();__taskRowsByDatePerf=null;__realByTaskPerf=null}
function __rowsForDatePerf(day){if(!__taskRowsByDatePerf){__taskRowsByDatePerf=new Map();for(const row of state.tareas){const k=row.fecha||'';if(!__taskRowsByDatePerf.has(k))__taskRowsByDatePerf.set(k,[]);__taskRowsByDatePerf.get(k).push(row)}}return __taskRowsByDatePerf.get(day)||[]}
function __realForTaskPerf(id){if(!__realByTaskPerf){__realByTaskPerf=new Map();for(const row of state.realizaciones)__realByTaskPerf.set(String(row.tarea_id),row)}return __realByTaskPerf.get(String(id))}
function baseTasks(date){
  const __cacheKey=ymd(date);
  if(__baseTasksPerfCache.has(__cacheKey))return __baseTasksPerfCache.get(__cacheKey);
  const day=ymd(date),rows=__rowsForDatePerf(day),map=new Map(rows.filter(t=>t.clave_externa).map(t=>[t.clave_externa,t]));
  const rt=routine(date).filter(t=>map.get(t.key)?.estado!=='cancelada').map(t=>map.get(t.key)?{...t,id:map.get(t.key).id,detail:cleanContinuationDetail(map.get(t.key).detalle||t.detail),db:map.get(t.key)}:t);
  const custom=rows.filter(t=>!t.clave_externa).filter(t=>t.estado!=='cancelada').map(uiTask);
  const __result=[...rt,...custom];
  __baseTasksPerfCache.set(__cacheKey,__result);
  return __result;
}
function continuationOrigins(untilDate){
  const __key=ymd(untilDate);
  if(__continuationOriginsPerfCache.has(__key))return __continuationOriginsPerfCache.get(__key);
  const origins=[];
  const start=parse(CONTINUABLE_FROM);
  for(let d=start;diff(d,untilDate)<=0;d=add(d,1)){
    for(const t of baseTasks(d)){
      if(isContinuable(t)&&!t.chain)origins.push({...t,chain:taskChain(t),originDate:t.date});
    }
  }
  __continuationOriginsPerfCache.set(__key,origins);
  return origins;
}
function tasks(date){
  const day=ymd(date);
  if(__tasksPerfCache.has(day))return __tasksPerfCache.get(day);
  let result=baseTasks(date).map(t=>isContinuable(t)?withContinuationDay({...t,chain:taskChain(t),originDate:t.date},1):t);
  if(day<CONTINUABLE_FROM||diff(date,today())>0){__tasksPerfCache.set(day,result);return result}
  for(const origin of continuationOrigins(add(date,-1))){
    const chain=origin.chain;
    const finished=chainFinishedDate(chain);
    if(finished&&day>finished)continue;
    const dayNumber=diff(date,parse(origin.originDate))+1;
    if(dayNumber<2)continue;
    // La poda automática solo se arrastra durante Flora S4; después conserva su historial sin aparecer en Hoy.
    if(origin.task==='Schwazzing'&&!origin.custom&&dayNumber>7)continue;
    const key=`${continuationPrefix(chain)}${day}`;
    const stored=state.tareas.find(x=>x.clave_externa===key);
    if(stored?.estado==='cancelada')continue;
    const task=withContinuationDay({
      id:stored?.id||key,key,date:day,room:origin.room,task:origin.task,
      detail:origin.detail||'',type:'rutina',custom:false,db:stored||null,
      chain,originDate:origin.originDate
    },dayNumber);
    if(!result.some(x=>x.key===key||String(x.id)===String(task.id)))result.push(task);
  }
  __tasksPerfCache.set(day,result);
  return result;
}
function historicalDone(t){return!!t.date&&t.date<=HISTORICAL_COMPLETION_CUTOFF}
function done(t){return historicalDone(t)||!!real(t)}
function names(t){const r=real(t);if(!r)return[];const ids=state.joins.filter(j=>j.realizacion_id===r.id).map(j=>j.empleado_id);return state.empleados.filter(e=>ids.includes(e.id)).map(e=>e.nombre)}
function actor(t){const r=real(t);if(!r?.registrada_por)return'';const p=state.perfiles.find(x=>x.id===r.registrada_por);return p?.nombre||p?.email||'Usuario'}
async function ensure(t){
  if(t.db?.id)return t.db;
  const payload={clave_externa:t.key,sala_id:requiredRoomId(t.room),fecha:t.date,nombre:t.task,detalle:cleanContinuationDetail(t.detail),tipo:'rutina',estado:'pendiente'};
  const q=await db.from('tareas').upsert(payload,{onConflict:'clave_externa',ignoreDuplicates:true}).select().maybeSingle();
  if(q.error)throw q.error;
  if(q.data)return q.data;
  const existing=await db.from('tareas').select('*').eq('clave_externa',t.key).single();
  if(existing.error)throw existing.error;
  return existing.data;
}
async function complete(t,ids,continueTomorrow=false){
  if(isSupplyApplicationTask(t)&&!real(t))throw new Error('Confirmá esta tarea desde la ventana de aplicación de insumos.');
  const row=t.custom&&!t.chain?t.db:await ensure(t);
  const baseDetail=cleanContinuationDetail(row.detalle||t.detail);
  const storedDetail=isContinuable(t)&&continueTomorrow
    ? `${baseDetail}${baseDetail?' · ':''}${CONTINUE_MARKER}`
    : baseDetail;
  await saveTaskState(row.id,false,true,storedDetail,ids);
}
async function undo(t){
  if(isSupplyApplicationTask(t)){
    if(!confirm('¿Anular la aplicación? La tarea quedará pendiente y se devolverán al stock únicamente los insumos de esta aplicación.'))return;
    const q=await db.rpc('anular_aplicacion_cultivo',{p_tarea_id:t.db?.id||t.id});
    if(q.error)throw q.error;
    await refresh();return;
  }
  const row=t.db||await ensure(t);
  await saveTaskState(row.id,false,false,cleanContinuationDetail(row.detalle||t.detail),[]);
}
async function loadMedranoCounterItems(allowed){
  if(!allowed)return {data:[],error:null};
  const query=await db.from('medrano_mostrador_productos').select('*').order('nombre');
  if(['42P01','PGRST205'].includes(query.error?.code))return {data:[],error:null};
  return query;
}
async function loadMedranoStockTable(table,maxRows=Infinity){
  if(!canAccessMedrano())return {data:[],error:null,missing:true,issue:{table,code:'SIN_ACCESO'}};
  if(table==='medrano_caja_movimientos'){
    const snapshot=await db.rpc('movimientos_caja_v94');
    return {...snapshot,complete:!snapshot.error};
  }
  const rows=[];
  // Los materiales de producción tienen clave compuesta (trabajo_id, stock_id), sin id.
  const sortColumns=table==='medrano_laboratorio_trabajos_materiales'?['trabajo_id','stock_id']:['id'];
  const queryPage=(offset,pageSize)=>{
    let query=db.from(table).select('*').order('created_at',{ascending:false});
    for(const column of sortColumns)query=query.order(column);
    return query.range(offset,offset+pageSize-1);
  };
  for(let offset=0;;offset=rows.length){
    const pageSize=Math.min(1000,maxRows-offset);
    if(pageSize<=0)return {data:rows,error:null,complete:false};
    let q=await queryPage(offset,pageSize);
    if(['42P01','PGRST205'].includes(q.error?.code)){
      await new Promise(resolve=>setTimeout(resolve,350));
      q=await queryPage(offset,pageSize);
    }
    if(['42P01','PGRST205'].includes(q.error?.code))return {data:[],error:null,missing:true,issue:{table,code:q.error.code,message:q.error.message||''}};
    if(q.error)return q;
    rows.push(...(q.data||[]));
    if(!q.data?.length)return {data:rows,error:null,complete:true};
    if(rows.length>=maxRows){
      const materials=table==='medrano_laboratorio_trabajos_materiales';
      if(materials||table==='medrano_laboratorio_trabajos'){
        const key=r=>materials?r.trabajo_id+'/'+r.stock_id:r.id;
        const seen=new Set(rows.map(key));
        const active=await loadAllRows(()=>materials
          ?db.from(table).select('*,medrano_laboratorio_trabajos!inner(estado)').in('medrano_laboratorio_trabajos.estado',['pendiente','en_proceso'])
          :db.from(table).select('*').in('estado',['pendiente','en_proceso']),sortColumns);
        if(active.error)return active;
        for(const row of active.data)if(!seen.has(key(row)))rows.push(row);
      }
      return {data:rows,error:null,complete:false};
    }
  }
}
async function loadAllRows(buildQuery,sortColumns=['id']){
  const rows=[];
  for(;;){
    let query=buildQuery();
    for(const column of sortColumns)query=query.order(column);
    const result=await query.range(rows.length, rows.length+999);
    if(result.error)return result;
    if(!result.data?.length)return {data:rows,error:null};
    rows.push(...result.data);
  }
}

function applyMedranoOrderRows(legacyOrders,multiOrders,multiItems){
  state.medranoMultiOrders=multiOrders||[];
  state.medranoMultiItems=multiItems||[];
  const todayKey=ymd(today()),legacy=legacyOrders||[];
  state.medranoDeletedOrders=legacy.filter(order=>Boolean(order.eliminada_at));
  state.medranoDispensedOrders=legacy.filter(order=>!order.eliminada_at&&((order.requiere_cierre===false&&order.fecha<todayKey)||(Boolean(order.dispensada_at)&&order.dispensada_fecha<todayKey)));
  state.medranoOrders=legacy.filter(order=>!order.eliminada_at&&((order.requiere_cierre===false&&order.fecha>=todayKey)||(order.requiere_cierre!==false&&(!order.dispensada_at||order.dispensada_fecha>=todayKey))));
  if(state.medranoMultiReady){
    const orders=state.medranoMultiOrders.map(medranoMultiOrderView);
    state.medranoOrders.push(...orders.filter(order=>!order.eliminada_at&&(!order.dispensada_at||order.dispensada_fecha>=todayKey)));
    state.medranoDispensedOrders.push(...orders.filter(order=>!order.eliminada_at&&order.dispensada_at&&order.dispensada_fecha<todayKey));
    state.medranoDeletedOrders.push(...orders.filter(order=>order.eliminada_at));
  }
}
async function load(){
  // V3.16.14: primero resolvemos el rol del usuario. Cosechas y Stock solo se
  // consultan desde Supabase si el usuario actual es administrador.
  const selfProfile=await db.from('perfiles').select('*').eq('id',state.session.user.id).maybeSingle();
  if(selfProfile.error)throw selfProfile.error;
  state.profile=selfProfile.data||null;
  const role=state.profile?.activo===true?normalizeRole(state.profile.rol):'';
  const admin=role==='administrador';
  const palestinaManager=['administrador','encargado_p'].includes(role);
  const stockAccess=['administrador','encargado_p','medrano'].includes(role);
  const empty=()=>Promise.resolve({data:[],error:null});
  const medranoPage=state.site==='medrano'&&canAccessMedrano();
  const palestinaPage=!medranoPage;
  const laboratoryHistoryPage=state.medranoView==='laboratorio-historial';
  const dispensaryHistoryPage=state.medranoView==='dispensario-historial';
  const cashPage=String(state.medranoView||'').startsWith('administracion-caja');
  const qs=await Promise.all([
    palestinaPage?db.from('salas').select('*'):empty(),
    palestinaPage?db.from('camas').select('*'):empty(),
    palestinaPage?loadAllRows(()=>db.from('plantas').select('*')):empty(),
    db.from('geneticas').select('*').order('nombre'),
    palestinaManager&&palestinaPage?loadAllRows(()=>db.from('cosechas').select('*').order('fecha',{ascending:false})):empty(),
    palestinaManager&&palestinaPage?loadAllRows(()=>db.from('cosecha_geneticas').select('*')):empty(),
    stockAccess&&palestinaPage?loadAllRows(()=>db.from('stock_ciclos').select('*').order('sala').order('ciclo',{ascending:false})):empty(),
    stockAccess&&palestinaPage?loadAllRows(()=>db.from('stock_existencias').select('*').order('orden')):empty(),
    stockAccess&&palestinaPage?loadAllRows(()=>db.from('stock_movimientos').select('*').order('fecha',{ascending:false}).order('created_at',{ascending:false})):empty(),
    medranoPage?loadAllRows(()=>db.from('medrano_dispensario_lotes').select('*').order('fecha_ingreso',{ascending:false}).order('created_at',{ascending:false})):empty(),
    loadMedranoCounterItems(medranoPage),
    medranoPage?loadAllRows(()=>db.from('medrano_pacientes').select('*').order('apellido').order('nombre')):empty(),
    medranoPage?loadMedranoStockTable('medrano_comandas'):empty(),
    (stockAccess||canAccessMedrano())?db.from('stock_transferencias').select('*').order('created_at',{ascending:false}):empty(),
    (stockAccess||canAccessMedrano())?db.from('stock_transferencia_items').select('*').order('created_at'):empty(),
    palestinaPage?db.from('empleados').select('*').eq('activo',true).order('nombre'):empty(),
    palestinaPage?loadAllRows(()=>db.from('tareas').select('*')):empty(),
    palestinaPage?loadAllRows(()=>db.from('realizaciones_tarea').select('*')):empty(),
    palestinaPage?loadAllRows(()=>db.from('realizacion_empleados').select('*'),['realizacion_id','empleado_id']):empty(),
    admin?db.from('perfiles').select('*').order('nombre'):db.rpc('listar_perfiles_directorio'),
    palestinaPage?loadAllRows(()=>db.from('tareas_generales').select('*').order('created_at',{ascending:false})):empty(),
    palestinaPage?loadAllRows(()=>db.from('tarea_general_empleados').select('*'),['tarea_general_id','empleado_id']):empty(),
    medranoPage?loadMedranoStockTable('medrano_laboratorio_stock'):empty(),
    medranoPage?loadMedranoStockTable('medrano_traslados_laboratorio',dispensaryHistoryPage?Infinity:1000):empty(),
    medranoPage?loadMedranoStockTable('medrano_stock_historial',state.medranoView==='stock-historial'?Infinity:500):empty(),
    empty(),
    medranoPage?loadMedranoStockTable('medrano_laboratorio_dispensario_movimientos',dispensaryHistoryPage?Infinity:1000):empty(),
    medranoPage?loadMedranoStockTable('medrano_laboratorio_trabajos',laboratoryHistoryPage?Infinity:1000):empty(),
    empty(),
    medranoPage?loadMedranoStockTable('medrano_comandas_multiproducto'):empty(),
    medranoPage?loadMedranoStockTable('medrano_comandas_multiproducto_items'):empty(),
    medranoPage?loadMedranoStockTable('medrano_laboratorio_trabajos_materiales',laboratoryHistoryPage?Infinity:4000):empty(),
    medranoPage?loadMedranoStockTable('medrano_caja_movimientos'):empty(),
    medranoPage&&cashPage?loadMedranoStockTable('medrano_tokens_movimientos'):empty(),
    medranoPage?loadMedranoStockTable('medrano_precios_flores'):empty(),
    medranoPage?loadMedranoStockTable('medrano_precios_categorias'):empty(),
    medranoPage?loadMedranoStockTable('medrano_catalogo_productos'):empty(),
    medranoPage?loadMedranoStockTable('medrano_caja_arqueos'):empty()
  ]);
  for(const q of qs)if(q.error)throw q.error;
  [state.salas,state.camas,state.plantas,state.geneticas,state.cosechas,state.cosechaDetalles,state.stockCycles,state.stockItems,state.stockMovements,state.medranoDispensarioLots,state.medranoCounterItems,state.medranoPatients,state.medranoOrders,state.stockTransfers,state.stockTransferItems,state.empleados,state.tareas,state.realizaciones,state.joins,state.perfiles]=qs.slice(0,20).map(q=>q.data||[]);
  const legacyMedranoOrders=state.medranoOrders;
  state.profile=state.profile||state.perfiles.find(p=>p.id===state.session?.user?.id)||null;
  state.generalTasks=qs[20].data||[];
  state.generalJoins=qs[21].data||[];
  state.medranoLabItems=(qs[22].data||[]).map(item=>({...item,nombre:formatMeasurementText(item.nombre),nombre_comercial:item.nombre_comercial?formatMeasurementText(item.nombre_comercial):item.nombre_comercial}));
  state.medranoLabTransfers=qs[23].data||[];
  state.medranoStockHistory=(qs[24].data||[]).map(row=>({...row,producto:formatMeasurementText(row.producto),detalle:formatMeasurementText(row.detalle)}));
  state.medranoStockHistoryComplete=qs[24].complete!==false;
  state.medranoStockReady=![qs[22],qs[23],qs[24]].some(q=>q.missing);
  state.medranoDispensaryProducts=qs[25].data||[];
  state.medranoLabDispMovements=qs[26].data||[];
  state.medranoDispensaryTransfersReady=![qs[25],qs[26]].some(q=>q.missing);
  state.medranoLabJobs=(qs[27].data||[]).map(job=>({...job,producto:formatMeasurementText(job.producto)}));
  state.medranoLabJobEvents=qs[28].data||[];
  state.medranoLabJobsReady=![qs[27],qs[28]].some(q=>q.missing);
  state.medranoLabMaterials=(qs[31].data||[]).map(material=>({...material,nombre:formatMeasurementText(material.nombre)}));
  state.medranoProductionReady=state.medranoLabJobsReady&&!qs[31].missing;
  state.medranoMultiOrders=qs[29].data||[];
  state.medranoMultiItems=qs[30].data||[];
  state.medranoMultiReady=![qs[29],qs[30]].some(q=>q.missing);
  state.medranoCajaMovements=qs[32].data||[];
  state.medranoTokenMovements=qs[33].data||[];
  state.medranoCashClosings=qs[37].data||[];
  state.medranoCajaBaseReady=![qs[32],qs[33]].some(q=>q.missing);
  state.medranoCashClosingReady=!qs[37].missing;
  state.medranoCajaReady=state.medranoCajaBaseReady&&state.medranoCashClosingReady;
  state.medranoFlowerPrices=qs[34].data||[];
  state.medranoCategoryPrices=qs[35].data||[];
  state.medranoProductCatalog=(qs[36].data||[]).map(product=>({...product,nombre:formatMeasurementText(product.nombre)}));
  state.medranoPriceListReady=state.medranoCajaBaseReady&&![qs[34],qs[35],qs[36]].some(q=>q.missing);
  state.medranoLoadIssues=qs.slice(22).flatMap(q=>q.issue?[q.issue]:[]);
  applyMedranoOrderRows(legacyMedranoOrders,state.medranoMultiOrders,state.medranoMultiItems);
  state.medranoStockControl={loaded:false,loading:false,rows:[],error:null,checkedAt:null};
  if(!palestinaManager){
    state.cosechas=[];state.cosechaDetalles=[];state.selectedHarvest=null;state.editHarvest=null;
  }
  if(!stockAccess){
    state.stockCycles=[];state.stockItems=[];state.stockMovements=[];state.stockRoom=null;state.stockCycle=null;
  }
}
async function refreshMedranoModules(...requested){
  const scopes=new Set(requested.flat());
  if(state.site!=='medrano'||!canAccessMedrano()||!scopes.size)return refresh();
  if(realtimeRefreshTimer){clearTimeout(realtimeRefreshTimer);realtimeRefreshTimer=null}
  medranoLocalRefreshUntil=Date.now()+1500;
  medranoLocalRefreshTables=new Set([
    ...(scopes.has('orders')?['medrano_comandas','medrano_comandas_multiproducto','medrano_comandas_multiproducto_items']:[]),
    ...(scopes.has('inventory')?['medrano_dispensario_lotes','medrano_mostrador_productos','medrano_laboratorio_stock','medrano_traslados_laboratorio','medrano_stock_historial','medrano_laboratorio_dispensario_movimientos']:[]),
    ...(scopes.has('laboratory')?['medrano_laboratorio_trabajos','medrano_laboratorio_trabajos_materiales']:[]),
    ...(scopes.has('cash')?['medrano_caja_movimientos','medrano_tokens_movimientos','medrano_caja_arqueos']:[]),
    ...(scopes.has('patients')?['medrano_pacientes']:[]),
    ...(scopes.has('catalog')?['medrano_precios_flores','medrano_precios_categorias','medrano_catalogo_productos']:[]),
    ...(scopes.has('transfers')?['stock_transferencias','stock_transferencia_items']:[])
  ]);
  const jobs=new Map(),add=(key,promise)=>jobs.set(key,promise);
  const labHistory=state.medranoView==='laboratorio-historial';
  const dispensaryHistory=state.medranoView==='dispensario-historial';
  const cashView=String(state.medranoView||'').startsWith('administracion-caja');
  if(scopes.has('orders')){
    add('legacyOrders',loadMedranoStockTable('medrano_comandas'));
    add('multiOrders',loadMedranoStockTable('medrano_comandas_multiproducto'));
    add('multiItems',loadMedranoStockTable('medrano_comandas_multiproducto_items'));
  }
  if(scopes.has('inventory')){
    add('dispensaryLots',loadAllRows(()=>db.from('medrano_dispensario_lotes').select('*').order('fecha_ingreso',{ascending:false}).order('created_at',{ascending:false})));
    add('counterItems',loadMedranoCounterItems(true));
    add('labItems',loadMedranoStockTable('medrano_laboratorio_stock'));
    add('labTransfers',loadMedranoStockTable('medrano_traslados_laboratorio',dispensaryHistory?Infinity:1000));
    add('stockHistory',loadMedranoStockTable('medrano_stock_historial',state.medranoView==='stock-historial'?Infinity:500));
    add('labDispMovements',loadMedranoStockTable('medrano_laboratorio_dispensario_movimientos',dispensaryHistory?Infinity:1000));
  }
  if(scopes.has('laboratory')){
    add('labJobs',loadMedranoStockTable('medrano_laboratorio_trabajos',labHistory?Infinity:1000));
    add('labMaterials',loadMedranoStockTable('medrano_laboratorio_trabajos_materiales',labHistory?Infinity:4000));
  }
  if(scopes.has('cash')){
    add('cashMovements',loadMedranoStockTable('medrano_caja_movimientos'));
    add('cashClosings',loadMedranoStockTable('medrano_caja_arqueos'));
    if(cashView)add('tokenMovements',loadMedranoStockTable('medrano_tokens_movimientos'));
  }
  if(scopes.has('patients'))add('patients',loadAllRows(()=>db.from('medrano_pacientes').select('*').order('apellido').order('nombre')));
  if(scopes.has('catalog')){
    add('flowerPrices',loadMedranoStockTable('medrano_precios_flores'));
    add('categoryPrices',loadMedranoStockTable('medrano_precios_categorias'));
    add('productCatalog',loadMedranoStockTable('medrano_catalogo_productos'));
  }
  if(scopes.has('transfers')){
    add('stockTransfers',db.from('stock_transferencias').select('*').order('created_at',{ascending:false}));
    add('stockTransferItems',db.from('stock_transferencia_items').select('*').order('created_at'));
  }
  try{
    const entries=await Promise.all([...jobs].map(async([key,promise])=>[key,await promise]));
    const result=Object.fromEntries(entries);
    for(const query of Object.values(result)){if(query.error)throw query.error;if(query.missing)throw new Error(`No se pudo actualizar ${query.issue?.table||'Medrano'}.`)}
    if(scopes.has('orders')){
      state.medranoMultiReady=true;
      applyMedranoOrderRows(result.legacyOrders.data||[],result.multiOrders.data||[],result.multiItems.data||[]);
    }
    if(scopes.has('inventory')){
      state.medranoDispensarioLots=result.dispensaryLots.data||[];
      state.medranoCounterItems=result.counterItems.data||[];
      state.medranoLabItems=(result.labItems.data||[]).map(item=>({...item,nombre:formatMeasurementText(item.nombre),nombre_comercial:item.nombre_comercial?formatMeasurementText(item.nombre_comercial):item.nombre_comercial}));
      state.medranoLabTransfers=result.labTransfers.data||[];
      state.medranoStockHistory=(result.stockHistory.data||[]).map(row=>({...row,producto:formatMeasurementText(row.producto),detalle:formatMeasurementText(row.detalle)}));
      state.medranoStockHistoryComplete=result.stockHistory.complete!==false;
      state.medranoLabDispMovements=result.labDispMovements.data||[];
      state.medranoStockReady=true;state.medranoDispensaryTransfersReady=true;
    }
    if(scopes.has('laboratory')){
      state.medranoLabJobs=(result.labJobs.data||[]).map(job=>({...job,producto:formatMeasurementText(job.producto)}));
      state.medranoLabMaterials=(result.labMaterials.data||[]).map(material=>({...material,nombre:formatMeasurementText(material.nombre)}));
      state.medranoLabJobsReady=true;state.medranoProductionReady=true;
    }
    if(scopes.has('cash')){
      state.medranoCajaMovements=result.cashMovements.data||[];
      state.medranoCashClosings=result.cashClosings.data||[];
      if(result.tokenMovements)state.medranoTokenMovements=result.tokenMovements.data||[];
      state.medranoCajaBaseReady=true;state.medranoCashClosingReady=true;state.medranoCajaReady=true;
    }
    if(scopes.has('patients'))state.medranoPatients=result.patients.data||[];
    if(scopes.has('catalog')){
      state.medranoFlowerPrices=result.flowerPrices.data||[];
      state.medranoCategoryPrices=result.categoryPrices.data||[];
      state.medranoProductCatalog=(result.productCatalog.data||[]).map(product=>({...product,nombre:formatMeasurementText(product.nombre)}));
      state.medranoPriceListReady=true;
    }
    if(scopes.has('transfers')){state.stockTransfers=result.stockTransfers.data||[];state.stockTransferItems=result.stockTransferItems.data||[]}
    if(['orders','inventory','laboratory','transfers'].some(scope=>scopes.has(scope))){
      state.medranoStockControl={loaded:false,loading:false,rows:[],error:null,checkedAt:null};
    }
    __resetDataPerfCaches();render();
  }catch(error){
    console.error('Falló la actualización parcial de Medrano; se usa la carga completa.',error);
    await refresh();
  }
}
let refreshInFlight=null,realtimeRefreshTimer=null,refreshAgain=false,medranoLocalRefreshUntil=0,medranoLocalRefreshTables=new Set();
async function refresh(){
  if(refreshInFlight){refreshAgain=true;return refreshInFlight}
  if(realtimeRefreshTimer){clearTimeout(realtimeRefreshTimer);realtimeRefreshTimer=null}
  refreshInFlight=(async()=>{
    try{__resetDataPerfCaches();await load();__resetDataPerfCaches();render()}
    catch(e){console.error(e);app.innerHTML=`<section class="panel error-panel"><strong>Error</strong><p>${escapeHtml(e.message||'Error desconocido')}</p></section>`}
  })();
  try{await refreshInFlight}
  finally{
    refreshInFlight=null;
    if(refreshAgain){refreshAgain=false;scheduleRealtimeRefresh()}
  }
}
function scheduleRealtimeRefresh(payload){
  if(!state.session)return;
  if(state.site==='medrano'&&Date.now()<medranoLocalRefreshUntil&&medranoLocalRefreshTables.has(String(payload?.table||'')))return;
  if(realtimeRefreshTimer)clearTimeout(realtimeRefreshTimer);
  realtimeRefreshTimer=setTimeout(()=>{realtimeRefreshTimer=null;refresh()},300);
}
function subscribe(){if(state.channel)db.removeChannel(state.channel);state.channel=db.channel('rainbows-shared').on('postgres_changes',{event:'*',schema:'public'},payload=>scheduleRealtimeRefresh(payload)).subscribe()}
function progress(r,d){const x=tasks(d).filter(t=>t.room===r.name),n=x.filter(done).length;return{total:x.length,done:n,pct:x.length?Math.round(n/x.length*100):100}}
function taskCounter(doneCount,totalCount){const complete=totalCount>0&&doneCount===totalCount;return `<span class="task-counter ${complete?'is-complete':''}">Tareas ${doneCount}/${totalCount}</span>`}
function taskPriority(t){const critical=['Cosecha','Trasplante','Esquejes','Inicio flora'];const important=['Schwazzing','Calibrar riego','Poda bajos','Redes'];if(critical.includes(t.task))return{rank:0,cls:'priority-critical',label:'Crítica'};if(t.task.startsWith('Enmienda')||important.includes(t.task)||t.task.startsWith('Trimming - '))return{rank:1,cls:'priority-important',label:'Importante'};return{rank:2,cls:'priority-routine',label:'Rutina'}}
function orderedTasks(list){return [...list].sort((a,b)=>taskPriority(a).rank-taskPriority(b).rank||a.task.localeCompare(b.task,'es'))}
function renderRoomTaskGroups(list){
  if(!list.length)return '<div class="empty-room-tasks">Sin tareas programadas</div>';
  const pending=list.filter(task=>!done(task)),completed=list.filter(done);
  return `${pending.length?`<h3 class="task-status-title status-heading-pending">Tareas pendientes</h3>${pending.map(row).join('')}`:''}${completed.length?`<h3 class="task-status-title status-heading-completed">Tareas realizadas</h3>${completed.map(row).join('')}`:''}`;
}
function row(t){const r=real(t),historic=historicalDone(t)&&!r,label=t.type==='extraordinaria'?'Extraordinaria':t.type==='reprogramada'?'Reprogramada':'',priority=taskPriority(t),meta=historic?'<span class="historical-complete">Completada</span>':r?`${names(t).map(escapeHtml).join(', ')}<br>${new Date(r.realizada_at).toLocaleTimeString('es-AR',{hour:'2-digit',minute:'2-digit'})}<div class="actor-line">Registrado por: ${escapeHtml(actor(t))}</div>`:'',safeId=escapeHtml(t.id);return`<div class="task-row ${priority.cls} ${done(t)?'done':''}"><input type="checkbox" data-task-id="${safeId}" ${done(t)?'checked':''} ${historic?'disabled':''}><label><strong>${escapeHtml(t.task)}</strong><div class="task-subline">${label?`<span class="task-category">${label}</span>`:`<span class="priority-badge">${priority.label}</span>`}${t.detail?`<span class="stage">${escapeHtml(t.detail)}</span>`:''}</div></label><div class="task-meta">${meta}</div><button class="task-menu" type="button" data-menu="${safeId}" aria-label="Opciones de ${escapeHtml(t.task)}">⋮</button></div>`}
function findTask(id,d){return tasks(d).find(t=>String(t.id)===String(id))}

function normalizeRole(value){
  const role=String(value||'').trim().toLowerCase();
  return ['administrador','encargado_p','cultivo','medrano'].includes(role)?role:'';
}
function roleLabel(role){return({administrador:'Administrador',encargado_p:'Encargado P',cultivo:'Cultivo',medrano:'Medrano'})[normalizeRole(role)]||'Sin rol'}

function currentProfile(){
  if(state.profile) return state.profile;
  const userId=state.session?.user?.id;
  return state.perfiles.find(profile=>profile.id===userId)||null;
}

function currentRole(){
  const profile=currentProfile();
  return profile?.activo===true?normalizeRole(profile.rol):'';
}

function canViewOperations(){
  return Boolean(currentProfile()?.activo)&&['administrador','encargado_p','cultivo','medrano'].includes(currentRole());
}
function canAccessMedrano(){
  return ['administrador','medrano'].includes(currentRole());
}
function canManagePalestina(){
  return ['administrador','encargado_p'].includes(currentRole());
}
function canViewHarvests(){
  return canManagePalestina();
}
function canViewStock(){
  return ['administrador','encargado_p','medrano'].includes(currentRole());
}
function canComplete(){
  return ['administrador','encargado_p','cultivo'].includes(currentRole());
}
function canEditTasks(){
  return ['administrador','encargado_p','cultivo'].includes(currentRole());
}
function canModify(){
  return canComplete();
}

function closeDialog(id){
  const dialog=$(id);
  if(dialog?.open) dialog.close();
}
document.querySelectorAll('[data-close-dialog]').forEach(button=>button.addEventListener('click',()=>button.closest('dialog')?.close()));

function openWorker(t,kind='dated',preselected=[]){
  if(!canComplete()){
    alert('Tu usuario tiene permiso de solo lectura.');
    render();
    return;
  }

  if(kind!=='general'&&isSupplyApplicationTask(t)&&!real(t)){openSupplyApplication(t,preselected);return;}
  state.pending=t;
  state.pendingKind=kind;
  state.selected=new Set(preselected);
  const summary=$('worker-task-summary');
  if(summary){
    const isGeneral=kind==='general';
    const taskLabel=isGeneral?(t?.nombre||'Tarea general'):(t?.task||t?.nombre||'Tarea');
    const taskDate=!isGeneral&&t?.date?parse(t.date):(!isGeneral?(state.todayDay||today()):null);
    summary.textContent=`${taskLabel}${t?.room?` · ${t.room}`:''}${taskDate?` · ${nice(taskDate)}`:''}`;
  }
  const container=$('worker-options');
  container.innerHTML='';

  if(!state.empleados.length){
    const empty=document.createElement('p');
    empty.className='worker-empty';
    empty.textContent='No hay empleados activos. Agregalos desde Configuración y guardá los cambios.';
    container.appendChild(empty);
  }else{
    state.empleados.forEach(employee=>{
      const button=document.createElement('button');
      button.type='button';
      button.dataset.employeeId=employee.id;
      button.textContent=employee.nombre;
      if(state.selected.has(employee.id)) button.classList.add('selected');
      button.onclick=()=>{
        if(state.selected.has(employee.id)){
          state.selected.delete(employee.id);
          button.classList.remove('selected');
        }else{
          state.selected.add(employee.id);
          button.classList.add('selected');
        }
      };
      container.appendChild(button);
    });
  }

  const isContinuation=kind!=='general'&&isContinuable(t);
  const dayNo=t.continuationDay||1;
  const normalButton=$('confirm-worker');
  const continueButton=$('continue-worker');
  normalButton.textContent=isContinuation?'Finalizar tarea':'Guardar';
  continueButton.hidden=!isContinuation;
  continueButton.textContent=`Completar Día ${dayNo} y continuar mañana`;
  const dialog=$('worker-dialog');
  if(typeof dialog.showModal==='function') dialog.showModal();
  else dialog.setAttribute('open','');
}

function bind(d){
  bindCroquisSalaControls();
  app.querySelectorAll('input[data-task-id]').forEach(input=>{
    const task=findTask(input.dataset.taskId,d);
    if(!task) return;

    if(!canComplete()||(historicalDone(task)&&!real(task))) input.disabled=true;

    input.onchange=async()=>{
      if(historicalDone(task)&&!real(task)){
        input.checked=true;
        return;
      }
      if(!canComplete()){
        input.checked=done(task);
        return;
      }

      if(real(task)){
        input.disabled=true;
        try{
          await undo(task);
        }catch(error){
          console.error(error);
          alert(error.message||'No se pudo desmarcar la tarea.');
          input.checked=true;
        }finally{
          input.disabled=false;
        }
      }else{
        input.checked=false;
        openWorker(task);
      }
    };
  });

  app.querySelectorAll('[data-new]').forEach(button=>{
    button.onclick=()=>openTask(button.dataset.new,null);
  });

  app.querySelectorAll('[data-menu]').forEach(button=>{
    button.onclick=()=>{
      const task=findTask(button.dataset.menu,d);
      if(task) openTaskMenu(task,d);
    };
  });

  app.querySelectorAll('[data-room-menu]').forEach(button=>{
    button.onclick=event=>{
      event.stopPropagation();
      openRoomMenu(button.dataset.roomMenu,button.dataset.roomDate||ymd(d));
    };
  });
}


function showDialog(id){
  const dialog=$(id);
  if(!dialog) throw new Error(`No se encontró el diálogo ${id}.`);
  if(dialog.open) dialog.close();
  if(typeof dialog.showModal==='function') dialog.showModal();
  else dialog.setAttribute('open','');
}

async function deleteTask(task){
  if(isSupplyApplicationTask(task)&&real(task))throw new Error('Primero anulá la aplicación para devolver sus insumos al stock; después podés eliminar la tarea.');
  const hasCompletion=!!real(task);
  const message=hasCompletion
    ? `Esta tarea ya fue completada.\n\nSi la eliminás, también se eliminará el registro de realización y los responsables asignados.\n\n¿Querés continuar?`
    : `¿Eliminar esta tarea?\n\nEsta acción no se puede deshacer.`;
  if(!confirm(message))return false;

  let row=task.db||null;

  // Las tareas automáticas y las continuaciones se cancelan solo en esa fecha.
  if(!task.custom||isSupplyApplicationTask(task)){
    row=row||await ensure(task);
    const realization=directRealByTaskId(row.id);
    if(realization){
      const joinsDelete=await db.from('realizacion_empleados').delete().eq('realizacion_id',realization.id);
      if(joinsDelete.error)throw joinsDelete.error;
      const realizationDelete=await db.from('realizaciones_tarea').delete().eq('id',realization.id);
      if(realizationDelete.error)throw realizationDelete.error;
    }
    const cancel=await db.from('tareas').update({estado:'cancelada'}).eq('id',row.id);
    if(cancel.error)throw cancel.error;
    await refresh();
    return true;
  }

  // Las tareas creadas manualmente se eliminan definitivamente.
  if(row?.id){
    const realization=directRealByTaskId(row.id);
    if(realization){
      const joinsDelete=await db.from('realizacion_empleados').delete().eq('realizacion_id',realization.id);
      if(joinsDelete.error)throw joinsDelete.error;
      const realizationDelete=await db.from('realizaciones_tarea').delete().eq('id',realization.id);
      if(realizationDelete.error)throw realizationDelete.error;
    }
    const remove=await db.from('tareas').delete().eq('id',row.id);
    if(remove.error)throw remove.error;
  }
  await refresh();
  return true;
}

function openTaskMenu(task,d){
  state.menuTask=task;
  const canEdit=canEditTasks();
  const hasReal=!!real(task);
  $('task-menu-title').textContent=task.task;
  $('menu-edit-task').hidden=!canEdit;
  $('menu-edit-task').style.display=canEdit?'block':'none';
  $('menu-add-room-task').hidden=!canEdit;
  $('menu-add-room-task').style.display=canEdit?'block':'none';
  $('menu-correct-workers').hidden=!hasReal||!canComplete();
  $('menu-correct-workers').style.display=hasReal&&canComplete()?'block':'none';
  $('menu-undo-task').hidden=!hasReal||!canComplete();
  $('menu-undo-task').style.display=hasReal&&canComplete()?'block':'none';
  $('menu-delete-task').hidden=!canEdit;
  $('menu-delete-task').style.display=canEdit?'block':'none';
  $('menu-add-room-task').textContent=`Agregar tarea en ${task.room}`;
  $('menu-edit-task').onclick=()=>{closeDialog('task-menu-dialog');openTask(task.date||ymd(d),task)};
  $('menu-add-room-task').onclick=()=>{closeDialog('task-menu-dialog');openTask(task.date||ymd(d),null,task.room)};
  $('menu-correct-workers').onclick=()=>{
    closeDialog('task-menu-dialog');
    const r=real(task);
    const ids=r?state.joins.filter(j=>j.realizacion_id===r.id).map(j=>j.empleado_id):[];
    openWorker(task,'dated',ids);
  };
  $('menu-undo-task').onclick=async()=>{
    if(!confirm(`¿Desmarcar "${task.task}" como realizada? Volverá a quedar pendiente.`))return;
    closeDialog('task-menu-dialog');
    try{
      await undo(task);
    }catch(error){
      console.error(error);
      alert(error.message||'No se pudo desmarcar la tarea.');
    }
  };
  $('menu-delete-task').onclick=async()=>{
    try{
      const deleted=await deleteTask(task);
      if(deleted)closeDialog('task-menu-dialog');
    }catch(error){
      console.error(error);
      alert(error.message||'No se pudo eliminar la tarea.');
    }
  };
  showDialog('task-menu-dialog');
}

function openRoomMenu(roomName,dateString){
  if(!canEditTasks()){
    alert('Solo Administrador y Cultivo pueden agregar tareas.');
    return;
  }
  state.menuRoom=roomName;
  $('room-menu-title').textContent=roomName;
  $('room-add-task').onclick=()=>{closeDialog('room-menu-dialog');openTask(dateString,null,roomName)};
  showDialog('room-menu-dialog');
}

function generalTaskNames(t){
  const ids=state.generalJoins.filter(j=>j.tarea_general_id===t.id).map(j=>j.empleado_id);
  return state.empleados.filter(e=>ids.includes(e.id)).map(e=>e.nombre);
}

function generalDone(t){return t.estado==='realizada'}
function generalTasksForDate(d){
  return state.generalTasks.filter(t=>{
    if(!generalDone(t)||!t.realizada_at)return false;
    return ymd(new Date(t.realizada_at))===ymd(d);
  });
}

function generalTaskRow(t){
  const names=generalTaskNames(t);
  const actorProfile=state.perfiles.find(p=>p.id===t.registrada_por);
  const meta=generalDone(t)
    ? `${names.map(escapeHtml).join(', ')}${t.realizada_at?`<br>${new Date(t.realizada_at).toLocaleDateString('es-AR')} ${new Date(t.realizada_at).toLocaleTimeString('es-AR',{hour:'2-digit',minute:'2-digit'})}`:''}${actorProfile?`<div class="actor-line">Registrado por: ${escapeHtml(actorProfile.nombre||actorProfile.email)}</div>`:''}`
    : '';
  const safeId=escapeHtml(t.id);
  return `<div class="task-row general-task-row ${generalDone(t)?'done':''}">
    <input type="checkbox" data-general-check="${safeId}" ${generalDone(t)?'checked':''} ${canComplete()?'':'disabled'}>
    <label><strong>${escapeHtml(t.nombre)}</strong>${t.detalle?`<div class="stage">${escapeHtml(t.detalle)}</div>`:''}</label>
    <div class="task-meta">${meta}</div>
    ${canEditTasks()?`<button class="task-menu" type="button" data-general-menu="${safeId}" aria-label="Editar tarea general">⋮</button>`:''}
  </div>`;
}

function bindGeneralTasks(){
  app.querySelectorAll('[data-general-check]').forEach(input=>{
    const task=state.generalTasks.find(t=>String(t.id)===String(input.dataset.generalCheck));
    if(!task)return;
    input.onchange=async()=>{
      input.disabled=true;
      try{
        if(generalDone(task)){
          await undoGeneralTask(task);
        }else{
          input.checked=false;
          openWorker(task,'general');
        }
      }catch(error){
        console.error(error);
        alert(error.message||'No se pudo modificar la tarea general.');
        input.disabled=false;
        input.checked=generalDone(task);
      }
    };
  });
  app.querySelectorAll('[data-general-menu]').forEach(button=>{
    button.onclick=()=>{
      const task=state.generalTasks.find(t=>String(t.id)===String(button.dataset.generalMenu));
      if(task) openGeneralTask(task);
    };
  });
  const add=$('add-general-task');
  if(add){
    add.disabled=false;
    add.onclick=event=>{
      event.preventDefault();
      event.stopPropagation();
      openGeneralTask(null);
    };
  }
}

function openGeneralTask(task){
  if(!canEditTasks()){
    alert('Solo Administrador y Cultivo pueden crear o editar tareas generales.');
    return;
  }
  state.editGeneralTask=task||null;
  $('general-task-dialog-title').textContent=task?'Editar tarea general':'Nueva tarea general';
  $('general-task-name').value=task?.nombre||'';
  $('general-task-detail').value=task?.detalle||'';
  $('delete-general-task').hidden=!task;
  showDialog('general-task-dialog');
}

async function saveGeneralTask(){
  if(!canEditTasks())return;
  const nombre=$('general-task-name').value.trim();
  const detalle=$('general-task-detail').value.trim();
  if(!nombre){alert('Escribí el nombre de la tarea.');return}
  const button=$('save-general-task');
  button.disabled=true;
  try{
    if(state.editGeneralTask){
      const q=await db.from('tareas_generales').update({nombre,detalle}).eq('id',state.editGeneralTask.id);
      if(q.error)throw q.error;
    }else{
      const q=await db.from('tareas_generales').insert({nombre,detalle,estado:'pendiente',creada_por:state.session.user.id});
      if(q.error)throw q.error;
    }
    closeDialog('general-task-dialog');
    state.editGeneralTask=null;
    await refresh();
  }catch(error){
    console.error(error);
    alert(error.message||'No se pudo guardar la tarea general.');
  }finally{button.disabled=false}
}

async function deleteGeneralTask(){
  if(!state.editGeneralTask||!canEditTasks())return;
  if(!confirm(`¿Eliminar "${state.editGeneralTask.nombre}"?`))return;
  const q=await db.from('tareas_generales').delete().eq('id',state.editGeneralTask.id);
  if(q.error){alert(q.error.message);return}
  closeDialog('general-task-dialog');
  state.editGeneralTask=null;
  await refresh();
}

async function saveTaskState(id,general,completeTask,detail,employees){
  const q=await db.rpc('registrar_estado_tarea_palestina',{
    p_id:id,p_general:general,p_completar:completeTask,p_detalle:detail,p_empleados:employees
  });
  if(q.error)throw q.error;
  await refresh();
}

async function completeGeneralTask(t,ids){
  await saveTaskState(t.id,true,true,null,ids);
}

async function undoGeneralTask(t){
  await saveTaskState(t.id,true,false,null,[]);
}

function fillRoomSelect(selectedRoom=''){
  const select=$('task-room');
  select.innerHTML='';
  rules.forEach(room=>{
    const option=document.createElement('option');
    option.value=room.name;
    option.textContent=room.name;
    option.selected=room.name===selectedRoom;
    select.appendChild(option);
  });
}

function openTask(dateString,t,roomName=''){
  if(!canEditTasks()){
    alert('Solo Administrador y Cultivo pueden crear o editar tareas.');
    return;
  }

  state.editTask=t||null;
  $('task-dialog-title').textContent=t?'Editar tarea':'Nueva tarea';
  $('task-date').value=t?.date||dateString||ymd(today());
  fillRoomSelect(t?.room||roomName||'Flora 1');
  $('task-name').value=t?.task||'';
  $('task-detail').value=t?.detail||'';

  const dialog=$('task-dialog');
  if(typeof dialog.showModal==='function') dialog.showModal();
  else dialog.setAttribute('open','');
}

async function saveTaskDialog(){
  const date=$('task-date').value;
  const room=$('task-room').value;
  const name=$('task-name').value.trim();
  const detail=$('task-detail').value.trim();

  if(!date||!room||!name){
    alert('Completá fecha, sala y tarea.');
    return;
  }

  const button=$('save-task');
  button.disabled=true;
  try{
    let row=null;
    if(state.editTask){
      const originalDate=state.editTask.date;
      const moved=date!==originalDate;

      if(!state.editTask.custom&&moved){
        row=state.editTask.db||await ensure(state.editTask);

        const cancelOriginal=await db.from('tareas')
          .update({estado:'cancelada'})
          .eq('id',row.id);
        if(cancelOriginal.error) throw cancelOriginal.error;

        const createMoved=await db.from('tareas').insert({
          sala_id:requiredRoomId(room),
          fecha:date,
          nombre:name,
          detalle:detail,
          tipo:'reprogramada',
          estado:done(state.editTask)?'realizada':'pendiente'
        });
        if(createMoved.error) throw createMoved.error;
      }else{
        row=state.editTask.db||await ensure(state.editTask);
        const preservedType=state.editTask.custom
          ? (state.editTask.type||'extraordinaria')
          : 'rutina';

        const q=await db.from('tareas').update({
          sala_id:requiredRoomId(room),
          fecha:date,
          nombre:name,
          detalle:detail,
          tipo:preservedType,
          estado:done(state.editTask)?'realizada':'pendiente'
        }).eq('id',row.id);
        if(q.error) throw q.error;
      }
    }else{
      const q=await db.from('tareas').insert({
        sala_id:requiredRoomId(room),
        fecha:date,
        nombre:name,
        detalle:detail,
        tipo:'extraordinaria',
        estado:'pendiente'
      });
      if(q.error) throw q.error;
    }
    closeDialog('task-dialog');
    state.editTask=null;
    await refresh();
  }catch(error){
    console.error(error);
    alert(error.message||'No se pudo guardar la tarea.');
  }finally{
    button.disabled=false;
  }
}

function openBed(id){
  if(!canModify())return;
  const bed=state.camas.find(x=>String(x.id)===String(id));
  if(!bed) return;
  state.editBed=bed;
  $('bed-dialog-title').textContent=`Editar cama ${bed.numero}`;
  $('bed-capacity').value=String(bed.capacidad||9);
  $('bed-notes').value=bed.observaciones||bed.notas||'';
  $('bed-dialog').showModal();
}

async function saveBedDialog(){
  if(!canModify())throw new Error('No tenés permiso para modificar el croquis de Palestina.');
  if(!state.editBed) return;
  const payload={capacidad:Number($('bed-capacity').value)};
  if(Object.prototype.hasOwnProperty.call(state.editBed,'observaciones')) payload.observaciones=$('bed-notes').value.trim();
  else if(Object.prototype.hasOwnProperty.call(state.editBed,'notas')) payload.notas=$('bed-notes').value.trim();

  const q=await db.from('camas').update(payload).eq('id',state.editBed.id);
  if(q.error) throw q.error;
  closeDialog('bed-dialog');
  state.editBed=null;
  await refresh();
}

function openPlant(id){
  if(!canModify())return;
  const plant=state.plantas.find(x=>String(x.id)===String(id));
  if(!plant) return;
  state.editPlant=plant;
  $('plant-dialog-title').textContent=`Editar planta ${plant.posicion}`;
  $('plant-status').value=plant.ocupada?'occupied':'empty';

  const select=$('plant-genetics');
  select.innerHTML='<option value="">Sin genética</option>';
  state.geneticas.filter(genetic=>genetic.activa!==false||String(genetic.id)===String(plant.genetica_id||'')).forEach(genetic=>{
    const option=document.createElement('option');
    option.value=genetic.id;
    option.textContent=genetic.nomenclatura?`${genetic.nomenclatura} — ${genetic.nombre}`:genetic.nombre;
    option.selected=String(genetic.id)===String(plant.genetica_id||'');
    select.appendChild(option);
  });
  $('plant-notes').value=plant.observaciones||plant.notas||'';
  $('plant-fill-bed').checked=false;
  $('plant-fill-bed').disabled=$('plant-status').value!=='occupied';
  $('plant-status').onchange=()=>{const empty=$('plant-status').value!=='occupied';$('plant-fill-bed').disabled=empty;if(empty)$('plant-fill-bed').checked=false};
  $('plant-dialog').showModal();
}

async function savePlantDialog(){
  if(!canModify())throw new Error('No tenés permiso para modificar el croquis de Palestina.');
  if(!state.editPlant) return;
  const occupied=$('plant-status').value==='occupied';
  const payload={
    ocupada:occupied,
    genetica_id:occupied&&$('plant-genetics').value?$('plant-genetics').value:null
  };
  if(Object.prototype.hasOwnProperty.call(state.editPlant,'observaciones')) payload.observaciones=$('plant-notes').value.trim();
  else if(Object.prototype.hasOwnProperty.call(state.editPlant,'notas')) payload.notas=$('plant-notes').value.trim();

  const fill=occupied&&$('plant-fill-bed').checked;
  if(fill&&!payload.genetica_id)throw new Error('Elegí una genética para completar la pileta.');
  const q=fill
    ?await db.rpc('completar_pileta_croquis',{p_planta_id:state.editPlant.id,p_genetica_id:payload.genetica_id,p_observaciones:$('plant-notes').value.trim()})
    :await db.from('plantas').update(payload).eq('id',state.editPlant.id);
  if(q.error) throw q.error;
  closeDialog('plant-dialog');
  state.editPlant=null;
  await refresh();
}


function openVoiceRoomChange(change){
  state.pendingVoiceRoomChange=change;
  const summary=$('voice-room-change-summary');
  if(summary)summary.textContent=change.summary||'Revisá el cambio antes de aplicarlo.';
  showDialog('voice-room-change-dialog');
}

async function applyVoiceRoomChange(){
  const change=state.pendingVoiceRoomChange;
  if(!change)return;
  const button=$('confirm-voice-room-change');
  if(button)button.disabled=true;
  try{
    if(change.type==='bed-genetic'){
      const ids=(change.plantIds||[]).map(String);
      if(!ids.length)throw new Error('La cama no tiene plantas ocupadas para modificar.');
      const q=await db.from('plantas').update({genetica_id:change.geneticId}).in('id',ids);
      if(q.error)throw q.error;
    }else if(change.type==='empty-bed'){
      const ids=(change.plantIds||[]).map(String);
      if(!ids.length)throw new Error('No encontré posiciones habilitadas en esa cama.');
      const q=await db.from('plantas').update({ocupada:false,genetica_id:null}).in('id',ids);
      if(q.error)throw q.error;
    }else{
      throw new Error('Cambio de croquis no reconocido.');
    }
    closeDialog('voice-room-change-dialog');
    state.pendingVoiceRoomChange=null;
    await refresh();
  }finally{
    if(button)button.disabled=false;
  }
}

$('cancel-worker').onclick=()=>{
  state.pending=null;
  state.selected.clear();
  closeDialog('worker-dialog');
  render();
};

async function saveWorkerCompletion(continueTomorrow=false){
  if(!state.pending)return;
  if(!state.selected.size){
    alert('Elegí al menos una persona que realizó la tarea.');
    return;
  }
  const button=continueTomorrow?$('continue-worker'):$('confirm-worker');
  button.disabled=true;
  try{
    if(state.pendingKind==='general')await completeGeneralTask(state.pending,[...state.selected]);
    else await complete(state.pending,[...state.selected],continueTomorrow);
    state.pending=null;
    state.selected.clear();
    closeDialog('worker-dialog');
  }catch(error){
    console.error(error);
    alert(error.message||'No se pudo completar la tarea.');
  }finally{button.disabled=false;}
}
$('confirm-worker').onclick=()=>saveWorkerCompletion(false);
$('continue-worker').onclick=()=>saveWorkerCompletion(true);

$('cancel-task').onclick=()=>{
  state.editTask=null;
  closeDialog('task-dialog');
};
$('save-task').onclick=saveTaskDialog;
$('cancel-general-task').onclick=()=>{state.editGeneralTask=null;closeDialog('general-task-dialog')};
$('save-general-task').onclick=saveGeneralTask;
$('delete-general-task').onclick=deleteGeneralTask;


$('cancel-bed').onclick=()=>{
  state.editBed=null;
  closeDialog('bed-dialog');
};
$('save-bed').onclick=async()=>{
  try{await saveBedDialog()}catch(error){console.error(error);alert(error.message||'No se pudo guardar la cama.')}
};

$('cancel-plant').onclick=()=>{
  state.editPlant=null;
  closeDialog('plant-dialog');
};
$('save-plant').onclick=async()=>{
  const button=$('save-plant');if(button.disabled)return;button.disabled=true;
  try{await savePlantDialog()}catch(error){console.error(error);alert(error.message||'No se pudo guardar la planta.')}finally{button.disabled=false}
};


$('cancel-voice-room-change').onclick=()=>{
  state.pendingVoiceRoomChange=null;
  closeDialog('voice-room-change-dialog');
};
$('confirm-voice-room-change').onclick=async()=>{
  try{await applyVoiceRoomChange()}catch(error){console.error(error);alert(error.message||'No se pudo aplicar el cambio de croquis.')}
};

$('cancel-genetic').onclick=()=>{
  state.editGenetic=null;
  closeDialog('genetic-dialog');
};
$('genetic-unknown').onchange=updateGenotypeFields;
$('genetic-indica').oninput=()=>{const v=Number($('genetic-indica').value);if(Number.isFinite(v)&&v>=0&&v<=100)$('genetic-sativa').value=100-v};
$('genetic-sativa').oninput=()=>{const v=Number($('genetic-sativa').value);if(Number.isFinite(v)&&v>=0&&v<=100)$('genetic-indica').value=100-v};
$('save-genetic').onclick=async()=>{
  const button=$('save-genetic');
  button.disabled=true;
  try{await saveGeneticDialog()}catch(error){console.error(error);alert(error.message||'No se pudo guardar la genética.')}finally{button.disabled=false}
};

$('cancel-cultivation-target').onclick=()=>{state.editCultivationParameter=null;closeDialog('cultivation-target-dialog')};
$('save-cultivation-target').onclick=saveCultivationTargetDialog;
$('cancel-cultivation-measurement').onclick=()=>closeDialog('cultivation-measurement-dialog');
$('cultivation-measurement-room').onchange=updateCultivationMeasurementLocation;
$('cultivation-measurement-date').onchange=()=>{
  const room=state.salas.find(item=>String(item.id)===String($('cultivation-measurement-room').value));
  const date=new Date($('cultivation-measurement-date').value||Date.now());
  $('cultivation-measurement-stage').value=parameterStageForRoom(room?.nombre,date);
};
$('save-cultivation-measurement').onclick=saveCultivationMeasurementDialog;
document.querySelectorAll('[data-temperature-step]').forEach(button=>button.onclick=()=>stepMeasurementTemperature(Number(button.dataset.temperatureStep)));


function setSite(site){
  const next=site==='medrano'?'medrano':'palestina';
  if(next==='medrano'&&!canAccessMedrano()){
    state.site='palestina';
    localStorage.setItem('rainbows_site','palestina');
    render();
    return;
  }
  if(state.site===next)return;
  if(next==='medrano'&&typeof stopVoiceRecognition==='function')stopVoiceRecognition({hidePanel:true,message:'Micrófono cerrado.'});
  state.site=next;
  localStorage.setItem('rainbows_site',next);
  renderSiteShell();
  $('screen-title').textContent=next==='medrano'?'Medrano':'Palestina';
  app.innerHTML='<section class="panel"><p class="muted">Cargando la sede…</p></section>';
  refresh();
}
function renderSiteShell(){
  if(state.site==='medrano'&&!canAccessMedrano()){
    state.site='palestina';
    localStorage.setItem('rainbows_site','palestina');
  }
  const isPalestina=state.site!=='medrano';
  const nav=document.querySelector('.top-nav');
  const voiceButton=$('voice-button');
  const voicePanel=$('voice-panel');
  const brandLabel=$('brand-section-label');
  const config=$('header-config');
  const help=$('header-help');
  const palestina=$('site-palestina');
  const medrano=$('site-medrano');
  if(brandLabel)brandLabel.textContent=isPalestina?'Cultivo':'Sede';
  if(nav)nav.hidden=!isPalestina;
  if(voiceButton)voiceButton.hidden=!isPalestina;
  if(!isPalestina&&voicePanel)voicePanel.hidden=true;
  if(config&&!isPalestina){config.hidden=true;config.style.display='none'}
  if(help){const show=canViewOperations();help.hidden=!show;help.style.display=show?'inline-flex':'none'}
  if(palestina)palestina.classList.toggle('active',isPalestina);
  if(medrano){
    const allowed=canAccessMedrano();
    medrano.hidden=!allowed;
    medrano.style.display=allowed?'':'none';
    medrano.classList.toggle('active',allowed&&!isPalestina);
  }
  return isPalestina;
}
function medranoLotGeneticName(lot){
  return lot.nombre_historico||state.geneticas.find(g=>String(g.id)===String(lot.genetica_id))?.nombre||'Sin identificar';
}
const stockLotSizes={grande:'Grande',mediano:'Mediano',chico:'Chico'};
function stockLotDateValue(item){return item?.fecha_ingreso||String(item?.created_at||'').slice(0,10)}
function stockLotDateHtml(item){const value=stockLotDateValue(item);return value?parse(value).toLocaleDateString('es-AR'):'—'}
function stockLotSizeHtml(scope,id,value,editable){
  const normalized=stockLotSizes[value]?value:'';
  if(normalized||!editable)return escapeHtml(stockLotSizes[normalized]||'Sin definir');
  return `<select class="text-input stock-size-select" data-stock-size data-stock-size-scope="${scope}" data-stock-size-id="${escapeHtml(id)}" data-previous-size="${normalized}" aria-label="Tamaño del lote"><option value="" ${normalized?'':'selected'} disabled>Seleccionar</option>${Object.entries(stockLotSizes).map(([key,label])=>`<option value="${key}" ${normalized===key?'selected':''}>${label}</option>`).join('')}</select>`;
}
function bindStockLotSizes(root=app){
  root.querySelectorAll('[data-stock-size]').forEach(select=>select.onchange=async()=>{
    const previous=select.dataset.previousSize||'',value=select.value;
    const table=select.dataset.stockSizeScope==='medrano'?'medrano_dispensario_lotes':'stock_existencias';
    select.disabled=true;
    const q=await db.from(table).update({tamano:value}).eq('id',select.dataset.stockSizeId);
    if(q.error){select.value=previous;alert(q.error.message||'No se pudo guardar el tamaño del lote.')}else{
      select.dataset.previousSize=value;
      const rows=table==='medrano_dispensario_lotes'?state.medranoDispensarioLots:state.stockItems;
      const row=rows.find(item=>String(item.id)===String(select.dataset.stockSizeId));if(row)row.tamano=value;
      if(table==='medrano_dispensario_lotes')await refreshMedranoModules('inventory');
    }
    select.disabled=false;
  });
}
function medranoDispensarioTotal(lots=state.medranoDispensarioLots){
  return lots.reduce((sum,lot)=>sum+(Number(lot.gramos_actual)||0),0);
}
function canManageMedrano(){return ['administrador','medrano'].includes(currentRole())}
function openMedranoLotDialog(room){
  if(!canManageMedrano())return;
  $('medrano-lot-room').value=room;
  $('medrano-lot-code').value='';
  $('medrano-lot-genetic').innerHTML='<option value="">Seleccionar genética</option>'+state.geneticas.filter(g=>g.activa!==false).map(g=>`<option value="${g.id}">${escapeHtml(g.nombre)}${g.nomenclatura?` · ${escapeHtml(g.nomenclatura)}`:''}</option>`).join('');
  $('medrano-lot-grams').value='';
  $('medrano-lot-date').value=ymd(today());
  $('medrano-lot-size').value='';
  $('medrano-lot-dialog').showModal();
}
async function saveMedranoLot(){
  if(!canManageMedrano())throw new Error('No tenés permiso para ingresar lotes en Medrano.');
  const sala=$('medrano-lot-room').value;
  const codigo=$('medrano-lot-code').value.trim();
  const geneticaId=$('medrano-lot-genetic').value||null;
  const genetica=state.geneticas.find(g=>String(g.id)===String(geneticaId));
  const gramos=Number($('medrano-lot-grams').value);
  const fecha=$('medrano-lot-date').value;
  const tamano=$('medrano-lot-size').value;
  if(!['Flora 1','Flora 2','Flora 3'].includes(sala))throw new Error('Sala inválida.');
  if(!codigo)throw new Error('Ingresá el código de lote.');
  if(!geneticaId||!genetica)throw new Error('Seleccioná una genética.');
  if(!Number.isFinite(gramos)||gramos<=0)throw new Error('Ingresá una cantidad válida en gramos.');
  if(!fecha)throw new Error('Ingresá la fecha de ingreso.');
  if(!stockLotSizes[tamano])throw new Error('Seleccioná el tamaño del lote.');
  const payload={sala,codigo_lote:codigo,genetica_id:geneticaId,nombre_historico:genetica.nombre,gramos_inicial:gramos,gramos_actual:gramos,fecha_ingreso:fecha,tamano,creado_por:state.session?.user?.id||null};
  const q=await db.from('medrano_dispensario_lotes').insert(payload);
  if(q.error)throw q.error;
  closeDialog('medrano-lot-dialog');
  await refreshMedranoModules('inventory');
}

function openMedranoReceptionDialog(transferId){
  if(!canManageMedrano())return;
  const transfer=(state.stockTransfers||[]).find(t=>String(t.id)===String(transferId));
  if(!transfer||transfer.estado!=='en_viaje')return;
  const items=transferItems(transfer.id);
  state.pendingStockTransfer=transfer.id;
  $('medrano-reception-summary').innerHTML=`<strong>${escapeHtml(transfer.sala_origen||'Palestina')} · Ciclo ${escapeHtml(String(transfer.ciclo_numero??'—'))}</strong><br>${transfer.fecha_envio?parse(transfer.fecha_envio).toLocaleDateString('es-AR'):'—'} · Enviado: ${formatGrams(transferSentTotal(transfer))}`;
  $('medrano-reception-items').innerHTML=items.map(i=>`<div class="reception-item-row" data-reception-item="${i.id}"><div><strong>${escapeHtml(i.numero_lote||'—')}</strong><span>${escapeHtml(i.nombre_historico||'Sin genética')} · Enviado ${formatGrams(i.gramos_enviados)}</span></div><label>Recibido (g)<input class="text-input reception-grams" type="number" min="0" step="0.01" inputmode="decimal" value="${Number(i.gramos_enviados)||0}"></label></div>`).join('');
  $('medrano-reception-notes').value='';
  $('medrano-reception-dialog').showModal();
}
async function confirmMedranoReception(){
  const transferId=state.pendingStockTransfer;
  const transfer=(state.stockTransfers||[]).find(t=>String(t.id)===String(transferId));
  if(!transfer)throw new Error('No se encontró el envío.');
  const rows=[...$('medrano-reception-items').querySelectorAll('[data-reception-item]')];
  if(!rows.length)throw new Error('El envío no tiene lotes para recibir.');
  const items=rows.map(row=>{
    const grams=Number(row.querySelector('.reception-grams')?.value);
    if(!Number.isFinite(grams)||grams<0)throw new Error('Revisá las cantidades recibidas.');
    return {item_id:row.dataset.receptionItem,gramos_recibidos:grams};
  });
  const hasDiff=items.some(x=>{
    const source=transferItems(transferId).find(i=>String(i.id)===String(x.item_id));
    return Math.abs((Number(source?.gramos_enviados)||0)-x.gramos_recibidos)>=0.005;
  });
  const msg=hasDiff?'Hay diferencias respecto de lo enviado. Se registrarán exactamente las cantidades que cargaste y Palestina recibirá una alerta.\n\n¿Confirmar recepción?':'Las cantidades coinciden con el envío de Palestina.\n\n¿Confirmar recepción?';
  if(!confirm(msg))return;
  const notes=$('medrano-reception-notes').value.trim()||null;
  const q=await db.rpc('confirmar_transferencia_medrano',{p_transferencia_id:transferId,p_items:items,p_observaciones:notes});
  if(q.error)throw q.error;
  state.pendingStockTransfer=null;
  closeDialog('medrano-reception-dialog');
  await refreshMedranoModules('inventory','transfers');
}

function medranoStockHistoryRows(sector,categoria){
  const rows=state.medranoStockHistory.filter(row=>(!sector||row.sector===sector)&&(!categoria||row.categoria===categoria||(categoria==='productos-laboratorio'&&['resina','aceites','cremas','capsulas'].includes(row.categoria))));
  const matchedReceipts=new Set();
  if((!sector||sector==='laboratorio')&&(!categoria||categoria==='flores'))for(const transfer of state.medranoLabTransfers||[]){
    const receipt=transfer.estado==='recibido'&&transfer.recibido_at?rows.find(row=>
      !matchedReceipts.has(row.id)&&row.sector==='laboratorio'&&row.categoria==='flores'&&
      (String(row.operacion_id||'')===String(transfer.id)||(row.lote===transfer.codigo_lote&&
      Math.abs(Number(row.cantidad_nueva)-Number(row.cantidad_anterior)-Number(transfer.gramos_recibidos??transfer.gramos))<0.005&&
      Math.abs(new Date(row.created_at)-new Date(transfer.recibido_at))<180000))):null;
    if(receipt)matchedReceipts.add(receipt.id);
    const sender=state.perfiles.find(p=>p.id===transfer.enviado_por)?.nombre||'—';
    const receivedTime=receipt?new Date(receipt.created_at).toLocaleTimeString('es-AR',{hour:'2-digit',minute:'2-digit',timeZone:'America/Argentina/Buenos_Aires'}):null;
    rows.push({sector:'laboratorio',categoria:'flores',fecha:medranoTransferDate(transfer),created_at:transfer.created_at,producto:transfer.nombre,lote:transfer.codigo_lote,cantidad_anterior:receipt?.cantidad_anterior??0,cantidad_nueva:receipt?.cantidad_nueva??0,unidad:'g',accion:'Traslado Dispensario → Laboratorio',detalle:`${Number(transfer.gramos).toLocaleString('es-AR')} g${transfer.gramos_recibidos!=null?` enviados · ${formatGrams(transfer.gramos_recibidos)} recibidos`:''} de ${transfer.nombre} · Origen Dispensario · Destino Laboratorio${receivedTime?` · Recibido ${receivedTime}`:' · Pendiente de recepción'}`,cantidad_traslado:Number(transfer.gramos),usuario_nombre:receipt?`${sender} · Recibió: ${receipt.usuario_nombre}`:sender,transferencia:true,recepcion:!!receipt,operacion_id:transfer.id,operacion_tipo:'traslado'});
  }
  return rows.filter(row=>!matchedReceipts.has(row.id));
}
function medranoStockMovementsTable(movements){
  const sorted=[...movements].sort((a,b)=>String(b.created_at).localeCompare(String(a.created_at)));
  return `<div class="stock-table-wrap"><table class="stock-table"><thead><tr><th>Hora</th><th>Producto / lote</th><th>Movimiento y detalle</th><th>Cambio</th><th>Stock anterior → nuevo</th><th>Realizado por</th></tr></thead><tbody>${sorted.map(row=>{const delta=Number(row.cantidad_nueva)-Number(row.cantidad_anterior),detail=medranoMovementDetail(row),related=row.operacion_id?sorted.filter(other=>other.operacion_id===row.operacion_id).length:0,type=medranoMovementTypeLabel(row.tipo_movimiento);return `<tr><td>${new Date(row.created_at).toLocaleTimeString('es-AR',{hour:'2-digit',minute:'2-digit',timeZone:'America/Argentina/Buenos_Aires'})}</td><td><strong>${escapeHtml(row.producto)}</strong>${row.lote?`<br>${escapeHtml(row.lote)}`:''}</td><td>${type?`<span class="movement-operation-badge">${escapeHtml(type)}</span><br>`:''}<strong>${escapeHtml(medranoMovementAction(row.accion))}</strong>${detail?`<br><span class="muted">${escapeHtml(detail)}</span>`:''}${row.origen&&row.destino?`<br><span class="muted">${escapeHtml(row.origen)} → ${escapeHtml(row.destino)}</span>`:''}${row.operacion_tipo?`<br><span class="movement-operation-badge">${escapeHtml(medranoOperationLabel(row.operacion_tipo))}${related>1?` · ${related} movimientos relacionados`:''}</span>`:''}</td><td>${row.transferencia&&!row.recepcion?`${Number(row.cantidad_traslado).toLocaleString('es-AR')} ${escapeHtml(row.unidad)}`:`${delta>0?'+':''}${delta.toLocaleString('es-AR')} ${escapeHtml(row.unidad)}`}</td><td>${row.transferencia&&!row.recepcion?'Pendiente de recepción':`${Number(row.cantidad_anterior).toLocaleString('es-AR')} → ${Number(row.cantidad_nueva).toLocaleString('es-AR')} ${escapeHtml(row.unidad)}`}</td><td>${escapeHtml(row.usuario_nombre)}</td></tr>`}).join('')}</tbody></table></div>`;
}
function medranoDailyHistory(sector,categoria,period="past"){
  const rows=medranoStockHistoryRows(sector,categoria).filter(row=>period==="today"?row.fecha===ymd(today()):row.fecha<ymd(today()));
  const days=[...new Set(rows.map(row=>row.fecha))].sort().reverse();
  return `<section class="panel stock-detail-panel"><h3>${period==="today"?"Movimientos de hoy":"Historial diario de movimientos"}</h3>${!state.medranoStockReady?'<p class="muted">No se pudo cargar el historial del stock.</p>':days.length?`<div class="stock-day-list">${days.map(day=>`<details class="stock-day-group" ${period==='today'?'open':''}><summary><strong>${parse(day).toLocaleDateString('es-AR')}</strong><span>${rows.filter(row=>row.fecha===day).length} movimientos</span></summary><div class="stock-day-detail">${medranoStockMovementsTable(rows.filter(row=>row.fecha===day))}</div></details>`).join('')}</div>`:'<p class="muted">Todavía no hay movimientos registrados en este inventario.</p>'}</section>`;
}
function medranoOperationLabel(type){return({produccion:'Producción relacionada',traslado:'Traslado relacionado',dispensa:'Dispensa relacionada',pago:'Pago relacionado',ajuste:'Ajuste relacionado',correccion:'Corrección relacionada'}[type]||'Operación relacionada')}
function medranoMovementTypeLabel(type){return({ingreso:'Ingreso',dispensa:'Dispensa',produccion_consumo:'Consumo de producción',produccion_resultado:'Resultado de producción',traslado_salida:'Salida por traslado',traslado_recepcion:'Recepción de traslado',control_fisico:'Control físico',correccion:'Corrección de stock',baja:'Producto retirado',reactivacion:'Producto reactivado'}[type]||'')}
function medranoMovementAction(action){
  const clean=String(action||'').replace(/ · [0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,'').split(' · Detalle: ')[0];
  return clean==='Ajuste de stock'?'Ajuste manual de stock':clean;
}
function medranoMovementDetail(row){
  const saved=String(row?.detalle||'').trim();
  const embedded=String(row?.accion||'').split(' · Detalle: ')[1]?.trim()||'';
  if(embedded&&saved)return embedded===saved?embedded:`${embedded} · ${saved}`;
  if(embedded||saved)return embedded||saved;
  if(row?.sector!=='laboratorio'||row?.categoria!=='resina')return '';
  const item=(state.medranoLabItems||[]).find(stock=>stock.categoria==='resina'&&stock.nombre===row.producto&&String(stock.lote||'')===String(row.lote||''));
  if(!item)return [row.producto,row.lote?`Lote ${row.lote}`:''].filter(Boolean).join(' · ');
  const ratio=medranoCannabinoidRatio(item),genetic=medranoLabGeneticName(item);
  return [item.nombre,medranoCannabinoidProfile(item),ratio!=='—'?`Ratio ${ratio}`:'',genetic!=='Sin identificar'?`Genética ${genetic}`:'',item.lote?`Lote ${item.lote}`:''].filter(Boolean).join(' · ');
}
function medranoStockHistoryButton(sector='',categoria=''){
  return `<button type="button" class="secondary compact-button" data-stock-history-sector="${escapeHtml(sector)}" data-stock-history-category="${escapeHtml(categoria)}">Historial</button>`;
}
function medranoLoadIssueHtml(tables){
  const issues=(state.medranoLoadIssues||[]).filter(issue=>tables.includes(issue.table));
  if(!issues.length)return '';
  return `<section class="panel error-panel"><strong>No se pudieron leer datos de Medrano</strong><p>Las tablas están en la base, pero la aplicación recibió estos errores al consultarlas:</p><ul>${issues.map(issue=>`<li><code>${escapeHtml(issue.table)}</code> · ${escapeHtml(issue.code)}${issue.message?` · ${escapeHtml(issue.message)}`:''}</li>`).join('')}</ul><button type="button" class="secondary compact-button" data-retry-medrano>Reintentar carga</button></section>`;
}
function bindMedranoLoadRetry(){app.querySelectorAll('[data-retry-medrano]').forEach(button=>button.onclick=async()=>{button.disabled=true;await refresh()})}
function openMedranoDataView(view){
  state.medranoView=view;
  app.innerHTML='<section class="panel"><p class="muted">Cargando datos…</p></section>';
  refresh();
}
function bindMedranoStockHistoryButtons(){
  app.querySelectorAll('[data-stock-history-sector]').forEach(button=>button.onclick=async()=>{
    button.disabled=true;const original=button.textContent;button.textContent='Cargando…';
    if(!state.medranoStockHistoryComplete){
      const history=await loadMedranoStockTable('medrano_stock_historial');
      if(history.error){button.disabled=false;button.textContent=original;alert(history.error.message||'No se pudo cargar el historial.');return}
      state.medranoStockHistory=history.data||[];state.medranoStockHistoryComplete=true;
    }
    state.medranoStockHistoryScope={sector:button.dataset.stockHistorySector,category:button.dataset.stockHistoryCategory,view:state.medranoView};
    resetMedranoDateHistory('stock');
    state.medranoView='stock-historial';render();
  });
}
function renderMedranoStockHistory(medranoNav,bindModuleNav){
  const scope=state.medranoStockHistoryScope||{sector:'',category:'',view:'stock'};
  $('screen-title').textContent='Historial de stock';
  const rows=medranoStockHistoryRows(scope.sector,scope.category).filter(row=>row.fecha<ymd(today()));
  renderMedranoDateHistory({key:'stock',title:'Historial de stock',description:`Movimientos de ${scope.category||scope.sector||'Medrano'}.`,rows,dateOf:row=>row.fecha,countLabel:count=>`${count} movimiento${count===1?'':'s'}`,emptyText:'Todavía no hay movimientos registrados en este inventario.',backLabel:'Volver al stock',backAction:()=>{state.medranoView=scope.view;render()},dayContent:(day,dayRows)=>`<section class="panel stock-detail-panel"><div class="stock-section-head"><div><h3>Movimientos del día</h3><p class="muted">${dayRows.length} movimiento${dayRows.length===1?'':'s'}</p></div></div>${medranoStockMovementsTable(dayRows)}</section>`,medranoNav,bindModuleNav});
}
function medranoPhysicalStockQuantity(value){return Number(value||0).toLocaleString('es-AR',{maximumFractionDigits:3})}
function medranoPhysicalStockCategory(row){
  if(row.sector==='dispensario'&&row.category==='mostrador')return'Mostrador';
  return medranoLabCategoryName(row.category);
}
function medranoPhysicalStockRows(){
  const rows=[];
  for(const lot of state.medranoDispensarioLots||[]){
    const expected=Number(lot.gramos_actual)||0;
    rows.push({sector:'dispensario',category:'flores',id:lot.id,name:medranoLotGeneticName(lot),lot:lot.codigo_lote||'—',unit:'g',expected,reserved:medranoTotalReserved('flores',lot.id),critical:true});
  }
  for(const item of state.medranoCounterItems||[]){
    const expected=Number(item.cantidad)||0;
    if(item.activo===false&&expected===0)continue;
    rows.push({sector:'dispensario',category:'mostrador',id:item.id,name:item.nombre,lot:'—',unit:'unidades',expected,reserved:medranoTotalReserved('mostrador',item.id),critical:false});
  }
  for(const item of state.medranoLabItems||[]){
    const expected=Number(item.cantidad)||0;
    if(item.activo===false&&expected===0)continue;
    const critical=item.categoria==='flores'||item.categoria==='resina'||(item.categoria==='aceites'&&item.es_aceite_base)||(item.categoria==='insumos'&&item.tipo_insumo!=='envase');
    const genetic=item.genetica_id?medranoLabGeneticName(item):'';
    const profile=['resina','aceites','cremas','capsulas'].includes(item.categoria)?medranoCannabinoidProfile(item):'';
    const ratio=['resina','aceites','cremas','capsulas'].includes(item.categoria)?medranoCannabinoidRatio(item):'';
    const name=[formatMeasurementText(item.nombre),profile&&profile!=='Sin definir'?profile:'',ratio&&ratio!=='—'&&ratio!=='Sin cargar'?`Ratio ${ratio}`:'',genetic&&genetic!=='Sin identificar'?`Genética ${genetic}`:''].filter(Boolean).join(' · ');
    rows.push({sector:'laboratorio',category:item.categoria,id:item.id,name,lot:item.lote||'—',unit:item.unidad,expected,reserved:medranoTotalReserved(item.categoria,item.id),critical});
  }
  return rows.sort((a,b)=>Number(b.critical)-Number(a.critical)||a.sector.localeCompare(b.sector,'es')||a.category.localeCompare(b.category,'es')||a.name.localeCompare(b.name,'es',{sensitivity:'base'}));
}
function updateMedranoPhysicalStockRow(input){
  const row=input.closest('[data-physical-stock-row]'),difference=row?.querySelector('[data-physical-stock-difference]');
  if(!row||!difference)return;
  const actualCell=input.closest('td'),differenceCell=difference.closest('td');
  actualCell.dataset.sortValue=input.value;
  differenceCell.dataset.sortValue=input.value===''?'':String(Number(input.value)-Number(row.dataset.expected));
  if(input.value===''){difference.textContent='Sin contar';difference.className='stock-control-difference';return}
  const actual=Number(input.value),expected=Number(row.dataset.expected),delta=actual-expected,unit=row.dataset.unit;
  difference.textContent=Number.isFinite(actual)?`${delta>0?'+':''}${medranoPhysicalStockQuantity(delta)} ${unit}`:'Cantidad inválida';
  difference.className=`stock-control-difference ${delta===0?'is-equal':'has-difference'}`;
}
function filterMedranoPhysicalStockRows(){
  const term=String($('physical-stock-search')?.value||'').trim().toLocaleLowerCase('es');
  const filter=$('physical-stock-filter')?.value||'criticos';
  const sector=$('physical-stock-sector').value;
  let visible=0;
  app.querySelectorAll('[data-physical-stock-row]').forEach(row=>{
    const matchesFilter=filter==='todos'||(filter==='revision'?Number(row.dataset.expected)<Number(row.dataset.reserved):row.dataset.critical==='true');
    row.hidden=!matchesFilter||(sector!=='todos'&&row.dataset.sector!==sector)||(term&&!row.textContent.toLocaleLowerCase('es').includes(term));
    if(!row.hidden)visible++;
  });
  $('physical-stock-empty').hidden=visible>0;
}
async function loadMedranoPhysicalControlData(force=false){
  if(currentRole()!=='administrador'||state.medranoPhysicalControlLoading)return;
  if(state.medranoPhysicalControlReady&&!force)return;
  state.medranoPhysicalControlLoading=true;state.medranoPhysicalControlError=null;
  try{
    const [controls,items]=await Promise.all([loadMedranoStockTable('medrano_stock_controles',Infinity),loadMedranoStockTable('medrano_stock_control_items',Infinity)]);
    if(controls.error)throw controls.error;if(items.error)throw items.error;
    if(controls.missing||items.missing)throw new Error('Falta aplicar la migración V3.26.56 en Supabase.');
    state.medranoPhysicalControls=controls.data||[];state.medranoPhysicalControlItems=items.data||[];state.medranoPhysicalControlReady=true;
  }catch(error){state.medranoPhysicalControlReady=false;state.medranoPhysicalControlError=error}
  finally{state.medranoPhysicalControlLoading=false}
}
async function openMedranoPhysicalControl(history=false){
  if(currentRole()!=='administrador')return;
  state.medranoView=history?'stock-control-history':'stock-control';
  app.innerHTML='<section class="panel"><p class="muted">Cargando control físico de stock…</p></section>';
  await loadMedranoPhysicalControlData();render();
}
async function saveMedranoPhysicalControl(){
  if(currentRole()!=='administrador')throw new Error('Solamente Administración puede registrar controles físicos de stock.');
  const items=[...app.querySelectorAll('[data-physical-stock-row]')].map(row=>{
    const input=row.querySelector('[data-physical-stock-actual]');
    if(!input||input.value==='')return null;
    const actual=Number(input.value),unit=row.dataset.unit;
    if(!Number.isFinite(actual)||actual<0)throw new Error('Revisá las cantidades contadas. No pueden ser negativas.');
    if(unit==='unidades'&&!Number.isInteger(actual))throw new Error('Los productos medidos en unidades deben cargarse con números enteros.');
    return{sector:row.dataset.sector,categoria:row.dataset.category,stock_id:row.dataset.stockId,cantidad_real:actual,cantidad_sistema:Number(row.dataset.expected)};
  }).filter(Boolean);
  if(!items.length)throw new Error('Contá al menos un producto antes de confirmar el control.');
  const differences=items.filter(item=>item.cantidad_real!==item.cantidad_sistema),notes=$('physical-stock-notes').value.trim();
  if(differences.length&&notes.length<5)throw new Error('Explicá en Observaciones el motivo de las diferencias (al menos 5 caracteres).');
  const belowReserved=items.filter(item=>{const row=app.querySelector(`[data-physical-stock-row][data-stock-id="${item.stock_id}"]`);return item.cantidad_real<Number(row?.dataset.reserved||0)}).length;
  const message=differences.length?`Se registrarán ${items.length} productos y ${differences.length} diferencias.${belowReserved?` ${belowReserved} quedarán pendientes de revisión porque el conteo es menor que lo reservado.`:''} ¿Confirmar el control físico?`:`Los ${items.length} productos coinciden con el sistema. ¿Registrar el control físico?`;
  const hiddenCounts=[...app.querySelectorAll('[data-physical-stock-row][hidden] [data-physical-stock-actual]')].filter(input=>input.value!=='').length;
  const scope=hiddenCounts?` Hay ${hiddenCounts} conteo(s) cargado(s) en filas ocultas por los filtros.`:'';
  if(!confirm(message+scope))return;
  const query=await db.rpc('registrar_control_stock_medrano',{p_items:items,p_observaciones:notes||null});
  if(query.error)throw query.error;
  state.medranoPhysicalControlReady=false;
  await Promise.all([refreshMedranoModules('inventory'),loadMedranoPhysicalControlData(true)]);
  const result=query.data||{},adjusted=Number(result.productos_ajustados||0),review=Number(result.productos_pendientes_revision||0);
  alert(`Control registrado. ${adjusted} diferencia${adjusted===1?'':'s'} ajustada${adjusted===1?'':'s'}${review?` y ${review} pendiente${review===1?'':'s'} de revisión`:''}.`);
}
function medranoPhysicalControlStatus(item){
  if(item.estado==='requiere_revision')return'<span class="stock-control-status stock-control-status-review">Requiere revisión</span>';
  if(item.estado==='ajustado')return'<span class="stock-control-status stock-control-status-adjusted">Ajustado</span>';
  return'<span class="stock-control-status stock-control-status-ok">Coincide</span>';
}
function medranoPhysicalControlDayMarkup(dayControls){
  return `<div class="stock-control-history-list">${dayControls.map(control=>{
    const rows=(state.medranoPhysicalControlItems||[]).filter(item=>String(item.control_id)===String(control.id));
    const differences=Number(control.productos_con_diferencia||rows.filter(item=>Number(item.diferencia)!==0).length),review=Number(control.productos_pendientes_revision||rows.filter(item=>item.estado==='requiere_revision').length);
    return `<details class="stock-day-group"><summary><div><strong>${new Date(control.created_at).toLocaleTimeString('es-AR',{hour:'2-digit',minute:'2-digit',timeZone:'America/Argentina/Buenos_Aires'})}</strong><span>${escapeHtml(control.responsable_nombre||'Administración')} · ${rows.length} producto${rows.length===1?'':'s'}</span></div><div class="stock-day-total"><strong class="${differences?'stock-control-alert':'cash-balanced'}">${differences?`${differences} diferencia${differences===1?'':'s'}`:'Sin diferencias'}</strong>${review?`<span class="stock-control-alert">${review} requiere${review===1?'':'n'} revisión</span>`:''}</div></summary><div class="stock-day-detail">${control.observaciones?`<p><strong>Observaciones:</strong> ${escapeHtml(control.observaciones)}</p>`:''}<div class="stock-table-wrap"><table class="stock-table stock-control-history-table"><thead><tr><th>Sector</th><th>Producto</th><th>Lote</th><th>Registrado</th><th>Reservado</th><th>Disponible</th><th>Contado</th><th>Diferencia</th><th>Resultado</th></tr></thead><tbody>${rows.map(item=>`<tr><td>${escapeHtml(item.sector==='laboratorio'?'Laboratorio':'Dispensario')}<br><span class="muted">${escapeHtml(medranoPhysicalStockCategory({sector:item.sector,category:item.categoria}))}</span></td><td><strong>${escapeHtml(item.producto)}</strong></td><td>${escapeHtml(item.lote||'—')}</td><td>${medranoPhysicalStockQuantity(item.cantidad_sistema)} ${escapeHtml(item.unidad)}</td><td>${medranoPhysicalStockQuantity(item.cantidad_reservada)} ${escapeHtml(item.unidad)}</td><td>${medranoPhysicalStockQuantity(item.cantidad_disponible)} ${escapeHtml(item.unidad)}</td><td>${medranoPhysicalStockQuantity(item.cantidad_real)} ${escapeHtml(item.unidad)}</td><td class="${Number(item.diferencia)?'stock-control-alert':'cash-balanced'}">${Number(item.diferencia)>0?'+':''}${medranoPhysicalStockQuantity(item.diferencia)} ${escapeHtml(item.unidad)}</td><td>${medranoPhysicalControlStatus(item)}</td></tr>`).join('')}</tbody></table></div></div></details>`;
  }).join('')}</div>`;
}
function renderMedranoPhysicalControlHistory(medranoNav,bindModuleNav){
  $('screen-title').textContent='Historial de controles';
  if(currentRole()!=='administrador'){state.medranoView='stock';render();return}
  renderMedranoDateHistory({key:'control-fisico',title:'Historial de controles físicos',description:'Conteos, diferencias, ajustes y revisiones pendientes.',rows:state.medranoPhysicalControls||[],dateOf:row=>row.fecha,countLabel:count=>`${count} control${count===1?'':'es'}`,emptyText:'Todavía no hay controles físicos registrados.',backLabel:'Control físico',backAction:()=>{state.medranoView='stock-control';render()},dayContent:(day,rows)=>`<section class="panel stock-detail-panel"><div class="stock-section-head"><div><h3>Controles del día</h3><p class="muted">${rows.length} control${rows.length===1?'':'es'}</p></div></div>${medranoPhysicalControlDayMarkup(rows)}</section>`,medranoNav,bindModuleNav});
}
function renderMedranoPhysicalControl(medranoNav,bindModuleNav){
  $('screen-title').textContent='Control físico de stock';
  if(currentRole()!=='administrador'){state.medranoView='stock';render();return}
  if(state.medranoPhysicalControlError){
    app.innerHTML=`${medranoNav}<section class="panel stock-page-head"><div><button id="physical-stock-back" class="secondary compact-button" type="button">← Stock Medrano</button><h2>Control físico de stock</h2></div></section><section class="panel error-panel"><strong>No se pudo abrir el control físico.</strong><p>${escapeHtml(state.medranoPhysicalControlError.message||'Aplicá la migración V3.26.56 en Supabase.')}</p><button id="physical-stock-retry" type="button" class="primary compact-button">Reintentar</button></section>`;
    bindModuleNav();$('physical-stock-back').onclick=()=>{state.medranoView='stock';render()};$('physical-stock-retry').onclick=()=>{state.medranoPhysicalControlReady=false;state.medranoPhysicalControlError=null;openMedranoPhysicalControl(false)};return;
  }
  const rows=medranoPhysicalStockRows();
  app.innerHTML=`${medranoNav}<section class="panel stock-page-head"><div><button id="physical-stock-back" class="secondary compact-button" type="button">← Stock Medrano</button><h2>Control físico de stock</h2><p class="muted">Cargá solamente lo que contaste. Los productos no contados no se modifican.</p></div><button id="physical-stock-history" class="secondary compact-button" type="button">Historial</button></section><section class="panel stock-detail-panel" data-stock-table-tools><div class="stock-control-tools"><input id="physical-stock-search" class="text-input" type="search" aria-label="Buscar producto para controlar" placeholder="Buscar producto, lote o categoría…"><select id="physical-stock-sector" class="text-input" aria-label="Filtrar por sector"><option value="todos">Todos los sectores</option><option value="dispensario">Dispensario</option><option value="laboratorio">Laboratorio</option></select><select id="physical-stock-filter" class="text-input" aria-label="Filtrar productos"><option value="criticos" ${state.medranoPhysicalControlFilter==='criticos'?'selected':''}>Materias primas críticas</option><option value="todos" ${state.medranoPhysicalControlFilter==='todos'?'selected':''}>Todos los productos</option><option value="revision" ${state.medranoPhysicalControlFilter==='revision'?'selected':''}>Saldo negativo o reservas sin cubrir</option></select></div><div class="stock-table-wrap"><table class="stock-table stock-control-table"><thead><tr><th data-sort-type="text">Sector</th><th data-sort-type="text">Producto</th><th data-sort-type="text">Lote</th><th data-sort-type="number">Registrado</th><th data-sort-type="number">Reservado</th><th data-sort-type="number">Disponible</th><th data-sort-type="number">Conteo físico</th><th data-sort-type="number">Diferencia</th></tr></thead><tbody>${rows.map(row=>{const available=row.expected-row.reserved;return `<tr data-physical-stock-row data-sector="${row.sector}" data-category="${row.category}" data-stock-id="${escapeHtml(row.id)}" data-unit="${escapeHtml(row.unit)}" data-expected="${row.expected}" data-reserved="${row.reserved}" data-critical="${row.critical}"><td data-sort-value="${row.sector}">${escapeHtml(row.sector==='laboratorio'?'Laboratorio':'Dispensario')}<br><span class="muted">${escapeHtml(medranoPhysicalStockCategory(row))}</span>${row.critical?'<br><span class="stock-control-critical">Materia prima crítica</span>':''}</td><td><strong>${escapeHtml(row.name)}</strong></td><td>${escapeHtml(row.lot)}</td><td data-sort-value="${row.expected}">${medranoPhysicalStockQuantity(row.expected)} ${escapeHtml(row.unit)}</td><td data-sort-value="${row.reserved}">${medranoPhysicalStockQuantity(row.reserved)} ${escapeHtml(row.unit)}</td><td data-sort-value="${available}" class="${available<0?'stock-control-alert':''}">${medranoPhysicalStockQuantity(available)} ${escapeHtml(row.unit)}</td><td data-sort-value=""><input class="text-input stock-control-input" data-physical-stock-actual type="number" min="0" step="${row.unit==='unidades'?'1':'0.001'}" inputmode="${row.unit==='unidades'?'numeric':'decimal'}" placeholder="Sin contar" aria-label="Cantidad física de ${escapeHtml(row.name)}"></td><td data-sort-value=""><span class="stock-control-difference" data-physical-stock-difference>Sin contar</span></td></tr>`}).join('')}<tr id="physical-stock-empty" data-empty-row="true" hidden><td colspan="8" class="muted">${rows.length?'No hay productos que coincidan con los filtros.':'No hay productos para controlar.'}</td></tr></tbody></table></div><label class="field-label stock-control-notes">Observaciones<textarea id="physical-stock-notes" class="text-input" maxlength="1000" placeholder="Obligatorias si hay diferencias. Ej.: merma, rotura, error de carga…"></textarea></label><div class="stock-control-submit"><p class="muted">Las diferencias seguras ajustan el stock. Si el conteo queda por debajo de lo reservado, se registra para revisión sin afectar comandas ni producciones.</p><button id="physical-stock-save" class="primary" type="button">Confirmar control</button></div></section>`;
  bindStockTableTools(app);
  const sector=$('physical-stock-sector');
  sector.value=state.medranoPhysicalControlSector;
  sector.onchange=()=>{state.medranoPhysicalControlSector=sector.value;filterMedranoPhysicalStockRows()};
  bindModuleNav();$('physical-stock-back').onclick=()=>{state.medranoView='stock';render()};$('physical-stock-history').onclick=()=>{resetMedranoDateHistory('control-fisico');state.medranoView='stock-control-history';render()};$('physical-stock-search').oninput=filterMedranoPhysicalStockRows;$('physical-stock-filter').onchange=event=>{state.medranoPhysicalControlFilter=event.target.value;filterMedranoPhysicalStockRows()};app.querySelectorAll('[data-physical-stock-actual]').forEach(input=>input.oninput=()=>updateMedranoPhysicalStockRow(input));$('physical-stock-save').onclick=async()=>{const button=$('physical-stock-save');button.disabled=true;try{await saveMedranoPhysicalControl()}catch(error){console.error(error);alert(error.message||'No se pudo registrar el control físico.')}finally{button.disabled=false}};filterMedranoPhysicalStockRows();
}
function medranoTransferKey(){
  return 'rainbows.traslado.v89.'+state.session.user.id;
}
function pendingMedranoTransfer(){
  const saved=localStorage.getItem(medranoTransferKey());
  return saved?JSON.parse(saved):null;
}
function labTransferFields(){
  return [[$('lab-transfer-lot'),$('lab-transfer-grams')],...Array.from($('lab-transfer-extra')?.children||[],row=>[row.querySelector('select'),row.querySelector('input')])];
}
function labTransferFree(lot){
  return Math.round((Number(lot.gramos_actual)-medranoTotalReserved('flores',lot.id,null))*1000)/1000;
}
function updateLabTransferForm(locked){
  const fields=labTransferFields();
  const used=new Set(fields.map(([select])=>select.value).filter(Boolean));
  let total=0;
  for(const [select,quantity] of fields){
    select.disabled=quantity.disabled=locked;
    for(const option of select.options||[])option.disabled=!!option.value&&used.has(option.value)&&option.value!==select.value;
    total+=Number(quantity.value)||0;
  }
  $('save-lab-transfer').textContent=locked?'Confirmar envío pendiente':'Enviar a laboratorio';
  const add=$('lab-transfer-add');
  if(!add)return;
  add.disabled=locked||fields.length>=fields[0][0].options.length-1;
  for(const b of $('lab-transfer-extra').querySelectorAll('button'))b.disabled=locked;
  $('lab-transfer-total').textContent='Total · '+formatGrams(total);
}
function openMedranoLabTransfer(){
  if(!canManageMedrano()||!state.medranoStockReady)return;
  const pending=pendingMedranoTransfer();
  const items=pending?.p_items||[pending];
  const extra=$('lab-transfer-extra'),dialog=$('lab-transfer-dialog');
  extra.replaceChildren();
  const options='<option value="">Seleccionar lote</option>'+state.medranoDispensarioLots.flatMap(l=>{
    const free=labTransferFree(l);
    if(!(free>0)&&!items.some(i=>i?.p_lote_id===l.id))return [];
    return [`<option value="${escapeHtml(l.id)}">${escapeHtml(l.codigo_lote)} · ${escapeHtml(medranoLotGeneticName(l))} · ${formatGrams(free)} libres</option>`];
  }).join('');
  function addLine(item,first=false){
    const row=first?$('lab-transfer-first'):$('lab-transfer-first').cloneNode(true);
    const select=row.querySelector('select'),quantity=row.querySelector('input');
    if(!first){
      for(const el of [row,select,quantity])el.removeAttribute('id');
      const remove=document.createElement('button');
      remove.type='button';remove.className='secondary';remove.textContent='Quitar lote';
      remove.onclick=()=>{row.remove();updateLabTransferForm(false)};
      row.append(remove);extra.append(row);
    }
    select.innerHTML=options;
    if(item&&!state.medranoDispensarioLots.some(l=>l.id===item.p_lote_id))select.add(new Option('Traslado por confirmar',item.p_lote_id));
    select.value=item?.p_lote_id||'';quantity.value=item?.p_gramos??'';
  }
  items.forEach((item,i)=>addLine(item,i===0));
  $('lab-transfer-add').onclick=()=>{addLine(null);updateLabTransferForm(false);extra.lastElementChild.querySelector('select').focus()};
  dialog.oninput=()=>updateLabTransferForm(false);
  dialog.querySelector('form').onsubmit=e=>e.preventDefault();
  updateLabTransferForm(!!pending);
  dialog.showModal();
}
async function sendMedranoLabTransfer(){
  let attempt=pendingMedranoTransfer();
  if(!attempt){
    const used=new Set(),summary=[];
    const items=labTransferFields().map(([select,quantity],i)=>{
      const id=select.value,grams=Number(quantity.value);
      const lot=state.medranoDispensarioLots.find(l=>l.id===id);
      if(!lot)throw new Error('Elegí el lote de la fila '+(i+1)+'.');
      if(used.has(id))throw new Error('Hay un lote repetido. Sumá los gramos en una sola fila.');
      used.add(id);
      if(!Number.isFinite(grams)||grams<=0||grams!==Math.round(grams*100)/100||!(grams<=labTransferFree(lot)))throw new Error(`Lote ${lot.codigo_lote} · Ingresá una cantidad positiva con hasta dos decimales que no supere los gramos libres de reservas.`);
      summary.push(lot.codigo_lote+' · '+formatGrams(grams));
      return {p_solicitud:crypto.randomUUID(),p_lote_id:id,p_gramos:grams};
    });
    if(!confirm('¿Enviar a Laboratorio?\n'+summary.join('\n')+'\nTotal · '+formatGrams(items.reduce((n,x)=>n+x.p_gramos,0))))return;
    attempt=items.length===1?items[0]:{p_items:items};
    localStorage.setItem(medranoTransferKey(),JSON.stringify(attempt));
  }
  updateLabTransferForm(true);
  const q=await db.rpc(attempt.p_items?'enviar_lotes_laboratorio_v110':'enviar_flores_laboratorio_v89',attempt);
  if(q.error){
    if((/^[0-9A-Z]{5}$/.test(q.error.code||'')&&!/^(08|57)/.test(q.error.code))||q.error.code==='PGRST202'){
      localStorage.removeItem(medranoTransferKey());
      updateLabTransferForm(false);
      if(q.error.code==='PGRST202'&&attempt.p_items)throw new Error('Falta habilitar el envío múltiple en Supabase. Ejecutá Envio_Multiple.sql.');
      throw q.error;
    }
    throw new Error('El envío quedó por confirmar. Reintentá desde este formulario.');
  }
  localStorage.removeItem(medranoTransferKey());
  closeDialog('lab-transfer-dialog');await refreshMedranoModules('inventory');
}
function openLabItemDialog(item=null){
  state.editLabItem=item;
  const category=item?.categoria||state.medranoView.replace('stock-laboratorio-','');
  if(category==='flores'||!canManageMedrano()||!state.medranoStockReady)return;
  const resin=category==='resina',cream=category==='cremas',cannabinoidProduct=resin||cream;
  const catalogProducts=state.medranoProductCatalog.filter(product=>product.categoria===category&&(!product.formula_v106||product.id===item?.catalogo_producto_id)&&(product.activo!==false||String(product.id)===String(item?.catalogo_producto_id||'')));
  $('lab-item-title').textContent=item?'Editar producto':'Agregar producto';
  $('lab-item-catalog-field').hidden=category==='insumos'||resin||Boolean(item?.es_aceite_base);
  $('lab-item-name-field').hidden=category!=='insumos';
  $('lab-item-input-type-field').hidden=category!=='insumos';
  $('lab-item-resin-product-field').hidden=!resin;
  $('lab-item-resin-profile-field').hidden=!cannabinoidProduct;
  $('lab-item-resin-ratio-field').hidden=!cannabinoidProduct;
  $('lab-item-resin-genetic-field').hidden=!resin;
  $('lab-item-resin-lot-field').hidden=!cannabinoidProduct;
  $('lab-item-presentation-field').hidden=!cream;
  $('lab-item-unit-field').hidden=category!=='insumos';
  $('lab-item-quantity-label').textContent=resin?'Disponible (g)':'Cantidad';
  $('lab-item-name').value=item?.nombre||'';
  $('lab-item-input-type').value=item?.tipo_insumo||'ingrediente';
  $('lab-item-input-type').disabled=Boolean(item);
  $('lab-item-capacity').value=item?.capacidad_envase??'';
  $('lab-item-capacity-unit').value=item?.unidad_capacidad||'ml';
  $('lab-item-capacity').disabled=Boolean(item);
  $('lab-item-capacity-unit').disabled=Boolean(item);
  $('lab-item-catalog').innerHTML='<option value="">Seleccionar producto del catálogo</option>'+catalogProducts.map(product=>`<option value="${escapeHtml(product.id)}">${escapeHtml(formatMeasurementText(product.nombre))} · ${escapeHtml(product.unidad)}</option>`).join('');
  $('lab-item-catalog').value=item?.catalogo_producto_id||'';
  $('lab-item-catalog').disabled=Boolean(item);
  const resinProducts=state.medranoProductCatalog.filter(product=>product.categoria==='resina'&&product.activo!==false);
  $('lab-item-resin-product').innerHTML='<option value="">Seleccionar producto</option>'+resinProducts.map(product=>`<option value="${escapeHtml(product.id)}">${escapeHtml(formatMeasurementText(product.nombre))}</option>`).join('');
  $('lab-item-resin-product').value=item?.catalogo_producto_id||resinProducts.find(product=>product.nombre===item?.nombre)?.id||'';
  $('lab-item-resin-product').disabled=Boolean(item);
  $('lab-item-resin-profile').value=fullSpectrumProfiles.includes(item?.perfil_cannabinoide)?item.perfil_cannabinoide:'';
  $('lab-item-resin-ratio').value=item?.proporcion_cannabinoides||'';
  $('lab-item-resin-genetic').innerHTML='<option value="">Seleccionar genética</option>'+state.geneticas.filter(g=>g.activa!==false||String(g.id)===String(item?.genetica_id||'')).map(g=>`<option value="${escapeHtml(g.id)}" ${String(g.id)===String(item?.genetica_id||'')?'selected':''}>${escapeHtml(g.nombre)}${g.nomenclatura?` · ${escapeHtml(g.nomenclatura)}`:''}</option>`).join('');
  $('lab-item-resin-lot').value=item?.lote||'';
  $('lab-item-resin-lot').readOnly=cream&&/^(CR|PR)\d{2}-\d{3,}$/.test(item?.lote||'');
  $('lab-item-presentation').value=item?.presentacion_cantidad??'';
  $('lab-item-quantity').value=item?.cantidad??0;
  $('lab-item-correction-reason-field').hidden=!item;
  $('lab-item-correction-reason').value='';
  $('lab-item-unit').value=resin?'g':cream?'unidades':item?.unidad||(category==='aceites'?'ml':'unidades');
  $('lab-item-unit').disabled=!resin&&Boolean(item);
  updateLabItemInsumoFields();
  $('lab-item-dialog').showModal();
}
function updateLabItemInsumoFields(){
  const insumo=!$('lab-item-input-type-field').hidden,container=insumo&&$('lab-item-input-type').value==='envase';
  $('lab-item-capacity-fields').hidden=!container;
  if(container){$('lab-item-unit').value='unidades';$('lab-item-unit').disabled=true;$('lab-item-quantity-label').textContent='Cantidad de envases disponibles'}
  else if(insumo){$('lab-item-unit').disabled=Boolean(state.editLabItem);$('lab-item-quantity-label').textContent='Cantidad disponible'}
  configureWholeUnitInput($('lab-item-quantity'),$('lab-item-unit').value,true);
}
async function saveLabItem(item=null,active=true){
  const selected=item||state.editLabItem;
  const category=selected?.categoria||state.medranoView.replace('stock-laboratorio-','');
  const resin=category==='resina',cream=category==='cremas';
  const catalogId=selected?.catalogo_producto_id||(resin?$('lab-item-resin-product').value:category==='insumos'?null:$('lab-item-catalog').value)||null;
  const catalogProduct=state.medranoProductCatalog.find(product=>String(product.id)===String(catalogId));
  const name=item?item.nombre:(category==='insumos'?$('lab-item-name').value.trim():catalogProduct?.nombre||'');
  const value=item?item.cantidad:$('lab-item-quantity').value;
  const quantity=Number(value),unit=resin?'g':item?item.unidad:catalogProduct?.unidad||$('lab-item-unit').value;
  const geneticId=item?item.genetica_id||null:resin?$('lab-item-resin-genetic').value||null:null;
  const lot=item?item.lote||null:(resin||cream)?$('lab-item-resin-lot').value.trim()||null:null;
  const profile=item?item.perfil_cannabinoide||null:(resin||cream)?$('lab-item-resin-profile').value||null:null;
  const ratio=item?item.proporcion_cannabinoides||null:(resin||cream)?$('lab-item-resin-ratio').value.trim()||null:null;
  const presentation=item?item.presentacion_cantidad:cream?Number($('lab-item-presentation').value):null;
  const presentationUnit=cream?'g':item?.presentacion_unidad||null;
  const inputType=category==='insumos'?(item?.tipo_insumo||$('lab-item-input-type').value):'ingrediente';
  const containerCapacity=inputType==='envase'?Number(item?.capacidad_envase??$('lab-item-capacity').value):null;
  const capacityUnit=inputType==='envase'?(item?.unidad_capacidad||$('lab-item-capacity-unit').value):null;
  if(!name||String(value).trim()===''||!Number.isFinite(quantity)||quantity<0)throw new Error('Revisá el nombre y la cantidad.');
  if(category!=='insumos'&&active&&!catalogProduct&&!selected?.catalogo_producto_id&&!selected?.es_aceite_base)throw new Error('Seleccioná un producto activo de la Lista de precios.');
  if(resin&&active&&(!['Rosin','Resina BHO'].includes(name)||!fullSpectrumProfiles.includes(profile)||!geneticId||!lot))throw new Error('Completá producto, perfil de cannabinoides, genética, lote y disponible.');
  if((resin||cream)&&active&&medranoCannabinoidRatioRequired(profile)&&!ratio)throw new Error('Indicá la proporción de cannabinoides, por ejemplo 1-1 o 1-2.');
  if(cream&&active&&(!fullSpectrumProfiles.includes(profile)||!lot||!Number.isFinite(presentation)||presentation<=0))throw new Error('Completá perfil de cannabinoides, ratio cuando corresponda, lote y presentación de la crema.');
  if(unit==='unidades'&&!Number.isInteger(quantity))throw new Error('Las unidades deben ser cantidades enteras.');
  if(inputType==='envase'&&(!Number.isFinite(containerCapacity)||containerCapacity<=0||!['g','ml'].includes(capacityUnit)))throw new Error('Indicá la capacidad de cada envase y si está expresada en g o ml.');
  const quantityChanged=Boolean(selected)&&quantity!==Number(selected.cantidad);
  const correctionReason=quantityChanged?$('lab-item-correction-reason').value.trim():null;
  if(quantityChanged&&correctionReason.length<5)throw new Error('Explicá el motivo de la corrección de cantidad.');
  const q=await db.rpc('guardar_stock_laboratorio_v4',{p_id:selected?.id||null,p_categoria:category,p_nombre:name,p_catalogo_producto_id:catalogId,p_genetica_id:geneticId,p_lote:lot,p_perfil_cannabinoide:profile,p_proporcion_cannabinoides:ratio,p_cantidad:quantity,p_unidad:inputType==='envase'||cream?'unidades':unit,p_activo:active,p_tipo_insumo:inputType,p_capacidad_envase:containerCapacity,p_unidad_capacidad:capacityUnit,p_presentacion_cantidad:presentation,p_presentacion_unidad:presentationUnit,p_motivo_correccion:correctionReason});
  if(q.error)throw q.error;
  closeDialog('lab-item-dialog');state.editLabItem=null;await refreshMedranoModules('inventory','catalog');
}
function medranoLabGeneticName(item){return state.geneticas.find(g=>String(g.id)===String(item.genetica_id))?.nombre||'Sin identificar'}
function medranoCannabinoidRatioRequired(profile){return String(profile||'').includes('-')}
function medranoCannabinoidProfile(item){
  return item?.perfil_cannabinoide||'Sin definir';
}
function medranoCannabinoidRatio(item){
  const ratio=String(item?.proporcion_cannabinoides||'').trim();
  if(ratio)return ratio.replaceAll('-',':');
  return medranoCannabinoidRatioRequired(item?.perfil_cannabinoide)?'Sin cargar':'—';
}
function formatMeasurementText(value){
  return String(value??'').replace(/(\d+)[.,](\d+)/g,(_,whole,fraction)=>{
    const clean=fraction.replace(/0+$/,'');
    return clean?`${whole},${clean}`:whole;
  });
}
function labStockItemLabel(item){
  return item?.tipo_insumo==='envase'&&item.capacidad_envase&&item.unidad_capacidad
    ?`${formatMeasurementText(item.nombre)} · ${Number(item.capacidad_envase).toLocaleString('es-AR',{maximumFractionDigits:2})} ${item.unidad_capacidad}`
    :formatMeasurementText(item?.nombre||'');
}
function formulaDialog(title,markup,save=null){
  const modal=$('formula-info'),button=$('formula-apply');
  $('formula-title').textContent=title;
  $('formula-content').innerHTML=markup;
  button.hidden=!save;button.disabled=false;
  button.onclick=async()=>{
    button.disabled=true;
    try{await save();modal.close()}catch(e){alert(e.message)}finally{button.disabled=false}
  };
  modal.showModal();
}
function openPriceLink(id){
  const catalog=state.medranoProductCatalog,product=catalog.find(p=>p.id===id);
  if(!product||currentRole()!=='administrador')return;
  const choices=catalog.filter(p=>p.id!==id&&p.activo&&p.categoria===product.categoria&&p.unidad===product.unidad&&!p.precio_de_v106&&p.tokens_por_unidad>0);
  if(catalog.some(p=>p.precio_de_v106===id))return alert('Otras fichas usan este precio. Desvinculalas antes de cambiar su origen.');
  formulaDialog(product.nombre,`<label class="field-label">Usar precio de<select id="formula-parent" class="text-input"><option value="">Precio independiente</option>${choices.map(p=>`<option value="${escapeHtml(p.id)}" ${p.id===product.precio_de_v106?'selected':''}>${escapeHtml(p.nombre)} · ${formatTokens(p.tokens_por_unidad)}</option>`).join('')}</select></label>
  <p class="muted">${choices.length?'Los cambios de precio se aplicarán a los lotes vinculados y las comandas pendientes sin pagar. Al separar la ficha conserva su último valor.':'Primero asigná un precio a otra ficha de la misma sección y unidad.'}</p>`,async()=>{
    const q=await db.rpc('compartir_precio_v106',{p_id:id,p_origen:$('formula-parent').value||null});
    if(q.error)throw q.error;
    await refreshMedranoModules('catalog','inventory','orders');
  });
}
async function showLabTrace(item){
  const q=await db.rpc('traza_producto_v106',{p_id:item.id});
  if(q.error)return alert(q.error.message);
  const fmt=n=>Number(n).toLocaleString('es-AR',{maximumFractionDigits:8});
  formulaDialog(item.nombre+' · '+(item.lote||'Sin lote'),q.data?.length?q.data.map(j=>`<section><strong>${escapeHtml(j.producto)}</strong>
  <p>${new Date(j.fecha).toLocaleString('es-AR')} · ${fmt(j.cantidad)} ${escapeHtml(j.unidad)}</p><ul>${(j.insumos||[]).map(i=>`<li>${escapeHtml(i.nombre)} · ${fmt(i.cantidad)} ${escapeHtml(i.unidad)}${i.masa?' · '+fmt(i.masa)+' g medidos':''}<br>${i.lote?escapeHtml((i.historico?'Lote actual del insumo ':'Lote ')+i.lote):'Sin lote registrado'}</li>`).join('')}</ul></section>`).join(''):'<p>Sin producción vinculada a este registro.</p>');
}
function bindFormulaInventory(items,key){
  if(!['cremas','capsulas','resina','aceites'].includes(key))return;
  const table=app.querySelector('.stock-table'),catalog=new Map(state.medranoProductCatalog.map(p=>[p.id,p]));
  if(!table)return;
  if(key==='cremas'){
    const families=[...new Set(items.map(i=>catalog.get(i.catalogo_producto_id)?.familia_v106||'Cremas'))].sort();
    const toolbar=app.querySelector('.stock-table-toolbar');
    if(toolbar&&families.length)toolbar.insertAdjacentHTML('beforeend',`<select class="text-input" aria-label="Filtrar por categoría" data-family-filter><option value="">Todas las categorías</option>${families.map(f=>`<option value="${escapeHtml(f)}">${escapeHtml(f)}</option>`).join('')}</select>`);
  }
  [...table.tBodies[0].rows].forEach((row,index)=>{
    const item=items[index];if(!item)return;
    const product=catalog.get(item.catalogo_producto_id);
    if(key==='cremas')row.dataset.family=product?.familia_v106||'Cremas';
    if(product?.familia_v106){
      if(item.descripcion_v106&&item.descripcion_v106!==item.nombre)row.cells[0].insertAdjacentHTML('beforeend',`<br><small>${escapeHtml(item.descripcion_v106)}</small>`);
      row.cells[0].insertAdjacentHTML('beforeend',`<br><small>${escapeHtml(product.familia_v106)}${Number(item.tokens_por_unidad)>0?'':' · Sin precio'}</small>`);
      if(key==='cremas'&&!item.presentacion_cantidad){
        for(let i=1;i<=4;i++)row.cells[i].textContent='—';
        row.cells[6].innerHTML=`<strong>${Number(item.cantidad).toLocaleString('es-AR')} ${escapeHtml(item.unidad)}</strong>${medranoAvailabilityHtml(key,item.id,item.cantidad,item.unidad)}`;
      }
      const edit=row.querySelector('[data-edit-lab]');
      if(edit){
        edit.removeAttribute('data-edit-lab');edit.textContent='Corregir saldo';
        edit.onclick=async()=>{
          const raw=prompt('Cantidad física en '+item.unidad,String(item.cantidad));if(raw===null)return;
          const amount=Number(raw.replace(',','.'));
          if(!raw.trim()||!Number.isFinite(amount)||amount<0||item.unidad==='unidades'&&!Number.isInteger(amount))return alert('Cantidad inválida.');
          const reason=prompt('Motivo de la corrección');if(!reason)return;
          const q=await db.rpc('corregir_stock_medrano',{p_sector:'laboratorio',p_categoria:key,p_stock_id:item.id,p_cantidad:amount,p_motivo:reason.trim()});
          if(q.error)return alert(q.error.message);
          await refreshMedranoModules('inventory','orders');
        };
      }
      row.querySelector('[data-remove-lab]')?.remove();
    }
    const btn=document.createElement('button');btn.type='button';btn.className='secondary compact-button';btn.textContent='Trazabilidad';
    btn.onclick=()=>showLabTrace(item);row.cells[row.cells.length-1].append(btn);
  });
}

function labCreamInventoryMarkup(items){
  return `<thead><tr><th data-sort-type="text">Producto</th><th data-sort-type="text">Perfil de cannabinoides</th><th data-sort-type="text">Ratio</th><th data-sort-type="number">Concentración</th><th data-sort-type="number">Presentación</th><th data-sort-type="text">Lote</th><th data-sort-type="number">Stock físico</th><th>Acciones</th></tr></thead><tbody>${items.length?items.map(item=>`<tr><td>${escapeHtml(formatMeasurementText(item.nombre))}</td><td>${escapeHtml(medranoCannabinoidProfile(item))}</td><td>${escapeHtml(medranoCannabinoidRatio(item))}</td><td data-sort-value="${Number(item.concentracion_denominador)||0}">${item.concentracion_denominador?`1:${Number(item.concentracion_denominador).toLocaleString('es-AR',{maximumFractionDigits:2})}`:'Sin cargar'}</td><td data-sort-value="${Number(item.presentacion_cantidad)||0}">${item.presentacion_cantidad?`${Number(item.presentacion_cantidad).toLocaleString('es-AR',{maximumFractionDigits:2})} ${escapeHtml(item.presentacion_unidad||'g')}`:'Sin cargar'}</td><td>${escapeHtml(item.lote||'—')}</td><td data-sort-value="${Number(item.cantidad)}"><strong>${Number(item.cantidad).toLocaleString('es-AR')} unidades</strong>${medranoAvailabilityHtml('cremas',item.id,item.cantidad,'unidades')}</td><td><div class="counter-item-actions"><button type="button" class="secondary compact-button" data-edit-lab="${escapeHtml(item.id)}">Editar</button><button type="button" class="danger compact-button" data-remove-lab="${escapeHtml(item.id)}">Sacar</button></div></td></tr>`).join(''):'<tr data-empty-row="1"><td colspan="8">No hay cremas disponibles.</td></tr>'}</tbody>`;
}
function purchaseNumber(raw,places){
  const value=String(raw).trim();
  if(!new RegExp('^[0-9]+(?:,[0-9]{1,'+places+'})?$').test(value))return NaN;
  const n=Number(value.replace(',','.'));
  return Number.isSafeInteger(Math.round(n*10**places))?n:NaN;
}
function openSupplyPurchase(items){
  if(!canManageMedrano()||!state.medranoStockReady)return;
  const key='rainbows.compra.v112.'+state.session.user.id;
  let pending=JSON.parse(localStorage.getItem(key)||'null'),busy=false;
  const list=items.filter(i=>i.activo&&i.categoria==='insumos').sort((a,b)=>a.nombre.localeCompare(b.nombre,'es'));
  if(!list.length&&!pending)return alert('Primero creá el insumo con + Agregar producto.');
  const modal=document.createElement('dialog');
  modal.className='dialog';
  const day=medranoJobDay(Date.now());
  modal.innerHTML=`<form style="display:grid;gap:12px">
    <h3>Ingresar stock por compra</h3>
    <label class="field-label">Insumo<select class="text-input" name="product" required><option value="">Elegí un insumo</option></select></label>
    <label class="field-label"><span id="buy-unit">Cantidad comprada</span><input class="text-input" name="amount" inputmode="decimal" required placeholder="Ej. 5000"></label>
    <output aria-live="polite"></output>
    <label class="field-label">Fecha de ingreso<input type="date" name="received" class="text-input" value="${day}" max="${day}" required></label>
    <label class="field-label">Proveedor (opcional)<input class="text-input" name="supplier" maxlength="120"></label>
    <label class="field-label">Precio total en pesos (opcional)<input class="text-input" name="price" inputmode="decimal" placeholder="Ej. 12500,50"></label>
    <small class="muted">Escribí sin puntos de miles y con coma para decimales. El importe queda en el historial y no modifica Caja.</small>
    <div role="alert"></div>
    <menu><button type="button" class="secondary">Cerrar</button><button class="primary" type="submit">Registrar compra</button></menu>
  </form>`;
  const form=modal.querySelector('form'),{product,amount,received,supplier,price}=form.elements;
  const save=form.querySelector('[type=submit]'),cancel=form.querySelector('[type=button]'),error=form.querySelector('[role=alert]');
  for(const item of list)product.add(new Option([labStockItemLabel(item),item.lote,item.unidad].filter(Boolean).join(' · '),item.id));
  const current=()=>list.find(i=>i.id===product.value);
  if(pending){
    if(!list.some(i=>i.id===pending.p_insumo))product.add(new Option('Insumo pendiente de confirmación',pending.p_insumo));
    product.value=pending.p_insumo;amount.value=String(pending.p_cantidad).replace('.',',');
    received.value=pending.p_fecha;supplier.value=pending.p_proveedor||'';price.value=String(pending.p_total??'').replace('.',',');
  }
  function update(){
    const item=current(),unit=pending?.p_unidad||item?.unidad;
    const n=purchaseNumber(amount.value,3);
    const show=x=>Number(x).toLocaleString('es-AR',{maximumFractionDigits:3})+' '+unit;
    for(const input of [product,amount,received,supplier,price])input.disabled=!!pending;
    save.textContent=pending?'Confirmar ingreso pendiente':'Registrar compra';
    form.querySelector('#buy-unit').textContent='Cantidad comprada'+(unit?' ('+unit+')':'');
    form.querySelector('output').textContent=pending?'Reintentá para comprobar si se registró. La compra se cuenta una sola vez.':!item?'':('Stock físico actual '+show(item.cantidad)+(n>0?' → '+show(Number(item.cantidad)+n):''));
  }
  form.oninput=()=>{error.textContent='';update()};
  cancel.onclick=()=>modal.close();
  modal.oncancel=e=>{if(busy)e.preventDefault()};
  modal.onclose=()=>modal.remove();
  form.onsubmit=async e=>{
    e.preventDefault();if(busy)return;
    if(!pending){
      const item=current(),n=purchaseNumber(amount.value,3),total=price.value.trim()?purchaseNumber(price.value,2):null;
      if(!item||!(n>0)||item.unidad==='unidades'&&!Number.isInteger(n))return error.textContent='Ingresá una cantidad positiva, hasta tres decimales o unidades enteras.';
      if(total!==null&&!Number.isFinite(total))return error.textContent='Revisá el precio total. Usá hasta dos decimales.';
      const request={p_solicitud:crypto.randomUUID(),p_insumo:item.id,p_unidad:item.unidad,p_cantidad:n,p_fecha:received.value,p_proveedor:supplier.value.trim()||null,p_total:total};
      try{localStorage.setItem(key,JSON.stringify(request))}catch{return error.textContent='No se pudo guardar el intento en el dispositivo. No se envió la compra.'}
      pending=request;
    }
    busy=save.disabled=cancel.disabled=true;update();error.textContent='';
    try{
      const q=await db.rpc('ingresar_insumo_v112',pending);
      if(q.error){
        if(q.error.code==='P0001'||q.error.code==='PGRST202'||/^22|^23/.test(q.error.code||'')){
          localStorage.removeItem(key);pending=null;update();
          error.textContent=q.error.code==='PGRST202'?'Falta ejecutar Compras_Insumos.sql en Supabase.':q.error.message;
          return;
        }
        throw q.error;
      }
      localStorage.removeItem(key);modal.close();
      try{await refreshMedranoModules('inventory','laboratory','orders')}catch{alert('Compra registrada. Actualizá la pantalla para ver el saldo.')}
    }catch{error.textContent='No llegó la confirmación. Volvé a confirmar este mismo ingreso.'}
    finally{busy=save.disabled=cancel.disabled=false}
  };
  document.body.append(modal);update();modal.showModal();
}
function renderLabInventory(medranoNav,bindModuleNav,category){
  const items=state.medranoLabItems.filter(item=>item.categoria===category.key&&item.activo);
  const pending=category.key==='flores'?state.medranoLabTransfers.filter(t=>t.estado==='en_viaje'):[];
  $('screen-title').textContent=`Laboratorio · ${category.label}`;
  app.innerHTML=`${medranoNav}<section class="panel stock-page-head"><div><button id="medrano-laboratory-back" class="secondary compact-button" type="button">← Laboratorio</button><h2>${escapeHtml(category.label)}</h2><p class="muted">Stock de Laboratorio · Medrano</p></div><div class="dispensary-head-actions">${medranoStockHistoryButton('laboratorio',category.key)}${category.key==='insumos'&&canManageMedrano()&&state.medranoStockReady?'<button id="lab-purchase" class="primary compact-button" type="button">+ Ingresar stock</button>':''}${state.medranoStockReady&&!['flores','aceites'].includes(category.key)?'<button id="lab-add-item" class="primary compact-button" type="button">+ Agregar producto</button>':''}</div></section>${!state.medranoStockReady?'<section class="panel"><p>No se pudieron cargar los datos de este inventario.</p></section>':''}
  ${pending.length?`<section class="panel"><h3>Recepciones pendientes</h3><div class="transfer-list">${pending.map(t=>`<div class="transfer-card"><strong>${escapeHtml(t.codigo_lote)} · ${escapeHtml(t.nombre)}</strong><p>${formatGrams(t.gramos)} · Dispensario → Laboratorio · En viaje</p><button type="button" class="primary compact-button" data-receive-lab="${escapeHtml(t.id)}">Confirmar recepción</button></div>`).join('')}</div></section>`:''}
  <section class="panel stock-detail-panel" data-stock-table-tools>${stockTableToolbar('Buscar producto, perfil, ratio, genética o lote...')}<div class="stock-table-wrap"><table class="stock-table">${category.key==='resina'?`<thead><tr><th data-sort-type="text">Producto</th><th data-sort-type="text">Perfil de cannabinoides</th><th data-sort-type="text">Ratio</th><th data-sort-type="text">Genética</th><th data-sort-type="text">Lote</th><th data-sort-type="number">Stock físico</th><th>Acciones</th></tr></thead><tbody>${items.length?items.map(item=>`<tr><td>${escapeHtml(item.nombre)}</td><td>${escapeHtml(medranoCannabinoidProfile(item))}</td><td>${escapeHtml(medranoCannabinoidRatio(item))}</td><td>${escapeHtml(medranoLabGeneticName(item))}</td><td>${escapeHtml(item.lote||'—')}</td><td data-sort-value="${Number(item.cantidad)}"><strong>${Number(item.cantidad).toLocaleString('es-AR')} g</strong>${medranoAvailabilityHtml(category.key,item.id,item.cantidad,'g')}</td><td><div class="counter-item-actions"><button type="button" class="secondary compact-button" data-edit-lab="${escapeHtml(item.id)}">Editar</button><button type="button" class="danger compact-button" data-remove-lab="${escapeHtml(item.id)}">Sacar</button></div></td></tr>`).join(''):'<tr data-empty-row="1"><td colspan="7">No hay productos disponibles.</td></tr>'}</tbody>`:category.key==='cremas'?labCreamInventoryMarkup(items):category.key==='aceites'?`<thead><tr><th data-sort-type="text">Base</th><th data-sort-type="text">Perfil de cannabinoides</th><th data-sort-type="number">Concentración</th><th data-sort-type="text">Lote</th><th data-sort-type="number">Stock físico</th><th>Acciones</th></tr></thead><tbody>${items.length?items.map(item=>`<tr><td>${escapeHtml(item.base_aceite||item.nombre)}</td><td>${escapeHtml(medranoCannabinoidProfile(item))}</td><td data-sort-value="${Number(item.concentracion_denominador)||0}">${item.concentracion_denominador?`1:${Number(item.concentracion_denominador).toLocaleString('es-AR',{maximumFractionDigits:2})}`:'—'}</td><td>${escapeHtml(item.lote||'—')}</td><td data-sort-value="${Number(item.cantidad)}"><strong>${Number(item.cantidad).toLocaleString('es-AR')} ml</strong></td><td><div class="counter-item-actions"><button type="button" class="secondary compact-button" data-edit-lab="${escapeHtml(item.id)}">Editar</button><button type="button" class="danger compact-button" data-remove-lab="${escapeHtml(item.id)}">Sacar</button></div></td></tr>`).join(''):'<tr data-empty-row="1"><td colspan="6">No hay aceites base disponibles.</td></tr>'}</tbody>`:`<thead><tr><th data-sort-type="text">Producto</th><th data-sort-type="text">Lote</th><th data-sort-type="number">Stock físico</th><th>Unidad</th>${category.key!=='flores'?'<th>Acciones</th>':''}</tr></thead><tbody>${items.length?items.map(item=>`<tr><td>${escapeHtml(item.nombre)}</td><td>${escapeHtml(item.lote||'—')}</td><td data-sort-value="${Number(item.cantidad)}"><strong>${Number(item.cantidad).toLocaleString('es-AR')}</strong>${medranoAvailabilityHtml(category.key,item.id,item.cantidad,item.unidad)}</td><td>${escapeHtml(item.unidad)}</td>${category.key!=='flores'?`<td><div class="counter-item-actions"><button type="button" class="secondary compact-button" data-edit-lab="${escapeHtml(item.id)}">Editar</button><button type="button" class="danger compact-button" data-remove-lab="${escapeHtml(item.id)}">Sacar</button></div></td>`:''}</tr>`).join(''):`<tr data-empty-row="1"><td colspan="${category.key==='flores'?4:5}">No hay productos disponibles.</td></tr>`}</tbody>`}</table></div></section>${medranoDailyHistory('laboratorio',category.key,'today')}`;
  if(category.key==='aceites'){
    const table=app.querySelector('.stock-table'),head=table?.tHead?.rows?.[0],body=table?.tBodies?.[0];
    if(head){const th=document.createElement('th');th.dataset.sortType='text';th.textContent='Ratio';head.insertBefore(th,head.cells[2]);head.cells[5].textContent='Stock físico / reservado / disponible'}
    [...(body?.rows||[])].forEach((row,index)=>{
      if(row.dataset.emptyRow){row.cells[0].colSpan=7;return}
      const item=items[index],td=document.createElement('td');td.textContent=medranoCannabinoidRatio(item);row.insertBefore(td,row.cells[2]);
      if(!item?.es_aceite_base)row.cells[0].textContent=formatMeasurementText(item?.nombre||'Aceite final');
      row.cells[5].innerHTML=`<strong>${Number(item?.cantidad||0).toLocaleString('es-AR')} ${escapeHtml(item?.unidad||'ml')}</strong>${medranoAvailabilityHtml(category.key,item.id,item.cantidad,item.unidad||'ml')}`;
    });
  }
  if(category.key==='insumos'){
    [...(app.querySelector('.stock-table')?.tBodies?.[0]?.rows||[])].forEach((row,index)=>{
      if(!row.dataset.emptyRow&&items[index]?.tipo_insumo==='envase')row.cells[0].textContent=labStockItemLabel(items[index]);
    });
  }
  const balanceHeader=[...(app.querySelector('.stock-table')?.tHead?.rows?.[0]?.cells||[])].find(cell=>cell.textContent.trim()==='Disponible');
  if(balanceHeader)balanceHeader.textContent='Stock físico / reservado / disponible';
  bindFormulaInventory(items,category.key);
  bindModuleNav();bindStockTableTools(app);bindMedranoStockHistoryButtons();
  $('medrano-laboratory-back').onclick=()=>{state.medranoView='stock-laboratorio';render()};
  const purchase=$('lab-purchase');if(purchase)purchase.onclick=()=>openSupplyPurchase(items);
  const add=$('lab-add-item');if(add)add.onclick=()=>openLabItemDialog();
  app.querySelectorAll('[data-edit-lab]').forEach(b=>b.onclick=()=>openLabItemDialog(items.find(i=>String(i.id)===b.dataset.editLab)));
  app.querySelectorAll('[data-remove-lab]').forEach(b=>b.onclick=async()=>{const item=items.find(i=>String(i.id)===b.dataset.removeLab);if(!item||!confirm(`¿Sacar “${item.nombre}” de la lista? Se conservará su historial.`))return;b.disabled=true;try{await saveLabItem(item,false)}catch(e){alert(e.message)}finally{b.disabled=false}});
  app.querySelectorAll('[data-receive-lab]').forEach(b=>b.onclick=async()=>{const transfer=pending.find(t=>String(t.id)===b.dataset.receiveLab);const entry=prompt(`Gramos recibidos del lote ${transfer.codigo_lote} (enviados: ${formatGrams(transfer.gramos)}).`);if(entry===null)return;const grams=Number(entry.trim().replace(',','.'));if(!entry.trim()||!Number.isFinite(grams)||grams<0||grams>Number(transfer.gramos)){alert('Revisá el peso recibido.');return}if(!confirm(`¿Registrar ${formatGrams(grams)} recibidos de ${formatGrams(transfer.gramos)} enviados?`))return;b.disabled=true;try{const q=await db.rpc('recibir_flores_laboratorio_v94',{p_traslado_id:transfer.id,p_recibido:grams});if(q.error)throw q.error;await refreshMedranoModules('inventory')}catch(e){alert(e.message)}finally{b.disabled=false}});
}

function renderMedranoCounterStock(medranoNav,bindModuleNav){
  const items=(state.medranoCounterItems||[]).filter(item=>item.activo!==false).sort((a,b)=>String(a.nombre||'').localeCompare(String(b.nombre||''),'es',{sensitivity:'base'}));
  $('screen-title').textContent='Stock Mostrador';
  app.innerHTML=`${medranoNav}<section class="panel stock-page-head"><div><button id="medrano-counter-back" class="secondary compact-button" type="button">← Dispensario</button><h2>Mostrador</h2><p class="muted">Productos y accesorios disponibles para la venta.</p></div><div class="dispensary-head-actions">${medranoStockHistoryButton('dispensario','mostrador')}${canManageMedrano()?'<button id="medrano-counter-add" class="primary compact-button" type="button">+ Agregar producto</button>':''}</div></section>
  <section class="panel stock-detail-panel" data-stock-table-tools>${stockTableToolbar('Buscar producto...')}<div class="stock-table-wrap"><table class="stock-table"><thead><tr><th data-sort-type="text">Producto</th><th data-sort-type="number">Cantidad</th>${canManageMedrano()?'<th>Acciones</th>':''}</tr></thead><tbody>${items.length?items.map(item=>`<tr><td><strong>${escapeHtml(item.nombre)}</strong></td><td data-sort-value="${Number(item.cantidad)||0}">${canManageMedrano()?`<input class="text-input counter-quantity-input" type="number" min="0" step="1" inputmode="numeric" value="${Number(item.cantidad)||0}" data-counter-quantity="${escapeHtml(item.id)}" aria-label="Cantidad de ${escapeHtml(item.nombre)}">`:`<strong>${Number(item.cantidad)||0}</strong>`}${medranoAvailabilityHtml('mostrador',item.id,item.cantidad,'unidades')}</td>${canManageMedrano()?`<td><div class="counter-item-actions"><button class="secondary compact-button" type="button" data-save-counter="${escapeHtml(item.id)}">Guardar</button><button class="danger compact-button" type="button" data-remove-counter="${escapeHtml(item.id)}">Sacar</button></div></td>`:''}</tr>`).join(''):`<tr data-empty-row="1"><td colspan="${canManageMedrano()?3:2}">Todavía no hay productos en Mostrador.</td></tr>`}</tbody></table></div></section>`;
  const counterBalanceHeader=app.querySelector('.stock-table thead th:nth-child(2)');
  if(counterBalanceHeader)counterBalanceHeader.textContent='Stock físico / reservado / disponible';
  bindModuleNav();
  bindStockTableTools(app);
  $('medrano-counter-back').onclick=()=>{state.medranoDispensarioSection=null;render()};
  app.insertAdjacentHTML('beforeend',medranoDailyHistory('dispensario','mostrador','today'));bindMedranoStockHistoryButtons();
  const add=$('medrano-counter-add');if(add)add.onclick=openMedranoCounterDialog;
  app.querySelectorAll('[data-save-counter]').forEach(button=>button.onclick=async()=>{
    const input=app.querySelector(`[data-counter-quantity="${button.dataset.saveCounter}"]`);
    button.disabled=true;
    try{await saveMedranoCounterQuantity(button.dataset.saveCounter,input?.value)}catch(e){console.error(e);alert(e.message||'No se pudo actualizar la cantidad.')}finally{button.disabled=false}
  });
  app.querySelectorAll('[data-remove-counter]').forEach(button=>button.onclick=async()=>{
    const item=items.find(row=>String(row.id)===String(button.dataset.removeCounter));
    if(!item||!confirm(`¿Sacar “${item.nombre}” de la lista de Mostrador?`))return;
    button.disabled=true;
    try{await removeMedranoCounterItem(item.id)}catch(e){console.error(e);alert(e.message||'No se pudo sacar el producto.')}finally{button.disabled=false}
  });
}

function openMedranoCounterDialog(){
  if(!canManageMedrano())return;
  const available=state.medranoProductCatalog.filter(product=>product.categoria==='mostrador'&&product.activo!==false&&!state.medranoCounterItems.some(item=>item.activo!==false&&String(item.catalogo_producto_id)===String(product.id)));
  $('medrano-counter-product').innerHTML='<option value="">Seleccionar producto del catálogo</option>'+available.map(product=>`<option value="${escapeHtml(product.id)}">${escapeHtml(formatMeasurementText(product.nombre))}</option>`).join('');
  $('medrano-counter-quantity').value='0';
  $('medrano-counter-dialog').showModal();
  setTimeout(()=>$('medrano-counter-product').focus(),0);
}
async function saveMedranoCounterItem(){
  if(!canManageMedrano())throw new Error('No tenés permiso para modificar el Mostrador.');
  const catalogId=$('medrano-counter-product').value;
  const cantidad=Number($('medrano-counter-quantity').value);
  if(!catalogId)throw new Error('Seleccioná un producto de la Lista de precios.');
  if(!Number.isInteger(cantidad)||cantidad<0)throw new Error('Ingresá una cantidad válida, sin decimales.');
  const q=await db.rpc('guardar_stock_mostrador_catalogo',{p_catalogo_producto_id:catalogId,p_cantidad:cantidad});
  if(q.error)throw q.error;
  closeDialog('medrano-counter-dialog');
  await refreshMedranoModules('inventory');
}
async function saveMedranoCounterQuantity(id,value){
  if(!canManageMedrano())throw new Error('No tenés permiso para modificar el Mostrador.');
  const cantidad=Number(value);
  if(!Number.isInteger(cantidad)||cantidad<0)throw new Error('Ingresá una cantidad válida, sin decimales.');
  const item=state.medranoCounterItems.find(row=>String(row.id)===String(id));
  if(!item)throw new Error('No se encontró el producto.');
  if(cantidad===Number(item.cantidad))return;
  const motivo=prompt(`Motivo de la corrección de “${item.nombre}” (${Number(item.cantidad)} → ${cantidad} unidades):`,'');
  if(motivo===null)return;
  if(motivo.trim().length<5)throw new Error('Explicá el motivo de la corrección.');
  const q=await db.rpc('corregir_stock_medrano',{p_sector:'dispensario',p_categoria:'mostrador',p_stock_id:id,p_cantidad:cantidad,p_motivo:motivo.trim()});
  if(q.error)throw q.error;
  await refreshMedranoModules('inventory');
}
async function removeMedranoCounterItem(id){
  if(!canManageMedrano())throw new Error('No tenés permiso para modificar el Mostrador.');
  const item=state.medranoCounterItems.find(row=>String(row.id)===String(id));
  if(!item)throw new Error('No se encontró el producto.');
  const motivo=prompt(`Motivo para sacar “${item.nombre}” de la lista:`,'');
  if(motivo===null)return;
  if(motivo.trim().length<5)throw new Error('Explicá el motivo del retiro.');
  const q=await db.rpc('retirar_stock_mostrador',{p_stock_id:id,p_motivo:motivo.trim()});
  if(q.error)throw q.error;
  await refreshMedranoModules('inventory');
}

function renderMedranoDispensarioStock(medranoNav,bindModuleNav){
  const rooms=['Flora 1','Flora 2','Flora 3'];
  const lots=state.medranoDispensarioLots||[];
  const total=medranoDispensarioTotal(lots);
  const freeTotal=total-lots.reduce((sum,lot)=>sum+medranoTotalReserved('flores',lot.id),0);
  $('screen-title').textContent='Stock Dispensario';
  if(!state.medranoDispensarioSection){
    app.innerHTML=`${medranoNav}<section class="panel medrano-stock-home medrano-module-panel"><div class="medrano-section-head"><button id="medrano-stock-list-back" class="secondary compact-button" type="button">← Stock Medrano</button><div><h2>Dispensario</h2><p class="muted">Elegí el sector de stock que querés consultar.</p></div>${medranoStockHistoryButton('dispensario')}</div><div class="medrano-stock-grid"><button class="medrano-stock-card" data-dispensario-section="flores" type="button"><strong>Flores</strong><span>Stock actual por lote y sala</span></button><button class="medrano-stock-card" data-dispensario-section="mostrador" type="button"><strong>Mostrador</strong><span>Productos y accesorios para la venta</span></button></div></section>`;
    bindModuleNav();bindMedranoStockHistoryButtons();
    $('medrano-stock-list-back').onclick=()=>{state.medranoView='stock';render()};
    app.querySelectorAll('[data-dispensario-section]').forEach(button=>button.onclick=()=>{state.medranoDispensarioSection=button.dataset.dispensarioSection;render()});
    return;
  }
  if(state.medranoDispensarioSection==='mostrador'){
    renderMedranoCounterStock(medranoNav,bindModuleNav);
    return;
  }
  if(!state.medranoDispensarioRoom){
    const detailRows=[...lots].sort((a,b)=>String(b.fecha_ingreso||'').localeCompare(String(a.fecha_ingreso||''))||String(a.codigo_lote||'').localeCompare(String(b.codigo_lote||'')));
    const pendingTransfers=(state.stockTransfers||[]).filter(t=>t.estado==='en_viaje');
    const pendingHtml=pendingTransfers.length?`<section class="panel transfer-panel"><div class="stock-section-head"><div><h3>Recepciones pendientes</h3><p class="muted">Estos envíos salieron de Palestina pero todavía no forman parte del stock de Medrano.</p></div><span class="transfer-badge en-viaje">${pendingTransfers.length} pendiente${pendingTransfers.length===1?'':'s'}</span></div><div class="transfer-list">${pendingTransfers.map(t=>{const its=transferItems(t.id);return `<div class="transfer-card"><div class="transfer-card-head"><div><strong>${escapeHtml(t.sala_origen||'Palestina')} · Ciclo ${escapeHtml(String(t.ciclo_numero??'—'))}</strong><span>${t.fecha_envio?parse(t.fecha_envio).toLocaleDateString('es-AR'):'—'} · ${formatGrams(transferSentTotal(t))}</span></div>${canManageMedrano()?`<button type="button" class="primary compact-button" data-confirm-transfer="${t.id}">Confirmar recepción</button>`:''}</div><div class="transfer-items-mini">${its.map(i=>`<span><strong>${escapeHtml(i.numero_lote||'—')}</strong> · ${escapeHtml(i.nombre_historico||'')} · ${formatGrams(i.gramos_enviados)}</span>`).join('')}</div></div>`}).join('')}</div></section>`:'';
    app.innerHTML=`${medranoNav}<section class="panel stock-page-head"><div><button id="medrano-stock-list-back" class="secondary compact-button" type="button">← Stock Medrano</button><h2>Dispensario</h2><p class="muted">Stock general disponible en Medrano.</p></div>${medranoStockHistoryButton('dispensario','flores')}</section>
    ${pendingHtml}
    <section class="stock-room-selector">${rooms.map(room=>{const roomLots=lots.filter(l=>l.sala===room);const roomTotal=medranoDispensarioTotal(roomLots);return `<button class="panel stock-room-button" data-medrano-dispensario-room="${room}"><span>${room}</span><strong>${formatGrams(roomTotal)}</strong><small>${roomLots.length} lote${roomLots.length===1?'':'s'} · Disponible: ${formatGrams(roomTotal-roomLots.reduce((sum,lot)=>sum+medranoTotalReserved('flores',lot.id),0))}</small></button>`}).join('')}</section>
    <button id="medrano-current-toggle" class="panel stock-current-summary stock-current-toggle" type="button" aria-expanded="${state.medranoDispensarioExpanded?'true':'false'}" aria-controls="medrano-current-detail"><span>Stock general Medrano</span><strong>${formatGrams(total)}</strong><small>${lots.length} lote${lots.length===1?'':'s'} cargado${lots.length===1?'':'s'} · Libre: ${formatGrams(freeTotal)} · ${state.medranoDispensarioExpanded?'Ocultar detalle':'Ver detalle'}</small><span class="stock-toggle-icon" aria-hidden="true">${state.medranoDispensarioExpanded?'▲':'▼'}</span></button>
    <section id="medrano-current-detail" class="panel stock-overview-panel ${state.medranoDispensarioExpanded?'':'stock-overview-collapsed'}" data-stock-table-tools>${stockTableToolbar('Buscar por lote, genética, fecha, tamaño o peso...')}<div class="stock-table-wrap"><table class="stock-table"><thead><tr><th data-sort-type="text">Lote</th><th data-sort-type="text">Genética</th><th data-sort-type="date">Fecha</th><th data-sort-type="number">Stock inicial</th><th data-sort-type="number">Stock actual</th><th data-sort-type="text">Tamaño</th></tr></thead><tbody>${detailRows.length?detailRows.map(l=>`<tr><td><strong>${escapeHtml(l.codigo_lote)}</strong></td><td>${escapeHtml(medranoLotGeneticName(l))}</td><td data-sort-value="${escapeHtml(stockLotDateValue(l))}">${stockLotDateHtml(l)}</td><td data-sort-value="${Number(l.gramos_inicial)||0}">${formatGrams(Number(l.gramos_inicial)||0)}</td><td data-sort-value="${Number(l.gramos_actual)||0}"><strong>${formatGrams(Number(l.gramos_actual)||0)}</strong>${medranoAvailabilityHtml('flores',l.id,l.gramos_actual,'g')}</td><td>${stockLotSizeHtml('medrano',l.id,l.tamano,canManageMedrano())}</td></tr>`).join(''):'<tr data-empty-row="1"><td colspan="6">No hay lotes cargados todavía.</td></tr>'}</tbody></table></div></section>
    <section class="panel stock-detail-panel"><div class="stock-section-head"><div><h3>Registro de movimientos</h3><p class="muted">Traslados recibidos desde Palestina, agrupados por día.</p></div></div>${renderMedranoMovementDays()}</section>`;
    bindModuleNav();
    bindStockTableTools(app);
    bindStockLotSizes(app);
    $('medrano-stock-list-back').textContent='← Dispensario';
    const labPending=state.medranoLabTransfers.filter(t=>t.estado==='en_viaje');
    app.insertAdjacentHTML('beforeend',`${labPending.length?`<section class="panel stock-detail-panel"><h3>En viaje a Laboratorio</h3>${labPending.map(t=>`<p><strong>${escapeHtml(t.codigo_lote)}</strong> · ${escapeHtml(t.nombre)} · ${formatGrams(t.gramos)}</p>`).join('')}</section>`:''}${medranoDailyHistory('dispensario','flores','today')}`);
    bindMedranoStockHistoryButtons();
    $('medrano-stock-list-back').onclick=()=>{state.medranoDispensarioSection=null;render()};
    $('medrano-current-toggle').onclick=()=>{state.medranoDispensarioExpanded=!state.medranoDispensarioExpanded;render()};
    app.querySelectorAll('[data-medrano-dispensario-room]').forEach(b=>b.onclick=()=>{state.medranoDispensarioRoom=b.dataset.medranoDispensarioRoom;render()});
    app.querySelectorAll('[data-confirm-transfer]').forEach(b=>b.onclick=()=>openMedranoReceptionDialog(b.dataset.confirmTransfer));
    return;
  }
  const room=state.medranoDispensarioRoom;
  const roomLots=lots.filter(l=>l.sala===room).sort((a,b)=>String(b.fecha_ingreso||'').localeCompare(String(a.fecha_ingreso||'')));
  const roomTotal=medranoDispensarioTotal(roomLots);
  app.innerHTML=`${medranoNav}<section class="panel stock-page-head"><div><button id="medrano-dispensario-back" class="secondary compact-button" type="button">← Stock general</button><h2>${escapeHtml(room)}</h2><p class="muted">Lotes ingresados al Dispensario de Medrano.</p></div><div class="dispensary-head-actions">${medranoStockHistoryButton('dispensario','flores')}${canManageMedrano()?'<button id="medrano-add-lot" class="primary compact-button" type="button">+ Ingresar lote</button>':''}</div></section>
  <section class="stock-kpis"><div class="panel"><span>Stock actual</span><strong>${formatGrams(roomTotal)}</strong></div><div class="panel"><span>Lotes</span><strong>${roomLots.length}</strong></div></section>
  <section class="panel stock-detail-panel" data-stock-table-tools><h3>Lotes de cosecha</h3>${stockTableToolbar('Buscar por lote, genética, fecha, tamaño o peso...')}<div class="stock-table-wrap"><table class="stock-table"><thead><tr><th data-sort-type="text">Lote</th><th data-sort-type="text">Genética</th><th data-sort-type="date">Fecha</th><th data-sort-type="number">Stock inicial</th><th data-sort-type="number">Stock actual</th><th data-sort-type="text">Tamaño</th></tr></thead><tbody>${roomLots.length?roomLots.map(l=>`<tr><td><strong>${escapeHtml(l.codigo_lote)}</strong></td><td>${escapeHtml(medranoLotGeneticName(l))}</td><td data-sort-value="${escapeHtml(stockLotDateValue(l))}">${stockLotDateHtml(l)}</td><td data-sort-value="${Number(l.gramos_inicial)||0}">${formatGrams(Number(l.gramos_inicial)||0)}</td><td data-sort-value="${Number(l.gramos_actual)||0}"><strong>${formatGrams(Number(l.gramos_actual)||0)}</strong>${medranoAvailabilityHtml('flores',l.id,l.gramos_actual,'g')}</td><td>${stockLotSizeHtml('medrano',l.id,l.tamano,canManageMedrano())}</td></tr>`).join(''):'<tr data-empty-row="1"><td colspan="6">Todavía no hay lotes cargados para esta sala.</td></tr>'}</tbody></table></div></section>`;
  bindModuleNav();
  bindStockTableTools(app);
  bindStockLotSizes(app);
  $('medrano-dispensario-back').onclick=()=>{state.medranoDispensarioRoom=null;render()};
  const addLot=$('medrano-add-lot');if(addLot)addLot.onclick=()=>openMedranoLotDialog(room);
  app.insertAdjacentHTML('beforeend',medranoDailyHistory('dispensario','flores','today'));bindMedranoStockHistoryButtons();
}

function medranoPatientDate(value){return value?parse(value).toLocaleDateString('es-AR'):'—'}
function openMedranoPatientDialog(patient=null){
  if(!canManageMedrano())return;
  state.editMedranoPatient=patient||null;
  $('medrano-patient-dialog-title').textContent=patient?'Editar paciente':'Nuevo paciente';
  $('medrano-patient-member').value=patient?.numero_socio||'';
  $('medrano-patient-name').value=patient?.nombre||'';
  $('medrano-patient-lastname').value=patient?.apellido||'';
  $('medrano-patient-dni').value=patient?.dni||'';
  $('medrano-patient-phone').value=patient?.telefono||'';
  $('medrano-patient-address').value=patient?.domicilio||'';
  $('medrano-patient-link-code').value=patient?.codigo_vinculacion||'';
  $('medrano-patient-entry-date').value=patient?.fecha_ingreso||ymd(today());
  $('medrano-patient-sex').value=patient?.sexo||'';
  $('medrano-patient-referred').value=patient?.referido||'';
  $('medrano-patient-reprocann-expiry').value=patient?.fecha_vencimiento_reprocann||'';
  $('medrano-patient-dialog').showModal();
}
async function saveMedranoPatient(){
  if(!canManageMedrano())throw new Error('No tenés permiso para modificar pacientes.');
  const payload={
    numero_socio:$('medrano-patient-member').value.trim(),
    nombre:$('medrano-patient-name').value.trim(),
    apellido:$('medrano-patient-lastname').value.trim(),
    dni:$('medrano-patient-dni').value.trim(),
    telefono:$('medrano-patient-phone').value.trim()||null,
    domicilio:$('medrano-patient-address').value.trim()||null,
    codigo_vinculacion:$('medrano-patient-link-code').value.trim()||null,
    fecha_ingreso:$('medrano-patient-entry-date').value||null,
    sexo:$('medrano-patient-sex').value||null,
    referido:$('medrano-patient-referred').value.trim()||null,
    fecha_vencimiento_reprocann:$('medrano-patient-reprocann-expiry').value||null,
    updated_at:new Date().toISOString()
  };
  if(!payload.numero_socio||!payload.nombre||!payload.apellido||!payload.dni)throw new Error('Completá Número de socio, Nombre, Apellido y DNI.');
  let q;
  if(state.editMedranoPatient?.id)q=await db.from('medrano_pacientes').update(payload).eq('id',state.editMedranoPatient.id);
  else{payload.creado_por=state.session.user.id;q=await db.from('medrano_pacientes').insert(payload);}
  if(q.error)throw q.error;
  state.editMedranoPatient=null;
  closeDialog('medrano-patient-dialog');
  await refreshMedranoModules('patients');
}
function renderMedranoPatients(medranoNav,bindModuleNav){
  $('screen-title').textContent='Pacientes';
  const rows=state.medranoPatients||[];
  app.innerHTML=`${medranoNav}
  <section class="panel stock-page-head"><div><button id="medrano-patients-back" class="secondary compact-button" type="button">← Administración</button><h2>Pacientes</h2><p class="muted">Registro general de pacientes de Medrano.</p></div><div class="patient-page-actions"><button id="medrano-open-patient-history" class="secondary compact-button" type="button">Historial de pacientes</button>${canManageMedrano()?'<button id="medrano-add-patient" class="primary compact-button" type="button">+ Nuevo paciente</button>':''}</div></section>
  <section class="panel stock-detail-panel medrano-patients-panel" data-stock-table-tools>
    <div class="stock-section-head"><div><h3>Registro de pacientes</h3><p class="muted">${rows.length} paciente${rows.length===1?'':'s'} registrado${rows.length===1?'':'s'}</p></div></div>
    ${stockTableToolbar('Buscar por socio, nombre, apellido, DNI, teléfono, domicilio, código, sexo, referido o fecha...')}
    <div class="stock-table-wrap medrano-patients-table-wrap"><table class="stock-table medrano-patients-table">
      <thead><tr><th data-sort-type="text">Nº socio</th><th data-sort-type="text">Nombre</th><th data-sort-type="text">Apellido</th><th data-sort-type="number">Saldo Tokens</th><th data-sort-type="text">DNI</th><th data-sort-type="text">Teléfono</th><th data-sort-type="text">Domicilio</th><th data-sort-type="text">Código de vinculación</th><th data-sort-type="date">Fecha de ingreso</th><th data-sort-type="text">Sexo</th><th data-sort-type="text">Referido</th><th data-sort-type="date">Vencimiento Reprocann</th>${canManageMedrano()?'<th>Acción</th>':''}</tr></thead>
      <tbody>${rows.length?rows.map(p=>`<tr><td><strong>${escapeHtml(p.numero_socio||'')}</strong></td><td>${escapeHtml(p.nombre||'')}</td><td>${escapeHtml(p.apellido||'')}</td><td data-sort-value="${Number(p.saldo_tokens)||0}"><strong>${formatTokens(p.saldo_tokens)}</strong></td><td>${escapeHtml(p.dni||'')}</td><td>${escapeHtml(p.telefono||'—')}</td><td>${escapeHtml(p.domicilio||'—')}</td><td>${escapeHtml(p.codigo_vinculacion||'—')}</td><td data-sort-value="${escapeHtml(p.fecha_ingreso||'')}">${medranoPatientDate(p.fecha_ingreso)}</td><td>${escapeHtml(p.sexo||'—')}</td><td>${escapeHtml(p.referido||'—')}</td><td data-sort-value="${escapeHtml(p.fecha_vencimiento_reprocann||'')}">${medranoPatientDate(p.fecha_vencimiento_reprocann)}</td>${canManageMedrano()?`<td><button type="button" class="secondary compact-button" data-edit-medrano-patient="${p.id}">Editar</button></td>`:''}</tr>`).join(''):`<tr data-empty-row="1"><td colspan="${canManageMedrano()?13:12}">Todavía no hay pacientes registrados.</td></tr>`}</tbody>
    </table></div>
  </section>`;
  bindModuleNav(); bindStockTableTools(app);
  $('medrano-patients-back').onclick=()=>{state.medranoView='administracion';render()};
  $('medrano-open-patient-history').onclick=()=>{state.medranoPatientHistoryId=null;openMedranoDataView('administracion-pacientes-historial')};
  const add=$('medrano-add-patient');if(add)add.onclick=()=>openMedranoPatientDialog();
  app.querySelectorAll('[data-edit-medrano-patient]').forEach(b=>b.onclick=()=>{const p=(state.medranoPatients||[]).find(x=>String(x.id)===String(b.dataset.editMedranoPatient));if(p)openMedranoPatientDialog(p)});
}


const medranoOrderCategories={flores:'Flores',resina:'Resina',aceites:'Aceites',cremas:'Cremas y otros preparados',capsulas:'Cápsulas',mostrador:'Mostrador'};
const medranoLabOrderTypes=new Set(['resina','aceites','cremas','capsulas']);
function medranoLabOrderView(order,items){
  const labItems=items.filter(item=>item.comanda_id===order.id&&medranoLabOrderTypes.has(item.tipo));
  return labItems.length?{...order,items:labItems}:null;
}
function medranoOrderItemTrace(item){
  if(!item||item.tipo==='mostrador')return '';
  let genetic=item.genetica_nombre||'',lot=item.numero_lote||'';
  if(typeof state!=='undefined'&&(!genetic||!lot)){
    if(item.tipo==='flores'){
      const stock=(state.medranoDispensarioLots||[]).find(row=>String(row.id)===String(item.origen_id));
      if(stock){genetic=genetic||state.geneticas.find(g=>String(g.id)===String(stock.genetica_id))?.nombre||stock.nombre_historico||'';lot=lot||stock.codigo_lote||''}
    }else if(medranoLabOrderTypes.has(item.tipo)){
      const stock=(state.medranoLabItems||[]).find(row=>String(row.id)===String(item.origen_id));
      if(stock){const stockGenetic=medranoLabGeneticName(stock);genetic=genetic||(stockGenetic==='—'?'':stockGenetic);lot=lot||stock.lote||''}
    }
  }
  return [genetic?`Genética: ${genetic}`:'',lot?`Lote: ${lot}`:''].filter(Boolean).join(' · ');
}
function medranoLabOrders(orders,items){
  return orders.map(order=>medranoLabOrderView(order,items)).filter(Boolean);
}
const medranoPreparationLabels={pendiente:'Pendiente de preparación',en_proceso:'En preparación',listo:'Listo para entregar'};
function medranoPreparationState(item){return item?.pedido_laboratorio?item.preparacion_estado||'en_proceso':null}
function medranoPreparationBadge(item){
  const status=medranoPreparationState(item);
  return status?`<span class="preparation-badge preparation-${status}">${escapeHtml(medranoPreparationLabels[status]||status)}</span>`:'—';
}
function medranoOrderLabReady(order){return !order?.multiple||(order.items||[]).filter(item=>item.pedido_laboratorio).every(item=>medranoPreparationState(item)==='listo')}
function medranoOrderHasPhysicalStock(order){return !order?.multiple||(order.items||[]).every(item=>Boolean(item.origen_id))}
function medranoCustomOilRecipe(item){
  if(!item?.pedido_laboratorio)return null;
  const recipe=item.receta&&typeof item.receta==='object'?item.receta:{};
  return {
    rosin_pct:recipe.rosin_pct,perfil:String(recipe.perfil||''),proporcion:String(recipe.proporcion||''),concentracion:Number(recipe.concentracion)||0,
    presentacion_ml:Number(recipe.presentacion_ml)||0,base:String(recipe.base||''),unidades:Number(item.cantidad)||0
  };
}
function medranoCustomOilRecipeText(item){
  const recipe=medranoCustomOilRecipe(item);if(!recipe)return '';
  return [recipe.perfil,recipe.rosin_pct==null?'':resinLabel(recipe.rosin_pct),recipe.proporcion?`Ratio ${recipe.proporcion}`:'',recipe.concentracion?`1:${recipe.concentracion}`:'',recipe.presentacion_ml?`${recipe.presentacion_ml} ml`:'',recipe.base?`Base ${recipe.base}`:''].filter(Boolean).join(' · ');
}
function medranoPreparationActions(item,order){
  if(!item?.pedido_laboratorio)return '—';
  if(typeof canManageMedrano!=='function'||!canManageMedrano()||order.estado!=='pendiente')return medranoPreparationBadge(item);
  if(!item.origen_id){
    const linked=item.preparacion_trabajo_id;
    return `<div class="preparation-actions">${medranoPreparationBadge(item)}${linked?'<span class="muted">Producción vinculada</span>':`<button type="button" class="primary compact-button" data-prepare-custom-oil="${escapeHtml(item.id)}">Preparar aceite</button>`}</div>`;
  }
  return medranoPreparationBadge(item);
}
function medranoLabOrderRows(orders){
  return `<div class="stock-table-wrap"><table class="stock-table medrano-orders-table"><thead><tr><th>Fecha</th><th>Producto</th><th>Tokens</th><th>Paciente</th><th>Preparación</th></tr></thead><tbody>${orders.length?orders.map(order=>`<tr><td>${order.fecha?parse(order.fecha).toLocaleDateString('es-AR'):'—'}</td><td>${order.items.map(item=>{const trace=medranoOrderItemTrace(item),recipe=medranoCustomOilRecipeText(item);return `<div class="lab-order-item"><strong>${escapeHtml(medranoOrderItemName(item))}</strong> · ${Number(item.cantidad).toLocaleString('es-AR')} ${escapeHtml(item.unidad)}${recipe?`<br><span class="custom-order-recipe">A pedido · ${escapeHtml(recipe)}</span>`:''}${trace?`<br><span class="muted">${escapeHtml(trace)}</span>`:''}</div>`}).join('')}</td><td>${Number(order.items.reduce((sum,item)=>sum+Number(item.tokens_total||0),0)).toLocaleString('es-AR',{maximumFractionDigits:2})} Tokens</td><td>${escapeHtml(order.paciente_nombre||'—')}</td><td>${order.items.map(item=>medranoPreparationActions(item,order)).join('')}</td></tr>`).join(''):'<tr><td colspan="5" class="muted">No hay comandas con productos de Laboratorio.</td></tr>'}</tbody></table></div>`;
}
function medranoMultiOrderView(order){
  const items=state.medranoMultiItems.filter(item=>item.comanda_id===order.id);
  return {...order,multiple:true,items,producto:'Comanda',cantidad:null,nombre_paciente:order.paciente_nombre,
    dispensada_at:order.dispensada_at,dispensada_fecha:medranoJobDay(order.dispensada_at),dispensada_por_nombre:state.perfiles.find(p=>p.id===order.dispensada_por)?.nombre||'—',
    eliminada_at:order.eliminada_at,eliminada_por_nombre:state.perfiles.find(p=>p.id===order.eliminada_por)?.nombre||'—',
    motivo_eliminacion:order.motivo_eliminacion,requiere_cierre:true};
}
function medranoOrderItemName(item){
  if(item.tipo!=='flores')return typeof formatMeasurementText==='function'?formatMeasurementText(item.nombre||'—'):String(item.nombre||'—');
  const lot=state.medranoDispensarioLots.find(x=>x.id===item.origen_id);
  return lot?state.geneticas.find(g=>String(g.id)===String(lot.genetica_id))?.nombre||lot.nombre_historico||item.nombre.split(' · ')[0]:String(item.nombre||'').split(' · ')[0];
}
function medranoOrderItemTable(order){
  return `<div class="stock-table-wrap"><table class="stock-table medrano-order-items-table"><thead><tr><th>Tipo</th><th>Producto / trazabilidad</th><th>Cantidad</th><th>Tokens</th><th>Preparación</th></tr></thead><tbody>${order.items.map(item=>{const trace=medranoOrderItemTrace(item),recipe=medranoCustomOilRecipeText(item);return `<tr><td>${escapeHtml(medranoOrderCategories[item.tipo]||item.tipo)}</td><td><strong>${escapeHtml(medranoOrderItemName(item))}</strong>${recipe?`<br><span class="custom-order-recipe">A pedido · ${escapeHtml(recipe)}</span>`:''}${trace?`<br><span class="muted">${escapeHtml(trace)}</span>`:''}</td><td>${Number(item.cantidad).toLocaleString('es-AR')} ${escapeHtml(item.unidad)}</td><td>${formatTokens(item.tokens_total)}</td><td>${medranoPreparationBadge(item)}</td></tr>`}).join('')}</tbody></table></div>`;
}
function medranoOrderProductCell(order){
  return order.multiple?`<details class="medrano-order-details"><summary>Ver productos</summary>${medranoOrderItemTable(order)}</details>`:`<strong>${escapeHtml(order.producto||'—')}</strong>`;
}
function medranoOrderQuantityCell(order){return order.multiple?'':escapeHtml(String(order.cantidad??''))}
function formatTokens(value){return `${Number(value||0).toLocaleString('es-AR',{maximumFractionDigits:2})} Tokens`}
function formatMoney(value){return Number(value||0).toLocaleString('es-AR',{style:'currency',currency:'ARS',maximumFractionDigits:2})}
function medranoOrderTokensCell(order){return order.multiple?formatTokens(order.tokens_total):'—'}
function medranoOrderPaidAt(order){
  if(order?.pago_estado==='historica')return 'Histórica · sin fecha registrada';
  return order?.pagada_at?new Date(order.pagada_at).toLocaleString('es-AR',{dateStyle:'short',timeStyle:'short',hourCycle:'h23',timeZone:'America/Argentina/Buenos_Aires'}):'—';
}
function medranoPatientName(patient){return `${patient?.nombre||''} ${patient?.apellido||''}`.trim()||'Paciente'}
function medranoAlphabeticalCompare(left,right){return String(left||'').localeCompare(String(right||''),'es-AR',{sensitivity:'base',numeric:true})}
function medranoSortedPatients(){return [...(state.medranoPatients||[])].sort((a,b)=>medranoAlphabeticalCompare(medranoPatientName(a),medranoPatientName(b)))}
function medranoPatientOrderStatus(order){
  if(order?.eliminada_at)return {key:'eliminada',label:'Eliminada'};
  if(order?.dispensada_at||order?.estado==='dispensada'||order?.requiere_cierre===false)return {key:'dispensada',label:'Dispensada'};
  if(order?.pago_estado==='pagada')return {key:'pagada',label:'Pagada · pendiente de entrega'};
  return {key:'pendiente',label:'Pendiente de pago'};
}
function medranoPatientOrderTimestamp(order){return order?.eliminada_at||order?.dispensada_at||order?.pagada_at||order?.updated_at||order?.created_at||(order?.fecha?`${order.fecha}T00:00:00`:'')}
function medranoPatientOrders(patientId){
  const seen=new Set();
  return [...(state.medranoOrders||[]),...(state.medranoDispensedOrders||[]),...(state.medranoDeletedOrders||[])]
    .filter(order=>String(order.paciente_id||'')===String(patientId||''))
    .filter(order=>{const key=`${order.multiple?'multi':'legacy'}:${order.id}`;if(seen.has(key))return false;seen.add(key);return true})
    .sort((a,b)=>String(medranoPatientOrderTimestamp(b)).localeCompare(String(medranoPatientOrderTimestamp(a))));
}
function medranoPatientOrderProducts(order){
  if(order.multiple)return medranoOrderItemTable(order);
  const quantity=order.cantidad!==null&&order.cantidad!==undefined&&order.cantidad!==''?`Cantidad: ${Number(order.cantidad).toLocaleString('es-AR',{maximumFractionDigits:2})}`:'Sin cantidad registrada';
  return `<div class="patient-history-legacy-product"><strong>${escapeHtml(order.producto||'Producto histórico')}</strong><span>${escapeHtml(quantity)}</span></div>`;
}
function medranoPatientOrderTokens(order){return order.tokens_total!==null&&order.tokens_total!==undefined?formatTokens(order.tokens_total):'Sin registro de Tokens'}
function medranoPatientOrderActor(userId){return state.perfiles.find(profile=>String(profile.id)===String(userId||''))?.nombre||'—'}
function medranoPatientOrderCard(order){
  const status=medranoPatientOrderStatus(order);
  const orderDate=order.fecha?parse(order.fecha).toLocaleDateString('es-AR'):'Sin fecha';
  const paid=order.pago_estado==='historica'?'Histórica · sin fecha registrada':order.pagada_at?medranoOrderPaidAt(order):'Pendiente';
  const delivered=order.dispensada_at?new Date(order.dispensada_at).toLocaleString('es-AR',{dateStyle:'short',timeStyle:'short',hourCycle:'h23',timeZone:'America/Argentina/Buenos_Aires'}):order.requiere_cierre===false?'Histórica · sin hora registrada':'Pendiente';
  const deliveredBy=order.dispensada_at?order.dispensada_por_nombre||medranoPatientOrderActor(order.dispensada_por):'—';
  return `<details class="patient-order-card">
    <summary><span><strong>${escapeHtml(orderDate)}</strong><small>${escapeHtml(medranoPatientOrderTokens(order))}</small></span><span class="patient-order-status patient-order-status-${status.key}">${escapeHtml(status.label)}</span></summary>
    <div class="patient-order-card-body">
      ${medranoPatientOrderProducts(order)}
      <dl class="patient-order-metadata">
        <div><dt>Pago</dt><dd>${escapeHtml(paid)}</dd></div>
        <div><dt>Medio</dt><dd>${escapeHtml(order.medio_pago||'—')}</dd></div>
        <div><dt>Entrega</dt><dd>${escapeHtml(delivered)}</dd></div>
        <div><dt>Entregada por</dt><dd>${escapeHtml(deliveredBy)}</dd></div>
        ${order.eliminada_at?`<div><dt>Eliminada el</dt><dd>${escapeHtml(new Date(order.eliminada_at).toLocaleString('es-AR',{dateStyle:'short',timeStyle:'short',hourCycle:'h23',timeZone:'America/Argentina/Buenos_Aires'}))}</dd></div><div><dt>Motivo</dt><dd>${escapeHtml(order.motivo_eliminacion||'Sin motivo registrado')}</dd></div>`:''}
      </dl>
    </div>
  </details>`;
}
function renderMedranoPatientHistory(medranoNav,bindModuleNav){
  $('screen-title').textContent='Historial de pacientes';
  const patient=(state.medranoPatients||[]).find(row=>String(row.id)===String(state.medranoPatientHistoryId||''));
  if(!patient){
    state.medranoPatientHistoryId=null;
    const patients=medranoSortedPatients();
    app.innerHTML=`${medranoNav}
      <section class="panel stock-page-head"><div><button id="medrano-patient-history-back" class="secondary compact-button" type="button">← Administración</button><h2>Historial de pacientes</h2><p class="muted">Buscá y seleccioná un paciente para consultar todos sus pedidos.</p></div></section>
      <section class="panel stock-detail-panel" data-stock-table-tools>
        <div class="stock-section-head"><div><h3>Seleccionar paciente</h3><p class="muted">${patients.length} paciente${patients.length===1?'':'s'} disponible${patients.length===1?'':'s'}</p></div></div>
        ${stockTableToolbar('Buscar por nombre, apellido, número de socio o DNI...')}
        <div class="stock-table-wrap"><table class="stock-table patient-history-picker"><thead><tr><th data-sort-type="text">Nº socio</th><th data-sort-type="text">Paciente</th><th data-sort-type="text">DNI</th><th></th></tr></thead><tbody>${patients.length?patients.map(row=>`<tr><td>${escapeHtml(row.numero_socio||'—')}</td><td><strong>${escapeHtml(medranoPatientName(row))}</strong></td><td>${escapeHtml(row.dni||'—')}</td><td><button class="secondary compact-button" type="button" data-patient-history-select="${escapeHtml(row.id)}">Ver historial</button></td></tr>`).join(''):'<tr data-empty-row="1"><td colspan="4">No hay pacientes registrados.</td></tr>'}</tbody></table></div>
      </section>`;
    bindModuleNav();bindStockTableTools(app);
    $('medrano-patient-history-back').onclick=()=>{state.medranoView='administracion';render()};
    app.querySelectorAll('[data-patient-history-select]').forEach(button=>button.onclick=()=>{state.medranoPatientHistoryId=button.dataset.patientHistorySelect;render()});
    return;
  }
  const orders=medranoPatientOrders(patient.id),dispensed=orders.filter(order=>medranoPatientOrderStatus(order).key==='dispensada').length;
  const tokens=orders.filter(order=>order.tokens_total!==null&&order.tokens_total!==undefined&&!order.eliminada_at).reduce((sum,order)=>sum+Number(order.tokens_total||0),0);
  app.innerHTML=`${medranoNav}
    <section class="panel stock-page-head"><div><button id="medrano-patient-history-change" class="secondary compact-button" type="button">← Cambiar paciente</button><h2>${escapeHtml(medranoPatientName(patient))}</h2><p class="muted">Socio ${escapeHtml(patient.numero_socio||'—')} · DNI ${escapeHtml(patient.dni||'—')} · Saldo ${escapeHtml(formatTokens(patient.saldo_tokens))}</p></div></section>
    <section class="patient-history-summary">
      <article class="panel"><span>Pedidos registrados</span><strong>${orders.length}</strong></article>
      <article class="panel"><span>Dispensados</span><strong>${dispensed}</strong></article>
      <article class="panel"><span>Tokens registrados</span><strong>${escapeHtml(formatTokens(tokens))}</strong></article>
    </section>
    <section class="panel stock-detail-panel"><div class="stock-section-head"><div><h3>Pedidos del paciente</h3><p class="muted">Del más reciente al más antiguo · incluye pendientes, dispensados y eliminados.</p></div></div><div class="patient-order-list">${orders.length?orders.map(medranoPatientOrderCard).join(''):'<div class="medrano-empty-stock"><strong>Sin pedidos</strong><p class="muted">Este paciente todavía no tiene comandas registradas.</p></div>'}</div></section>`;
  bindModuleNav();
  $('medrano-patient-history-change').onclick=()=>{state.medranoPatientHistoryId=null;render()};
}
function medranoReserved(tipo,id,excludeId=null){
  const pending=new Set((state.medranoMultiOrders||[]).filter(o=>o.estado==='pendiente'&&!o.eliminada_at&&o.id!==excludeId).map(o=>o.id));
  return (state.medranoMultiItems||[]).filter(i=>pending.has(i.comanda_id)&&i.tipo===tipo&&i.origen_id===id).reduce((sum,i)=>sum+Number(i.cantidad),0);
}
function medranoProductionReserved(id,excludeJob=null){
  const activeJobs=new Set((state.medranoLabJobs||[]).filter(job=>job.produccion_controlada&&['pendiente','en_proceso'].includes(job.estado)&&String(job.id)!==String(excludeJob)).map(job=>String(job.id)));
  return (state.medranoLabMaterials||[]).filter(material=>String(material.stock_id)===String(id)&&activeJobs.has(String(material.trabajo_id))).reduce((sum,material)=>sum+Number(material.cantidad||0),0);
}
function labMaterialBalance(item,excludeJob=state.editMedranoLabJob?.id){
  const orders=item.categoria==='flores'?0:medranoReserved(item.categoria,item.id);
  const reserved=orders+medranoProductionReserved(item.id,excludeJob);
  return {reserved,available:Number((Number(item.cantidad)-reserved).toFixed(9))};
}
function labMaterialLabel(item){
  const {reserved,available}=labMaterialBalance(item);
  const fmt=n=>n.toLocaleString('es-AR',{maximumFractionDigits:3})+' '+escapeHtml(item.unidad);
  return 'Disponible: '+fmt(Math.max(0,available))+(reserved?' · Reservado: '+fmt(reserved):'');
}
function validateLabMaterials(rows){
  for(const row of rows){
    const item=state.medranoLabItems.find(i=>i.id===row.id);
    if(!item||!item.activo)throw new Error('Revisá los materiales. Hay un lote que ya no está activo.');
    const {available}=labMaterialBalance(item);
    if(!Number.isFinite(available)||row.cantidad>available+1e-9)throw new Error(`Stock insuficiente de ${item.nombre} ${item.lote||''}. Disponible para este trabajo: ${Math.max(0,available).toLocaleString('es-AR')} ${item.unidad}.`);
  }
}
function medranoTotalReserved(tipo,id,excludeId=null){
  return medranoReserved(tipo,id,excludeId)+medranoProductionReserved(id);
}
function medranoOrderAvailability(tipo,product,excludeId=null){
  if(!product)return null;
  const reserved=medranoTotalReserved(tipo,product.id,excludeId);
  return {reserved,available:Number(product.qty)-reserved};
}
function medranoAvailabilityHtml(tipo,id,quantity,unit){
  const orderReserved=medranoReserved(tipo,id),productionReserved=medranoProductionReserved(id),reserved=orderReserved+productionReserved,available=Number(quantity)-reserved;
  const detail=[orderReserved?`${orderReserved.toLocaleString('es-AR',{maximumFractionDigits:3})} en comandas`:'',productionReserved?`${productionReserved.toLocaleString('es-AR',{maximumFractionDigits:3})} en producción`:''].filter(Boolean).join(' + ')||'sin reservas';
  return `<div class="stock-balance-detail"><span>Reservado: ${reserved.toLocaleString('es-AR',{maximumFractionDigits:3})} ${escapeHtml(unit)} · ${escapeHtml(detail)}</span><strong class="${available<0?'stock-balance-negative':''}">Disponible: ${available.toLocaleString('es-AR',{maximumFractionDigits:3})} ${escapeHtml(unit)}</strong></div>`;
}
function configureWholeUnitInput(input,unit,allowZero=false){
  if(!input)return;
  const whole=unit==='unidades';
  input.step=whole?'1':'0.01';
  input.min=whole?(allowZero?'0':'1'):(allowZero?'0':'0.01');
  input.inputMode=whole?'numeric':'decimal';
  input.title=whole?'Ingresá una cantidad entera':'';
}
function parseMedranoOilRecipeName(name){
  const parts=String(name||'').split('·').map(part=>part.trim()).filter(Boolean);
  if(parts.length<6||!/^aceite$/i.test(parts[0]))return null;
  const ratio=parts.find(part=>/^ratio\s+/i.test(part));
  const concentration=parts.find(part=>/^1\s*:\s*[0-9]+(?:[.,][0-9]+)?$/i.test(part));
  const presentation=parts.find(part=>/^[0-9]+(?:[.,][0-9]+)?\s*ml$/i.test(part));
  const profile=parts.find(part=>/^(?:THC|CBD|CBN)(?:-(?:THC|CBD|CBN))*$/i.test(part));
  const baseIndex=profile?parts.indexOf(profile)-1:-1;
  if(!ratio||!concentration||!presentation||!profile||baseIndex<1)return null;
  return {base:parts[baseIndex],perfil:profile.toUpperCase(),proporcion:ratio.replace(/^ratio\s+/i,'').replaceAll('-',':'),concentracion:Number(concentration.split(':')[1].replace(',','.')),presentacion_ml:Number(presentation.replace(/\s*ml$/i,'').replace(',','.'))};
}
function medranoOilPriceDimensions(name){
  const parts=String(name||'').split('·').map(part=>part.trim()).filter(Boolean);
  const concentration=[...parts].reverse().find(part=>/^1\s*:\s*[0-9]+(?:[.,][0-9]+)?$/i.test(part));
  const presentation=parts.find(part=>/^[0-9]+(?:[.,][0-9]+)?\s*ml$/i.test(part));
  if(!concentration||!presentation)return null;
  const denominator=Number(concentration.split(':')[1].replace(',','.'));
  return denominator>1?{concentracion:denominator,presentacion_ml:Number(presentation.replace(/\s*ml$/i,'').replace(',','.'))}:null;
}
function medranoOilPriceRules(){
  return (state.medranoProductCatalog||[]).filter(product=>product.activo!==false&&product.categoria==='aceites'&&product.unidad==='unidades'&&Number(product.tokens_por_unidad)>0).map(product=>{
    const dimensions=medranoOilPriceDimensions(product.nombre);
    return dimensions?{...dimensions,catalogId:product.id,tokens:Number(product.tokens_por_unidad),name:product.nombre}:null;
  }).filter(Boolean);
}
function medranoCustomOilCatalog(){
  return Math.max(resinRate('Rosin'),resinRate('Resina BHO'))>0?[{id:'custom:oil',name:'Aceite · Preparar a pedido',qty:null,unit:'unidades',tokens:0,custom:true}]:[];
}
function medranoCustomOilRecipeFromRow(row){
  const custom=row?.querySelector('[data-custom-oil-fields]');if(!custom||custom.hidden)return null;
  const share=row.querySelector('[data-rosin-share]').value;
  return {...(share===''?{}:{rosin_pct:Number(share)}),perfil:row.querySelector('[data-custom-oil-profile]').value,proporcion:row.querySelector('[data-custom-oil-ratio]').value.trim().replaceAll('-',':'),concentracion:Number(row.querySelector('[data-custom-oil-concentration]').value),presentacion_ml:Number(row.querySelector('[data-custom-oil-presentation]').value),base:row.querySelector('[data-custom-oil-base]').value};
}
function resinRate(name){
  const product=state.medranoProductCatalog.find(p=>p.categoria==='resina'&&p.nombre===name);
  return Number(product?.tokens_por_unidad)||0;
}
function resinLabel(share){
  if(share==null)return 'Origen sin identificar';
  const pct=Number(share);
  if(pct===100)return 'Rosin';
  if(pct===0)return 'BHO';
  return pct.toLocaleString('es-AR')+'% Rosin · '+(100-pct).toLocaleString('es-AR')+'% BHO';
}
function medranoCustomOilPrice(recipe){
  if(!recipe||!(recipe.concentracion>1)||!(recipe.presentacion_ml>0))return null;
  const rosin=resinRate('Rosin'),bho=resinRate('Resina BHO');
  if(recipe.rosin_pct==null&&rosin!==bho)return null;
  const pct=Number(recipe.rosin_pct??0);
  if(!Number.isFinite(pct)||pct<0||pct>100||(pct>0&&!rosin)||(pct<100&&!bho))return null;
  const resinGrams=recipe.presentacion_ml/recipe.concentracion;
  const tokens=Math.round((rosin*pct+bho*(100-pct))*resinGrams+1e-9)/100;
  return {tokens,resinGrams};
}
function medranoCustomOilRecipeValid(recipe){
  if(!recipe||!fullSpectrumProfiles.filter(profile=>profile!=='Otro').includes(recipe.perfil)||!recipe.base||recipe.concentracion<=1||recipe.presentacion_ml<=0)return false;
  const parts=recipe.perfil.split('-').length,ratios=recipe.proporcion.split(':').map(Number);
  return ratios.length===parts&&ratios.every(value=>Number.isFinite(value)&&value>0);
}
function medranoIsCarrierOil(stock){
  if(!stock?.activo||stock.categoria!=='insumos'||stock.tipo_insumo==='envase'||stock.unidad!=='ml')return false;
  const name=String(stock.nombre||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  if(/agua|vitamina|alcohol|glicerina|esencia|fragancia|extracto/.test(name))return false;
  return /aceite|coco|sesamo|oliva|almendra|jojoba|mct|uva|girasol|canola|palta|aguacate|argan/.test(name);
}
function syncMedranoCustomOilFields(row,resetRatio=false){
  const custom=row.querySelector('[data-custom-oil-fields]'),selected=row.querySelector('[data-order-product]').value==='custom:oil';
  custom.hidden=!selected;if(!selected)return;
  const profile=row.querySelector('[data-custom-oil-profile]').value,ratio=row.querySelector('[data-custom-oil-ratio]');
  if(resetRatio||!ratio.value)ratio.value=profile?profile.split('-').map(()=>1).join(':'):'';
  const concentration=row.querySelector('[data-custom-oil-concentration]'),presentation=row.querySelector('[data-custom-oil-presentation]');
  const rules=medranoOilPriceRules(),concentrations=[...new Set([5,10,20,30,...rules.map(rule=>rule.concentracion).filter(value=>value>1)])].sort((a,b)=>a-b);
  const selectedConcentration=Number(concentration.value)||concentrations[0]||0;
  concentration.innerHTML='<option value="">Seleccionar</option>'+concentrations.map(value=>`<option value="${value}">1:${value}</option>`).join('');
  concentration.value=String(selectedConcentration);
  const presentations=[...new Set([10,20,30,...rules.filter(rule=>rule.concentracion===Number(concentration.value)).map(rule=>rule.presentacion_ml)])].sort((a,b)=>a-b),selectedPresentation=Number(presentation.value)||presentations[0]||0;
  presentation.innerHTML='<option value="">Seleccionar</option>'+presentations.map(value=>`<option value="${value}">${value} ml</option>`).join('');
  presentation.value=presentations.includes(selectedPresentation)?String(selectedPresentation):String(presentations[0]||'');
}
function medranoCatalog(tipo,editing=null){
  const include=id=>editing?.items.some(i=>i.tipo===tipo&&i.origen_id===id);
  if(tipo==='flores')return state.medranoDispensarioLots.map(x=>{const genetic=state.geneticas.find(g=>String(g.id)===String(x.genetica_id));return{id:x.id,name:`${genetic?.nombre||medranoLotGeneticName(x)} · ${x.codigo_lote} · ${stockLotSizes[x.tamano]||'Sin tamaño'}`,qty:Number(x.gramos_actual),unit:'g',tokens:medranoFlowerTokenPrice(x.tamano)}});
  if(tipo==='mostrador')return state.medranoCounterItems.filter(x=>x.activo!==false||include(x.id)).map(x=>({id:x.id,name:x.nombre,qty:Number(x.cantidad),unit:'unidades',tokens:Number(x.tokens_por_unidad)||0}));
  const stocked=state.medranoLabItems.filter(x=>x.categoria===tipo&&(!x.es_aceite_base||include(x.id))&&(x.activo||include(x.id))).map(x=>{const genetic=medranoLabGeneticName(x),trace=[x.descripcion_v106&&x.descripcion_v106!==x.nombre?x.descripcion_v106:'',tipo==='aceites'?resinLabel(x.rosin_pct):'',tipo==='resina'?x.perfil_cannabinoide:'',tipo==='resina'&&x.proporcion_cannabinoides?'Ratio '+x.proporcion_cannabinoides.replaceAll('-',':'):'',genetic!=='—'?genetic:'',x.lote?`Lote ${x.lote}`:''].filter(Boolean).join(' · ');return{id:x.id,name:`${x.nombre}${trace?` · ${trace}`:''}`,qty:Number(x.cantidad),unit:x.unidad,tokens:tipo==='resina'?resinRate(x.nombre):Number(x.tokens_por_unidad)||0}});
  return tipo==='aceites'?[...stocked,...medranoCustomOilCatalog()]:stocked;
}
function updateMedranoMultiProduct(row){
  const tipo=row.querySelector('[data-order-type]').value,product=row.querySelector('[data-order-product]');
  const selected=product.value;
  const products=medranoCatalog(tipo,state.editMedranoMultiOrder);
  if(tipo==='flores')products.sort((a,b)=>medranoAlphabeticalCompare(a.name,b.name));
  product.innerHTML='<option value="">Seleccionar producto</option>'+products.map(p=>`<option value="${escapeHtml(p.id)}">${escapeHtml(p.name)}${p.custom?'':` · ${p.tokens>0?`${formatTokens(p.tokens)}/${escapeHtml(p.unit)}`:'sin valor'} · disponible ${Number(p.qty-medranoTotalReserved(tipo,p.id,state.editMedranoMultiOrder?.id)).toLocaleString('es-AR')} ${escapeHtml(p.unit)}`}</option>`).join('');
  if([...product.options].some(option=>option.value===selected))product.value=selected;
  syncMedranoCustomOilFields(row);
  updateMedranoMultiUnit(row);
}
function updateMedranoMultiUnit(row){
  const tipo=row.querySelector('[data-order-type]').value;
  const product=medranoCatalog(tipo,state.editMedranoMultiOrder).find(p=>p.id===row.querySelector('[data-order-product]').value);
  const input=row.querySelector('[data-order-quantity]'),quantity=Number(input.value)||0,recipe=product?.custom?medranoCustomOilRecipeFromRow(row):null,customPrice=product?.custom?medranoCustomOilPrice(recipe):null;
  const balance=product?.custom?null:medranoOrderAvailability(tipo,product,state.editMedranoMultiOrder?.id);
  const shortage=balance&&quantity>balance.available;
  const missing=shortage?quantity-balance.available:0;
  const status=product?product.custom?(customPrice?`unidades · ${formatTokens(customPrice.tokens*quantity)} · ${Number(customPrice.resinGrams*quantity).toLocaleString('es-AR',{maximumFractionDigits:3})} g de resina · Se prepara a pedido`:'Revisá % de Rosin y precios por gramo'):`${product.unit} · ${formatTokens(product.tokens*quantity)} · Disponible ${balance.available.toLocaleString('es-AR',{maximumFractionDigits:2})} ${product.unit}${shortage?` · Faltan ${missing.toLocaleString('es-AR',{maximumFractionDigits:2})} ${product.unit}`:''}`:'';
  const unit=row.querySelector('[data-order-unit]');unit.textContent=status;unit.classList.toggle('order-stock-warning',Boolean(shortage));
  configureWholeUnitInput(input,product?.unit||'',false);
  input.classList.toggle('input-error',Boolean(shortage));
  input.setAttribute('aria-invalid',shortage?'true':'false');
  if(shortage)input.title=`Faltan ${missing.toLocaleString('es-AR',{maximumFractionDigits:2})} ${product.unit} de stock disponible.`;
  updateMedranoMultiTotal();
}
function updateMedranoMultiTotal(){
  const total=[...$('medrano-multi-lines').querySelectorAll('.medrano-multi-line')].reduce((sum,row)=>{const p=medranoCatalog(row.querySelector('[data-order-type]').value,state.editMedranoMultiOrder).find(x=>x.id===row.querySelector('[data-order-product]').value),tokens=p?.custom?medranoCustomOilPrice(medranoCustomOilRecipeFromRow(row))?.tokens||0:p?.tokens||0;return sum+(Number(row.querySelector('[data-order-quantity]').value)||0)*tokens},0);
  $('medrano-multi-token-total').textContent=`Total: ${formatTokens(total)} · ${formatMoney(total*1000)}`;
}
function addMedranoMultiLine(item=null){
  const container=$('medrano-multi-lines'),row=document.createElement('div');row.className='medrano-multi-line';
  const oilBases=[...new Set((state.medranoLabItems||[]).filter(medranoIsCarrierOil).map(stock=>stock.nombre))].sort(medranoAlphabeticalCompare);
  row.innerHTML=`<label class="field-label">Tipo<select class="text-input" data-order-type>${Object.entries(medranoOrderCategories).map(([key,label])=>`<option value="${key}">${label}</option>`).join('')}</select></label><label class="field-label">Producto o genética<select class="text-input" data-order-product></select></label><div class="custom-oil-order-fields" data-custom-oil-fields hidden><label class="field-label">Perfil de cannabinoides<select class="text-input" data-custom-oil-profile><option value="">Seleccionar</option>${fullSpectrumProfiles.filter(profile=>profile!=='Otro').map(profile=>`<option value="${profile}">${profile}</option>`).join('')}</select></label><label class="field-label">Ratio de cannabinoides<input class="text-input" data-custom-oil-ratio maxlength="60" placeholder="Ej.: 1:1 o 1:2:1"></label><label class="field-label">Concentración del aceite<select class="text-input" data-custom-oil-concentration></select></label><label class="field-label">Presentación<select class="text-input" data-custom-oil-presentation></select></label><label class="field-label">% de Rosin (resto BHO)<input class="text-input" type="number" min="0" max="100" step="any" placeholder="100 Rosin · 0 BHO" data-rosin-share></label><label class="field-label">Aceite portador<select class="text-input" data-custom-oil-base><option value="">Seleccionar</option>${oilBases.map(name=>`<option value="${escapeHtml(name)}">${escapeHtml(name)}</option>`).join('')}</select></label></div><label class="field-label">Cantidad<input class="text-input" data-order-quantity type="number" min="0.01" step="0.01" inputmode="decimal"></label><span data-order-unit class="muted"></span><button class="secondary compact-button" data-remove-order-line type="button" aria-label="Quitar producto">Quitar</button>`;
  container.append(row);row.querySelector('[data-order-type]').value=item?.tipo||'flores';
  row.querySelector('[data-order-type]').onchange=()=>{row.querySelector('[data-order-product]').value='';updateMedranoMultiProduct(row)};
  row.querySelector('[data-order-product]').onchange=()=>{syncMedranoCustomOilFields(row);updateMedranoMultiUnit(row)};
  row.querySelector('[data-custom-oil-profile]').onchange=()=>{syncMedranoCustomOilFields(row,true);updateMedranoMultiUnit(row)};
  row.querySelector('[data-custom-oil-concentration]').onchange=()=>{syncMedranoCustomOilFields(row);updateMedranoMultiUnit(row)};
  row.querySelector('[data-rosin-share]').oninput=()=>updateMedranoMultiUnit(row);
  for(const field of ['[data-custom-oil-ratio]','[data-custom-oil-presentation]','[data-custom-oil-base]'])row.querySelector(field).addEventListener(field.includes('ratio')?'input':'change',()=>updateMedranoMultiUnit(row));
  row.querySelector('[data-order-quantity]').oninput=()=>updateMedranoMultiUnit(row);
  row.querySelector('[data-remove-order-line]').onclick=()=>{row.remove();updateMedranoMultiTotal()};
  updateMedranoMultiProduct(row);
  if(item){row.querySelector('[data-order-product]').value=item.pedido_laboratorio?'custom:oil':item.origen_id;row.querySelector('[data-order-quantity]').value=item.cantidad;if(item.pedido_laboratorio){const recipe=medranoCustomOilRecipe(item);row.querySelector('[data-rosin-share]').value=recipe.rosin_pct??'';row.querySelector('[data-custom-oil-profile]').value=recipe.perfil;syncMedranoCustomOilFields(row);row.querySelector('[data-custom-oil-ratio]').value=recipe.proporcion;row.querySelector('[data-custom-oil-concentration]').value=String(recipe.concentracion);syncMedranoCustomOilFields(row);row.querySelector('[data-custom-oil-presentation]').value=String(recipe.presentacion_ml);row.querySelector('[data-custom-oil-base]').value=recipe.base}updateMedranoMultiUnit(row)}
}
function openMedranoMultiDialog(order=null){
  if(!canManageMedrano()||!state.medranoMultiReady)return;
  if(!state.medranoCajaReady){alert('Primero aplicá la migración V3.24.0 de Caja y Tokens en Supabase.');return}
  if(order?.estado==='dispensada'||order?.pago_estado==='historica'){alert('La comanda ya está cerrada.');return}
  if(order?.pago_estado==='pagada'){alert('Una comanda pagada no se puede editar. Si necesitás cancelarla, eliminála y los Tokens volverán al saldo del paciente.');return}
  let pending;
  try{pending=pendingMedranoOrder()}catch{alert('No se pudo leer el guardado pendiente del navegador. Revisá el almacenamiento antes de continuar.');return}
  if(pending && order){alert('Abrí Nueva comanda para confirmar primero el guardado pendiente.');return}
  state.editMedranoMultiOrder=order;
  state.medranoCreateAttempt=pending;
  setMedranoCreatePending(false);
  $('medrano-multi-title').textContent=order?'Editar comanda':'Nueva comanda';
  $('medrano-multi-patient').innerHTML='<option value="">Seleccionar paciente</option>'+medranoSortedPatients().map(p=>`<option value="${escapeHtml(p.id)}">${escapeHtml(medranoPatientName(p))}</option>`).join('');
  $('medrano-multi-patient').value=order?.paciente_id||'';
  $('medrano-multi-date').value=order?.fecha||ymd(today());
  $('medrano-multi-lines').innerHTML='';
  (order?.items?.length?order.items:[null]).forEach(addMedranoMultiLine);
  updateMedranoMultiTotal();
  if(pending){
    $('medrano-multi-title').textContent='Confirmar comanda pendiente';
    $('medrano-multi-patient').value=pending.p_paciente;
    $('medrano-multi-date').value=pending.p_fecha;
    $('medrano-multi-lines').innerHTML='';
    pending.p_items.forEach(addMedranoMultiLine);
    updateMedranoMultiTotal();
    setMedranoCreatePending(true);
  }
  $('medrano-multi-dialog').showModal();
}
function medranoOrderAttemptKey(){return 'rainbows.comanda.v94.'+state.session.user.id}
function pendingMedranoOrder(){
  const key=medranoOrderAttemptKey();
  const old=sessionStorage.getItem(key);
  if(old){
    const attempt=JSON.parse(old);
    localStorage.setItem(key+':'+attempt.p_solicitud,old);
    sessionStorage.removeItem(key);
  }
  for(let i=0;i<localStorage.length;i++){
    const name=localStorage.key(i);
    if(name?.startsWith(key+':')){
      const attempt=JSON.parse(localStorage.getItem(name));
      if(attempt)return attempt;
    }
  }
  return null;
}
function setMedranoCreatePending(pending){
  for(const id of ['medrano-multi-patient','medrano-multi-date','medrano-multi-add']) $(id).disabled=pending;
  $('medrano-multi-lines').inert=pending;
  $('medrano-multi-save').textContent=pending?'Reintentar guardado':'Guardar comanda';
}
async function confirmMedranoCreate(){
  const attempt=state.medranoCreateAttempt;
  let result;
  try{
    result=await db.rpc('crear_comanda_medrano_v87',attempt);
  }catch{
    throw new Error('No se pudo confirmar si se guardó. Tocá Reintentar guardado.');
  }
  if(result.error){
    // Un error de PostgreSQL confirma que la transacción falló.
    if(/^[0-9A-Z]{5}$/.test(result.error.code||'')&&!/^(08|57)/.test(result.error.code)){
      localStorage.removeItem(medranoOrderAttemptKey()+':'+attempt.p_solicitud);
      state.medranoCreateAttempt=null;
      setMedranoCreatePending(false);
      throw result.error;
    }
    if(result.error.code==='PGRST202'){
      localStorage.removeItem(medranoOrderAttemptKey()+':'+attempt.p_solicitud);
      state.medranoCreateAttempt=null;
      setMedranoCreatePending(false);
      throw new Error('Falta instalar el SQL de la versión 3.26.87.');
    }
    throw new Error('No se pudo confirmar si se guardó. Tocá Reintentar guardado.');
  }
  localStorage.removeItem(medranoOrderAttemptKey()+':'+attempt.p_solicitud);
  state.medranoCreateAttempt=null;
  setMedranoCreatePending(false);
}
async function finishMedranoMultiSave(){
  state.editMedranoMultiOrder=null;
  closeDialog('medrano-multi-dialog');
  await refreshMedranoModules('orders');
}
async function saveMedranoMultiOrder(){
  if(state.medranoCreateAttempt){
    await confirmMedranoCreate();
    return finishMedranoMultiSave();
  }
  const patient=$('medrano-multi-patient').value;
  if(!patient)throw new Error('Seleccioná un paciente.');
  const rows=[...$('medrano-multi-lines').querySelectorAll('.medrano-multi-line')];
  if(!rows.length)throw new Error('Agregá al menos un producto.');
  const items=rows.map(row=>{const tipo=row.querySelector('[data-order-type]').value,selected=row.querySelector('[data-order-product]').value,product=medranoCatalog(tipo,state.editMedranoMultiOrder).find(p=>p.id===selected),recipe=product?.custom?medranoCustomOilRecipeFromRow(row):null;return {tipo:product?.custom?'aceites':tipo,origen_id:product?.custom?null:selected,catalogo_producto_id:null,pedido_laboratorio:Boolean(product?.custom),receta:recipe,cantidad:Number(row.querySelector('[data-order-quantity]').value)} });
  if(items.some(i=>(!i.origen_id&&!i.pedido_laboratorio)||!Number.isFinite(i.cantidad)||i.cantidad<=0))throw new Error('Seleccioná todos los productos y sus cantidades.');
  const keys=items.map(i=>`${i.tipo}:${i.origen_id||JSON.stringify(i.receta)}`);
  if(new Set(keys).size!==keys.length)throw new Error('El mismo producto está repetido: sumá las cantidades en una sola línea.');
  for(const item of items){
    const product=medranoCatalog(item.tipo,state.editMedranoMultiOrder).find(p=>p.id===(item.pedido_laboratorio?'custom:oil':item.origen_id)),customPrice=item.pedido_laboratorio?medranoCustomOilPrice(item.receta):null;
    if(item.pedido_laboratorio&&item.receta?.rosin_pct==null&&!state.editMedranoMultiOrder?.items?.some(old=>old.preparacion_trabajo_id&&old.receta?.rosin_pct==null)){
      throw new Error('Indicá el porcentaje de Rosin. Para BHO puro ingresá 0 y para Rosin puro, 100.');
    }
    if(item.pedido_laboratorio&&!medranoCustomOilRecipeValid(item.receta))throw new Error('Completá perfil, ratio, concentración, presentación y aceite portador del aceite a pedido.');
    if(item.pedido_laboratorio&&!customPrice)throw new Error('Revisá el porcentaje de Rosin y los precios de ambas resinas.');
    if(!item.pedido_laboratorio&&!product?.tokens)throw new Error(`Configurá el valor en Tokens de “${product?.name||'este producto'}” desde Lista de precios.`);
    if((item.pedido_laboratorio||product.unit==='unidades')&&!Number.isInteger(item.cantidad))throw new Error('Las unidades deben ser enteras.');
    const balance=product.custom?null:medranoOrderAvailability(item.tipo,product,state.editMedranoMultiOrder?.id);
    if(balance&&item.cantidad>balance.available)throw new Error(`Stock insuficiente de “${product.name}”. Disponible: ${balance.available.toLocaleString('es-AR',{maximumFractionDigits:2})} ${product.unit}. Solicitado: ${item.cantidad.toLocaleString('es-AR',{maximumFractionDigits:2})} ${product.unit}.`);
  }
  const values={p_paciente:patient,p_fecha:$('medrano-multi-date').value,p_items:items};
  if(state.editMedranoMultiOrder){
    const q=await db.rpc('editar_comanda_v95',{p_id:state.editMedranoMultiOrder.id,p_revision:state.editMedranoMultiOrder.revision_edicion,...values});
    if(q.error)throw q.error;
  }else{
    const attempt={p_solicitud:crypto.randomUUID(),...values};
    localStorage.setItem(medranoOrderAttemptKey()+':'+attempt.p_solicitud,JSON.stringify(attempt));
    state.medranoCreateAttempt=attempt;
    setMedranoCreatePending(true);
    await confirmMedranoCreate();
  }
  await finishMedranoMultiSave();
}
function openMedranoOrderDialog(order=null){
  if(state.medranoMultiReady&&(!order||order.multiple)){openMedranoMultiDialog(order);return}
  if(!canManageMedrano())return;
  state.editMedranoOrder=order||null;
  $('medrano-order-dialog-title').textContent=order?'Editar comanda':'Nueva comanda';
  $('medrano-order-product').value=order?.producto||'';
  $('medrano-order-quantity').value=order?.cantidad??'';
  const sel=$('medrano-order-patient');
  sel.innerHTML='<option value="">Seleccionar paciente</option>'+(state.medranoPatients||[]).map(p=>`<option value="${p.id}">${escapeHtml(`${p.nombre||''} ${p.apellido||''}`.trim())}</option>`).join('');
  sel.value=order?.paciente_id||'';
  $('medrano-order-date').value=order?.fecha||ymd(today());
  $('medrano-order-dialog').showModal();
}
async function saveMedranoOrder(){
  if(!canManageMedrano())throw new Error('No tenés permiso para modificar comandas.');
  const patientId=$('medrano-order-patient').value||null;
  const patient=(state.medranoPatients||[]).find(p=>String(p.id)===String(patientId));
  const payload={
    producto:$('medrano-order-product').value.trim(),
    cantidad:Number($('medrano-order-quantity').value),
    paciente_id:patientId,
    nombre_paciente:patient?`${patient.nombre||''} ${patient.apellido||''}`.trim():null,
    fecha:$('medrano-order-date').value||ymd(today()),
    updated_at:new Date().toISOString()
  };
  if(!payload.producto)throw new Error('Ingresá el producto.');
  if(!Number.isFinite(payload.cantidad)||payload.cantidad<=0)throw new Error('Ingresá una cantidad válida.');
  if(!payload.paciente_id)throw new Error('Seleccioná un paciente.');
  let q;
  if(state.editMedranoOrder?.id){
    q=await db.rpc('editar_comanda_medrano',{
      objetivo_id:state.editMedranoOrder.id,
      producto_nuevo:payload.producto,
      cantidad_nueva:payload.cantidad,
      paciente_id_nuevo:payload.paciente_id,
      nombre_paciente_nuevo:payload.nombre_paciente,
      fecha_nueva:payload.fecha
    });
  }else{payload.creado_por=state.session.user.id;q=await db.from('medrano_comandas').insert(payload);}
  if(q.error)throw q.error;
  state.editMedranoOrder=null;
  const d=$('medrano-order-dialog');if(d?.open)d.close();
  await refreshMedranoModules('orders');
}

function openMedranoOrderDeleteDialog(order){
  state.pendingDeleteMedranoOrder=order;
  $('medrano-order-delete-summary').textContent=`${order.producto||'Comanda'} · ${order.multiple?formatTokens(order.tokens_total):order.cantidad??'—'} · ${order.nombre_paciente||'Sin paciente'} · ${order.fecha?parse(order.fecha).toLocaleDateString('es-AR'):'Sin fecha'}`;
  $('medrano-order-delete-reason').value='';
  $('medrano-order-delete-dialog').showModal();
  $('medrano-order-delete-reason').focus();
}

async function deleteMedranoOrder(orderId,reason=''){
  if(!canManageMedrano())throw new Error('No tenés permiso para eliminar comandas.');
  const order=findEditableMedranoOrder(orderId);
  if(!order)throw new Error('No se encontró la comanda.');
  if(order.multiple&&order.dispensada_at)throw new Error('La comanda ya fue dispensada.');
  const q=order.multiple?await db.rpc('eliminar_comanda_tokens',{p_id:order.id,p_motivo:reason.trim()||null}):await db.rpc('eliminar_comanda_medrano',{objetivo_id:order.id,motivo:reason.trim()||null});
  if(q.error)throw q.error;
  state.pendingDeleteMedranoOrder=null;
  closeDialog('medrano-order-delete-dialog');
  await refreshMedranoModules('orders');
}

async function markMedranoOrderDispensed(orderId){
  if(!canManageMedrano())throw new Error('No tenés permiso para confirmar comandas.');
  const order=(state.medranoOrders||[]).find(item=>String(item.id)===String(orderId));
  if(!order)throw new Error('No se encontró la comanda.');
  if(order.dispensada_at)return;
  if(!medranoOrderHasPhysicalStock(order))throw new Error('El aceite a pedido todavía no fue producido. Laboratorio debe elaborarlo antes de la entrega.');
  if(!medranoOrderLabReady(order))throw new Error('El aceite a pedido todavía no está listo para entregar.');
  if(order.multiple&&order.pago_estado!=='pagada')throw new Error('Administración debe confirmar primero el cobro de la comanda.');
  const q=order.multiple?await db.rpc('cerrar_comanda_multiproducto',{p_id:order.id,p_medio:null}):await db.rpc('marcar_comanda_dispensada',{objetivo_id:order.id});
  if(q.error)throw q.error;
  await refreshMedranoModules('orders','inventory','cash','patients');
}

function openMedranoPaymentDialog(order){
  if(!order?.multiple||!state.medranoCajaReady)return;
  const patient=state.medranoPatients.find(p=>String(p.id)===String(order.paciente_id));
  const balance=Number(patient?.saldo_tokens)||0,total=Number(order.tokens_total)||0,missing=Math.max(total-balance,0);
  state.pendingMedranoPayment={order,missing,total,patientId:order.paciente_id};
  $('medrano-payment-title').textContent='Cobrar comanda';
  $('medrano-payment-summary').innerHTML=`<strong>${escapeHtml(order.paciente_nombre||medranoPatientName(patient))}</strong><br>${formatTokens(total)} · saldo actual ${formatTokens(balance)}<br>${missing?`A cobrar: <strong>${formatMoney(missing*1000)}</strong> (${formatTokens(missing)})`:'Se pagará completamente con el saldo de Tokens.'}`;
  $('medrano-payment-method-field').hidden=missing<=0;
  $('medrano-payment-method').value='efectivo';
  $('medrano-payment-confirm').textContent='Confirmar pago';
  $('medrano-payment-dialog').showModal();
}
async function confirmMedranoPayment(){
  const pending=state.pendingMedranoPayment;if(!pending)return;
  const q=await db.rpc('cobrar_comanda_v93',{p_id:pending.order.id,p_paciente:pending.patientId,p_total:pending.total,p_faltante:pending.missing,p_medio:pending.missing>0?$('medrano-payment-method').value:null});
  if(q.error)throw q.error;
  state.pendingMedranoPayment=null;closeDialog('medrano-payment-dialog');await refreshMedranoModules('orders','cash','patients');
}

function medranoPickupCode(order){
  return String(order.id).replaceAll('-','').slice(0,8).toUpperCase();
}
function pickupTicket(order,{fullName=false,details=false}={}){
  const name=(order.nombre_paciente||order.paciente_nombre||'').trim();
  const initials=name.split(/\s+/).filter(Boolean).map(word=>word[0].toUpperCase()+'.').join(' ');
  const identity=(fullName?name:initials)||'Sin nombre';
  const code=escapeHtml(medranoPickupCode(order));
  const date=order.fecha?parse(order.fecha).toLocaleDateString('es-AR'):'';
  const lines=order.multiple?(order.items||[]):[{nombre:order.producto,cantidad:order.cantidad,unidad:order.unidad}];
  const products=details?lines.map(item=>{
    const qty=item.cantidad==null?'':[Number(item.cantidad).toLocaleString('es-AR',{maximumFractionDigits:6}),item.unidad].filter(Boolean).join(' ');
    const trace=order.multiple?medranoOrderItemTrace(item):'';
    const recipe=order.multiple?medranoCustomOilRecipeText(item):'';
    const pending=item.pedido_laboratorio&&(!item.origen_id||medranoPreparationState(item)!=='listo');
    const name=order.multiple?medranoOrderItemName(item):item.nombre;
    return `<li><b>${escapeHtml(name||'Producto')}</b>${qty?`<strong>${escapeHtml(qty)}</strong>`:''}${[recipe,trace].filter(Boolean).map(v=>`<small>${escapeHtml(v)}</small>`).join('')}${pending?'<b>Preparación pendiente</b>':''}</li>`;
  }).join(''):'';
  return `<article><header>MEDRANO · RETIRO</header><h1>${escapeHtml(identity)}</h1><div class="number">#${code}</div><div>Comanda del ${escapeHtml(date)}</div>${products?`<ul>${products}</ul>`:''}<footer>Verificar el pedido en la app antes de entregar.</footer></article>`;
}
function openPickupPrint(order){
  if(!canManageMedrano()||!order||order.eliminada_at||order.dispensada_at)return;
  const modal=document.createElement('dialog');
  modal.className='dialog';
  modal.innerHTML=`<h3>Imprimir comanda</h3>
    <label class="field-label">Papel<select class="text-input"><option value="72">Ticket de 80 mm</option><option value="48">Ticket de 58 mm</option><option value="100">Hoja A4 · etiqueta para recortar</option></select></label>
    <div style="display:grid;gap:8px;margin:12px 0">
      <label><input type="checkbox" data-full> Mostrar nombre completo</label>
      <label><input type="checkbox" data-products> Incluir productos, cantidades y lotes</label>
    </div>
    <iframe title="Vista previa de la comanda" style="width:100%;height:32vh;border:0;background:white;border-radius:8px"></iframe>
    <p class="muted">Elegí el mismo papel en la impresora. Desactivá encabezados y pies de página. Imprimir no cobra ni entrega el pedido.</p>
    <menu><button type="button" class="secondary" data-close>Cerrar</button><button type="button" class="primary" data-print>Imprimir</button></menu>`;
  document.body.append(modal);
  modal.onclose=()=>modal.remove();
  modal.querySelector('[data-close]').onclick=()=>modal.close();
  const frame=modal.querySelector('iframe'),paper=modal.querySelector('select');
  try{paper.value=localStorage.getItem('rainbows.papel.retiro')||'72'}catch{}
  if(!paper.value)paper.value='72';
  const doc=frame.contentDocument;
  doc.documentElement.lang='es';
  doc.title='Comanda de retiro';
  const style=doc.createElement('style');doc.head.append(style);
  let printedMarkup;
  function markup(current){
    return pickupTicket(current,{fullName:modal.querySelector('[data-full]').checked,details:modal.querySelector('[data-products]').checked});
  }
  function preview(){
    const width=Number(paper.value);
    style.textContent=`@page{margin:${width===100?'10mm':'0'}}*{box-sizing:border-box}body{margin:0;background:white;color:black;font:11pt/1.3 Arial,sans-serif}
      article{width:${width}mm;max-width:100%;padding:3mm 2mm;text-align:center;overflow-wrap:anywhere;margin:0 auto}
      header{font-size:9pt;letter-spacing:1.5px;font-weight:bold}h1{font-size:16pt;line-height:1.15;margin:2mm 0}
      .number{font:bold 17pt monospace;margin:2mm 0}ul{list-style:none;padding:0;text-align:left;margin:3mm 0}
      li,footer{border-top:1px dashed black;padding:2mm 0;break-inside:avoid}strong,small{display:block}small,footer{font-size:9pt}
      footer{margin-top:2mm;padding-bottom:0} @media print{article{${width===100?'margin:0;border:1px dashed #333; padding:5mm;':''}}}`;
    printedMarkup=markup(order);
    doc.body.innerHTML=printedMarkup;
  }
  modal.onchange=preview;
  modal.querySelector('[data-print]').onclick=()=>{
    const current=findEditableMedranoOrder(order.id);
    if(!canManageMedrano()||!current||current.eliminada_at||current.dispensada_at||current.revision_edicion!==order.revision_edicion||markup(current)!==printedMarkup){
      modal.close();alert('La comanda cambió o ya no está disponible. Revisala antes de imprimir.');return;
    }
    try{localStorage.setItem('rainbows.papel.retiro',paper.value)}catch{}
    try{frame.contentWindow.focus();frame.contentWindow.print()}
    catch{alert('No se pudo abrir la impresión. Probá desde el navegador de la PC.')}
  };
  preview();modal.showModal();
}
function medranoOrderOptionsHtml(order){
  if(order.multiple&&order.dispensada_at)return '';
  const safeId=escapeHtml(order.id);
  const editable=!order.multiple||order.pago_estado!=='pagada';
  return `<details class="medrano-order-menu"><summary aria-label="Opciones de la comanda">⋮</summary><div class="medrano-order-menu-options">${editable?`<button type="button" data-edit-medrano-order="${safeId}">Editar</button>`:''}<button type="button" class="danger-text" data-delete-medrano-order="${safeId}">Eliminar</button></div></details>`;
}

function medranoOrderActionsHtml(order,area='administracion'){
  const safeId=escapeHtml(order.id);
  const dispensed=Boolean(order.dispensada_at);
  const paid=order.multiple&&order.pago_estado==='pagada';
  const historical=order.multiple&&order.pago_estado==='historica';
  const labReady=medranoOrderLabReady(order);
  const physicalStock=medranoOrderHasPhysicalStock(order);
  const canCharge=area==='administracion',canDispense=['administracion','dispensario'].includes(area);
  const payment=order.multiple?`<span class="payment-badge ${paid||historical?'paid':'pending'}">${historical?'Histórica':paid?'Pagada':'Pago pendiente'}</span>${canCharge&&!paid&&!historical&&!dispensed?`<button type="button" class="secondary compact-button" data-pay-medrano-order="${safeId}">Cobrar</button>`:''}`:'';
  const paymentPending=order.multiple&&!paid&&!historical;
  const disabledReason=!physicalStock||!labReady?'Aceite a pedido pendiente de producción':paymentPending?'Administración debe confirmar el cobro':!canDispense?'La dispensa se confirma desde Administración o Dispensario':'';
  const dispenseDisabled=dispensed||Boolean(disabledReason);
  return `<div class="medrano-order-actions">${!dispensed&&!order.eliminada_at?`<button type="button" class="secondary compact-button" data-print-pickup="${safeId}">Imprimir</button>`:''}${payment}${(!physicalStock||!labReady)&&!dispensed?'<span class="preparation-badge preparation-pendiente">Pendiente de producción</span>':''}${paymentPending&&area==='dispensario'?'<span class="preparation-badge preparation-pendiente">Esperando cobro de Administración</span>':''}<label class="medrano-order-dispensed"><input type="checkbox" data-dispense-medrano-order="${safeId}" ${dispensed?'checked ':''}${dispenseDisabled?`disabled${disabledReason?` title="${escapeHtml(disabledReason)}"`:''}`:''}><span>Dispensada</span></label>${medranoOrderOptionsHtml(order)}</div>`;
}

function findEditableMedranoOrder(orderId){
  return [...(state.medranoOrders||[]),...(state.medranoDispensedOrders||[])].find(item=>String(item.id)===String(orderId));
}

function bindMedranoOrderActions(){
  app.querySelectorAll('[data-print-pickup]').forEach(b=>b.onclick=()=>openPickupPrint(findEditableMedranoOrder(b.dataset.printPickup)));
  app.querySelectorAll('[data-pay-medrano-order]').forEach(button=>button.onclick=()=>{const order=findEditableMedranoOrder(button.dataset.payMedranoOrder);if(order)openMedranoPaymentDialog(order)});
  app.querySelectorAll('[data-edit-medrano-order]').forEach(button=>button.onclick=()=>{
    const order=findEditableMedranoOrder(button.dataset.editMedranoOrder);
    const menu=button.closest('details');if(menu)menu.open=false;
    if(order)openMedranoOrderDialog(order);
  });
  app.querySelectorAll('[data-delete-medrano-order]').forEach(button=>button.onclick=()=>{
    const order=findEditableMedranoOrder(button.dataset.deleteMedranoOrder);
    const menu=button.closest('details');if(menu)menu.open=false;
    if(!order)return;
    if(order.fecha<ymd(today())){openMedranoOrderDeleteDialog(order);return}
    const patient=order.nombre_paciente?` de ${order.nombre_paciente}`:'';
    if(!confirm(`¿Eliminar la comanda de ${order.producto}${patient}? El movimiento quedará registrado.`))return;
    button.disabled=true;
    deleteMedranoOrder(order.id,'Eliminación de comanda del día').catch(error=>{console.error(error);alert(error.message||'No se pudo eliminar la comanda.');button.disabled=false});
  });
  app.querySelectorAll('[data-dispense-medrano-order]').forEach(input=>input.onchange=async()=>{
    if(!input.checked)return;
    const order=(state.medranoOrders||[]).find(item=>String(item.id)===String(input.dataset.dispenseMedranoOrder));
    if(!order){input.checked=false;return}
    if(!confirm(`¿Confirmar que la comanda de ${order.producto||'este producto'} fue dispensada?`)){input.checked=false;return}
    input.disabled=true;
    try{await markMedranoOrderDispensed(order.id)}catch(error){console.error(error);input.checked=false;input.disabled=false;alert(error.message||'No se pudo confirmar la comanda.')}
  });
  app.querySelectorAll('.medrano-order-menu').forEach(menu=>menu.ontoggle=()=>{
    if(!menu.open)return;
    app.querySelectorAll('.medrano-order-menu[open]').forEach(other=>{if(other!==menu)other.open=false});
  });
}

function medranoOrderHistoryDate(order){return order.dispensada_fecha||order.fecha||''}
function medranoTransferDate(transfer){return transfer.created_at?new Date(transfer.created_at).toLocaleDateString('en-CA',{timeZone:'America/Argentina/Buenos_Aires'}):''}

function medranoOrderMonthName(month){
  const names=['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
  return names[Number(month)-1]||String(month);
}
function medranoDateHistoryState(key){
  if(!state.medranoDateHistory[key])state.medranoDateHistory[key]={year:null,month:null,day:null};
  return state.medranoDateHistory[key];
}
function resetMedranoDateHistory(key){state.medranoDateHistory[key]={year:null,month:null,day:null}}
function medranoValidHistoryDate(value){return /^\d{4}-\d{2}-\d{2}$/.test(String(value||''))?String(value):''}
function renderMedranoDateHistory({key,title,description='',rows,dateOf,countLabel,emptyText,backLabel,backAction,dayContent,medranoNav,bindModuleNav}){
  const path=medranoDateHistoryState(key);
  const dated=(rows||[]).map(row=>({row,date:medranoValidHistoryDate(dateOf(row))})).filter(item=>item.date).sort((a,b)=>b.date.localeCompare(a.date));
  const label=count=>countLabel?countLabel(count):`${count} registro${count===1?'':'s'}`;
  let heading=title,prompt='Elegí un año',cards=[],backText=backLabel||'Volver',onBack=backAction,dayRows=null;
  if(!path.year){
    const years=[...new Set(dated.map(item=>item.date.slice(0,4)))];
    cards=years.map(year=>({value:year,strong:year,span:label(dated.filter(item=>item.date.startsWith(`${year}-`)).length),attribute:'year'}));
  }else if(!path.month){
    heading=`${title} · ${path.year}`;prompt='Elegí un mes';backText='Años';onBack=()=>{path.year=null;path.month=null;path.day=null;render()};
    const months=[...new Set(dated.filter(item=>item.date.startsWith(`${path.year}-`)).map(item=>item.date.slice(5,7)))];
    cards=months.map(month=>({value:month,strong:medranoOrderMonthName(month),span:label(dated.filter(item=>item.date.startsWith(`${path.year}-${month}-`)).length),attribute:'month'}));
  }else if(!path.day){
    heading=`${medranoOrderMonthName(path.month)} ${path.year}`;prompt='Elegí un día';backText='Meses';onBack=()=>{path.month=null;path.day=null;render()};
    const prefix=`${path.year}-${path.month}-`,days=[...new Set(dated.filter(item=>item.date.startsWith(prefix)).map(item=>item.date.slice(8,10)))];
    cards=days.map(day=>({value:day,strong:`${Number(day)} de ${medranoOrderMonthName(path.month).toLowerCase()}`,span:label(dated.filter(item=>item.date===`${prefix}${day}`).length),attribute:'day'}));
  }else{
    const dateKey=`${path.year}-${path.month}-${path.day}`;
    heading=`${title} · ${parse(dateKey).toLocaleDateString('es-AR')}`;backText='Días';onBack=()=>{path.day=null;render()};dayRows=dated.filter(item=>item.date===dateKey).map(item=>item.row);
  }
  app.innerHTML=`${medranoNav}<section class="panel stock-page-head"><div><button id="medrano-date-history-back" class="secondary compact-button" type="button">← ${escapeHtml(backText)}</button><h2>${escapeHtml(heading)}</h2>${description?`<p class="muted">${escapeHtml(description)}</p>`:''}</div></section>${dayRows===null?`<section class="panel medrano-stock-home"><div class="medrano-section-head"><div><h3>${prompt}</h3></div></div><div class="medrano-stock-grid">${cards.length?cards.map(card=>`<button class="medrano-stock-card" type="button" data-medrano-history-${card.attribute}="${card.value}"><strong>${escapeHtml(card.strong)}</strong><span>${escapeHtml(card.span)}</span></button>`).join(''):`<div class="medrano-empty-stock"><strong>Sin historial</strong><p class="muted">${escapeHtml(emptyText||'Todavía no hay registros históricos.')}</p></div>`}</div></section>`:dayContent(`${path.year}-${path.month}-${path.day}`,dayRows)}`;
  bindModuleNav();$('medrano-date-history-back').onclick=onBack;
  app.querySelectorAll('[data-medrano-history-year]').forEach(button=>button.onclick=()=>{path.year=button.dataset.medranoHistoryYear;path.month=null;path.day=null;render()});
  app.querySelectorAll('[data-medrano-history-month]').forEach(button=>button.onclick=()=>{path.month=button.dataset.medranoHistoryMonth;path.day=null;render()});
  app.querySelectorAll('[data-medrano-history-day]').forEach(button=>button.onclick=()=>{path.day=button.dataset.medranoHistoryDay;render()});
}
function renderMedranoOrderHistory(medranoNav,bindModuleNav){
  $('screen-title').textContent='Historial de comandas';
  const rows=state.medranoDispensedOrders||[];
  const y=state.medranoOrderHistoryYear;
  const m=state.medranoOrderHistoryMonth;

  if(!y){
    const years=[...new Set(rows.map(o=>medranoOrderHistoryDate(o).slice(0,4)).filter(Boolean))].sort((a,b)=>Number(b)-Number(a));
    app.innerHTML=`${medranoNav}
    <section class="panel stock-page-head"><div><button id="medrano-orders-history-back" class="secondary compact-button" type="button">← Comandas</button><h2>Historial de comandas</h2></div><button id="medrano-orders-deleted" class="secondary compact-button" type="button">Comandas eliminadas</button></section>
    <section class="panel medrano-stock-home"><div class="medrano-section-head"><div><h3>Elegí un año</h3></div></div>
      <div class="medrano-stock-grid">${years.length?years.map(year=>`<button class="medrano-stock-card" type="button" data-order-history-year="${year}"><strong>${year}</strong><span>${rows.filter(o=>medranoOrderHistoryDate(o).startsWith(year+'-')).length} comandas</span></button>`).join(''):'<div class="medrano-empty-stock"><strong>Sin historial</strong><p class="muted">Todavía no hay comandas dispensadas.</p></div>'}</div>
    </section>`;
    bindModuleNav();
    $('medrano-orders-history-back').onclick=()=>{state.medranoView='administracion-comandas';render()};
    $('medrano-orders-deleted').onclick=()=>{resetMedranoDateHistory('comandas-eliminadas');state.medranoView='administracion-comandas-eliminadas';render()};
    app.querySelectorAll('[data-order-history-year]').forEach(b=>b.onclick=()=>{state.medranoOrderHistoryYear=b.dataset.orderHistoryYear;state.medranoOrderHistoryMonth=null;render()});
    return;
  }

  if(!m){
    const months=[...new Set(rows.filter(o=>medranoOrderHistoryDate(o).startsWith(y+'-')).map(o=>medranoOrderHistoryDate(o).slice(5,7)))].sort((a,b)=>Number(b)-Number(a));
    app.innerHTML=`${medranoNav}
    <section class="panel stock-page-head"><div><button id="medrano-orders-history-back" class="secondary compact-button" type="button">← Años</button><h2>Historial de comandas · ${escapeHtml(y)}</h2></div></section>
    <section class="panel medrano-stock-home"><div class="medrano-section-head"><div><h3>Elegí un mes</h3></div></div>
      <div class="medrano-stock-grid">${months.map(month=>`<button class="medrano-stock-card" type="button" data-order-history-month="${month}"><strong>${medranoOrderMonthName(month)}</strong><span>${rows.filter(o=>medranoOrderHistoryDate(o).startsWith(`${y}-${month}-`)).length} comandas</span></button>`).join('')}</div>
    </section>`;
    bindModuleNav();
    $('medrano-orders-history-back').onclick=()=>{state.medranoOrderHistoryYear=null;state.medranoOrderHistoryMonth=null;render()};
    app.querySelectorAll('[data-order-history-month]').forEach(b=>b.onclick=()=>{state.medranoOrderHistoryMonth=b.dataset.orderHistoryMonth;render()});
    return;
  }

  const prefix=`${y}-${m}-`;
  const monthRows=rows.filter(o=>medranoOrderHistoryDate(o).startsWith(prefix));
  const days=[...new Set(monthRows.map(o=>medranoOrderHistoryDate(o).slice(8,10)))].sort((a,b)=>Number(b)-Number(a));
  app.innerHTML=`${medranoNav}
  <section class="panel stock-page-head"><div><button id="medrano-orders-history-back" class="secondary compact-button" type="button">← Meses</button><h2>${medranoOrderMonthName(m)} ${escapeHtml(y)}</h2></div></section>
  <section class="panel medrano-stock-home"><div class="medrano-section-head"><div><h3>Elegí un día</h3></div></div>
    <div class="medrano-stock-grid">${days.map(day=>`<button class="medrano-stock-card" type="button" data-order-history-day="${day}"><strong>${Number(day)} de ${medranoOrderMonthName(m).toLowerCase()}</strong><span>${monthRows.filter(o=>medranoOrderHistoryDate(o).slice(8,10)===day).length} comandas</span></button>`).join('')}</div>
  </section>`;
  bindModuleNav();
  $('medrano-orders-history-back').onclick=()=>{state.medranoOrderHistoryMonth=null;render()};
  app.querySelectorAll('[data-order-history-day]').forEach(b=>b.onclick=()=>{state.medranoView=`administracion-comandas-historial-dia:${y}-${m}-${b.dataset.orderHistoryDay}`;render()});
}
function medranoDeletedOrdersTable(rows){
  return `<section class="panel stock-detail-panel" data-stock-table-tools><div class="stock-section-head"><div><h3>Auditoría del día</h3><p class="muted">${rows.length} registro${rows.length===1?'':'s'}</p></div></div>${stockTableToolbar('Buscar por producto, paciente, usuario o motivo...')}<div class="stock-table-wrap"><table class="stock-table medrano-deleted-orders-table">
      <thead><tr><th data-sort-type="text">Producto</th><th data-sort-type="number">Tokens</th><th data-sort-type="text">Paciente</th><th data-sort-type="date">Fecha original</th><th data-sort-type="text">Eliminada por</th><th data-sort-type="date">Eliminada el</th><th data-sort-type="text">Motivo</th></tr></thead>
      <tbody>${rows.length?rows.map(order=>`<tr><td>${medranoOrderProductCell(order)}</td><td data-sort-value="${Number(order.tokens_total)||0}">${medranoOrderTokensCell(order)}</td><td>${escapeHtml(order.nombre_paciente||'—')}</td><td data-sort-value="${escapeHtml(order.fecha||'')}">${order.fecha?parse(order.fecha).toLocaleDateString('es-AR'):'—'}</td><td>${escapeHtml(order.eliminada_por_nombre||'—')}</td><td data-sort-value="${escapeHtml(order.eliminada_at||'')}">${order.eliminada_at?fechaComprobante(order.eliminada_at):'—'}</td><td>${escapeHtml(order.motivo_eliminacion||'—')}</td></tr>`).join(''):'<tr data-empty-row="1"><td colspan="7">No hay comandas eliminadas.</td></tr>'}</tbody>
    </table></div></section>`;
}
function renderMedranoDeletedOrders(medranoNav,bindModuleNav){
  $('screen-title').textContent='Comandas eliminadas';
  const rows=[...(state.medranoDeletedOrders||[])].sort((a,b)=>new Date(b.eliminada_at)-new Date(a.eliminada_at));
  renderMedranoDateHistory({key:'comandas-eliminadas',title:'Comandas eliminadas',description:'Registro permanente de eliminaciones.',rows,dateOf:order=>medranoJobDay(order.eliminada_at),countLabel:count=>`${count} comanda${count===1?'':'s'}`,emptyText:'No hay comandas eliminadas.',backLabel:'Historial',backAction:()=>{state.medranoView='administracion-comandas-historial';state.medranoOrderHistoryYear=null;state.medranoOrderHistoryMonth=null;render()},dayContent:(day,dayRows)=>medranoDeletedOrdersTable(dayRows),medranoNav,bindModuleNav});
  bindStockTableTools(app);
}
function renderMedranoOrderHistoryDay(medranoNav,bindModuleNav,dateKey){
  $('screen-title').textContent='Historial de comandas';
  const rows=(state.medranoDispensedOrders||[]).filter(o=>medranoOrderHistoryDate(o)===dateKey);
  app.innerHTML=`${medranoNav}
  <section class="panel stock-page-head"><div><button id="medrano-orders-history-day-back" class="secondary compact-button" type="button">← Días</button><h2>Comandas del ${parse(dateKey).toLocaleDateString('es-AR')}</h2></div></section>
  <section class="panel stock-detail-panel" data-stock-table-tools>
    <div class="stock-section-head"><div><h3>Historial del día</h3><p class="muted">${rows.length} comanda${rows.length===1?'':'s'}</p></div></div>
    ${stockTableToolbar('Buscar por producto, cantidad, paciente o fecha...')}
    <div class="stock-table-wrap"><table class="stock-table medrano-orders-table medrano-order-history-table">
      <thead><tr><th data-sort-type="text">Producto</th><th data-sort-type="number">Tokens</th><th data-sort-type="text">Nombre de paciente</th><th data-sort-type="date">Fecha de comanda</th><th data-sort-type="date">Pagada el</th><th data-sort-type="date">Dispensada el</th><th data-sort-type="text">Confirmada por</th>${canManageMedrano()?'<th>Acciones</th>':''}</tr></thead>
      <tbody>${rows.length?rows.map(o=>`<tr><td>${medranoOrderProductCell(o)}</td><td data-sort-value="${Number(o.tokens_total)||0}">${medranoOrderTokensCell(o)}</td><td>${escapeHtml(o.nombre_paciente||'—')}</td><td data-sort-value="${escapeHtml(o.fecha||'')}">${o.fecha?parse(o.fecha).toLocaleDateString('es-AR'):'—'}</td><td data-sort-value="${escapeHtml(o.pagada_at||'')}">${escapeHtml(medranoOrderPaidAt(o))}</td><td data-sort-value="${escapeHtml(o.dispensada_at||'')}">${o.dispensada_at?fechaComprobante(o.dispensada_at):'—'}</td><td>${escapeHtml(o.dispensada_por_nombre||'—')}</td>${canManageMedrano()?`<td>${medranoOrderOptionsHtml(o)}</td>`:''}</tr>`).join(''):`<tr data-empty-row="1"><td colspan="${canManageMedrano()?8:7}">No hay comandas dispensadas para esta fecha.</td></tr>`}</tbody>
    </table></div>
  </section>`;
  bindModuleNav();bindStockTableTools(app);
  $('medrano-orders-history-day-back').onclick=()=>{state.medranoView='administracion-comandas-historial';render()};
  bindMedranoOrderActions();
}
function renderMedranoOrders(medranoNav,bindModuleNav){
  $('screen-title').textContent='Comandas';
  const todayKey=ymd(today());
  const rows=(state.medranoOrders||[]).filter(order=>!order.dispensada_at);
  const completedToday=(state.medranoOrders||[]).filter(order=>Boolean(order.dispensada_at));
  app.innerHTML=`${medranoNav}
  <section class="panel stock-page-head">
    <div><button id="medrano-orders-back" class="secondary compact-button" type="button">← Administración</button><h2>Comandas</h2><p class="muted">${parse(todayKey).toLocaleDateString('es-AR',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</p></div>
    <button id="medrano-orders-history" class="secondary compact-button" type="button">Historial de comandas</button>
  </section>
  ${medranoLoadIssueHtml(['medrano_comandas_multiproducto','medrano_comandas_multiproducto_items'])}
  <section class="panel stock-detail-panel" data-stock-table-tools>
    <div class="stock-section-head"><div><h3 class="status-heading-pending">Comandas pendientes</h3><p class="muted">${rows.length} pendiente${rows.length===1?'':'s'}</p></div>${canManageMedrano()?'<button id="medrano-add-order" class="primary compact-button" type="button">+ Nueva comanda</button>':''}</div>
    ${stockTableToolbar('Buscar por producto, cantidad, paciente o fecha...')}
    <div class="stock-table-wrap"><table class="stock-table medrano-orders-table">
      <thead><tr>
        <th data-sort-type="text">Producto</th>
        <th data-sort-type="number">Tokens</th>
        <th data-sort-type="text">Nombre de paciente</th>
        <th data-sort-type="date">Fecha</th>
        <th data-sort-type="date">Pagada el</th>
        ${canManageMedrano()?'<th>Estado y acciones</th>':''}
      </tr></thead>
      <tbody>${rows.length?rows.map(o=>`<tr>
        <td>${medranoOrderProductCell(o)}</td>
        <td data-sort-value="${Number(o.tokens_total)||0}">${medranoOrderTokensCell(o)}</td>
        <td>${escapeHtml(o.nombre_paciente||'—')}<br><strong>#${escapeHtml(medranoPickupCode(o))}</strong></td>
        <td data-sort-value="${escapeHtml(o.fecha||'')}">${o.fecha?parse(o.fecha).toLocaleDateString('es-AR'):'—'}</td>
        <td data-sort-value="${escapeHtml(o.pagada_at||'')}">${escapeHtml(medranoOrderPaidAt(o))}</td>
        ${canManageMedrano()?`<td>${medranoOrderActionsHtml(o,'administracion')}</td>`:''}
      </tr>`).join(''):`<tr data-empty-row="1"><td colspan="${canManageMedrano()?6:5}">No hay comandas pendientes.</td></tr>`}</tbody>
    </table></div>
  </section>
  <section class="panel stock-detail-panel" data-stock-table-tools><h3 class="status-heading-completed">Comandas dispensadas hoy</h3>${stockTableToolbar('Buscar por producto, Tokens, paciente o fecha...')}<div class="stock-table-wrap"><table class="stock-table medrano-orders-table"><thead><tr><th data-sort-type="text">Producto</th><th data-sort-type="number">Tokens</th><th data-sort-type="text">Paciente</th><th data-sort-type="date">Fecha</th><th data-sort-type="date">Pagada el</th>${canManageMedrano()?'<th>Estado y acciones</th>':''}</tr></thead><tbody>${completedToday.length?completedToday.map(o=>`<tr><td>${medranoOrderProductCell(o)}</td><td data-sort-value="${Number(o.tokens_total)||0}">${medranoOrderTokensCell(o)}</td><td>${escapeHtml(o.nombre_paciente||'—')}</td><td data-sort-value="${escapeHtml(o.fecha||'')}">${o.fecha?parse(o.fecha).toLocaleDateString('es-AR'):'—'}</td><td data-sort-value="${escapeHtml(o.pagada_at||'')}">${escapeHtml(medranoOrderPaidAt(o))}</td>${canManageMedrano()?`<td>${medranoOrderActionsHtml(o,'administracion')}</td>`:''}</tr>`).join(''):`<tr data-empty-row="1"><td colspan="${canManageMedrano()?6:5}" class="muted">No hay comandas dispensadas hoy.</td></tr>`}</tbody></table></div></section>`;
  bindModuleNav();
  bindMedranoLoadRetry();
  bindStockTableTools(app);
  $('medrano-orders-back').onclick=()=>{state.medranoView='administracion';render()};
  $('medrano-orders-history').onclick=()=>{state.medranoOrderHistoryYear=null;state.medranoOrderHistoryMonth=null;openMedranoDataView('administracion-comandas-historial')};
  const add=$('medrano-add-order');if(add)add.onclick=()=>openMedranoOrderDialog();
  bindMedranoOrderActions();
}

function dispensaryEvents(dateKey){
  const orders=[...(state.medranoOrders||[]),...(state.medranoDispensedOrders||[])]
    .filter(order=>Boolean(order.dispensada_at)||order.requiere_cierre===false)
    .filter(order=>medranoOrderHistoryDate(order)===dateKey)
    .map(order=>({kind:'Comanda dispensada',product:order.producto,quantity:String(order.cantidad??''),detail:order.nombre_paciente||'Sin paciente',actor:order.dispensada_por_nombre||'—',timestamp:order.dispensada_at||`${dateKey}T00:00:00`,order}));
  const movements=(state.medranoLabDispMovements||[]).filter(row=>row.fecha===dateKey)
    .map(row=>({kind:'Laboratorio → Dispensario',product:row.producto,quantity:`${Number(row.cantidad).toLocaleString('es-AR')} ${row.unidad}`,detail:`${medranoLabCategoryName(row.categoria)}${row.lote?` · ${row.lote}`:''}`,actor:row.usuario_nombre||'—',timestamp:row.created_at}));
  const transfers=(state.medranoLabTransfers||[]).filter(row=>medranoTransferDate(row)===dateKey)
    .map(row=>({kind:'Dispensario → Laboratorio',product:row.nombre,quantity:formatGrams(Number(row.gramos)),detail:`${row.codigo_lote} · ${row.estado==='recibido'?'Recibido por Laboratorio':'En viaje'}`,actor:state.perfiles.find(p=>p.id===row.enviado_por)?.nombre||'—',timestamp:row.created_at}));
  return [...orders,...movements,...transfers].sort((a,b)=>String(b.timestamp).localeCompare(String(a.timestamp)));
}
function dispensaryEventsTable(events,editable=false){
  return `<div class="stock-table-wrap"><table class="stock-table medrano-orders-table"><thead><tr><th data-sort-type="date">Hora</th><th data-sort-type="text">Tipo</th><th data-sort-type="text">Producto</th><th data-sort-type="number">Cantidad / Tokens</th><th data-sort-type="text">Paciente / detalle</th><th data-sort-type="date">Pagada el</th><th data-sort-type="text">Registrado por</th>${editable&&canManageMedrano()?'<th>Opciones</th>':''}</tr></thead><tbody>${events.length?events.map(row=>`<tr><td data-sort-value="${escapeHtml(row.timestamp||'')}">${row.timestamp?new Date(row.timestamp).toLocaleTimeString('es-AR',{hour:'2-digit',minute:'2-digit',timeZone:'America/Argentina/Buenos_Aires'}):'—'}</td><td>${escapeHtml(row.kind)}</td><td>${row.order?medranoOrderProductCell(row.order):`<strong>${escapeHtml(row.product||'—')}</strong>`}</td><td data-sort-value="${row.order?Number(row.order.tokens_total)||0:parseFloat(String(row.quantity||'').replace(/\./g,'').replace(',','.'))||0}">${row.order?medranoOrderTokensCell(row.order):escapeHtml(row.quantity)}</td><td>${escapeHtml(row.detail)}</td><td data-sort-value="${escapeHtml(row.order?.pagada_at||'')}">${row.order?escapeHtml(medranoOrderPaidAt(row.order)):'—'}</td><td>${escapeHtml(row.actor)}</td>${editable&&canManageMedrano()?`<td>${row.order?medranoOrderOptionsHtml(row.order):'—'}</td>`:''}</tr>`).join(''):`<tr data-empty-row="1"><td colspan="${editable&&canManageMedrano()?8:7}" class="muted">No hay registros para este día.</td></tr>`}</tbody></table></div>`;
}
function renderMedranoDispensary(medranoNav,bindModuleNav){
  $('screen-title').textContent='Dispensario';
  const dateKey=ymd(today());
  const pending=(state.medranoOrders||[]).filter(order=>order.requiere_cierre!==false&&!order.dispensada_at);
  const events=dispensaryEvents(dateKey);
  app.innerHTML=`${medranoNav}<section class="panel stock-page-head"><div><h2>Dispensario</h2><p class="muted">${parse(dateKey).toLocaleDateString('es-AR',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</p></div><div class="dispensary-head-actions">${canManageMedrano()&&state.medranoStockReady?'<button id="dispensary-new-movement" class="primary compact-button" type="button">+ Crear movimiento</button>':''}<button id="dispensary-history" class="secondary compact-button" type="button">Historial de Dispensario</button></div></section>
    <section class="panel stock-detail-panel"><div class="stock-section-head"><div><h3 class="status-heading-pending">Comandas pendientes</h3><p class="muted">${pending.length} pendiente${pending.length===1?'':'s'} · Permanecen hasta dispensarlas o eliminarlas.</p></div></div><div class="stock-table-wrap"><table class="stock-table medrano-orders-table"><thead><tr><th>Fecha</th><th>Producto</th><th>Tokens</th><th>Paciente</th><th>Pagada el</th>${canManageMedrano()?'<th>Estado y acciones</th>':''}</tr></thead><tbody>${pending.length?pending.map(o=>`<tr><td>${o.fecha?parse(o.fecha).toLocaleDateString('es-AR'):'—'}</td><td>${medranoOrderProductCell(o)}</td><td>${medranoOrderTokensCell(o)}</td><td>${escapeHtml(o.nombre_paciente||'—')}<br><strong>#${escapeHtml(medranoPickupCode(o))}</strong></td><td>${escapeHtml(medranoOrderPaidAt(o))}</td>${canManageMedrano()?`<td>${medranoOrderActionsHtml(o,'dispensario')}</td>`:''}</tr>`).join(''):`<tr><td colspan="${canManageMedrano()?6:5}" class="muted">No hay comandas pendientes.</td></tr>`}</tbody></table></div></section>
    <section class="panel stock-detail-panel" data-stock-table-tools><div class="stock-section-head"><div><h3 class="status-heading-completed">Comandas entregadas y movimientos de hoy</h3><p class="muted">${events.length} registro${events.length===1?'':'s'} · Mañana estarán en el historial.</p></div></div>${stockTableToolbar('Buscar por hora, tipo, producto, paciente o responsable...')}${dispensaryEventsTable(events,true)}</section>
    ${!state.medranoStockReady?'<section class="panel"><p class="muted">No se pudieron cargar los datos necesarios para crear movimientos.</p></section>':''}${medranoLoadIssueHtml(['medrano_laboratorio_stock','medrano_traslados_laboratorio','medrano_stock_historial','medrano_comandas_multiproducto','medrano_comandas_multiproducto_items'])}`;
  bindModuleNav();bindMedranoOrderActions();bindMedranoLoadRetry();bindStockTableTools(app);
  $('dispensary-history').onclick=()=>{resetMedranoDateHistory('dispensario');openMedranoDataView('dispensario-historial')};
  const move=$('dispensary-new-movement');if(move)move.onclick=openMedranoLabTransfer;
}
function renderMedranoDispensaryHistory(medranoNav,bindModuleNav){
  $('screen-title').textContent='Historial de Dispensario';
  const dateKey=ymd(today());
  const days=[...new Set([...(state.medranoDispensedOrders||[]).map(medranoOrderHistoryDate),...(state.medranoLabDispMovements||[]).map(m=>m.fecha),...(state.medranoLabTransfers||[]).map(medranoTransferDate)].filter(day=>day&&day<dateKey))].sort().reverse();
  const rows=days.flatMap(day=>dispensaryEvents(day).map(event=>({...event,history_date:day})));
  renderMedranoDateHistory({key:'dispensario',title:'Historial de Dispensario',description:'Comandas dispensadas y movimientos de Dispensario a Laboratorio.',rows,dateOf:row=>row.history_date,countLabel:count=>`${count} registro${count===1?'':'s'}`,emptyText:'Todavía no hay días cerrados en el historial.',backLabel:'Dispensario',backAction:()=>{state.medranoView='dispensario';render()},dayContent:(day,dayRows)=>`<section class="panel stock-detail-panel" data-stock-table-tools><div class="stock-section-head"><div><h3>Actividad del día</h3><p class="muted">${dayRows.length} registro${dayRows.length===1?'':'s'}</p></div></div>${stockTableToolbar('Buscar por hora, tipo, producto, paciente o responsable...')}${dispensaryEventsTable(dayRows,true)}</section>`,medranoNav,bindModuleNav});
  bindMedranoOrderActions();bindStockTableTools(app);
}

function medranoFlowerTokenPrice(size){return Number(state.medranoFlowerPrices.find(row=>row.tamano===size)?.tokens_por_gramo)||0}
function oilPriceRows(product,common){
  const lots=state.medranoLabItems.filter(x=>x.activo&&x.categoria==='aceites'&&x.catalogo_producto_id===product.id&&!x.es_aceite_base);
  const dimensions=medranoOilPriceDimensions(product.nombre);
  if(!lots.length&&dimensions){
    return [100,0].map(rosin_pct=>({...common,automatic:true,name:common.name+' · '+resinLabel(rosin_pct),
      tokens:medranoCustomOilPrice({...dimensions,rosin_pct})?.tokens||0}));
  }
  if(!lots.length)return [common];
  if(!dimensions&&!lots.some(lot=>lot.concentracion_denominador>1&&lot.presentacion_cantidad>0))return [common];
  const groups=new Map();
  for(const lot of lots){
    const key=lot.rosin_pct==null?lot.id:JSON.stringify([Number(lot.rosin_pct),Number(lot.tokens_por_unidad),lot.concentracion_denominador,lot.presentacion_cantidad,lot.presentacion_unidad,lot.perfil_cannabinoide,lot.proporcion_cannabinoides]);
    if(!groups.has(key))groups.set(key,[]);
    groups.get(key).push(lot);
  }
  return [...groups.values()].map(group=>{
    const lot=group[0];
    return {...common,automatic:true,lotId:lot.id,share:lot.rosin_pct,
      name:[common.name,resinLabel(lot.rosin_pct),lot.rosin_pct==null?lot.lote:null].filter(Boolean).join(' · '),
      lots:group.map(x=>x.lote||'Sin lote'),tokens:Number(lot.tokens_por_unidad)||0};
  });
}
const medranoCatalogCategoryLabels={resina:'Resina',aceites:'Aceites',cremas:'Cremas y otros preparados',capsulas:'Cápsulas',mostrador:'Mostrador'};
function medranoTokenPriceRows(){
  const flowers=Object.entries(stockLotSizes).map(([size,label])=>{const row=state.medranoFlowerPrices.find(item=>item.tamano===size);return{type:'flores',id:row?.id||'',size,category:'Flores',name:`Flores ${label}`,unit:'g',tokens:Number(row?.tokens_por_gramo)||0,active:true}});
  const catalog=state.medranoProductCatalog.flatMap(product=>{
    const common={type:product.categoria,id:product.id,parent:product.precio_de_v106,category:product.familia_v106||medranoCatalogCategoryLabels[product.categoria]||product.categoria,
      name:formatMeasurementText(product.nombre),unit:product.unidad==='unidades'?'unidad':product.unidad,
      tokens:Number(product.tokens_por_unidad)||0,active:product.activo!==false};
    return product.categoria==='aceites'?oilPriceRows(product,common):[common];
  });
  return [...flowers,...catalog].sort((a,b)=>a.category.localeCompare(b.category,'es')||a.name.localeCompare(b.name,'es'));
}
function medranoMoneyInputFormat(value){
  const text=String(value??'').replace(/[^\d,]/g,''),hasComma=text.includes(','),parts=text.split(','),integer=(parts.shift()||'').replace(/^0+(?=\d)/,'')||'0',decimals=parts.join('').slice(0,2);
  const formatted=integer.replace(/\B(?=(\d{3})+(?!\d))/g,'.');
  return text?`${formatted}${hasComma?`,${decimals}`:''}`:'';
}
function medranoMoneyInputNumber(value){
  const text=String(value??'').trim();
  if(!text)return NaN;
  return Number(text.replace(/\./g,'').replace(',','.'));
}
function formatMedranoMoneyInput(input){input.value=medranoMoneyInputFormat(input.value)}
function setMedranoMoneyInput(input,value){input.value=Number(value||0).toLocaleString('es-AR',{minimumFractionDigits:0,maximumFractionDigits:2})}
function medranoCashTodayKey(){return medranoJobDay(new Date().toISOString())}
function medranoCashMovementDay(movement){return medranoJobDay(movement?.created_at)}
function medranoTokenMovementDay(movement){return medranoJobDay(movement?.created_at)}
function medranoTokenMovementsForDay(day){return (state.medranoTokenMovements||[]).filter(movement=>medranoTokenMovementDay(movement)===day)}
function medranoCashSigned(movement){return (movement?.tipo==='ingreso'?1:-1)*Number(movement?.monto||0)}
function medranoCashBalance(medium){return medranoCashDaySummary(medranoCashTodayKey())[medium].final}
function medranoCashDaySummary(day){
  const rows=state.medranoCajaMovements.filter(m=>medranoCashMovementDay(m)===day);
  const previous=(state.medranoCashClosings||[]).filter(c=>c.fecha<day).sort((a,b)=>b.fecha.localeCompare(a.fecha))[0];
  const medium=medio=>{
    const initial=medio==='digital'?0:state.medranoCajaMovements.filter(m=>m.medio===medio&&medranoCashMovementDay(m)<day&&(!previous||medranoCashMovementDay(m)>previous.fecha)).reduce((sum,m)=>sum+medranoCashSigned(m),Number(previous?.efectivo_real||0));
    const dailyRows=rows.filter(m=>medio!=='digital'||m.origen!=='arqueo');
    const income=dailyRows.filter(m=>m.medio===medio&&m.tipo==='ingreso').reduce((sum,m)=>sum+Number(m.monto||0),0);
    const expense=dailyRows.filter(m=>m.medio===medio&&m.tipo==='egreso').reduce((sum,m)=>sum+Number(m.monto||0),0);
    return {initial,income,expense,final:initial+income-expense};
  };
  return {day,rows,efectivo:medium('efectivo'),digital:medium('digital')};
}
function medranoCashBalanceCard(label,balance,daily=false){
  return `<div class="panel caja-balance-card"><span>${escapeHtml(label)}</span>${daily?'<small class="muted">Control del día · inicia en $0</small>':''}<dl><div><dt>Saldo inicial</dt><dd>${formatMoney(balance.initial)}</dd></div><div><dt>Ingresos</dt><dd class="cash-positive">+ ${formatMoney(balance.income)}</dd></div><div><dt>Egresos</dt><dd class="cash-negative">− ${formatMoney(balance.expense)}</dd></div><div class="caja-final-row"><dt>${daily?'Total digital del día':'Saldo final'}</dt><dd>${formatMoney(balance.final)}</dd></div></dl></div>`;
}
function medranoCashBalanceMarkup(summary){
  const total={initial:summary.efectivo.initial+summary.digital.initial,income:summary.efectivo.income+summary.digital.income,expense:summary.efectivo.expense+summary.digital.expense,final:summary.efectivo.final+summary.digital.final};
  return `<section class="stock-kpis caja-kpis">${medranoCashBalanceCard('Efectivo',summary.efectivo)}${medranoCashBalanceCard('Digital',summary.digital,true)}${medranoCashBalanceCard('Total de control',total)}</section>`;
}
function medranoCashMovementDetail(movement){
  const lines=String(movement?.detalle||'').split(/\r?\n/).map(line=>line.trim()).filter(Boolean);
  if(!lines.length)return movement?.origen==='comanda'?'<span class="muted">Sin detalle histórico</span>':'—';
  return `<div class="caja-comanda-detail">${lines.map(line=>`<div>${escapeHtml(formatMeasurementText(line))}</div>`).join('')}</div>`;
}
function medranoCashMovementTable(rows,dateColumn=false){
  const users=new Map((state.perfiles||[]).map(profile=>[String(profile.id),profile.nombre||profile.email||'Usuario']));
  return `<div class="stock-table-wrap"><table class="stock-table caja-movements-table"><thead><tr><th>${dateColumn?'Fecha y hora':'Hora'}</th><th>Tipo</th><th>Medio</th><th>Concepto</th><th>Detalle de la comanda</th><th>Tokens</th><th>Monto</th><th>Registrado por</th></tr></thead><tbody>${rows.length?rows.map(m=>`<tr><td>${new Date(m.created_at).toLocaleString('es-AR',{hourCycle:'h23',timeZone:'America/Argentina/Buenos_Aires',...(dateColumn?{}:{hour:'2-digit',minute:'2-digit'})})}</td><td>${m.tipo==='ingreso'?'Ingreso':'Egreso'}</td><td>${m.medio==='efectivo'?'Efectivo':'Digital'}</td><td>${escapeHtml(m.concepto)}</td><td>${medranoCashMovementDetail(m)}</td><td>${m.tokens?formatTokens(m.tokens):'—'}</td><td class="${m.tipo==='ingreso'?'cash-positive':'cash-negative'}">${m.tipo==='ingreso'?'+':'−'} ${formatMoney(m.monto)}</td><td>${escapeHtml(users.get(String(m.creado_por))||'Usuario')}</td></tr>`).join(''):'<tr><td colspan="8" class="muted">Todavía no hay movimientos en este día.</td></tr>'}</tbody></table></div>`;
}
function medranoTokenMovementTable(rows,dateColumn=false){
  const patients=new Map((state.medranoPatients||[]).map(patient=>[String(patient.id),medranoPatientName(patient)]));
  const sorted=[...(rows||[])].sort((a,b)=>String(b.created_at).localeCompare(String(a.created_at)));
  return `<div class="stock-table-wrap"><table class="stock-table"><thead><tr><th>${dateColumn?'Fecha y hora':'Hora'}</th><th>Paciente</th><th>Movimiento</th><th>Detalle</th><th>Saldo</th></tr></thead><tbody>${sorted.length?sorted.map(m=>`<tr><td>${new Date(m.created_at).toLocaleString('es-AR',{hourCycle:'h23',timeZone:'America/Argentina/Buenos_Aires',...(dateColumn?{}:{hour:'2-digit',minute:'2-digit'})})}</td><td>${escapeHtml(patients.get(String(m.paciente_id))||'Paciente')}</td><td>${Number(m.tokens)>0?'+':''}${formatTokens(m.tokens)}</td><td>${escapeHtml(m.detalle)}</td><td>${formatTokens(m.saldo_nuevo)}</td></tr>`).join(''):'<tr><td colspan="5" class="muted">Todavía no hay movimientos de Tokens en este día.</td></tr>'}</tbody></table></div>`;
}
function medranoCashClosingForDay(day){return (state.medranoCashClosings||[]).find(closing=>closing.fecha===day)||null}
function medranoCashDifference(value){
  const amount=Number(value||0),className=amount===0?'cash-balanced':amount>0?'cash-positive':'cash-negative';
  return `<span class="${className}">${amount>0?'+ ':amount<0?'− ':''}${formatMoney(Math.abs(amount))}</span>`;
}
function medranoCashClosingMarkup(closing){
  if(!closing)return '';
  const user=(state.perfiles||[]).find(profile=>String(profile.id)===String(closing.cerrado_por));
  return `<section class="panel caja-closing-card"><div class="stock-section-head"><div><h3 class="status-heading-completed">Arqueo realizado</h3><p class="muted">${new Date(closing.created_at).toLocaleString('es-AR',{hourCycle:'h23',timeZone:'America/Argentina/Buenos_Aires'})} · ${escapeHtml(user?.nombre||user?.email||'Administrador')}</p></div><span class="preparation-badge preparation-listo">Caja cerrada</span></div><div class="stock-table-wrap"><table class="stock-table caja-closing-table"><thead><tr><th>Medio</th><th>Esperado</th><th>Real</th><th>Diferencia</th></tr></thead><tbody><tr><td>Efectivo</td><td>${formatMoney(closing.efectivo_esperado)}</td><td><strong>${formatMoney(closing.efectivo_real)}</strong></td><td>${medranoCashDifference(closing.diferencia_efectivo)}</td></tr><tr><td>${closing.digital_diario?'Digital del día':'Digital (arqueo anterior)'}</td><td>${formatMoney(closing.digital_esperado)}</td><td><strong>${formatMoney(closing.digital_real)}</strong></td><td>${medranoCashDifference(closing.diferencia_digital)}</td></tr></tbody></table></div>${closing.observaciones?`<p class="caja-closing-notes"><strong>Observaciones:</strong> ${escapeHtml(closing.observaciones)}</p>`:''}</section>`;
}
function openMedranoCashDialog(){
  return prepararFormularioCaja('registrar_movimiento_caja',()=>{
  $('medrano-cash-type').value='ingreso';$('medrano-cash-method').value='efectivo';$('medrano-cash-amount').value='';$('medrano-cash-concept').value='';$('medrano-cash-dialog').showModal();
  });
}
function updateMedranoCashClosingDifference(){
  $('medrano-cash-closing-difference').textContent='Las diferencias se calculan en la base al confirmar y quedan en el historial.';
}
function openMedranoCashClosingDialog(){
  if(currentRole()!=='administrador')return;
  const todayKey=medranoCashTodayKey();
  state.medranoCashClosingDay=todayKey;
  if(medranoCashClosingForDay(todayKey)){alert('La Caja de hoy ya fue cerrada.');return}
  $('medrano-cash-closing-expected').textContent='Contá el efectivo y verificá los ingresos digitales de hoy.';
  $('medrano-cash-closing-cash').value='';
  $('medrano-cash-closing-digital').value='';
  $('medrano-cash-closing-notes').value='';updateMedranoCashClosingDifference();$('medrano-cash-closing-dialog').showModal();
}
async function saveMedranoCashClosing(){
  if(state.medranoCashClosingDay!==medranoCashTodayKey())throw new Error('Cambió el día. Cerrá esta ventana y volvé a abrir el arqueo.');
  if(!$('medrano-cash-closing-cash').value.trim()||!$('medrano-cash-closing-digital').value.trim())throw new Error('Completá ambos importes contados, incluso si son cero.');
  const cash=medranoMoneyInputNumber($('medrano-cash-closing-cash').value),digital=medranoMoneyInputNumber($('medrano-cash-closing-digital').value);
  if(!Number.isFinite(cash)||cash<0||!Number.isFinite(digital)||digital<0)throw new Error('Ingresá los montos reales de Efectivo y Digital.');
  if(!confirm('¿Confirmar el arqueo y cerrar la Caja de hoy? Después no podrán registrarse más movimientos durante esta jornada.'))return;
  const q=await db.rpc('arqueo_contado_v93',{p_efectivo_real:cash,p_digital_real:digital,p_fecha:state.medranoCashClosingDay,p_observaciones:$('medrano-cash-closing-notes').value.trim()||null});
  if(q.error)throw q.error;closeDialog('medrano-cash-closing-dialog');await refreshMedranoModules('cash');
}
const aperturasCaja=new Set();
async function prepararFormularioCaja(operacion,abrir){
  if(aperturasCaja.has(operacion))return;
  aperturasCaja.add(operacion);
  try{await resolverIntentoPendiente(operacion);abrir()}
  catch(e){alert(e.message||'Revisá la conexión antes de abrir Caja.')}
  finally{aperturasCaja.delete(operacion)}
}
function fechaComprobante(creado){
  return new Date(creado).toLocaleString('es-AR',{hourCycle:'h23',timeZone:'America/Argentina/Buenos_Aires'});
}
async function resolverIntentoPendiente(operacion){
  const key='rainbows.caja.v94.'+state.session.user.id+'.'+operacion;
  const previo=JSON.parse(sessionStorage.getItem(key)||'null');
  if(!previo)return;
  const consulta=await db.rpc('resolver_intento_caja_v94',{p_intento:previo.id});
  if(consulta.error)throw new Error('Hay un movimiento anterior sin confirmar. Revisá la conexión y volvé a abrir.');
  sessionStorage.removeItem(key);
  const detalle=previo.datos.p_tokens!=null?previo.datos.p_tokens+' Tokens':formatMoney(previo.datos.p_monto);
  alert(consulta.data.numero
    ?`El movimiento anterior de ${detalle} quedó registrado con comprobante ${consulta.data.numero} el ${fechaComprobante(consulta.data.creado)}.`
    :`El movimiento anterior de ${detalle} no llegó a registrarse y quedó anulado. Cargalo de nuevo si corresponde.`);
}

async function registrarCajaConReintento(operacion,datos){
  const key='rainbows.caja.v94.'+state.session.user.id+'.'+operacion;
  const previo=JSON.parse(sessionStorage.getItem(key)||'null');
  if(previo && JSON.stringify(previo.datos)!==JSON.stringify(datos)){
    const consulta=await db.rpc('resolver_intento_caja_v94',{p_intento:previo.id});
    if(consulta.error)throw consulta.error;
    sessionStorage.removeItem(key);
    const detalle=previo.datos.p_tokens!=null?previo.datos.p_tokens+' Tokens':formatMoney(previo.datos.p_monto);
    throw new Error(consulta.data.numero
      ?`El movimiento anterior de ${detalle} quedó registrado con comprobante ${consulta.data.numero} el ${fechaComprobante(consulta.data.creado)}. Los nuevos datos siguen sin guardar. Revisá el saldo antes de continuar.`
      :'El intento anterior quedó cancelado. Revisá el importe y confirmá para registrar el nuevo.');
  }
  const intento=previo||{id:crypto.randomUUID(),datos};
  sessionStorage.setItem(key,JSON.stringify(intento));
  const args={p_intento:intento.id,p_operacion:operacion,p_datos:datos,p_anterior:null};
  for(;;){
    const resultado=await db.rpc('registrar_caja_v93',args);
    if(resultado.error){
      if(/^[0-9A-Z]{5}$/.test(resultado.error.code||'')&&!/^(08|57)/.test(resultado.error.code))sessionStorage.removeItem(key);
      return resultado;
    }
    if(resultado.data?.numero){
      sessionStorage.removeItem(key);
      if(resultado.data.reutilizado)alert('El movimiento ya estaba registrado. Comprobante '+resultado.data.numero+' del '+fechaComprobante(resultado.data.creado)+'.');
      return resultado;
    }
    const numero=resultado.data?.anterior;
    if(!numero)throw new Error('No se pudo confirmar el comprobante. Volvé a intentar.');
    if(!confirm(`Ya existe el comprobante ${numero} del ${fechaComprobante(resultado.data.creado)}. ¿Confirmás que es una NUEVA operación por el mismo importe?`)){
      sessionStorage.removeItem(key);
      throw new Error('No se agregó otro movimiento. Comprobante anterior: '+numero);
    }
    args.p_anterior=numero;
  }
}
async function saveMedranoCashMovement(){
  const amount=medranoMoneyInputNumber($('medrano-cash-amount').value),concept=$('medrano-cash-concept').value.trim();
  if(!Number.isFinite(amount)||amount<=0||!concept)throw new Error('Completá un monto válido y el concepto.');
  const q=await registrarCajaConReintento('registrar_movimiento_caja',{p_tipo:$('medrano-cash-type').value,p_medio:$('medrano-cash-method').value,p_monto:amount,p_concepto:concept});
  if(q.error)throw q.error;closeDialog('medrano-cash-dialog');await refreshMedranoModules('cash');
}
function updateMedranoCreditTotal(){$('medrano-credit-total').textContent=`Importe: ${formatMoney((Number($('medrano-credit-tokens').value)||0)*1000)}`}
function openMedranoCreditDialog(){
  return prepararFormularioCaja('acreditar_tokens_paciente',()=>{
  $('medrano-credit-patient').innerHTML='<option value="">Seleccionar paciente</option>'+state.medranoPatients.map(p=>`<option value="${escapeHtml(p.id)}">${escapeHtml(medranoPatientName(p))} · saldo ${formatTokens(p.saldo_tokens)}</option>`).join('');
  $('medrano-credit-tokens').value='';$('medrano-credit-method').value='efectivo';$('medrano-credit-detail').value='';updateMedranoCreditTotal();$('medrano-credit-dialog').showModal();
  });
}
async function saveMedranoCredit(){
  const patient=$('medrano-credit-patient').value,tokens=Number($('medrano-credit-tokens').value);
  if(!patient||!Number.isInteger(tokens)||tokens<=0)throw new Error('Seleccioná un paciente e ingresá una cantidad entera de Tokens.');
  const q=await registrarCajaConReintento('acreditar_tokens_paciente',{p_paciente:patient,p_tokens:tokens,p_medio:$('medrano-credit-method').value,p_detalle:$('medrano-credit-detail').value.trim()||null});
  if(q.error)throw q.error;closeDialog('medrano-credit-dialog');await refreshMedranoModules('cash','patients');
}
function readTokenPrice(raw){
  const text=String(raw??'').trim();
  if(!/^(?:\d+(?:[.,]\d{1,2})?|[.,]\d{1,2})$/.test(text))
    throw new Error('Ingresá los tokens sin separador de miles y con hasta dos decimales. Por ejemplo, 3,25.');
  const tokens=Number(text.replace(',','.'));
  if(!Number.isSafeInteger(Math.round(tokens*100)))throw new Error('Revisá el importe.');
  return tokens;
}
function tokenPriceKey(b){return b.dataset.tokenType+'/'+(b.dataset.tokenSize||b.dataset.tokenId)}
function capturePriceDrafts(){
  const drafts=new Map();
  const table=app.querySelector('[data-price-owner]');
  if(!table||table.dataset.priceOwner!==state.session?.user?.id)return drafts;
  table.querySelectorAll('[data-save-token-price]').forEach(button=>{
    const input=button.closest('tr').querySelector('[data-token-price]');
    if(!input.disabled&&input.value!==input.defaultValue)drafts.set(tokenPriceKey(button),{raw:input.value,initial:input.defaultValue,focused:input===document.activeElement});
  });
  return drafts;
}
async function saveMedranoTokenPrice(button){
  if(currentRole()!=='administrador')throw new Error('Solo un administrador puede cambiar precios.');
  const tr=button.closest('tr'),input=tr.querySelector('[data-token-price]'),tokens=readTokenPrice(input.value);
  const {tokenType:type,tokenId:id,tokenSize:size}=button.dataset;
  const name=tr.querySelector('strong').textContent;
  if(!tokens&&!confirm('¿Dejar '+name+' sin precio? No podrá usarse en nuevas comandas.'))return;
  const search=app.querySelector('[data-stock-search]')?.value||'';
  input.disabled=true;
  try{
    const q=await db.rpc('guardar_precio_lista_medrano',{p_tipo:type,p_id:id||null,p_tamano:size||null,p_tokens:tokens});
    if(q.error)throw q.error;
    await refreshMedranoModules('catalog','orders','inventory');
    const saved=type==='flores'?state.medranoFlowerPrices.find(p=>p.tamano===size)?.tokens_por_gramo:
      state.medranoProductCatalog.find(p=>p.id===id)?.tokens_por_unidad;
    if(saved==null||Number(saved)!==tokens)throw new Error('No se pudo verificar el nuevo precio de '+name+'. Actualizá la lista antes de intentar otra vez.');
    const status=$('price-feedback');
    if(status){
      status.textContent=name+' · Guardado en '+formatTokens(tokens)+' ('+formatMoney(tokens*1000)+')';
      const field=app.querySelector('[data-stock-search]');
      if(field&&search){field.value=search;field.dispatchEvent(new Event('input'))}
    }
  }finally{input.disabled=false}
}
function bindPriceEditors(drafts){
  const buttons=[...app.querySelectorAll('[data-save-token-price]')];
  for(const button of buttons){
    const input=button.closest('tr').querySelector('[data-token-price]');
    const draft=drafts.get(tokenPriceKey(button));
    if(draft&&draft.initial===input.defaultValue){
      input.value=draft.raw;
      if(draft.focused)input.focus({preventScroll:true});
    }
    input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();button.click()}};
    button.onclick=async()=>{
      button.disabled=true;
      try{await saveMedranoTokenPrice(button)}
      catch(e){alert(e.message||'No se pudo guardar el valor.')}
      finally{button.disabled=false}
    };
  }
  app.querySelectorAll('[data-price-source]').forEach(link=>link.onclick=()=>{
    const target=buttons.find(b=>b.dataset.tokenId===link.dataset.priceSource);
    if(!target)return alert('La ficha de origen no está disponible. Actualizá la lista.');
    const search=app.querySelector('[data-stock-search]');
    if(search){search.value='';search.dispatchEvent(new Event('input'))}
    const field=target.closest('tr').querySelector('[data-token-price]');
    field.scrollIntoView({block:'center'});field.focus();field.select();
  });
}
function openMedranoCatalogDialog(){
  $('medrano-catalog-category').value='aceites';
  $('medrano-catalog-name').value='';
  $('medrano-catalog-unit').value='ml';
  $('medrano-catalog-tokens').value='0';
  $('medrano-catalog-dialog').showModal();
}
async function saveMedranoCatalogProduct(){
  const category=$('medrano-catalog-category').value,name=$('medrano-catalog-name').value.trim(),unit=$('medrano-catalog-unit').value,tokens=Number($('medrano-catalog-tokens').value);
  if(!name)throw new Error('Ingresá el nombre del producto.');
  if(!Number.isFinite(tokens)||tokens<0)throw new Error('Ingresá un valor de Tokens válido.');
  const q=await db.rpc('guardar_producto_catalogo_medrano',{p_id:null,p_categoria:category,p_nombre:name,p_unidad:unit,p_tokens:tokens,p_activo:true});
  if(q.error)throw q.error;
  closeDialog('medrano-catalog-dialog');await refreshMedranoModules('catalog');
}
function renderMedranoPriceList(medranoNav,bindModuleNav){
  $('screen-title').textContent='Lista de precios';
  if(!state.medranoPriceListReady){app.innerHTML=`${medranoNav}<section class="panel stock-page-head"><div><button id="medrano-prices-back" class="secondary compact-button" type="button">← Administración</button><h2>Lista de precios</h2></div></section><section class="panel error-panel"><strong>Falta actualizar el catálogo de productos.</strong><p>Aplicá la migración V3.25.1 en Supabase y luego tocá Reintentar.</p><button id="medrano-retry-load" class="primary compact-button" type="button">Reintentar</button></section>`;bindModuleNav();$('medrano-prices-back').onclick=()=>{state.medranoView='administracion';render()};bindMedranoLoadRetry();return}
  const drafts=capturePriceDrafts();
  const allPrices=medranoTokenPriceRows(),editable=currentRole()==='administrador';
  const parents=new Map(allPrices.filter(p=>!p.parent).map(p=>[p.id,p]));
  const prices=allPrices.filter(p=>{
    const parent=parents.get(p.parent);
    if(!parent||!parent.active||!p.active||p.tokens!==parent.tokens||!(p.tokens>0))return true;
    (parent.variants??=[]).push(p);
    return false;
  });
  app.innerHTML=`${medranoNav}<section class="panel stock-page-head"><div><button id="medrano-prices-back" class="secondary compact-button" type="button">← Administración</button><h2>Lista de precios</h2><p class="muted">Catálogo central · 1 Token = $1.000 · Rosin y BHO tienen precios por gramo independientes. Los productos nuevos elaborados aparecen automáticamente como “Sin precio” salvo que tengan cálculo automático. Los aceites se calculan por lote. Sin lote se muestran las dos referencias puras.</p></div>${editable?'<button id="medrano-catalog-add" class="primary compact-button" type="button">+ Agregar producto</button>':''}</section>
  <p id="price-feedback" role="status">${editable?'Ingresá los tokens con coma o punto y tocá Guardar en la misma fila.':'Solo Administración puede modificar los precios.'}</p>
  <section data-price-owner="${escapeHtml(state.session?.user?.id||'')}" class="panel stock-detail-panel" data-stock-table-tools>${stockTableToolbar('Buscar por categoría, producto o unidad...')}<div class="stock-table-wrap"><table class="stock-table"><thead><tr><th data-sort-type="text">Categoría</th><th data-sort-type="text">Producto</th><th data-sort-type="text">Unidad</th><th data-sort-type="number">Tokens por unidad</th><th data-sort-type="number">Equivalente</th><th>Estado</th><th></th></tr></thead><tbody>${prices.length?prices.map(p=>`<tr><td>${escapeHtml(p.category)}</td><td><strong>${escapeHtml(p.name)}</strong>${p.lots?.length?`<details><summary>${p.lots.length} ${p.lots.length===1?'lote':'lotes'}</summary>${p.lots.map(escapeHtml).join(' · ')}</details>`:''}${p.variants?.length?`<details><summary>Fichas vinculadas (${p.variants.length})</summary>${p.variants.map(v=>`<div>${escapeHtml(v.name)} ${editable?`<button type="button" class="secondary compact-button" data-link-rate="${escapeHtml(v.id)}">Cambiar vínculo</button>`:''}</div>`).join('')}</details>`:''}${p.parent?`<br>Precio de ${escapeHtml(state.medranoProductCatalog.find(c=>c.id===p.parent)?.nombre||'otra ficha')}`:''}${editable&&p.parent?`<br><button class="secondary compact-button" data-price-source="${escapeHtml(p.parent)}">Ir al precio principal</button>`:''}${editable&&['cremas' ,'capsulas'].includes(p.type)?`<br><button type="button" class="secondary compact-button" data-link-rate="${escapeHtml(p.id)}">${p.parent?'Cambiar vínculo':'Compartir precio'}</button>`:''}${editable&&p.lotId&&p.share==null?`<br><button type="button" class="secondary compact-button" data-oil-source="${escapeHtml(p.lotId)}">Indicar origen</button>`:''}</td><td>${escapeHtml(p.unit)}</td><td data-sort-value="${p.tokens}">${p.automatic||p.parent||!editable?`<strong>${formatTokens(p.tokens)}</strong>`:`<input class="text-input token-price-input" data-token-price type="text" inputmode="decimal" autocomplete="off" aria-label="Tokens de ${escapeHtml(p.name)}" value="${String(p.tokens).replace('.',',')}">`}</td><td data-token-money data-sort-value="${p.tokens*1000}">${formatMoney(p.tokens*1000)}</td><td>${p.active?(p.tokens>0?'Activo':'Sin precio'):'Inactivo'}</td><td>${p.automatic?'<span class="preparation-badge preparation-listo">Automático</span><br><small>Depende de Rosin y Resina BHO</small>':!editable||p.parent?'':`<button class="secondary compact-button" type="button" data-save-token-price data-token-type="${escapeHtml(p.type)}" data-token-id="${escapeHtml(p.id)}" data-token-size="${escapeHtml(p.size||'')}">Guardar</button>`}</td></tr>`).join(''):'<tr data-empty-row="1"><td colspan="7">No hay productos cargados.</td></tr>'}</tbody></table></div></section>`;
  bindModuleNav();bindStockTableTools(app);$('medrano-prices-back').onclick=()=>{state.medranoView='administracion';render()};if(editable)$('medrano-catalog-add').onclick=openMedranoCatalogDialog;
  if(prices.some(p=>p.active&&!(p.tokens>0))){
    const search=app.querySelector('[data-stock-search]');
    if(search){
      const pending=document.createElement('button');
      pending.type='button';pending.className='secondary compact-button';pending.textContent='Sin precio ('+prices.filter(p=>p.active&&!(p.tokens>0)).length+')';
      pending.onclick=()=>{search.value=search.value==='Sin precio'?'':'Sin precio';search.dispatchEvent(new Event('input',{bubbles:true}))};
      search.after(pending);
    }
  }
  app.querySelectorAll('[data-link-rate]').forEach(b=>b.onclick=()=>openPriceLink(b.dataset.linkRate));
  const bases=state.medranoLabItems.filter(x=>x.activo&&x.es_aceite_base&&x.rosin_pct==null);
  if(editable&&bases.length)app.insertAdjacentHTML('beforeend',`<section class="panel"><h3>Aceites base sin origen</h3>${bases.map(x=>`<button class="secondary" data-oil-source="${escapeHtml(x.id)}">${escapeHtml(x.nombre)} · ${escapeHtml(x.lote||'Sin lote')} · Indicar origen</button>`).join('')}</section>`);
  app.querySelectorAll('[data-oil-source]').forEach(button=>button.onclick=async()=>{
    const value=prompt('Porcentaje de Rosin de este lote. 100 para Rosin puro, 0 para BHO puro. El resto corresponde a BHO.');
    if(value==null||!value.trim())return;
    const share=Number(value.replace(',','.'));
    if(!Number.isFinite(share)||share<0||share>100)return alert('Ingresá un porcentaje de 0 a 100.');
    if(!confirm('Confirmar origen del lote: '+resinLabel(share)+'?'))return;
    const result=await db.rpc('registrar_origen_aceite_v103',{p_id:button.dataset.oilSource,p_pct:share});
    if(result.error)return alert(result.error.message);
    await refreshMedranoModules('catalog','orders','inventory');
  });
  bindPriceEditors(drafts);
}
function renderMedranoCaja(medranoNav,bindModuleNav){
  $('screen-title').textContent='Caja';
  if(!state.medranoCajaReady){const migration=state.medranoCajaBaseReady?'V3.26.22':'V3.24.0';app.innerHTML=`${medranoNav}<section class="panel stock-page-head"><div><button id="medrano-caja-back" class="secondary compact-button" type="button">← Administración</button><h2>Caja</h2></div></section><section class="panel error-panel"><strong>Falta actualizar Caja.</strong><p>Aplicá la migración ${migration} en Supabase y luego tocá Reintentar.</p><button id="medrano-retry-load" class="primary compact-button" type="button">Reintentar</button></section>`;bindModuleNav();$('medrano-caja-back').onclick=()=>{state.medranoView='administracion';render()};bindMedranoLoadRetry();return}
  const todayKey=medranoCashTodayKey(),summary=medranoCashDaySummary(todayKey),tokenRows=medranoTokenMovementsForDay(todayKey);
  const closing=medranoCashClosingForDay(todayKey),admin=currentRole()==='administrador';
  app.innerHTML=`${medranoNav}<section class="panel stock-page-head"><div><button id="medrano-caja-back" class="secondary compact-button" type="button">← Administración</button><h2>Caja de hoy</h2><p class="muted">${parse(todayKey).toLocaleDateString('es-AR',{weekday:'long',day:'numeric',month:'long',year:'numeric'})} · Efectivo acumulado · Digital del día desde $0 · Total de control = efectivo acumulado + digital del día · 1 Token = $1.000</p></div><div class="dispensary-head-actions"><button id="medrano-cash-history" class="secondary compact-button" type="button">Historial</button>${closing?'<span class="preparation-badge preparation-listo">Caja cerrada</span>':`<button id="medrano-credit-open" class="secondary compact-button" type="button">+ Acreditar Tokens</button><button id="medrano-cash-open" class="primary compact-button" type="button">+ Movimiento</button>${admin?'<button id="medrano-cash-closing-open" class="primary compact-button cash-closing-button" type="button">Arqueo y cierre</button>':''}`}</div></section>
  ${medranoCashBalanceMarkup(summary)}
  ${medranoCashClosingMarkup(closing)}
  <section class="panel stock-detail-panel"><h3 class="${summary.rows.length?'status-heading-pending':'status-heading-completed'}">Movimientos de hoy</h3>${medranoCashMovementTable(summary.rows)}</section>
  <section class="panel stock-detail-panel"><h3 class="status-heading-completed">Movimientos de Tokens de hoy</h3>${medranoTokenMovementTable(tokenRows)}</section>`;
  bindModuleNav();$('medrano-caja-back').onclick=()=>{state.medranoView='administracion';render()};$('medrano-cash-history').onclick=()=>{resetMedranoDateHistory('caja');state.medranoView='administracion-caja-historial';render()};const credit=$('medrano-credit-open'),movement=$('medrano-cash-open'),close=$('medrano-cash-closing-open');if(credit)credit.onclick=openMedranoCreditDialog;if(movement)movement.onclick=openMedranoCashDialog;if(close)close.onclick=openMedranoCashClosingDialog;
}
function renderMedranoCajaHistory(medranoNav,bindModuleNav){
  $('screen-title').textContent='Historial de Caja';
  const days=[...new Set([...state.medranoCajaMovements.map(medranoCashMovementDay),...(state.medranoTokenMovements||[]).map(medranoTokenMovementDay),...(state.medranoCashClosings||[]).map(closing=>closing.fecha)].filter(Boolean))].sort().reverse();
  const rows=days.map(fecha=>({fecha}));
  renderMedranoDateHistory({key:'caja',title:'Historial de Caja',description:'Movimientos y arqueos por fecha. Efectivo acumulado; Digital comienza en $0 cada día (hora de Buenos Aires).',rows,dateOf:row=>row.fecha,countLabel:count=>`${count} día${count===1?'':'s'} con movimientos`,emptyText:'Todavía no hay movimientos registrados.',backLabel:'Caja',backAction:()=>{state.medranoView='administracion-caja';app.innerHTML='<section class="panel"><p class="muted">Cargando Caja…</p></section>';refreshMedranoModules('cash')},dayContent:day=>{const summary=medranoCashDaySummary(day),closing=medranoCashClosingForDay(day),tokenRows=medranoTokenMovementsForDay(day);return `${medranoCashBalanceMarkup(summary)}${medranoCashClosingMarkup(closing)}<section class="panel stock-detail-panel"><div class="stock-section-head"><div><h3>Movimientos de dinero del día</h3><p class="muted">${summary.rows.length} movimiento${summary.rows.length===1?'':'s'}</p></div></div>${medranoCashMovementTable(summary.rows)}</section><section class="panel stock-detail-panel"><div class="stock-section-head"><div><h3>Movimientos de Tokens del día</h3><p class="muted">${tokenRows.length} movimiento${tokenRows.length===1?'':'s'}</p></div></div>${medranoTokenMovementTable(tokenRows)}</section>`},medranoNav,bindModuleNav});
}

const medranoLaboratoryCategories=[
  {key:'flores',label:'Flores',description:'Materia prima para elaboraciones'},
  {key:'resina',label:'Resina'},
  {key:'aceites',label:'Aceites'},
  {key:'cremas',label:'Cremas y otros preparados'},
  {key:'capsulas',label:'Cápsulas'},
  {key:'insumos',label:'Insumos',description:'Materiales utilizados en el laboratorio'}
];
const fullSpectrumProfiles=['THC','CBD','CBN','THC-CBD','THC-CBN','CBD-CBN','THC-CBD-CBN','Otro'];
function medranoLabCategoryName(category){return medranoLaboratoryCategories.find(x=>x.key===category)?.label||category||'—'}
function renderMedranoLaboratoryStock(medranoNav,bindModuleNav,categoryKey=''){
  const category=medranoLaboratoryCategories.find(item=>item.key===categoryKey);
  if(!category){
    $('screen-title').textContent='Stock Laboratorio';
    app.innerHTML=`${medranoNav}<section class="panel medrano-stock-home medrano-module-panel"><div class="medrano-section-head"><button id="medrano-stock-list-back" class="secondary compact-button" type="button">← Stock Medrano</button><div><h2>Laboratorio</h2><p class="muted">Elegí el stock de productos, materias primas o insumos que querés consultar.</p></div>${medranoStockHistoryButton('laboratorio')}</div><div class="medrano-stock-grid">${medranoLaboratoryCategories.map(item=>`<button class="medrano-stock-card" data-medrano-laboratory-category="${item.key}" type="button"><strong>${item.label}</strong><span>${item.description||`Productos de ${item.label.toLowerCase()}`}</span></button>`).join('')}</div></section>`;
    bindModuleNav();bindMedranoStockHistoryButtons();
    $('medrano-stock-list-back').onclick=()=>{state.medranoView='stock';render()};
    document.querySelectorAll('[data-medrano-laboratory-category]').forEach(button=>button.onclick=()=>{state.medranoView=`stock-laboratorio-${button.dataset.medranoLaboratoryCategory}`;render()});
    return;
  }
  renderLabInventory(medranoNav,bindModuleNav,category);
}
const medranoJobTypes={comanda_paciente:'Comanda para paciente',aceite_base:'Aceite base',aceite_final:'Aceite final',crema:'Crema',capsulas:'Cápsulas',resina:'Extracción de resina',otra_produccion:'Otra producción'};
const medranoProductionCategory={otra_produccion:'cremas',resina:'resina',aceite_base:'aceites',aceite_final:'aceites',crema:'cremas',capsulas:'capsulas'};
function labProductionMaterialRow(category,id='',quantity='',requiredProfile='',measuredMass=''){
  const type=typeof $==='function'?$('lab-production-type')?.value:'';
  const options=(state.medranoLabItems||[]).filter(i=>i.categoria===category&&(i.activo||i.id===id)&&(type!=='otra_produccion'||category!=='aceites'||i.es_aceite_base)&&(type==='aceite_final'?category==='aceites'&&i.unidad==='ml'&&i.es_aceite_base&&!String(i.perfil_cannabinoide||'').includes('-')&&(!requiredProfile||i.perfil_cannabinoide===requiredProfile):type!=='aceite_base'||category==='resina'&&i.unidad==='g'||category==='insumos'&&i.unidad==='ml'&&i.tipo_insumo!=='envase'||category==='aceites'&&i.unidad==='ml'&&i.es_aceite_base));
  const label=type==='aceite_final'?`Aceite base ${requiredProfile||'cannabinoide'}`:type==='aceite_base'?({resina:'Resina',insumos:'Aceite puro',aceites:'Aceite preparado'}[category]||medranoLabCategoryName(category)):medranoLabCategoryName(category);
  const removable=['aceite_base','aceite_final','otra_produccion'].includes(type)||category==='insumos';
  return `<div class="lab-production-material" data-category="${category}" data-required-profile="${escapeHtml(requiredProfile)}"><label class="field-label">${escapeHtml(label)}<select class="text-input lab-material-id"><option value="">Elegí un producto</option>${options.map(i=>`<option value="${escapeHtml(i.id)}" ${i.id===id?'selected':''}>${escapeHtml(i.nombre)}${category==='aceites'?' · '+escapeHtml(resinLabel(i.rosin_pct)):''}${i.tipo_insumo==='envase'&&i.capacidad_envase?` · ${Number(i.capacidad_envase).toLocaleString('es-AR',{maximumFractionDigits:2})} ${escapeHtml(i.unidad_capacidad)}`:''}${i.perfil_cannabinoide?` · ${escapeHtml(medranoCannabinoidProfile(i))}`:''}${category==='resina'&&i.proporcion_cannabinoides?` · Ratio ${escapeHtml(i.proporcion_cannabinoides)}`:''}${category==='resina'&&i.genetica_id?` · Genética ${escapeHtml(medranoLabGeneticName(i))}`:''}${i.concentracion_denominador?` · 1:${Number(i.concentracion_denominador).toLocaleString('es-AR',{maximumFractionDigits:2})}`:''}${i.lote?` · ${category==='resina'?'Lote ':''}${escapeHtml(i.lote)}`:''} · ${labMaterialLabel(i)}</option>`).join('')}</select></label><label class="field-label">${type==='aceite_final'?'Cantidad calculada':'Cantidad que se va a usar'}<input class="text-input lab-material-quantity" type="number" min="0.01" step="0.001" inputmode="decimal" value="${escapeHtml(quantity)}" ${type==='aceite_final'?'readonly':''}></label>${['crema','capsulas'].includes(type)&&category==='insumos'?`<label class="field-label lab-mass-field" hidden>Peso medido de esta cantidad (g)<input class="text-input lab-material-mass" type="number" step="any" min="0.001" value="${escapeHtml(measuredMass??'')}"></label>`:''}${removable&&type!=='aceite_final'?'<button class="secondary compact-button lab-material-remove" type="button">Quitar</button>':''}</div>`;
}
function labProductionMaterialsValue(){return [...$('lab-production-materials').querySelectorAll('.lab-production-material')].map(row=>({id:row.querySelector('.lab-material-id').value,cantidad:Number(row.querySelector('.lab-material-quantity').value),raw:row.querySelector('.lab-material-quantity').value,masa_pesada_g:Number(row.querySelector('.lab-material-mass')?.value)||null,category:row.dataset.category}))}
function labOilProfileWeights(item,equivalent){
  const names=String(item.perfil_cannabinoide||'').split('-').filter(Boolean),raw=String(item.proporcion_cannabinoides||'').split(/[-:]/).map(Number);
  if(!names.length||!fullSpectrumProfiles.includes(item.perfil_cannabinoide))return null;
  const ratios=raw.length===names.length&&raw.every(value=>Number.isFinite(value)&&value>0)?raw:names.map(()=>1),total=ratios.reduce((sum,value)=>sum+value,0);
  return names.map((name,index)=>({name,value:equivalent*ratios[index]/total}));
}
function labOilCombinedProfile(sources){
  const weights=new Map();
  for(const source of sources)for(const part of labOilProfileWeights(source.item,source.equivalent)||[])weights.set(part.name,(weights.get(part.name)||0)+part.value);
  const order=['THC','CBD','CBN','Otro'],names=order.filter(name=>weights.has(name));
  if(!names.length)return null;
  if(names.includes('Otro')&&names.length>1)return{profile:'Otro',ratio:''};
  const minimum=Math.min(...names.map(name=>weights.get(name))),values=names.map(name=>Math.round(weights.get(name)/minimum*100)/100);
  return{profile:names.join('-'),ratio:names.length>1?values.join('-'):''};
}
function labOilBaseDraft(){
  const materials=labProductionMaterialsValue(),resolved=materials.map(material=>({material,item:(state.medranoLabItems||[]).find(item=>item.id===material.id)}));
  if(materials.length<2||resolved.some(row=>!row.item||!row.material.cantidad))return null;
  const sources=[],bases=[],parts=[];let totalVolume=0,resinEquivalent=0;
  for(const {material,item} of resolved){
    if(material.category==='resina'&&item.unidad==='g'&&fullSpectrumProfiles.includes(item.perfil_cannabinoide)){
      totalVolume+=material.cantidad;resinEquivalent+=material.cantidad;sources.push({item,equivalent:material.cantidad});parts.push(`${material.cantidad.toLocaleString('es-AR')} g ${item.nombre}`);
    }else if(material.category==='aceites'&&item.unidad==='ml'&&item.es_aceite_base&&Number(item.concentracion_denominador)>1&&fullSpectrumProfiles.includes(item.perfil_cannabinoide)){
      const equivalent=material.cantidad/Number(item.concentracion_denominador);totalVolume+=material.cantidad;resinEquivalent+=equivalent;sources.push({item,equivalent});if(item.base_aceite)bases.push(item.base_aceite);parts.push(`${material.cantidad.toLocaleString('es-AR')} ml ${item.nombre}`);
    }else if(material.category==='insumos'&&item.unidad==='ml'){
      totalVolume+=material.cantidad;bases.push(item.nombre);parts.push(`${material.cantidad.toLocaleString('es-AR')} ml ${item.nombre}`);
    }else return null;
  }
  const combined=labOilCombinedProfile(sources),concentration=totalVolume/resinEquivalent;
  if(!sources.length||!combined||!Number.isFinite(concentration)||concentration<=1)return null;
  const concentrationLabel=concentration.toLocaleString('es-AR',{maximumFractionDigits:2});
  const base=[...new Set(bases)].join(' + ')||'Base combinada',profile=combined.profile,ratio=combined.ratio;
  return{name:`Aceite · ${base} · 1:${concentrationLabel} · ${profile}${ratio?` ${ratio}`:''}`.slice(0,180),profile,ratio,base,concentration,totalVolume,resinEquivalent,parts,sources};
}
function labCapsuleSizeGrams(item){
  const match=String(item?.nombre||'').match(/(\d+(?:[.,]\d+)?)\s*(?:g|gr|gramos?)\b/i);
  return match?Number(match[1].replace(',','.')):null;
}
function labIngredientMass(row){
  if(row.item.unidad==='g')return row.material.cantidad;
  if(row.item.unidad==='kg')return row.material.cantidad*1000;
  const mass=row.material.masa_pesada_g;
  return Number.isFinite(mass)&&mass>0?mass:NaN;
}
function updateLabMassFields(){
  for(const field of $('lab-production-materials').querySelectorAll('.lab-mass-field')){
    const row=field.closest('.lab-production-material');
    const item=state.medranoLabItems.find(stock=>stock.id===row.querySelector('.lab-material-id').value);
    field.hidden=!item||['g','kg'].includes(item.unidad)||item.tipo_insumo==='envase'||($('lab-production-type').value==='capsulas'&&item.unidad==='unidades'&&/c[aá]psul/i.test(item.nombre));
  }
}
function labCapsuleDraft(){
  const materials=labProductionMaterialsValue(),resolved=materials.map(material=>({material,item:(state.medranoLabItems||[]).find(item=>item.id===material.id)}));
  if(materials.length<2||resolved.some(row=>!row.item||!row.material.cantidad))return null;
  const resinRows=resolved.filter(row=>row.material.category==='resina'&&row.item.unidad==='g');
  const capsuleRows=resolved.filter(row=>row.material.category==='insumos'&&/c[aá]psul/i.test(row.item.nombre)&&row.item.unidad==='unidades');
  if(resinRows.length!==1||capsuleRows.length!==1||resolved.some(row=>!['resina','insumos'].includes(row.material.category)))return null;
  const resin=resinRows[0],capsule=capsuleRows[0],size=labCapsuleSizeGrams(capsule.item);
  const fill=resolved.filter(row=>row!==capsule).reduce((sum,row)=>sum+labIngredientMass(row),0);
  if(!size||size<=0||!Number.isFinite(fill)||fill+1e-9<size*capsule.material.cantidad)return null;
  const genetic=resin.item.genetica_id?medranoLabGeneticName(resin.item):'',profile=medranoCannabinoidProfile(resin.item),ratio=medranoCannabinoidRatio(resin.item);
  const details=[`${size.toLocaleString('es-AR',{maximumFractionDigits:3})} g`,resin.item.nombre,genetic&&genetic!=='Sin identificar'?`Genética ${genetic}`:'',profile&&profile!=='Sin definir'?profile:'',ratio&&ratio!=='—'&&ratio!=='Sin cargar'?`Ratio ${ratio}`:'',resin.item.lote?`Lote ${resin.item.lote}`:''].filter(Boolean);
  return{name:`Cápsulas · ${details.join(' · ')}`.slice(0,180),size,resin,capsule,genetic,profile,ratio,planned:capsule.material.cantidad,metadata:{perfil:resin.item.perfil_cannabinoide||null,proporcion:resin.item.proporcion_cannabinoides||null,genetica_id:resin.item.genetica_id||null,genetica:genetic||null,lote:resin.item.lote||null,resina_producto:resin.item.nombre,tamano_gramos:size,capsulas_previstas:capsule.material.cantidad,resina_gramos:resin.material.cantidad}};
}
function labCreamDraft(){
  const materials=labProductionMaterialsValue(),resolved=materials.map(material=>({material,item:(state.medranoLabItems||[]).find(item=>item.id===material.id)}));
  if(materials.length<3||resolved.some(row=>!row.item||!row.material.cantidad))return null;
  const resinRows=resolved.filter(row=>row.material.category==='resina'&&row.item.unidad==='g');
  const containerRows=resolved.filter(row=>row.material.category==='insumos'&&row.item.tipo_insumo==='envase'&&row.item.unidad==='unidades'&&row.item.unidad_capacidad==='g');
  const ingredientRows=resolved.filter(row=>row.material.category==='insumos'&&row.item.tipo_insumo!=='envase');
  if(resinRows.length!==1||containerRows.length!==1||!ingredientRows.length||resolved.some(row=>!['resina','insumos'].includes(row.material.category)))return null;
  const resin=resinRows[0],container=containerRows[0],presentation=Number(container.item.capacidad_envase),planned=Number(container.material.cantidad);
  const resinGrams=Number(resin.material.cantidad),totalGrams=ingredientRows.reduce((sum,row)=>sum+labIngredientMass(row),resinGrams),concentration=totalGrams/resinGrams;
  if(totalGrams+1e-9<presentation*planned||!presentation||presentation<=0||!Number.isInteger(planned)||planned<=0||!Number.isFinite(concentration)||concentration<=1)return null;
  const profile=medranoCannabinoidProfile(resin.item),ratio=medranoCannabinoidRatio(resin.item),genetic=resin.item.genetica_id?medranoLabGeneticName(resin.item):'';
  if(!fullSpectrumProfiles.includes(resin.item.perfil_cannabinoide)||medranoCannabinoidRatioRequired(resin.item.perfil_cannabinoide)&&!resin.item.proporcion_cannabinoides)return null;
  const details=[profile,ratio!=='—'&&ratio!=='Sin cargar'?`Ratio ${ratio}`:'',`1:${concentration.toLocaleString('es-AR',{maximumFractionDigits:2})}`,`${presentation.toLocaleString('es-AR',{maximumFractionDigits:2})} g`].filter(Boolean);
  return{name:`Crema · ${details.join(' · ')}`.slice(0,180),resin,container,ingredients:ingredientRows,presentation,planned,profile,ratio,genetic,resinGrams,totalGrams,concentration,metadata:{perfil:resin.item.perfil_cannabinoide,proporcion:resin.item.proporcion_cannabinoides||null,genetica_id:resin.item.genetica_id||null,genetica:genetic||null,lote_resina:resin.item.lote||null,resina_producto:resin.item.nombre,resina_gramos:resinGrams,concentracion:concentration,presentacion_cantidad:presentation,presentacion_unidad:'g',unidades_previstas:planned,envase_id:container.item.id}};
}
function setupLabFinalOilFields(metadata={}){
  const pure=(state.medranoLabItems||[]).filter(medranoIsCarrierOil);
  const containers=(state.medranoLabItems||[]).filter(i=>i.categoria==='insumos'&&i.activo&&i.tipo_insumo==='envase'&&i.unidad==='unidades'&&i.unidad_capacidad==='ml');
  $('lab-final-oil-pure').parentElement.firstChild.textContent='Aceite puro (se calcularán los ml necesarios)';
  $('lab-final-oil-container').parentElement.firstChild.textContent='Tamaño de gotero';
  $('lab-final-oil-pure').innerHTML='<option value="">Seleccionar aceite puro</option>'+pure.map(i=>`<option value="${escapeHtml(i.id)}">${escapeHtml(formatMeasurementText(i.nombre))} · ${labMaterialLabel(i)}</option>`).join('');
  $('lab-final-oil-container').innerHTML='<option value="">Seleccionar gotero</option>'+containers.map(i=>`<option value="${escapeHtml(i.id)}">${escapeHtml(formatMeasurementText(i.nombre))} · capacidad: ${Number(i.capacidad_envase).toLocaleString('es-AR',{maximumFractionDigits:2})} ml · ${labMaterialLabel(i)}</option>`).join('');
  $('lab-final-oil-profile').value=metadata.perfil||'';
  $('lab-final-oil-ratio').value=metadata.proporcion||'';
  $('lab-final-oil-concentration').value=metadata.concentracion||'';
  $('lab-final-oil-count').value=metadata.unidades_previstas||'';
  $('lab-final-oil-pure').value=metadata.aceite_puro_id||'';
  $('lab-final-oil-container').value=metadata.envase_id||'';
}
function syncLabFinalOilSourceRows(jobRows=[]){
  const names=$('lab-final-oil-profile').value.split('-').filter(Boolean),saved=new Map();
  $('lab-production-materials').querySelectorAll('.lab-production-material').forEach(row=>{
    const id=row.querySelector('.lab-material-id').value,item=(state.medranoLabItems||[]).find(stock=>stock.id===id);
    if(item?.perfil_cannabinoide)saved.set(item.perfil_cannabinoide,{id,quantity:row.querySelector('.lab-material-quantity').value});
  });
  for(const material of jobRows){
    const item=(state.medranoLabItems||[]).find(stock=>stock.id===material.stock_id);
    if(item?.perfil_cannabinoide)saved.set(item.perfil_cannabinoide,{id:item.id,quantity:material.cantidad});
  }
  $('lab-production-materials').innerHTML=names.map(name=>{
    const previous=saved.get(name),compatible=(state.medranoLabItems||[]).filter(item=>item.categoria==='aceites'&&item.activo&&item.unidad==='ml'&&item.es_aceite_base&&item.perfil_cannabinoide===name);
    const selected=previous?.id||(compatible.length===1?compatible[0].id:'');
    return labProductionMaterialRow('aceites',selected,previous?.quantity||'',name);
  }).join('');
  $('lab-production-materials').querySelectorAll('.lab-material-id').forEach(input=>input.onchange=refreshLabFinalOilDraft);
  refreshLabFinalOilDraft();
}
function labFinalOilDraft(){
  const profile=$('lab-final-oil-profile').value,names=profile.split('-').filter(Boolean),rawRatio=$('lab-final-oil-ratio').value.trim();
  const ratio=rawRatio.split(/[-:]/).filter(Boolean).map(Number),concentration=Number($('lab-final-oil-concentration').value),count=Number($('lab-final-oil-count').value);
  const pure=(state.medranoLabItems||[]).find(i=>i.id===$('lab-final-oil-pure').value),container=(state.medranoLabItems||[]).find(i=>i.id===$('lab-final-oil-container').value);
  const rows=[...$('lab-production-materials').querySelectorAll('.lab-production-material')],sources=rows.map(row=>({row,item:(state.medranoLabItems||[]).find(i=>i.id===row.querySelector('.lab-material-id').value)}));
  const weights=names.length===1&&(!rawRatio||ratio.length===1)?[1]:ratio;
  if(!names.length||weights.length!==names.length||weights.some(x=>!Number.isFinite(x)||x<=0)||!Number.isFinite(concentration)||concentration<=1||!Number.isInteger(count)||count<=0||!medranoIsCarrierOil(pure)||!container||container.tipo_insumo!=='envase'||container.unidad!=='unidades'||container.unidad_capacidad!=='ml'||!Number(container.capacidad_envase)||sources.length!==names.length||sources.some(x=>!x.item))return null;
  const byProfile=new Map(sources.map(source=>[source.item.perfil_cannabinoide,source]));
  if(byProfile.size!==names.length||names.some(name=>!byProfile.has(name))||sources.some(source=>source.row.dataset.requiredProfile!==source.item.perfil_cannabinoide))return null;
  const totalVolume=Number(container.capacidad_envase)*count,totalEquivalent=totalVolume/concentration,totalWeight=weights.reduce((sum,value)=>sum+value,0),parts=[],materials=[];
  let cannabinoidVolume=0;
  names.forEach((name,index)=>{
    const source=byProfile.get(name),amount=totalEquivalent*(weights[index]/totalWeight)*Number(source.item.concentracion_denominador);
    cannabinoidVolume+=amount;materials.push({id:source.item.id,cantidad:amount,category:'aceites'});parts.push(`${amount.toLocaleString('es-AR',{maximumFractionDigits:3})} ml ${source.item.nombre}`);
  });
  const pureVolume=totalVolume-cannabinoidVolume;
  if(!Number.isFinite(pureVolume)||pureVolume<=0)return null;
  materials.push({id:pure.id,cantidad:pureVolume,category:'insumos'},{id:container.id,cantidad:count,category:'insumos'});
  const ratioLabel=weights.join(':'),presentation=Number(container.capacidad_envase),base=[...new Map([pure.nombre,...names.map(name=>byProfile.get(name).item.base_aceite)].filter(Boolean).map(n=>[n.trim().toLowerCase(),n.trim()])).values()].join(' + ');
  return{name:`Aceite · ${base} · ${profile} · Ratio ${ratioLabel} · 1:${concentration.toLocaleString('es-AR',{maximumFractionDigits:2})} · ${presentation.toLocaleString('es-AR',{maximumFractionDigits:2})} ml`.slice(0,180),profile,ratio:ratioLabel,concentration,count,presentation,pure,container,pureVolume,totalVolume,parts,materials,metadata:{perfil:profile,proporcion:ratioLabel,concentracion:concentration,base,unidades_previstas:count,presentacion_ml:presentation,aceite_puro_id:pure.id,envase_id:container.id}};
}
function refreshLabFinalOilDraft(){
  if($('lab-production-type').value!=='aceite_final')return;
  const draft=labFinalOilDraft();
  if(draft){
    const amounts=new Map(draft.materials.filter(x=>x.category==='aceites').map(x=>[x.id,x.cantidad]));
    $('lab-production-materials').querySelectorAll('.lab-production-material').forEach(row=>{const input=row.querySelector('.lab-material-quantity'),id=row.querySelector('.lab-material-id').value;input.value=amounts.has(id)?String(Number(amounts.get(id).toFixed(6))):''});
  }
  labProductionOutputOptions();
}
function labRecipeAmount(value,maximumFractionDigits=3){return Number(value).toLocaleString('es-AR',{maximumFractionDigits})}
function labRecipeSummaryMarkup({title,product='',metrics=[],materials=[],result='',note=''}){
  return `<section class="lab-recipe-card"><header class="lab-recipe-head"><span>Receta calculada</span><strong>${escapeHtml(title)}</strong>${product?`<small>${escapeHtml(formatMeasurementText(product))}</small>`:''}</header>${metrics.length?`<dl class="lab-recipe-metrics">${metrics.filter(item=>item.value!==''&&item.value!==null&&item.value!==undefined).map(item=>`<div><dt>${escapeHtml(item.label)}</dt><dd>${escapeHtml(String(item.value))}</dd></div>`).join('')}</dl>`:''}${materials.length?`<div class="lab-recipe-materials"><h4>Materias primas</h4><ul>${materials.map(item=>`<li>${escapeHtml(formatMeasurementText(item))}</li>`).join('')}</ul></div>`:''}${result?`<div class="lab-recipe-result"><span>Resultado esperado</span><strong>${escapeHtml(result)}</strong></div>`:''}${note?`<p class="lab-recipe-note">${escapeHtml(note)}</p>`:''}</section>`;
}
function labRecipePendingMarkup(message){return `<div class="lab-recipe-pending"><strong>Completá la receta</strong><span>${escapeHtml(message)}</span></div>`}
function labProductionOutputOptions(selected='',selectedName=''){
  updateLabMassFields();
  const type=$('lab-production-type').value,category=medranoProductionCategory[type];
  const other=type==='otra_produccion';
  $('other-fields').hidden=!other;
  $('lab-production-output-field').hidden=other;
  $('lab-production-name').maxLength=other?100:180;
  if(other){
    $('lab-production-resin-meta').hidden=true;
    $('lab-production-oil-summary').hidden=true;
    $('lab-production-name-field').hidden=false;
    $('lab-production-unit-field').hidden=false;
    $('lab-production-unit').disabled=false;
    $('lab-production-output').innerHTML='';
    $('other-families').innerHTML=[...new Set(state.medranoProductCatalog.filter(p=>p.categoria==='cremas'&&p.familia_v106&&p.familia_v106!=='Cremas').map(p=>p.familia_v106))].map(f=>`<option value="${escapeHtml(f)}"></option>`).join('');
    return;
  }
  $('lab-production-output-field').firstChild.textContent=type==='aceite_final'?'Resultado automático':'Producto obtenido';
  $('lab-production-resin-meta').hidden=type!=='resina';
  $('lab-production-oil-summary').hidden=!['aceite_base','aceite_final','crema','capsulas'].includes(type);
  if(type==='resina'){
    const resinProducts=state.medranoProductCatalog.filter(product=>product.categoria==='resina'&&product.activo!==false);
    $('lab-production-output').innerHTML='<option value="">Seleccionar producto</option>'+resinProducts.map(product=>`<option value="${escapeHtml(product.nombre)}" ${product.nombre===selectedName?'selected':''}>${escapeHtml(product.nombre)}</option>`).join('');
    $('lab-production-name-field').hidden=true;
    $('lab-production-unit-field').hidden=true;
    $('lab-production-unit').value='g';
    $('lab-production-unit').disabled=true;
    $('lab-production-output').onchange=null;
    return;
  }
  if(type==='aceite_base'){
    const draft=labOilBaseDraft();
    $('lab-production-output').innerHTML=`<option value="${escapeHtml(draft?.name||'')}">${escapeHtml(draft?.name||'Completá la resina y el aceite de la base')}</option>`;
    $('lab-production-name-field').hidden=true;
    $('lab-production-unit-field').hidden=true;
    $('lab-production-unit').value='ml';
    $('lab-production-unit').disabled=true;
    $('lab-production-oil-summary').innerHTML=draft?labRecipeSummaryMarkup({title:'Aceite base a granel',product:draft.name,metrics:[{label:'Perfil',value:draft.profile},{label:'Ratio',value:draft.ratio||'—'},{label:'Concentración',value:`1:${labRecipeAmount(draft.concentration,2)}`},{label:'Resina equivalente',value:`${labRecipeAmount(draft.resinEquivalent)} g`}],materials:draft.parts,result:`${labRecipeAmount(draft.totalVolume,2)} ml teóricos`,note:'Al finalizar se cargará el rendimiento real obtenido.'}):labRecipePendingMarkup('Agregá al menos una fuente cannabinoide (resina o aceite preparado) y otro componente para calcular el aceite.');
    $('lab-production-output').onchange=null;
    return;
  }
  if(type==='aceite_final'){
    const draft=labFinalOilDraft();
    $('lab-production-output').innerHTML=`<option value="${escapeHtml(draft?.name||'')}">${escapeHtml(draft?.name||'Completá la receta, los aceites base y el envase')}</option>`;
    $('lab-production-name-field').hidden=true;$('lab-production-unit-field').hidden=true;$('lab-production-unit').value='unidades';$('lab-production-unit').disabled=true;
    $('lab-production-oil-summary').innerHTML=draft?labRecipeSummaryMarkup({title:`Receta para ${draft.count} gotero${draft.count===1?'':'s'}`,product:draft.name,metrics:[{label:'Perfil',value:draft.profile},{label:'Ratio',value:draft.ratio||'—'},{label:'Concentración',value:`1:${labRecipeAmount(draft.concentration,2)}`},{label:'Volumen final',value:`${labRecipeAmount(draft.totalVolume)} ml`}],materials:[...draft.parts,`${labRecipeAmount(draft.pureVolume)} ml de ${draft.pure.nombre}`,`${draft.count} gotero${draft.count===1?'':'s'} de ${labRecipeAmount(draft.presentation,2)} ml`],result:`${draft.count} aceite${draft.count===1?'':'s'} terminado${draft.count===1?'':'s'}`,note:'Los selectores muestran el stock disponible, pero sólo se descontarán las cantidades calculadas cuando Laboratorio confirme el resultado real.'}):labRecipePendingMarkup('Elegí el perfil final y completá el ratio, la concentración, la cantidad de goteros, el aceite puro y el tamaño del gotero.');
    $('lab-production-output').onchange=null;return;
  }
  if(type==='capsulas'){
    const draft=labCapsuleDraft();
    $('lab-production-output').innerHTML=`<option value="${escapeHtml(draft?.name||'')}">${escapeHtml(draft?.name||'Elegí una resina y un insumo de cápsulas con tamaño')}</option>`;
    $('lab-production-name-field').hidden=true;
    $('lab-production-unit-field').hidden=true;
    $('lab-production-unit').value='unidades';
    $('lab-production-unit').disabled=true;
    $('lab-production-oil-summary').innerHTML=draft?labRecipeSummaryMarkup({title:'Producción de cápsulas',product:draft.name,metrics:[{label:'Tamaño',value:`${labRecipeAmount(draft.size)} g`},{label:'Genética',value:draft.genetic&&draft.genetic!=='Sin identificar'?draft.genetic:'—'},{label:'Perfil',value:draft.profile||'—'},{label:'Ratio',value:draft.ratio&&draft.ratio!=='Sin cargar'?draft.ratio:'—'},{label:'Lote',value:draft.resin.item.lote||'—'}],materials:[`${labRecipeAmount(draft.resin.material.cantidad)} g de ${draft.resin.item.nombre}`,`${labRecipeAmount(draft.capsule.material.cantidad,0)} unidades de ${draft.capsule.item.nombre}`],result:`${labRecipeAmount(draft.planned,0)} cápsula${draft.planned===1?'':'s'} planificada${draft.planned===1?'':'s'}`,note:'Al finalizar se ingresará la cantidad que salió realmente.'}):labRecipePendingMarkup('El insumo de cápsulas debe indicar el tamaño en su nombre (por ejemplo, “Cápsulas de 1 g”) y estar medido en unidades.');
    $('lab-production-output').onchange=null;
    return;
  }
  if(type==='crema'){
    const draft=labCreamDraft();
    $('lab-production-output').innerHTML=`<option value="${escapeHtml(draft?.name||'')}">${escapeHtml(draft?.name||'Elegí una resina, la base y un frasco con capacidad en gramos')}</option>`;
    $('lab-production-name-field').hidden=true;
    $('lab-production-unit-field').hidden=true;
    $('lab-production-unit').value='unidades';
    $('lab-production-unit').disabled=true;
    $('lab-production-oil-summary').innerHTML=draft?labRecipeSummaryMarkup({title:'Producción de cremas',product:draft.name,metrics:[{label:'Presentación',value:`${labRecipeAmount(draft.presentation,2)} g`},{label:'Perfil',value:draft.profile},{label:'Ratio',value:draft.ratio&&draft.ratio!=='Sin cargar'?draft.ratio:'—'},{label:'Concentración',value:`1:${labRecipeAmount(draft.concentration,2)}`},{label:'Peso de la mezcla',value:`${labRecipeAmount(draft.totalGrams,2)} g`}],materials:[`${labRecipeAmount(draft.resinGrams)} g de ${draft.resin.item.nombre}`,...draft.ingredients.map(row=>`${labRecipeAmount(row.material.cantidad)} ${row.item.unidad} de ${row.item.nombre}`),`${labRecipeAmount(draft.container.material.cantidad,0)} frasco${draft.container.material.cantidad===1?'':'s'} de ${labRecipeAmount(draft.presentation,2)} g`],result:`${labRecipeAmount(draft.planned,0)} crema${draft.planned===1?'':'s'} de ${labRecipeAmount(draft.presentation,2)} g`,note:'Al finalizar se cargará la cantidad que salió realmente.'}):labRecipePendingMarkup('La crema necesita una resina trazable, al menos un ingrediente de base y un frasco con capacidad en gramos.');
    $('lab-production-output').onchange=null;
    return;
  }
  $('lab-production-unit-field').hidden=false;
  $('lab-production-output').innerHTML=`<option value="">Nuevo producto</option>${(state.medranoLabItems||[]).filter(i=>i.categoria===category&&(i.activo||i.id===selected)).map(i=>`<option value="${escapeHtml(i.id)}" ${i.id===selected?'selected':''}>${escapeHtml(i.nombre)} (${escapeHtml(i.unidad)})</option>`).join('')}`;
  $('lab-production-output').onchange=()=>{
    const item=(state.medranoLabItems||[]).find(i=>i.id===$('lab-production-output').value);
    $('lab-production-name-field').hidden=Boolean(item);
    $('lab-production-unit').disabled=Boolean(item);
    if(item)$('lab-production-unit').value=item.unidad;
  };
  $('lab-production-output').onchange();
}
function labProductionMaterialDefaults(job=null){
  const type=$('lab-production-type').value;
  const jobRows=job?(state.medranoLabMaterials||[]).filter(x=>x.trabajo_id===job.id):[];
  if(type==='aceite_final'){
    $('lab-production-add-material').hidden=true;
    $('lab-production-oil-additions').hidden=true;
    syncLabFinalOilSourceRows(jobRows.filter(row=>row.categoria==='aceites'));
    return;
  }
  const rows=type==='aceite_final'?jobRows.filter(x=>x.categoria==='aceites'):jobRows;
  const required=type==='otra_produccion'?['insumos']:type==='resina'?['flores']:type==='crema'?['resina','insumos','insumos']:['resina','insumos'];
  $('lab-production-materials').innerHTML=rows.length?rows.map(x=>labProductionMaterialRow(x.categoria,x.stock_id,x.cantidad,'',x.masa_pesada_g)).join(''):required.map(x=>labProductionMaterialRow(x)).join('');
  $('lab-production-add-material').hidden=['resina','aceite_base'].includes(type);
  $('lab-production-add-material').textContent='+ Agregar insumo';
  $('lab-production-oil-additions').hidden=type!=='aceite_base';
  $('lab-production-materials').querySelectorAll('.lab-material-remove').forEach(b=>b.onclick=()=>{b.closest('.lab-production-material').remove();if(type==='aceite_final')refreshLabFinalOilDraft();else if(['aceite_base','crema','capsulas'].includes(type))labProductionOutputOptions()});
  $('lab-production-materials').querySelectorAll('.lab-material-id').forEach(input=>input.onchange=()=>{if(type==='resina'&&!job)$('lab-production-output').value='';if(type==='aceite_final')refreshLabFinalOilDraft();else if(['aceite_base','crema','capsulas'].includes(type))labProductionOutputOptions()});
  $('lab-production-materials').querySelectorAll('.lab-material-quantity').forEach(input=>input.oninput=()=>{if(['aceite_base','crema','capsulas'].includes(type))labProductionOutputOptions()});
}
function addLabProductionMaterial(category){
  const div=document.createElement('div');div.innerHTML=labProductionMaterialRow(category);const row=div.firstElementChild;$('lab-production-materials').append(row);
  row.querySelector('.lab-material-remove')?.addEventListener('click',()=>{row.remove();if($('lab-production-type').value==='aceite_final')refreshLabFinalOilDraft();else if(['aceite_base','crema','capsulas'].includes($('lab-production-type').value))labProductionOutputOptions()});
  row.querySelector('.lab-material-id').onchange=()=>{if($('lab-production-type').value==='aceite_final')refreshLabFinalOilDraft();else if(['aceite_base','crema','capsulas'].includes($('lab-production-type').value))labProductionOutputOptions()};
  row.querySelector('.lab-material-quantity').oninput=()=>{if(['aceite_base','crema','capsulas'].includes($('lab-production-type').value))labProductionOutputOptions()};
  if(['aceite_base','crema','capsulas'].includes($('lab-production-type').value))labProductionOutputOptions();
}
function openLabProduction(job=null,orderItem=null){
  if(!canManageMedrano()||!state.medranoProductionReady)return;
  state.pendingLabOrderItem=orderItem||null;
  state.editMedranoLabJob=job;
  $('lab-production-title').textContent=orderItem?'Preparar aceite de comanda':job?'Editar producción':'Nueva producción';
  $('lab-production-type').value=orderItem?'aceite_final':job?.tipo||'resina';
  const recipe=medranoCustomOilRecipe(orderItem);
  const pure=recipe?(state.medranoLabItems||[]).find(item=>item.activo&&item.categoria==='insumos'&&item.tipo_insumo!=='envase'&&item.unidad==='ml'&&item.nombre.localeCompare(recipe.base,'es-AR',{sensitivity:'base'})===0):null;
  const container=recipe?(state.medranoLabItems||[]).find(item=>item.activo&&item.categoria==='insumos'&&item.tipo_insumo==='envase'&&item.unidad_capacidad==='ml'&&Number(item.capacidad_envase)===recipe.presentacion_ml):null;
  const metadata=orderItem?{perfil:recipe?.perfil||'',proporcion:recipe?.proporcion||'',concentracion:recipe?.concentracion||'',unidades_previstas:recipe?.unidades||'',base:recipe?.base||'',presentacion_ml:recipe?.presentacion_ml||'',aceite_puro_id:pure?.id||'',envase_id:container?.id||''}:job?.resultado_metadata||{};
  $('lab-production-final-oil-fields').hidden=$('lab-production-type').value!=='aceite_final';
  setupLabFinalOilFields(metadata);
  labProductionMaterialDefaults(job);
  $('lab-production-name').value=job?.resultado_stock_id?'':job?.producto||'';
  $('lab-production-unit').value=job?.resultado_unidad||({resina:'g',aceite_base:'ml',aceite_final:'unidades',crema:'unidades',capsulas:'unidades'}[$('lab-production-type').value]);
  $('lab-production-resin-profile').value=metadata.perfil||'';
  $('lab-production-resin-ratio').value=metadata.proporcion||'';
  $('lab-production-expected').value=metadata.resultado_esperado??'';
  $('lab-production-detail').value=orderItem?`Aceite a pedido · Comanda ${orderItem.comanda_id}`:job?.detalle||'';
  labProductionOutputOptions(job?.resultado_stock_id||'',job?.producto||'');
  $('other-family').value=metadata.familia||'';
  $('other-expected').value=metadata.resultado_esperado||'';
  if(job?.tipo==='otra_produccion')$('lab-production-name').value=metadata.nombre||'';
  [...$('lab-production-type').options].find(o=>o.value==='otra_produccion').disabled=Boolean(job&&job.tipo!=='otra_produccion');
  if(orderItem||job?.tipo==='otra_produccion')$('lab-production-type').disabled=true;
  else $('lab-production-type').disabled=false;
  $('lab-production-dialog').showModal();
}
async function saveLabProduction(){
  const type=$('lab-production-type').value,output=$('lab-production-output').value;
  if(type==='otra_produccion'){
    const rows=labProductionMaterialsValue(),unit=$('lab-production-unit').value,qty=Number($('other-expected').value);
    const family=$('other-family').value.trim(),name=$('lab-production-name').value.trim();
    if(!family||!name||!Number.isFinite(qty)||qty<=0||unit==='unidades'&&!Number.isInteger(qty))throw new Error('Revisá categoría, nombre y cantidad prevista.');
    if(!rows.length||rows.length>40||rows.some(r=>!r.id||!Number.isFinite(r.cantidad)||r.cantidad<=0)||new Set(rows.map(r=>r.id)).size!==rows.length)throw new Error('Revisá los insumos y las cantidades. Cargá cada lote una sola vez.');
    validateLabMaterials(rows);
    const q=await db.rpc('guardar_otro_v106',{p_id:state.editMedranoLabJob?.id||null,p_familia:family,p_nombre:name,p_unidad:unit,p_previsto:qty,p_insumos:rows.map(({id,cantidad})=>({id,cantidad})),p_detalle:$('lab-production-detail').value.trim()});
    if(q.error)throw q.error;
    closeDialog('lab-production-dialog');state.editMedranoLabJob=null;await refreshMedranoModules('laboratory','orders');return;
  }
  const draft=type==='aceite_base'?labOilBaseDraft():null;
  const finalOilDraft=type==='aceite_final'?labFinalOilDraft():null;
  const creamDraft=type==='crema'?labCreamDraft():null;
  const capsuleDraft=type==='capsulas'?labCapsuleDraft():null;
  const item=['resina','aceite_base','aceite_final','crema','capsulas'].includes(type)?null:(state.medranoLabItems||[]).find(i=>i.id===output);
  const name=type==='resina'?output:type==='aceite_base'?draft?.name||'':type==='aceite_final'?finalOilDraft?.name||'':type==='crema'?creamDraft?.name||'':type==='capsulas'?capsuleDraft?.name||'':item?.nombre||$('lab-production-name').value.trim(),unit=type==='resina'?'g':type==='aceite_base'?'ml':['aceite_final','crema','capsulas'].includes(type)?'unidades':item?.unidad||$('lab-production-unit').value;
  const materials=type==='aceite_final'&&finalOilDraft?finalOilDraft.materials:labProductionMaterialsValue();
  const expected=type==='resina'?Number($('lab-production-expected').value):type==='aceite_base'?draft?.totalVolume:type==='aceite_final'?finalOilDraft?.count:type==='crema'?creamDraft?.planned:type==='capsulas'?capsuleDraft?.planned:null;
  const baseMetadata=type==='resina'?{perfil:$('lab-production-resin-profile').value,proporcion:$('lab-production-resin-ratio').value.trim()||null}:type==='aceite_base'&&draft?{perfil:draft.profile,proporcion:draft.ratio||null,base:draft.base,concentracion:draft.concentration}:type==='aceite_final'&&finalOilDraft?finalOilDraft.metadata:type==='crema'&&creamDraft?creamDraft.metadata:type==='capsulas'&&capsuleDraft?capsuleDraft.metadata:{};
  const metadata={...baseMetadata,resultado_esperado:expected,resultado_esperado_unidad:unit};
  if(!medranoProductionCategory[type]||!name||name.length>180||!materials.length||new Set(materials.map(m=>m.id)).size!==materials.length||materials.some(m=>!m.id||!Number.isFinite(m.cantidad)||m.cantidad<=0)||$('lab-production-detail').value.length>2000)throw new Error('Revisá el producto obtenido y las cantidades de materias primas.');
  if(type==='resina'&&!fullSpectrumProfiles.includes(metadata.perfil))throw new Error('Seleccioná el perfil de cannabinoides de la resina.');
  if(type==='resina'&&medranoCannabinoidRatioRequired(metadata.perfil)&&!metadata.proporcion)throw new Error('Indicá la proporción de cannabinoides de la resina, por ejemplo 1-1 o 1-2.');
  if(type==='resina'&&(!Number.isFinite(expected)||expected<=0))throw new Error('Indicá el resultado esperado de la extracción en gramos.');
  if(type==='resina'&&(materials.length!==1||materials[0].category!=='flores')||type==='aceite_base'&&!draft||type==='aceite_final'&&!finalOilDraft||type==='crema'&&!creamDraft||type==='capsulas'&&!capsuleDraft||!['resina','aceite_base','aceite_final','crema','capsulas'].includes(type)&&!materials.some(m=>m.category==='resina'))throw new Error(type==='capsulas'?'Revisá la resina, las cápsulas y el peso total de relleno para las unidades previstas.':type==='crema'?'Revisá la resina, los gramos de ingredientes y la capacidad de los frascos previstos.':type==='aceite_final'?'Completá la receta y elegí un aceite base simple por cannabinoide, el aceite puro y el gotero.':'Elegí las materias primas necesarias para este trabajo.');
  validateLabMaterials(materials);
  const payload=materials.map(({id,cantidad,masa_pesada_g})=>({id,cantidad,masa_pesada_g}));
  const q=type==='aceite_final'?await db.rpc(state.pendingLabOrderItem?'preparar_aceite_pedido_v89':'guardar_produccion_aceite_final',{...(state.pendingLabOrderItem?{p_item:state.pendingLabOrderItem.id}:{p_id:state.editMedranoLabJob?.id||null}),p_aceites:materials.filter(x=>x.category==='aceites').map(x=>x.id),p_aceite_puro_id:finalOilDraft.pure.id,p_envase_id:finalOilDraft.container.id,p_perfil:finalOilDraft.profile,p_proporcion:finalOilDraft.ratio,p_concentracion:finalOilDraft.concentration,p_unidades:finalOilDraft.count,p_detalle:$('lab-production-detail').value.trim()}):type==='crema'?await db.rpc('guardar_produccion_crema',{p_id:state.editMedranoLabJob?.id||null,p_insumos:payload,p_detalle:$('lab-production-detail').value.trim()}):await db.rpc('guardar_produccion_laboratorio',{p_id:state.editMedranoLabJob?.id||null,p_tipo:type,p_insumos:payload,p_producto:name,p_producto_id:['resina','aceite_base','capsulas'].includes(type)?null:output||null,p_unidad:unit,p_detalle:$('lab-production-detail').value.trim(),p_metadata:metadata});
  if(q.error)throw q.error;
  closeDialog('lab-production-dialog');state.editMedranoLabJob=null;state.pendingLabOrderItem=null;await refreshMedranoModules('laboratory','orders');
}
function labProductionExpected(job,materials=[]){
  const metadata=job?.resultado_metadata||{};
  const saved=Number(metadata.resultado_esperado);
  if(Number.isFinite(saved)&&saved>0)return saved;
  const legacy=Number(job?.tipo==='capsulas'?metadata.capsulas_previstas:metadata.unidades_previstas);
  if(Number.isFinite(legacy)&&legacy>0)return legacy;
  if(job?.tipo==='aceite_base'){
    const calculated=materials.reduce((sum,row)=>sum+Number(row.cantidad||0),0);
    if(calculated>0)return calculated;
  }
  return null;
}
function labProductionResultText(job,value){
  if(value===null||value===undefined||!Number.isFinite(Number(value)))return 'No registrado';
  const quantity=Number(value).toLocaleString('es-AR',{maximumFractionDigits:3});
  const unit=job.tipo==='aceite_final'?'gotero':job.tipo==='crema'?'frasco':job.tipo==='capsulas'?'cápsula':job.resultado_unidad||'';
  const plural=Number(value)===1?'':unit==='cápsula'?'s':'s';
  return `${quantity} ${unit}${['gotero','frasco','cápsula'].includes(unit)?plural:''}`.trim();
}
function openLabProductionFinish(job){
  state.finishMedranoLabJob=job;
  const materials=(state.medranoLabMaterials||[]).filter(row=>row.trabajo_id===job.id),expected=labProductionExpected(job,materials);
  $('lab-production-finish-summary').textContent=`${job.producto} · Resultado esperado: ${labProductionResultText(job,expected)}. Ingresá el resultado obtenido realmente.`;
  $('lab-production-return-label').firstChild.textContent=job.tipo==='capsulas'?'Cápsulas obtenidas':job.tipo==='crema'?'Frascos obtenidos':job.tipo==='aceite_final'?'Goteros obtenidos':'Rendimiento real';
  $('lab-production-return').value='';configureWholeUnitInput($('lab-production-return'),job.resultado_unidad,false);
  $('lab-base-concentration').value='';$('lab-base-loss-note').value='';
  const loss=$('lab-base-loss'),field=$('lab-production-return');
  field.oninput=()=>{loss.hidden=!(job.tipo==='aceite_base'&&Number(field.value)>0&&Number(field.value)<Number(job.resultado_metadata?.volumen_teorico))};
  const named=['crema','capsulas','aceite_final','otra_produccion'].includes(job.tipo);
  $('formula-finish').hidden=!named;
  const alias=$('formula-alias'),match=$('formula-match'),choice=$('formula-product'),confirmButton=$('lab-production-finish-confirm');
  alias.value='';alias.disabled=true;alias.parentElement.hidden=true;
  choice.replaceChildren();choice.disabled=true;choice.onchange=null;
  const request={job};
  state.commercialChoice=request;
  confirmButton.disabled=named;
  if(named){
    match.textContent='Buscando productos compatibles…';
    db.rpc('opciones_producto_v113',{p_id:job.id}).then(({data,error})=>{
      if(state.commercialChoice!==request||state.finishMedranoLabJob!==job)return;
      if(error||!data?.clave){
        match.textContent=error?.code==='PGRST202'?'Falta instalar Productos_113.sql en Supabase.':error?.message||'No se pudo verificar el catálogo. Cerrá y volvé a intentar.';
        return;
      }
      request.key=data.clave;
      const options=data.opciones;
      if(!data.exacta&&options.length)choice.add(new Option('Elegí un producto o creá uno nuevo',''));
      for(const p of options){
        const price=job.tipo==='aceite_final'?'Precio automático':Number(p.precio)>0?formatTokens(p.precio):'Sin precio';
        choice.add(new Option(p.nombre+' · '+price,p.id));
      }
      if(!data.exacta)choice.add(new Option('+ Crear producto comercial','new'));
      choice.disabled=!!data.exacta;
      choice.value=data.exacta||(options.length?'':'new');
      choice.onchange=()=>{
        const selected=options.find(p=>p.id===choice.value);
        const create=choice.value==='new';
        alias.disabled=alias.parentElement.hidden=!create;
        confirmButton.disabled=!choice.value;
        match.textContent=data.exacta?'Esta fórmula ya está vinculada. Se agregará un lote al mismo producto.':
          create?(options.length?'Se creará otra ficha. Usá un nombre distinto si el automático ya existe.':'No hay fichas compatibles con producción registrada. Se creará una nueva.'):
          selected?'Se agregará un lote a «'+selected.nombre+'». Verificá que corresponda al mismo producto. Producción anterior: '+selected.referencia+'. Esta fórmula quedará vinculada para las próximas veces.':
          'Encontramos productos compatibles. Compará la presentación y los ingredientes antes de elegir. Cada lote conserva su trazabilidad.';
      };
      choice.onchange();
    }).catch(()=>{if(state.commercialChoice===request)match.textContent='No se pudo consultar el catálogo. Cerrá y volvé a intentar.'});
  }
  field.oninput();$('lab-production-finish-dialog').showModal();
}
async function finishLabProduction(){
  const job=state.finishMedranoLabJob,raw=$('lab-production-return').value,value=Number(raw);
  if(!job||!raw||!Number.isFinite(value)||value<=0||job.resultado_unidad==='unidades'&&!Number.isInteger(value))throw new Error('Ingresá el rendimiento real.');
  const m=job.resultado_metadata||{},materials=state.medranoLabMaterials.filter(row=>row.trabajo_id===job.id);
  if(job.tipo==='resina'&&materials.length&&value>materials.reduce((sum,row)=>sum+Number(row.cantidad),0))throw new Error('El rendimiento supera los gramos de flor usados.');
  const units=Number(m.unidades_previstas??m.capsulas_previstas);
  if(job.resultado_unidad==='unidades'&&units>0&&value>units)throw new Error('El resultado supera la cantidad de envases prevista.');
  const loss=job.tipo==='aceite_base'&&value<Number(m.volumen_teorico);
  const args={p_id:job.id,p_retorno:value};
  if(loss){
    args.p_concentracion=Number($('lab-base-concentration').value);
    args.p_motivo=$('lab-base-loss-note').value.trim();
    if(args.p_concentracion<=1||args.p_motivo.length<3)throw new Error('Ingresá la concentración verificada y la explicación de la merma.');
  }
  const named=['crema','capsulas','aceite_final','otra_produccion'].includes(job.tipo);
  if(named){
    const choice=$('formula-product').value,selection=state.commercialChoice;
    if(selection?.job!==job||!selection.key||!choice)throw new Error('Esperá la consulta y elegí el producto comercial.');
    args.p_clave=selection.key;
    args.p_producto=choice==='new'?null:choice;
    args.p_nombre=choice==='new'?$('formula-alias').value.trim()||null:null;
  }
  const q=named?await db.rpc('cerrar_producto_v113',args):loss?await db.rpc('finalizar_base_con_merma_v89',args):await db.rpc('finalizar_produccion_laboratorio',args);
  if(q.error)throw q.error;
  closeDialog('lab-production-finish-dialog');state.finishMedranoLabJob=null;await refreshMedranoModules('laboratory','inventory','catalog','orders');
  if(named&&q.data&&Number(q.data.precio)>0)alert('Producción registrada · '+q.data.nombre+'\nLote '+q.data.lote);
  if(named&&q.data&&!(Number(q.data.precio)>0))alert('Lote '+q.data.lote+' registrado. «'+q.data.nombre+'» quedó sin precio. Administración debe revisar la Lista de precios antes de usarlo en una comanda.');
}
function medranoJobDay(value){return value?new Date(value).toLocaleDateString('en-CA',{timeZone:'America/Argentina/Buenos_Aires'}):''}
function openMedranoLabJobDialog(type='aceite_base',job=null){
  if(!canManageMedrano()||!state.medranoLabJobsReady)return;
  state.editMedranoLabJob=job;
  $('lab-job-title').textContent=job?'Editar trabajo':type==='comanda_paciente'?'Nueva comanda de Laboratorio':'Nuevo trabajo de producción';
  $('lab-job-type').querySelector('option[value="comanda_paciente"]').disabled=!job&&type!=='comanda_paciente';
  $('lab-job-type').value=job?.tipo||type;
  $('lab-job-product').value=job?.producto||'';
  $('lab-job-patient').value=job?.paciente||'';
  $('lab-job-quantity').value=job?.cantidad??'';
  $('lab-job-unit').value=job?.unidad||'';
  configureWholeUnitInput($('lab-job-quantity'),$('lab-job-unit').value,false);
  $('lab-job-detail').value=job?.detalle||'';
  $('lab-job-patients').innerHTML=state.medranoPatients.map(p=>`<option value="${escapeHtml(`${p.nombre||''} ${p.apellido||''}`.trim())}"></option>`).join('');
  $('lab-job-patient-field').hidden=$('lab-job-type').value!=='comanda_paciente';
  $('lab-job-dialog').showModal();
}
async function saveMedranoLabJob(){
  if(!canManageMedrano()||!state.medranoLabJobsReady)throw new Error('No está habilitado el registro de trabajos.');
  const tipo=$('lab-job-type').value,producto=$('lab-job-product').value.trim(),paciente=$('lab-job-patient').value.trim();
  const raw=$('lab-job-quantity').value,cantidad=raw===''?null:Number(raw),unidad=raw===''?null:$('lab-job-unit').value;
  const detalle=$('lab-job-detail').value.trim();
  if(!medranoJobTypes[tipo]||!producto||producto.length>180||tipo==='comanda_paciente'&&!paciente||paciente.length>180||detalle.length>2000||cantidad!==null&&(!Number.isFinite(cantidad)||cantidad<=0||!unidad||unidad==='unidades'&&!Number.isInteger(cantidad)))throw new Error('Revisá el tipo, producto, paciente y cantidad.');
  const q=await db.rpc('guardar_trabajo_laboratorio',{p_id:state.editMedranoLabJob?.id||null,p_tipo:tipo,p_producto:producto,p_paciente:tipo==='comanda_paciente'?paciente:null,p_cantidad:cantidad,p_unidad:unidad,p_detalle:detalle});
  if(q.error)throw q.error;
  closeDialog('lab-job-dialog');state.editMedranoLabJob=null;
  if(state.medranoView==='administracion-comandas')state.medranoView='laboratorio';
  await refreshMedranoModules('laboratory');
}
function medranoLabProductionStockIssue(job){
  if(!job?.produccion_controlada)return null;
  const materials=(state.medranoLabMaterials||[]).filter(material=>String(material.trabajo_id)===String(job.id));
  if(!materials.length)return'No se puede iniciar porque el trabajo no tiene materias primas registradas.';
  for(const material of materials){
    const stock=(state.medranoLabItems||[]).find(item=>String(item.id)===String(material.stock_id));
    if(!stock||stock.activo===false||stock.categoria!==material.categoria||stock.unidad!==material.unidad)return`No se puede iniciar porque cambió o ya no está disponible la materia prima “${material.nombre}”.`;
    const {reserved,available}=labMaterialBalance(stock,job.id),requested=Number(material.cantidad||0),unit=material.unidad||stock.unidad||'';
    if(!Number.isFinite(available)||!Number.isFinite(requested)||available<requested){
      const shownAvailable=Math.max(0,Number.isFinite(available)?available:0).toLocaleString('es-AR',{maximumFractionDigits:2});
      const shownRequested=(Number.isFinite(requested)?requested:0).toLocaleString('es-AR',{maximumFractionDigits:2});
      const reservedText=reserved>0?` (${reserved.toLocaleString('es-AR',{maximumFractionDigits:2})} ${unit} reservados por otras comandas o trabajos)`:'';
      return`No se puede iniciar: stock insuficiente de “${material.nombre}”. Disponible: ${shownAvailable} ${unit}${reservedText}. Solicitado: ${shownRequested} ${unit}.`;
    }
  }
  return null;
}
async function changeMedranoLabJobStatus(job,status){
  if(!canManageMedrano()||!state.medranoLabJobsReady)throw new Error('No está habilitado el registro de trabajos.');
  if(status==='en_proceso'&&job.produccion_controlada){const issue=medranoLabProductionStockIssue(job);if(issue)throw new Error(issue)}
  const action={en_proceso:'iniciar',finalizado:'finalizar',cancelado:'cancelar',pendiente:'reabrir'}[status];
  if(!action||!confirm(`¿${action.charAt(0).toUpperCase()+action.slice(1)} ${job.tipo==='comanda_paciente'?'la comanda':'el trabajo'} “${job.producto}”?`))return;
  const q=await db.rpc('cambiar_estado_trabajo_laboratorio',{p_id:job.id,p_estado:status});
  if(q.error)throw q.error;
  await refreshMedranoModules('laboratory');
}
function medranoLabJobRows(jobs){
  const resultLots=new Map((state.medranoLabItems||[]).map(item=>[item.id,item.lote]));
  return `<div class="stock-table-wrap"><table class="stock-table"><thead><tr><th>Tipo</th><th>Producto / paciente</th><th>Materias primas / resultado</th><th>Estado</th><th>Fecha</th><th>Registrado por</th>${canManageMedrano()?'<th>Acciones</th>':''}</tr></thead><tbody>${jobs.length?jobs.map(job=>{
    const actor=state.perfiles.find(p=>p.id===job.creado_por)?.nombre||'—';
    const materials=(state.medranoLabMaterials||[]).filter(x=>x.trabajo_id===job.id);
    const expected=labProductionExpected(job,materials);
    const resultLot=job.estado==='finalizado'&&job.resultado_stock_id?resultLots.get(job.resultado_stock_id):null;
    const detail=job.produccion_controlada?`<details><summary>${materials.length} materia${materials.length===1?'':'s'} prima${materials.length===1?'':'s'}</summary>${materials.map(x=>`<div>${escapeHtml(typeof formatMeasurementText==='function'?formatMeasurementText(x.nombre):x.nombre)} · ${Number(x.cantidad).toLocaleString('es-AR')} ${escapeHtml(x.unidad)}</div>`).join('')}</details>${job.resultado_cantidad!=null?`<div class="lab-job-result-comparison"><div><span>Resultado esperado</span><strong>${escapeHtml(labProductionResultText(job,expected))}</strong></div><div><span>Resultado obtenido</span><strong>${escapeHtml(labProductionResultText(job,Number(job.resultado_cantidad)))}</strong></div></div>`:expected!=null?`<div class="lab-job-expected"><span>Resultado esperado</span><strong>${escapeHtml(labProductionResultText(job,expected))}</strong></div>`:''}`:job.cantidad==null?'—':`${Number(job.cantidad).toLocaleString('es-AR')} ${escapeHtml(job.unidad||'')}`;
    const actions=job.estado==='pendiente'?`<button type="button" class="secondary compact-button" data-lab-job-state="${job.id}" data-job-status="en_proceso">Iniciar</button>`:job.estado==='en_proceso'?job.produccion_controlada?`<button type="button" class="primary compact-button" data-lab-job-finish="${job.id}">Finalizar</button>`:`<button type="button" class="primary compact-button" data-lab-job-state="${job.id}" data-job-status="finalizado">Finalizar</button>`:job.produccion_controlada&&job.estado==='finalizado'?'':`<button type="button" class="secondary compact-button" data-lab-job-state="${job.id}" data-job-status="pendiente">Reabrir</button>`;
    const canEdit=job.estado==='pendiente'||job.estado==='en_proceso'&&!job.produccion_controlada;
    return `<tr><td>${escapeHtml(medranoJobTypes[job.tipo]||job.tipo)}</td><td><strong>${escapeHtml(typeof formatMeasurementText==='function'?formatMeasurementText(job.producto):job.producto)}</strong>${resultLot?`<br><strong>Lote ${escapeHtml(resultLot)}</strong>`:''}${job.paciente?`<br>${escapeHtml(job.paciente)}`:''}${job.detalle?`<br><span class="muted">${escapeHtml(job.detalle)}</span>`:''}</td><td>${detail}</td><td>${escapeHtml({pendiente:'Pendiente',en_proceso:'En proceso',finalizado:'Finalizado',cancelado:'Cancelado'}[job.estado]||job.estado)}</td><td>${medranoJobDay(job.finalizado_at||job.updated_at||job.created_at)?parse(medranoJobDay(job.finalizado_at||job.updated_at||job.created_at)).toLocaleDateString('es-AR'):'—'}</td><td>${escapeHtml(actor)}</td>${canManageMedrano()?`<td><div class="counter-item-actions">${canEdit?`<button type="button" class="secondary compact-button" data-lab-job-edit="${job.id}">Editar</button>`:''}${actions}${['pendiente','en_proceso'].includes(job.estado)?`<button type="button" class="danger compact-button" data-lab-job-state="${job.id}" data-job-status="cancelado">Cancelar</button>`:''}</div></td>`:''}</tr>`;
  }).join(''):`<tr><td colspan="${canManageMedrano()?7:6}" class="muted">Sin registros.</td></tr>`}</tbody></table></div>`;
}
function bindMedranoLabJobActions(){
  app.querySelectorAll('[data-lab-job-edit]').forEach(button=>button.onclick=()=>{const job=state.medranoLabJobs.find(j=>j.id===button.dataset.labJobEdit);if(job?.produccion_controlada)openLabProduction(job);else openMedranoLabJobDialog('aceite_base',job)});
  app.querySelectorAll('[data-lab-job-finish]').forEach(button=>button.onclick=()=>{const job=state.medranoLabJobs.find(j=>j.id===button.dataset.labJobFinish);if(job)openLabProductionFinish(job)});
  app.querySelectorAll('[data-lab-job-state]').forEach(button=>button.onclick=async()=>{const job=state.medranoLabJobs.find(j=>j.id===button.dataset.labJobState);if(!job)return;button.disabled=true;try{await changeMedranoLabJobStatus(job,button.dataset.jobStatus)}catch(e){console.error(e);alert(e.message||'No se pudo actualizar el trabajo.')}finally{button.disabled=false}});
  app.querySelectorAll('[data-prepare-custom-oil]').forEach(button=>button.onclick=()=>{const item=(state.medranoMultiItems||[]).find(row=>String(row.id)===String(button.dataset.prepareCustomOil));if(item)openLabProduction(null,item)});
}
function renderMedranoLaboratory(medranoNav,bindModuleNav,history=false){
  $('screen-title').textContent=history?'Historial de Laboratorio':'Laboratorio';
  const todayKey=ymd(today()),jobs=state.medranoLabJobs||[];
  const active=jobs.filter(j=>['pendiente','en_proceso'].includes(j.estado));
  const doneToday=jobs.filter(j=>['finalizado','cancelado'].includes(j.estado)&&medranoJobDay(j.finalizado_at||j.updated_at)===todayKey);
  const older=jobs.filter(j=>['finalizado','cancelado'].includes(j.estado)&&medranoJobDay(j.finalizado_at||j.updated_at)<todayKey);
  const labOrders=medranoLabOrders((state.medranoMultiOrders||[]).filter(o=>o.estado==='pendiente'),state.medranoMultiItems||[]);
  const labDispensedToday=medranoLabOrders((state.medranoMultiOrders||[]).filter(o=>o.estado==='dispensada'&&medranoJobDay(o.dispensada_at)===todayKey),state.medranoMultiItems||[]);
  if(history){
    renderMedranoDateHistory({key:'laboratorio',title:'Historial de Laboratorio',description:'Producciones finalizadas y trabajos cancelados.',rows:older,dateOf:job=>medranoJobDay(job.finalizado_at||job.updated_at),countLabel:count=>`${count} trabajo${count===1?'':'s'}`,emptyText:'Todavía no hay trabajos cerrados de días anteriores.',backLabel:'Laboratorio',backAction:()=>{state.medranoView='laboratorio';render()},dayContent:(day,dayRows)=>`<section class="panel stock-detail-panel"><div class="stock-section-head"><div><h3>Trabajos del día</h3><p class="muted">${dayRows.length} trabajo${dayRows.length===1?'':'s'}</p></div></div>${medranoLabJobRows(dayRows)}</section>`,medranoNav,bindModuleNav});
    bindMedranoLabJobActions();return;
  }
  app.innerHTML=`${medranoNav}<section class="panel stock-page-head"><div><h2>Laboratorio</h2><p class="muted">Las comandas se preparan desde el lote reservado. Producción se usa solamente para elaborar un lote nuevo.</p></div><div class="dispensary-head-actions">${state.medranoProductionReady&&canManageMedrano()?'<button id="lab-new-production" class="primary compact-button" type="button">+ Producción</button>':''}<button id="lab-history" class="secondary compact-button" type="button">Historial</button></div></section>${!state.medranoLabJobsReady?'<section class="panel"><p class="muted">Para registrar trabajos falta aplicar la migración V3.21.0 en Supabase.</p></section>':!state.medranoProductionReady?'<section class="panel"><p class="muted">Para producir con stock falta aplicar la migración V3.23.2 en Supabase.</p></section>':''}
    <section class="panel stock-detail-panel"><h3 class="status-heading-pending">Comandas pendientes de Laboratorio</h3>${medranoLabOrderRows(labOrders)}</section>
    <section class="panel stock-detail-panel"><h3 class="status-heading-completed">Comandas dispensadas hoy</h3>${medranoLabOrderRows(labDispensedToday)}</section>
    <section class="panel stock-detail-panel"><h3 class="status-heading-pending">Trabajos pendientes</h3>${medranoLabJobRows(active)}</section>
    <section class="panel stock-detail-panel"><h3 class="status-heading-completed">Finalizados y cancelados hoy</h3>${medranoLabJobRows(doneToday)}</section>`;
  bindModuleNav();bindMedranoLabJobActions();
  $('lab-history').onclick=()=>{resetMedranoDateHistory('laboratorio');openMedranoDataView('laboratorio-historial')};
  const production=$('lab-new-production');if(production)production.onclick=()=>openLabProduction();
}
const medranoDashboardCategoryOrder=['flores','resina','cremas','aceites','capsulas','mostrador'];
function medranoDashboardPeriodRange(period){
  const now=today(),end=ymd(now);
  if(period==='today')return {start:end,end,label:'Hoy'};
  if(period==='year')return {start:`${now.getFullYear()}-01-01`,end,label:`Año ${now.getFullYear()}`};
  if(period==='all')return {start:'',end:'',label:'Todo el historial'};
  const currentMonth=`${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}`;
  const selected=/^\d{4}-(0[1-9]|1[0-2])$/.test(state.medranoDashboardMonth)&&state.medranoDashboardMonth<=currentMonth?state.medranoDashboardMonth:currentMonth;
  const [year,month]=selected.split('-').map(Number),lastDay=new Date(year,month,0).getDate();
  return {start:`${selected}-01`,end:`${selected}-${String(lastDay).padStart(2,'0')}`,label:new Date(year,month-1,1).toLocaleDateString('es-AR',{month:'long',year:'numeric'}),month:selected,currentMonth};
}
function medranoDashboardInRange(value,range){
  const day=medranoJobDay(value);
  return Boolean(day)&&(!range.start||day>=range.start)&&(!range.end||day<=range.end);
}
function medranoDashboardProductName(item){
  if(item.tipo==='flores')return 'Flores';
  const fallback=medranoOrderCategories[item.tipo]||'Producto';
  return formatMeasurementText(String(item.nombre||fallback).split(' · ')[0].trim()||fallback);
}
function medranoDashboardQuantityText(quantities){
  return [...quantities.entries()].map(([unit,value])=>`${Number(value).toLocaleString('es-AR',{maximumFractionDigits:2})} ${unit==='unidades'?(Number(value)===1?'unidad':'unidades'):unit}`).join(' · ')||'0';
}
function medranoDashboardSummary(period=state.medranoDashboardPeriod){
  const range=medranoDashboardPeriodRange(period);
  const orders=(state.medranoMultiOrders||[]).filter(order=>order.estado==='dispensada'&&!order.eliminada_at&&medranoDashboardInRange(order.dispensada_at,range));
  const orderIds=new Set(orders.map(order=>String(order.id)));
  const items=(state.medranoMultiItems||[]).filter(item=>orderIds.has(String(item.comanda_id)));
  const incomeRows=(state.medranoCajaMovements||[]).filter(movement=>movement.tipo==='ingreso'&&movement.origen!=='arqueo'&&medranoDashboardInRange(movement.created_at,range));
  const incomeByMedium=medium=>incomeRows.filter(row=>row.medio===medium).reduce((sum,row)=>sum+Number(row.monto||0),0);
  const categories=new Map(medranoDashboardCategoryOrder.map(key=>[key,{key,label:medranoOrderCategories[key]||key,quantities:new Map(),tokens:0,orders:new Set()}]));
  const products=new Map();
  for(const item of items){
    const category=categories.get(item.tipo)||{key:item.tipo,label:medranoOrderCategories[item.tipo]||item.tipo,quantities:new Map(),tokens:0,orders:new Set()};
    if(!categories.has(item.tipo))categories.set(item.tipo,category);
    const quantity=Number(item.cantidad)||0,unit=item.unidad||'',tokens=Number(item.tokens_total)||0;
    category.quantities.set(unit,(category.quantities.get(unit)||0)+quantity);category.tokens+=tokens;category.orders.add(String(item.comanda_id));
    const name=medranoDashboardProductName(item),key=`${item.tipo}|${name}|${unit}`;
    const product=products.get(key)||{category:item.tipo,categoryLabel:category.label,name,unit,quantity:0,tokens:0,orders:new Set()};
    product.quantity+=quantity;product.tokens+=tokens;product.orders.add(String(item.comanda_id));products.set(key,product);
  }
  const categoryRows=[...categories.values()].map(row=>({...row,quantityText:medranoDashboardQuantityText(row.quantities),orderCount:row.orders.size}));
  const productRows=[...products.values()].map(row=>({...row,orderCount:row.orders.size})).sort((a,b)=>medranoDashboardCategoryOrder.indexOf(a.category)-medranoDashboardCategoryOrder.indexOf(b.category)||b.tokens-a.tokens||a.name.localeCompare(b.name,'es'));
  const efectivo=incomeByMedium('efectivo'),digital=incomeByMedium('digital');
  return {period,range,orders,items,associates:new Set(orders.map(order=>String(order.paciente_id)).filter(Boolean)).size,income:efectivo+digital,efectivo,digital,tokens:items.reduce((sum,item)=>sum+Number(item.tokens_total||0),0),categoryRows,productRows};
}
function medranoIntegrityMarkup(){
  const control=state.medranoIntegrity||{};
  if(control.loading)return `<section class="panel medrano-integrity-card is-loading"><div><h3>Control de integridad</h3><p class="muted">Revisando stock, comandas, Caja, producción y traslados…</p></div></section>`;
  if(control.error)return `<section class="panel medrano-integrity-card has-errors"><div><h3>Control de integridad</h3><p>No se pudo completar la revisión.</p><small>${escapeHtml(control.error)}</small></div><button type="button" class="secondary compact-button" data-integrity-refresh>Reintentar</button></section>`;
  if(!control.loaded)return `<section class="panel medrano-integrity-card is-loading"><div><h3>Control de integridad</h3><p class="muted">Preparando revisión automática…</p></div></section>`;
  const issues=control.issues||[],critical=issues.filter(issue=>issue.severidad==='critica'),warnings=issues.filter(issue=>issue.severidad!=='critica');
  const checked=control.checkedAt?new Date(control.checkedAt).toLocaleTimeString('es-AR',{hour:'2-digit',minute:'2-digit',timeZone:'America/Argentina/Buenos_Aires'}):'';
  if(!issues.length)return `<section class="panel medrano-integrity-card is-ok"><div><h3>Control de integridad · Todo correcto</h3><p>No se detectaron inconsistencias en stock, comandas, Caja, producción ni traslados.</p>${checked?`<small>Última revisión: ${escapeHtml(checked)}</small>`:''}</div><button type="button" class="secondary compact-button" data-integrity-refresh>Volver a revisar</button></section>`;
  const group=(title,rows,open)=>rows.length?`<details class="medrano-integrity-group" ${open?'open':''}><summary><strong>${escapeHtml(title)}</strong><span>${rows.length}</span></summary><div class="medrano-integrity-list">${rows.map(issue=>`<article class="medrano-integrity-issue"><div><strong>${escapeHtml(issue.titulo)}</strong><p>${escapeHtml(issue.detalle||'Revisá el registro relacionado.')}</p></div>${issue.destino?`<button type="button" class="secondary compact-button" data-integrity-target="${escapeHtml(issue.destino)}">Abrir sector</button>`:''}</article>`).join('')}</div></details>`:'';
  return `<section class="panel medrano-integrity-card has-errors"><div class="stock-section-head"><div><h3>Control de integridad · Requiere revisión</h3><p>${critical.length} problema${critical.length===1?'':'s'} crítico${critical.length===1?'':'s'} · ${warnings.length} advertencia${warnings.length===1?'':'s'}</p>${checked?`<small>Última revisión: ${escapeHtml(checked)}</small>`:''}</div><button type="button" class="secondary compact-button" data-integrity-refresh>Volver a revisar</button></div>${group('Problemas críticos',critical,true)}${group('Advertencias',warnings,!critical.length)}</section>`;
}
async function loadMedranoIntegrity(force=false){
  if(currentRole()!=='administrador'||state.medranoIntegrity.loading||(!force&&state.medranoIntegrity.loaded))return;
  state.medranoIntegrity={...state.medranoIntegrity,loading:true,error:null};
  if(state.site==='medrano'&&state.medranoView==='today')render();
  const result=await db.rpc('revisar_integridad_medrano');
  state.medranoIntegrity=result.error
    ?{loaded:true,loading:false,issues:[],error:result.error.message||'Falta instalar la migración del control de integridad.',checkedAt:new Date().toISOString()}
    :{loaded:true,loading:false,issues:result.data||[],error:null,checkedAt:new Date().toISOString()};
  if(state.site==='medrano'&&state.medranoView==='today')render();
}
function openMedranoIntegrityTarget(target){
  if(!target)return;
  if(target==='stock-dispensario')state.medranoDispensarioSection=null;
  state.medranoView=target;
  render();
}
function medranoStockControlMarkup(){
  const control=state.medranoStockControl||{};
  if(control.loading)return `<section class="panel medrano-stock-alert-card is-loading"><div><h3>Alertas de stock</h3><p class="muted">Calculando stock físico, reservas y saldo libre…</p></div></section>`;
  if(control.error)return `<section class="panel medrano-stock-alert-card has-errors"><div><h3>Alertas de stock</h3><p>No se pudo revisar el stock mínimo.</p><small>${escapeHtml(control.error)}</small></div><button type="button" class="secondary compact-button" data-stock-control-refresh>Reintentar</button></section>`;
  if(!control.loaded)return `<section class="panel medrano-stock-alert-card is-loading"><div><h3>Alertas de stock</h3><p class="muted">Preparando control de mínimos…</p></div></section>`;
  const rows=control.rows||[],configured=rows.filter(row=>Number(row.minimo)>0),alerts=configured.filter(row=>row.alerta);
  const checked=control.checkedAt?new Date(control.checkedAt).toLocaleTimeString('es-AR',{hour:'2-digit',minute:'2-digit',timeZone:'America/Argentina/Buenos_Aires'}):'';
  if(!configured.length)return `<section class="panel medrano-stock-alert-card is-unconfigured"><div><h3>Alertas de stock</h3><p>Definí el mínimo de los productos y materias primas que querés controlar.</p></div><button type="button" class="secondary compact-button" data-stock-minimum-config>Configurar mínimos</button></section>`;
  if(!alerts.length)return `<section class="panel medrano-stock-alert-card is-ok"><div><h3>Stock controlado · Sin alertas</h3><p>${configured.length} producto${configured.length===1?'':'s'} por encima de su mínimo.</p>${checked?`<small>Última revisión: ${escapeHtml(checked)}</small>`:''}</div><button type="button" class="secondary compact-button" data-stock-minimum-config>Configurar mínimos</button></section>`;
  const list=alerts.map(row=>`<article class="medrano-stock-alert-item ${row.alerta==='sin_stock'?'is-critical':''}"><div><strong>${escapeHtml(row.producto)}</strong><p>${escapeHtml(row.sector==='laboratorio'?'Laboratorio':'Dispensario')} · Libre ${Number(row.disponible).toLocaleString('es-AR',{maximumFractionDigits:3})} ${escapeHtml(row.unidad)} · Mínimo ${Number(row.minimo).toLocaleString('es-AR',{maximumFractionDigits:3})} ${escapeHtml(row.unidad)}${Number(row.reservado)>0?` · Reservado ${Number(row.reservado).toLocaleString('es-AR',{maximumFractionDigits:3})} ${escapeHtml(row.unidad)}`:''}</p></div><button type="button" class="secondary compact-button" data-stock-control-target="${escapeHtml(row.destino)}">Abrir stock</button></article>`).join('');
  return `<section class="panel medrano-stock-alert-card has-errors"><div class="stock-section-head"><div><h3>Stock bajo · ${alerts.length} alerta${alerts.length===1?'':'s'}</h3><p>El saldo libre ya alcanzó el mínimo configurado.</p>${checked?`<small>Última revisión: ${escapeHtml(checked)}</small>`:''}</div><button type="button" class="secondary compact-button" data-stock-minimum-config>Configurar mínimos</button></div><div class="medrano-stock-alert-list">${list}</div></section>`;
}
async function loadMedranoStockControl(force=false){
  if(currentRole()!=='administrador'||state.medranoStockControl.loading||(!force&&state.medranoStockControl.loaded))return;
  state.medranoStockControl={...state.medranoStockControl,loading:true,error:null};
  if(state.site==='medrano'&&state.medranoView==='today')render();
  const result=await db.rpc('listar_control_stock_medrano');
  state.medranoStockControl=result.error
    ?{loaded:true,loading:false,rows:[],error:result.error.message||'Falta instalar la migración de alertas de stock.',checkedAt:new Date().toISOString()}
    :{loaded:true,loading:false,rows:result.data||[],error:null,checkedAt:new Date().toISOString()};
  if(state.site==='medrano'&&state.medranoView==='today')render();
}
async function loadMedranoTodayControls(){
  if(currentRole()!=='administrador'||state.medranoTodayControlsLoading)return;
  const needIntegrity=!state.medranoIntegrity.loaded&&!state.medranoIntegrity.loading;
  const needStock=!state.medranoStockControl.loaded&&!state.medranoStockControl.loading;
  if(!needIntegrity&&!needStock)return;
  state.medranoTodayControlsLoading=true;
  if(needIntegrity)state.medranoIntegrity={...state.medranoIntegrity,loading:true,error:null};
  if(needStock)state.medranoStockControl={...state.medranoStockControl,loading:true,error:null};
  const visible=()=>state.site==='medrano'&&state.medranoView==='today';
  if(visible())render();
  const checkedAt=new Date().toISOString();
  try{
    const [integrityResult,stockResult]=await Promise.all([
      needIntegrity?db.rpc('revisar_integridad_medrano'):Promise.resolve(null),
      needStock?db.rpc('listar_control_stock_medrano'):Promise.resolve(null)
    ]);
    if(needIntegrity){
      state.medranoIntegrity=integrityResult?.error
        ?{loaded:true,loading:false,issues:[],error:integrityResult.error.message||'Falta instalar la migración del control de integridad.',checkedAt}
        :{loaded:true,loading:false,issues:integrityResult?.data||[],error:null,checkedAt};
    }
    if(needStock){
      state.medranoStockControl=stockResult?.error
        ?{loaded:true,loading:false,rows:[],error:stockResult.error.message||'Falta instalar la migración de alertas de stock.',checkedAt}
        :{loaded:true,loading:false,rows:stockResult?.data||[],error:null,checkedAt};
    }
  }catch(error){
    const message=error?.message||'No se pudieron completar los controles automáticos.';
    if(needIntegrity)state.medranoIntegrity={loaded:true,loading:false,issues:[],error:message,checkedAt};
    if(needStock)state.medranoStockControl={loaded:true,loading:false,rows:[],error:message,checkedAt};
  }finally{
    state.medranoTodayControlsLoading=false;
    if(visible())render();
  }
}
function openMedranoStockMinimumDialog(){
  const control=state.medranoStockControl||{};
  if(currentRole()!=='administrador'||control.error||!control.loaded)return;
  const rows=[...(control.rows||[])].sort((a,b)=>String(a.sector).localeCompare(String(b.sector),'es')||String(a.categoria).localeCompare(String(b.categoria),'es')||String(a.producto).localeCompare(String(b.producto),'es'));
  $('medrano-stock-minimum-list').innerHTML=rows.length?rows.map(row=>`<label class="medrano-stock-minimum-row"><span><strong>${escapeHtml(row.producto)}</strong><small>${escapeHtml(row.sector==='laboratorio'?'Laboratorio':'Dispensario')} · ${escapeHtml(row.categoria)} · Libre ${Number(row.disponible).toLocaleString('es-AR',{maximumFractionDigits:3})} ${escapeHtml(row.unidad)}</small></span><input class="text-input" type="number" min="0" step="${row.unidad==='unidades'?'1':'0.01'}" inputmode="decimal" value="${Number(row.minimo)>0?escapeHtml(String(Number(row.minimo))):''}" placeholder="Sin control" data-stock-minimum-sector="${escapeHtml(row.sector)}" data-stock-minimum-id="${escapeHtml(row.stock_id)}" data-stock-minimum-unit="${escapeHtml(row.unidad)}" aria-label="Mínimo de ${escapeHtml(row.producto)}"></label>`).join(''):'<p class="muted">No hay productos activos para configurar.</p>';
  $('medrano-stock-minimum-dialog').showModal();
}
async function saveMedranoStockMinimums(){
  if(currentRole()!=='administrador')throw new Error('Solo Administración puede configurar mínimos.');
  const values=[...document.querySelectorAll('[data-stock-minimum-id]')].map(input=>{
    const raw=input.value.trim();
    if(!raw)return null;
    const minimo=Number(raw);
    if(!Number.isFinite(minimo)||minimo<0)throw new Error('Revisá los mínimos ingresados.');
    if(minimo===0)return null;
    if(input.dataset.stockMinimumUnit==='unidades'&&!Number.isInteger(minimo))throw new Error('Los mínimos en unidades deben ser números enteros.');
    return {sector:input.dataset.stockMinimumSector,stock_id:input.dataset.stockMinimumId,minimo};
  }).filter(Boolean);
  const result=await db.rpc('guardar_minimos_stock_medrano',{p_minimos:values});
  if(result.error)throw result.error;
  closeDialog('medrano-stock-minimum-dialog');
  state.medranoStockControl={loaded:false,loading:false,rows:[],error:null,checkedAt:null};
  await loadMedranoStockControl(true);
}
function renderMedranoDashboard(medranoNav,bindModuleNav){
  if(currentRole()!=='administrador'){state.medranoView='stock';render();return}
  $('screen-title').textContent='Medrano';
  const summary=medranoDashboardSummary();
  const monthRange=medranoDashboardPeriodRange('month');
  app.innerHTML=`${medranoNav}<section class="panel stock-page-head medrano-dashboard-head"><div><h2>Medrano</h2><p class="muted">Tablero de control · ${escapeHtml(summary.range.label)}</p></div><div class="medrano-dashboard-period-controls"><label class="field-label">Período<select id="medrano-dashboard-period" class="text-input"><option value="today" ${summary.period==='today'?'selected':''}>Hoy</option><option value="month" ${summary.period==='month'?'selected':''}>Por mes</option><option value="year" ${summary.period==='year'?'selected':''}>Este año</option><option value="all" ${summary.period==='all'?'selected':''}>Todo el historial</option></select></label><div class="field-label medrano-dashboard-month-field" ${summary.period==='month'?'':'hidden'}><span>Mes</span><div class="medrano-dashboard-month-control"><input id="medrano-dashboard-month" class="text-input" type="month" value="${monthRange.month}" max="${monthRange.currentMonth}" aria-label="Mes del tablero"><button id="medrano-dashboard-month-open" class="secondary compact-button" type="button" aria-label="Abrir calendario para elegir mes">📅 Elegir mes</button></div></div></div></section>
  <section class="medrano-dashboard-kpis"><div class="panel"><span>Asociados distintos</span><strong>${summary.associates.toLocaleString('es-AR')}</strong><small>Con al menos una comanda dispensada</small></div><div class="panel"><span>Comandas dispensadas</span><strong>${summary.orders.length.toLocaleString('es-AR')}</strong><small>Entregas confirmadas</small></div><div class="panel"><span>Ingresos de Caja</span><strong>${formatMoney(summary.income)}</strong><small>Efectivo ${formatMoney(summary.efectivo)} · Digital ${formatMoney(summary.digital)} · Sin ajustes de arqueo</small></div><div class="panel"><span>Tokens dispensados</span><strong>${formatTokens(summary.tokens)}</strong><small>Valor de los productos entregados</small></div></section>
  <section class="panel stock-detail-panel"><div class="stock-section-head"><div><h3>Dispensas por categoría</h3><p class="muted">Las genéticas y los lotes se agrupan dentro de su producto.</p></div></div><div class="medrano-dashboard-categories">${summary.categoryRows.map(row=>`<article class="medrano-dashboard-category"><span>${escapeHtml(row.label)}</span><strong>${escapeHtml(row.quantityText)}</strong><small>${formatTokens(row.tokens)} · ${row.orderCount} comanda${row.orderCount===1?'':'s'}</small></article>`).join('')}</div></section>
  <section class="panel stock-detail-panel" data-stock-table-tools><div class="stock-section-head"><div><h3>Detalle por producto</h3><p class="muted">Flores se unifica sin distinguir genética. Los demás productos y artículos de Mostrador se agrupan por nombre.</p></div></div>${stockTableToolbar('Buscar por categoría o producto...')}<div class="stock-table-wrap"><table class="stock-table medrano-dashboard-products"><thead><tr><th data-sort-type="text">Categoría</th><th data-sort-type="text">Producto</th><th data-sort-type="number">Cantidad</th><th data-sort-type="text">Unidad</th><th data-sort-type="number">Tokens</th><th data-sort-type="number">Comandas</th></tr></thead><tbody>${summary.productRows.length?summary.productRows.map(row=>`<tr><td>${escapeHtml(row.categoryLabel)}</td><td><strong>${escapeHtml(row.name)}</strong></td><td data-sort-value="${row.quantity}">${Number(row.quantity).toLocaleString('es-AR',{maximumFractionDigits:2})}</td><td>${escapeHtml(row.unit==='unidades'?'unidades':row.unit)}</td><td data-sort-value="${row.tokens}">${formatTokens(row.tokens)}</td><td data-sort-value="${row.orderCount}">${row.orderCount}</td></tr>`).join(''):'<tr data-empty-row="1"><td colspan="6" class="muted">No hay comandas dispensadas en este período.</td></tr>'}</tbody></table></div></section>`;
  bindModuleNav();bindStockTableTools(app);
  $('medrano-dashboard-period').onchange=event=>{state.medranoDashboardPeriod=event.target.value;render()};
  const monthInput=$('medrano-dashboard-month');
  monthInput.onchange=event=>{if(!event.target.value)return;state.medranoDashboardMonth=event.target.value;state.medranoDashboardPeriod='month';render()};
  $('medrano-dashboard-month-open').onclick=()=>{if(typeof monthInput.showPicker==='function')monthInput.showPicker();else{monthInput.focus();monthInput.click()}};
}
function renderMedranoToday(medranoNav,bindModuleNav){
  $('screen-title').textContent='Hoy en Medrano';
  const todayKey=ymd(today());
  const pendingOrders=(state.medranoMultiOrders||[]).filter(order=>order.estado==='pendiente'&&!order.eliminada_at);
  const orderViews=pendingOrders.map(medranoMultiOrderView);
  const unpaid=orderViews.filter(order=>order.pago_estado!=='pagada');
  const deliverable=orderViews.filter(order=>order.pago_estado==='pagada'&&medranoOrderHasPhysicalStock(order)&&medranoOrderLabReady(order));
  const labItems=orderViews.flatMap(order=>order.items||[]).filter(item=>medranoLabOrderTypes.has(item.tipo));
  const preparing=labItems.filter(item=>medranoPreparationState(item)==='en_proceso');
  const activeJobs=(state.medranoLabJobs||[]).filter(job=>['pendiente','en_proceso'].includes(job.estado));
  const palestinaReceipts=(state.stockTransfers||[]).filter(transfer=>transfer.estado==='en_viaje');
  const laboratoryReceipts=(state.medranoLabTransfers||[]).filter(transfer=>transfer.estado==='en_viaje');
  const completedOrders=(state.medranoMultiOrders||[]).filter(order=>order.estado==='dispensada'&&medranoJobDay(order.dispensada_at)===todayKey);
  const completedJobs=(state.medranoLabJobs||[]).filter(job=>['finalizado','cancelado'].includes(job.estado)&&medranoJobDay(job.finalizado_at||job.updated_at)===todayKey);
  const cashMovements=(state.medranoCajaMovements||[]).filter(movement=>medranoJobDay(movement.created_at)===todayKey);
  const pendingCards=[
    {label:'Comandas pendientes de cobro',detail:'Administración',count:unpaid.length,target:'administracion-comandas'},
    {label:'Productos en preparación',detail:'Laboratorio',count:preparing.length,target:'laboratorio'},
    {label:'Comandas listas para entregar',detail:'Dispensario',count:deliverable.length,target:'dispensario'},
    {label:'Producciones activas',detail:'Laboratorio',count:activeJobs.length,target:'laboratorio'},
    {label:'Recepciones desde Palestina',detail:'Stock Dispensario',count:palestinaReceipts.length,target:'stock-dispensario',section:'flores'},
    {label:'Recepciones en Laboratorio',detail:'Stock Laboratorio',count:laboratoryReceipts.length,target:'stock-laboratorio-flores'}
  ];
  const pendingTotal=pendingCards.reduce((sum,card)=>sum+card.count,0);
  const completedCards=[
    {label:'Comandas entregadas hoy',count:completedOrders.length,target:'dispensario'},
    {label:'Producciones cerradas hoy',count:completedJobs.length,target:'laboratorio'},
    {label:'Movimientos de Caja hoy',count:cashMovements.length,target:'administracion-caja'}
  ];
  const pendingMarkup=pendingCards.map(card=>`<button class="panel medrano-today-card ${card.count?'has-pending':'is-clear'}" type="button" data-medrano-today-target="${escapeHtml(card.target)}" ${card.section?`data-medrano-today-section="${escapeHtml(card.section)}"`:''}><span>${escapeHtml(card.label)}</span><strong>${card.count}</strong><small>${card.count?escapeHtml(card.detail):'Sin pendientes'}</small></button>`).join('');
  const completedMarkup=completedCards.map(card=>`<button class="panel medrano-today-card completed" type="button" data-medrano-today-target="${escapeHtml(card.target)}"><span>${escapeHtml(card.label)}</span><strong>${card.count}</strong><small>Ver detalle</small></button>`).join('');
  app.innerHTML=`${medranoNav}<section class="panel stock-page-head medrano-today-head"><div><h2>Hoy en Medrano</h2><p class="muted">${parse(todayKey).toLocaleDateString('es-AR',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</p></div><span class="medrano-today-status ${pendingTotal?'has-pending':'is-clear'}">${pendingTotal?`${pendingTotal} pendiente${pendingTotal===1?'':'s'}`:'Todo al día'}</span></section>
    ${medranoIntegrityMarkup()}
    ${medranoStockControlMarkup()}
    <section class="panel stock-detail-panel"><h3 class="${pendingTotal?'status-heading-pending':'status-heading-completed'}">${pendingTotal?'Acciones pendientes':'No hay acciones pendientes'}</h3><div class="medrano-today-grid">${pendingMarkup}</div></section>
    <section class="panel stock-detail-panel"><h3 class="status-heading-completed">Realizado hoy</h3><div class="medrano-today-grid completed-grid">${completedMarkup}</div></section>`;
  bindModuleNav();
  app.querySelectorAll('[data-medrano-today-target]').forEach(button=>button.onclick=()=>{
    state.medranoView=button.dataset.medranoTodayTarget;
    state.medranoDispensarioSection=button.dataset.medranoTodaySection||null;
    state.medranoDispensarioRoom=null;
    render();
  });
  app.querySelectorAll('[data-integrity-refresh]').forEach(button=>button.onclick=()=>loadMedranoIntegrity(true));
  app.querySelectorAll('[data-integrity-target]').forEach(button=>button.onclick=()=>openMedranoIntegrityTarget(button.dataset.integrityTarget));
  app.querySelectorAll('[data-stock-control-refresh]').forEach(button=>button.onclick=()=>loadMedranoStockControl(true));
  app.querySelectorAll('[data-stock-minimum-config]').forEach(button=>button.onclick=openMedranoStockMinimumDialog);
  app.querySelectorAll('[data-stock-control-target]').forEach(button=>button.onclick=()=>openMedranoIntegrityTarget(button.dataset.stockControlTarget));
  if((!state.medranoIntegrity.loaded&&!state.medranoIntegrity.loading)||(!state.medranoStockControl.loaded&&!state.medranoStockControl.loading))queueMicrotask(()=>loadMedranoTodayControls());
}
function renderMedrano(){
  if(state.medranoView==='help')return renderHelp();
  $('today-label').textContent=nice(today());
  let mv=state.medranoView||'today';
  const isAdmin=currentRole()==='administrador';
  if(mv==='home')mv=isAdmin?'today':'stock';
  if(['today','dashboard'].includes(mv)&&!isAdmin)mv='stock';
  state.medranoView=mv;
  const module=mv==='dashboard'?'dashboard':mv.startsWith('stock')?'stock':mv.startsWith('dispensario')?'dispensario':mv.startsWith('laboratorio')?'laboratorio':mv.startsWith('administracion')?'administracion':'today';
  const medranoNav=`<nav class="medrano-top-nav ${isAdmin?'':'without-today'}" aria-label="Módulos de Medrano">${isAdmin?`<button type="button" data-medrano-module="dashboard" class="${module==='dashboard'?'active':''}">Medrano</button><button type="button" data-medrano-module="today" class="${module==='today'?'active':''}">Hoy</button>`:''}<button type="button" data-medrano-module="administracion" class="${module==='administracion'?'active':''}">Administración</button><button type="button" data-medrano-module="dispensario" class="${module==='dispensario'?'active':''}">Dispensario</button><button type="button" data-medrano-module="laboratorio" class="${module==='laboratorio'?'active':''}">Laboratorio</button><button type="button" data-medrano-module="stock" class="${module==='stock'?'active':''}">Stock Medrano</button></nav>`;
  const bindModuleNav=()=>document.querySelectorAll('[data-medrano-module]').forEach(b=>b.onclick=()=>{state.medranoDispensarioSection=null;state.medranoDispensarioRoom=null;if(b.dataset.medranoModule==='dashboard'){openMedranoDataView('dashboard');return}state.medranoView=b.dataset.medranoModule;render()});

  if(mv==='dashboard'){renderMedranoDashboard(medranoNav,bindModuleNav);return}
  if(mv==='today'){renderMedranoToday(medranoNav,bindModuleNav);return}
  if(mv==='administracion'){
    $('screen-title').textContent='Administración';
    app.innerHTML=`${medranoNav}<section class="panel medrano-stock-home medrano-module-panel"><div class="medrano-section-head"><div><h2>Administración</h2></div></div><div class="medrano-stock-grid"><button class="medrano-stock-card" id="medrano-open-orders" type="button"><strong>Comandas</strong><span>Registro diario de comandas</span></button><button class="medrano-stock-card" id="medrano-open-patients" type="button"><strong>Pacientes</strong><span>Registro, saldos e historial</span></button><button class="medrano-stock-card" id="medrano-open-caja" type="button"><strong>Caja</strong><span>Dinero y movimientos de Tokens</span></button><button class="medrano-stock-card" id="medrano-open-prices" type="button"><strong>Lista de precios</strong><span>Valores de flores y demás productos</span></button></div></section>`;
    bindModuleNav();
    $('medrano-open-patients').onclick=()=>{state.medranoView='administracion-pacientes';render()};
    $('medrano-open-orders').onclick=()=>{state.medranoView='administracion-comandas';render()};
    $('medrano-open-caja').onclick=()=>{state.medranoView='administracion-caja';render()};
    $('medrano-open-prices').onclick=()=>{state.medranoView='administracion-precios';render()};
    return;
  }
  if(mv==='administracion-pacientes'){renderMedranoPatients(medranoNav,bindModuleNav);return}
  if(mv==='administracion-pacientes-historial'){renderMedranoPatientHistory(medranoNav,bindModuleNav);return}
  if(mv==='administracion-caja'){renderMedranoCaja(medranoNav,bindModuleNav);return}
  if(mv==='administracion-caja-historial'){renderMedranoCajaHistory(medranoNav,bindModuleNav);return}
  if(mv==='administracion-precios'){renderMedranoPriceList(medranoNav,bindModuleNav);return}
  if(mv==='administracion-comandas'){renderMedranoOrders(medranoNav,bindModuleNav);return}
  if(mv==='administracion-comandas-historial'){renderMedranoOrderHistory(medranoNav,bindModuleNav);return}
  if(mv==='administracion-comandas-eliminadas'){renderMedranoDeletedOrders(medranoNav,bindModuleNav);return}
  if(mv.startsWith('administracion-comandas-historial-dia:')){renderMedranoOrderHistoryDay(medranoNav,bindModuleNav,mv.split(':')[1]);return}
  if(mv==='dispensario'){
    renderMedranoDispensary(medranoNav,bindModuleNav);return;
  }
  if(mv==='dispensario-historial'){renderMedranoDispensaryHistory(medranoNav,bindModuleNav);return}
  if(mv==='laboratorio'){renderMedranoLaboratory(medranoNav,bindModuleNav);return}
  if(mv==='laboratorio-historial'){renderMedranoLaboratory(medranoNav,bindModuleNav,true);return}
  if(mv==='stock-historial'){renderMedranoStockHistory(medranoNav,bindModuleNav);return}
  if(mv==='stock-control'){renderMedranoPhysicalControl(medranoNav,bindModuleNav);return}
  if(mv==='stock-control-history'){renderMedranoPhysicalControlHistory(medranoNav,bindModuleNav);return}
  if(mv==='stock'){
    $('screen-title').textContent='Stock Medrano';
    app.innerHTML=`${medranoNav}<section class="panel medrano-stock-home medrano-module-panel"><div class="medrano-section-head"><div><h2>Stock Medrano</h2><p class="muted">Elegí el sector de stock que querés consultar.</p></div>${medranoStockHistoryButton()}</div><div class="medrano-stock-grid"><button class="medrano-stock-card" data-medrano-stock="dispensario" type="button"><strong>Dispensario</strong><span>Stock de Dispensario</span></button><button class="medrano-stock-card" data-medrano-stock="laboratorio" type="button"><strong>Laboratorio</strong><span>Stock de Laboratorio</span></button>${currentRole()==='administrador'?'<button class="medrano-stock-card stock-control-card" id="medrano-open-physical-stock" type="button"><strong>Control físico</strong><span>Conteo, diferencias e historial</span></button>':''}</div></section>`;
    bindModuleNav();bindMedranoStockHistoryButtons();
    document.querySelectorAll('[data-medrano-stock]').forEach(b=>b.onclick=()=>{state.medranoView=`stock-${b.dataset.medranoStock}`;state.medranoDispensarioSection=null;state.medranoDispensarioRoom=null;render()});
    const physical=$('medrano-open-physical-stock');if(physical)physical.onclick=()=>openMedranoPhysicalControl(false);
    return;
  }
  const key=mv.replace('stock-','');
  if(key==='dispensario'){
    renderMedranoDispensarioStock(medranoNav,bindModuleNav);
    return;
  }
  if(key==='laboratorio'||key.startsWith('laboratorio-')){
    renderMedranoLaboratoryStock(medranoNav,bindModuleNav,key.replace(/^laboratorio-?/,''));
    return;
  }
  state.medranoView='stock';render();
}
let palestinaCashController=null;
function renderPalestinaAdministration(){
  if(!canManagePalestina())return;
  $('screen-title').textContent='Administración · Palestina';
  app.innerHTML='<section class="panel"><h2>Administración de Palestina</h2><p class="muted">Control de ingresos y gastos de la sede.</p></section><section class="pc-admin-grid"><button class="panel cultivo-info-card" type="button" data-palestina-cash><strong>Caja</strong><span>Planilla mensual, efectivo, transferencias y gastos por categoría.</span></button><button class="panel cultivo-info-card" type="button" data-palestina-payroll><strong>Asistencias y sueldos</strong><span>Jornadas, pagos y saldo por empleado.</span></button></section>';
  app.querySelector('[data-palestina-cash]').onclick=()=>{state.view='palestina-caja';render()};
  app.querySelector('[data-palestina-payroll]').onclick=()=>{state.view='palestina-sueldos';render()};
}
function renderPalestinaCash(){
  if(!canManagePalestina())return;
  if(!palestinaCashController)palestinaCashController=createPalestinaCashController({
    db,app,canManage:canManagePalestina,isActive:()=>state.site==='palestina'&&state.view==='palestina-caja',escapeHtml,formatMoney,
    moneyParse:medranoMoneyInputNumber,
    getMonth:()=>state.palestinaCashMonth||(state.palestinaCashMonth=medranoJobDay(new Date().toISOString()).slice(0,7)),
    setMonth:value=>{state.palestinaCashMonth=value},setTitle:value=>{$('screen-title').textContent=value},
    back:()=>{state.view='palestina-administracion';render()}
  });
  palestinaCashController.render();
}

let palestinaPayrollController=null;
function renderPalestinaPayroll(){
  if(!canManagePalestina())return;
  if(!palestinaPayrollController)palestinaPayrollController=createPalestinaPayrollController({
    db,app,canManage:canManagePalestina,isActive:()=>state.site==='palestina'&&state.view==='palestina-sueldos',escapeHtml,formatMoney,moneyParse:medranoMoneyInputNumber,
    getMonth:()=>state.palestinaPayrollMonth||(state.palestinaPayrollMonth=medranoJobDay(new Date().toISOString()).slice(0,7)),
    setMonth:value=>{state.palestinaPayrollMonth=value},setTitle:value=>{$('screen-title').textContent=value},back:()=>{state.view='palestina-administracion';render()}
  });
  palestinaPayrollController.render();
}

const cultivoInfoViews=new Set(['cultivo-info','next-harvests','amendments','genetics','croquis','rooms','parameters','insumos']);
function openCultivoInfo(){state.view='cultivo-info';state.room=null;state.roomDay=null;state.tab='summary';render()}
function renderCultivoInfo(){
  $('screen-title').textContent='Info cultivo';
  app.innerHTML=`
    <section class="panel cultivo-info-head">
      <h2>Info cultivo</h2>
      <p class="muted">Información de referencia y configuración del cultivo.</p>
    </section>
    <section class="cultivo-info-grid" aria-label="Secciones de información de cultivo">
      <button class="cultivo-info-card" type="button" data-cultivo-info-view="next-harvests"><strong>Próxima cosecha</strong><span>Fechas de las próximas 10 cosechas de cada sala de flora.</span></button>
      <button class="cultivo-info-card" type="button" data-cultivo-info-view="amendments"><strong>Enmiendas</strong><span>Composición y dosis por etapa.</span></button>
      <button class="cultivo-info-card" type="button" data-cultivo-info-view="genetics"><strong>Genéticas</strong><span>Variedades, nomenclaturas y características.</span></button>
      <button class="cultivo-info-card" type="button" data-cultivo-info-view="croquis"><strong>Croquis</strong><span>Distribución de camas, plantas y genéticas de las salas de flora.</span></button>
      <button class="cultivo-info-card" type="button" data-cultivo-info-view="rooms"><strong>Salas</strong><span>Estado y tareas de cada sala.</span></button>
      <button class="cultivo-info-card" type="button" data-cultivo-info-view="parameters"><strong>Parámetros</strong><span>Objetivos por etapa e historial de mediciones por sala y cama.</span></button>
      <button class="cultivo-info-card" type="button" data-cultivo-info-view="insumos"><strong>Insumos</strong><span>Stock de cultivo, personal, oficina y limpieza. Mínimos y reposición.</span></button>
    </section>`;
  app.querySelectorAll('[data-cultivo-info-view]').forEach(button=>button.onclick=()=>{state.view=button.dataset.cultivoInfoView;state.room=null;state.roomDay=null;state.tab='summary';render()});
}
function renderNextHarvests(){
  $('screen-title').textContent='Próxima cosecha';
  const floraRooms=rules.filter(room=>room.type==='flora');
  app.innerHTML=`<button id="back-cultivo-info" class="secondary cultivo-info-back" type="button">← Info cultivo</button><section class="panel cultivo-info-head"><h2>Próxima cosecha</h2><p class="muted">Próximas 10 fechas programadas para cada sala de flora.</p></section><section class="next-harvest-grid">${floraRooms.map(room=>`<article class="panel next-harvest-card"><h3>${escapeHtml(room.name)}</h3><ol>${upcomingHarvestDates(room).map((date,index)=>`<li class="${index===0?'is-next':''}"><span>${date.toLocaleDateString('es-AR',{weekday:'short',day:'2-digit',month:'2-digit',year:'numeric'})}</span><strong>Ciclo ${harvestCycleNumber(room,date)}</strong></li>`).join('')}</ol></article>`).join('')}</section>`;
  $('back-cultivo-info').onclick=openCultivoInfo;
}
function resumenGeneticas(rows){
 const totals=new Map();for(const r of rows)totals.set(r.genetica_id,(totals.get(r.genetica_id)||0)+Number(r.cantidad));
 return '<section class="panel"><h3>Plantas por genética</h3>'+([...totals].map(([id,n])=>[state.geneticas.find(g=>g.id===id)?.nombre||'Sin genética asignada',n]).sort((a,b)=>a[0].localeCompare(b[0],'es')).map(([g,n])=>'<div class="kv"><span>'+escapeHtml(g)+'</span><strong>'+n+'</strong></div>').join('')||'Sin plantas registradas.')+'</section>';
}
function isSupplyApplicationTask(t){
  return /^Enmienda(?: Org[aá]nica)?(?:\s+\d+)?$/i.test(t?.task||'')||t?.task==='KNF'||(t?.task==='Trasplante'&&rr(t.room)?.type==='vege');
}
function supplyRecipeContext(t){
  const room=rr(t.room),d=parse(t.date),knf=t.task==='KNF';
  const section=room?.type==='flora'?(t.room==='Flora 3'?'Flora 3':'Flora 1 y 2'):room?.type==='vege'?'Veges':room?.type==='madres'?'Madres':null;
  if(!section)throw new Error('Esta sala no tiene una receta de enmiendas configurada.');
  let column=1;
  if(room.type==='flora'){
    const c=cycle(room,d);column=c.stage==='flora'?c.week+3:c.week||1;
  }else if(room.type==='madres')column=Number(t.task.match(/\d+/)?.[0])||((Math.floor(diff(d,parse('2026-07-28'))/14)%3+3)%3+1);
  else if(t.task!=='Trasplante')column=2;
  return {section,column,knf,room:room.type==='vege'?'Veges (Vege 1 y Vege 2)':t.room};
}
async function openSupplyApplication(t,preselected=[]){
  if(document.querySelector('#supply-application-dialog'))return;
  let context,recipes;
  try{context=supplyRecipeContext(t);recipes=window.rainbowsAmendmentRecipes?.();if(!recipes)throw new Error('No se pudo cargar la tabla de enmiendas. Recargá la app.')}catch(error){alert(error.message);return}
  const section=recipes[context.section],dlg=document.createElement('dialog');
  // Reconstruir la tabla previa solo en la copia local de una tarea histórica.
  if(context.section==='Veges'&&t.date<'2026-12-14')section.headers[2]='Cada 10 días';
  if(context.section.startsWith('Flora') && t.date<'2026-12-14'){
    for(const row of section.rows){
      if(!['Compost','Turba','Harina de pescado','Bokashi'].includes(row[0]))continue;
      row.splice(4,6,row[5],'-','-',row[4],'-','-');
    }
  }
  dlg.id='supply-application-dialog';dlg.className='dialog supply-application-dialog';
  dlg.innerHTML=`<form><h3>${context.knf?'Aplicar KNF':'Aplicar enmienda'}</h3><p class="muted">${escapeHtml(context.room)} · ${escapeHtml(t.task)} · ${escapeHtml(nice(parse(t.date)))}</p><p class="muted">${context.section==='Veges'?'Las cantidades de la tabla son el total de Veges. Registrá en esta tarea lo usado entre ambas salas.':'Cantidades totales de la tabla para esta sala.'} Podés ajustar las cantidades o poner cero si no se usó un producto.</p><label class="field-label">Receta / etapa<select class="text-input" name="stage">${section.headers.slice(1).map((label,index)=>`<option value="${index+1}" ${context.column===index+1?'selected':''}>${escapeHtml(label)}</option>`).join('')}</select></label>${context.knf?'<label class="field-label">Litros de agua preparados<input class="text-input" name="liters" type="text" inputmode="decimal" placeholder="Ej.: 100" autocomplete="off" required></label>':''}<div data-materials><p>Cargando stock…</p></div><h4>¿Quiénes la realizaron?</h4><div class="worker-options">${state.empleados.map(e=>`<label><input type="checkbox" name="worker" value="${escapeHtml(e.id)}" ${preselected.includes(e.id)?'checked':''}> ${escapeHtml(e.nombre)}</label>`).join('')||'<p>No hay empleados activos. Agregalos desde Config.</p>'}</div><label class="field-label">Observaciones / cambios a la receta<textarea class="text-input" name="notes" maxlength="1000" placeholder="Indicá cualquier cambio o producto que no se aplicó"></textarea></label><p data-feedback role="status" aria-live="polite"></p><menu><button type="button" class="secondary" data-cancel>Cancelar</button><button type="submit" class="primary" disabled>Confirmar aplicación</button></menu></form>`;
  document.body.append(dlg);dlg.onclose=()=>{dlg.remove();render()};dlg.showModal();
  const form=dlg.querySelector('form'),materials=dlg.querySelector('[data-materials]'),feedback=dlg.querySelector('[data-feedback]'),submit=dlg.querySelector('[type=submit]');
  let supplies=[],rows=[],saving=false,committed=false,selectedColumn=context.column;
  dlg.querySelector('[data-cancel]').onclick=()=>{if(!saving)dlg.close()};dlg.oncancel=e=>{if(saving)e.preventDefault()};
  const readRows=()=>[...materials.querySelectorAll('[data-material]')].map((el,index)=>({...rows[index],id:el.querySelector('select').value,quantity:el.querySelector('input').value}));
  const updatePreview=()=>{
    try{
      if(context.knf&&!(supplyNumber(form.elements.liters.value)>0))throw new Error('Ingresá los litros de agua preparados.');
      const payload=consumptionPayload(readRows(),supplies);
      feedback.className='muted';feedback.textContent=payload.length?'Se descontará: '+payload.map(p=>{const item=supplies.find(x=>x.id===p.insumo_id);return `${p.cantidad.toLocaleString('es-AR',{maximumFractionDigits:3})} ${item.unidad} de ${item.nombre}`}).join(' · '):'No se descontarán insumos. Explicá el motivo en Observaciones.';
      submit.disabled=false;
    }catch(error){feedback.textContent=error.message;feedback.className='error-message';submit.disabled=true}
  };
  function buildMaterials(){
    rows=recipeMaterials(section,Number(form.elements.stage.value),context.knf,supplyNumber(form.elements.liters?.value||'0'));
    materials.innerHTML=rows.map(row=>{
      const candidates=supplies.filter(x=>x.categoria==='Cultivo'&&convertSupply(1,row.unit,x.unidad)!==null);
      const matches=candidates.filter(x=>supplyName(x.nombre)===supplyName(row.name));const matched=matches.length===1?matches[0]:null;
      return `<div data-material class="supply-material"><strong>${escapeHtml(row.name)}</strong><small class="muted">Receta: ${escapeHtml(row.dose)}</small><label class="field-label">Cantidad (${escapeHtml(row.unit)})<input class="text-input" type="text" inputmode="decimal" autocomplete="off" value="${Number.isFinite(row.quantity)?row.quantity:0}"></label><label class="field-label">Insumo del stock<select class="text-input"><option value="">Elegí el insumo…</option>${candidates.map(x=>`<option value="${escapeHtml(x.id)}" ${x.id===matched?.id?'selected':''}>${escapeHtml(x.nombre)} · ${Number(x.stock).toLocaleString('es-AR')} ${escapeHtml(x.unidad)}</option>`).join('')}</select></label></div>`;
    }).join('')||'<p class="muted">La tabla no indica productos para esta etapa. Explicá el motivo si confirmás la tarea sin consumo.</p>';
    materials.oninput=updatePreview;materials.onchange=updatePreview;updatePreview();
  }
  form.elements.stage.onchange=()=>{if(!rows.length||confirm('¿Cargar las cantidades de esta etapa? Se reemplazarán los ajustes de la ventana.')){selectedColumn=Number(form.elements.stage.value);buildMaterials()}else form.elements.stage.value=String(selectedColumn)};
  if(context.knf)form.elements.liters.oninput=buildMaterials;
  form.onsubmit=async event=>{
    event.preventDefault();if(saving||committed||submit.disabled)return;
    try{
      const workers=[...form.querySelectorAll('[name=worker]:checked')].map(x=>x.value);
      if(!workers.length)throw new Error('Elegí al menos una persona que realizó la tarea.');
      if(context.knf&&!(supplyNumber(form.elements.liters.value)>0))throw new Error('Ingresá los litros de agua preparados.');
      const actual=readRows(),payload=consumptionPayload(actual,supplies),notes=form.elements.notes.value.trim();
      if((!payload.length||actual.some((r,i)=>supplyNumber(r.quantity)!==rows[i].quantity))&&!notes)throw new Error('Explicá en Observaciones los cambios o por qué se confirmó sin consumo.');
      saving=true;submit.disabled=true;dlg.querySelector('[data-cancel]').disabled=true;
      const q=await db.rpc('confirmar_aplicacion_cultivo',{
        p_tarea:{id:t.db?.id||(t.custom?t.id:null),clave_externa:t.key||null,sala_id:requiredRoomId(t.room),fecha:t.date,nombre:t.task,detalle:t.detail||'',tipo:t.type||'rutina'},
        p_insumos:payload,p_empleados:workers,p_receta:`${context.room} · ${context.section} · ${section.headers[Number(form.elements.stage.value)]}`,
        p_litros:context.knf?supplyNumber(form.elements.liters.value):null,p_observaciones:notes
      });
      if(q.error)throw q.error;
      committed=true;dlg.close();
      try{await refresh()}catch(error){alert('La aplicación se guardó. No se pudo actualizar la pantalla; recargá la app.');}
    }catch(error){feedback.textContent=error.message||'No se pudo confirmar la aplicación.';feedback.className='error-message'}
    finally{saving=false;if(dlg.isConnected){submit.disabled=false;dlg.querySelector('[data-cancel]').disabled=false}}
  };
  try{
    const q=await db.from('palestina_insumos').select('*').eq('categoria','Cultivo').order('nombre');if(q.error)throw q.error;
    if(!dlg.isConnected)return;supplies=q.data;buildMaterials();
  }catch(error){if(dlg.isConnected){materials.textContent='No se pudo cargar el stock: '+error.message;submit.disabled=true}}
}
async function openSupplyHistory(){
  const dlg=document.createElement('dialog');dlg.className='dialog supply-application-dialog';
  dlg.innerHTML='<h3>Aplicaciones y consumo de insumos</h3><div data-history>Cargando…</div><menu><button class="secondary">Cerrar</button></menu>';
  document.body.append(dlg);dlg.onclose=()=>dlg.remove();dlg.querySelector('button').onclick=()=>dlg.close();dlg.showModal();
  try{
    const q=await db.from('palestina_aplicaciones').select('*,palestina_aplicacion_insumos(*)').order('created_at',{ascending:false}).limit(100);if(q.error)throw q.error;
    if(!dlg.isConnected)return;
    dlg.querySelector('[data-history]').innerHTML='<p class="muted">Últimas 100 aplicaciones. Las anuladas conservan su detalle.</p>'+(q.data.map(a=>`<article class="supply-material"><strong>${escapeHtml(a.sala_nombre)} · ${escapeHtml(a.tarea_nombre)} · ${escapeHtml(a.fecha)}</strong><span>${a.anulada_at?'Anulada · stock devuelto':'Aplicada'} · ${escapeHtml(fechaComprobante(a.created_at))}</span><span>${escapeHtml(a.receta)}${a.litros!==null?` · ${Number(a.litros)} L de agua`:''}</span><span>Registrado por: ${escapeHtml(a.actor_nombre)} · Realizaron: ${escapeHtml(a.empleados_nombres.join(', '))}</span>${a.palestina_aplicacion_insumos.map(i=>`<span>${Number(i.cantidad).toLocaleString('es-AR')} ${escapeHtml(i.unidad)} · ${escapeHtml(i.nombre)}</span>`).join('')||'<span>Sin consumo registrado</span>'}${a.observaciones?`<p>${escapeHtml(a.observaciones)}</p>`:''}${a.anulada_at?`<small>Anulada: ${escapeHtml(fechaComprobante(a.anulada_at))} · ${escapeHtml(a.anulada_nombre||'Usuario')}</small>`:''}</article>`).join('')||'Todavía no hay aplicaciones registradas.');
  }catch(error){if(dlg.isConnected)dlg.querySelector('[data-history]').textContent=error.message}
}

function croquisSalaControlsMarkup(sala){
 return `<section class="panel croquis-room-controls" data-croquis-management="${escapeHtml(sala)}"><p class="muted">Cargando período de ocupación…</p></section>`;
}
function croquisDate(value){return value?escapeHtml(parse(value).toLocaleDateString('es-AR')):'Sin registrar'}
function croquisInventorySummary(rows,sala){
 const totals=new Map();for(const row of rows||[]){const key=row.genetica_id||'sin';const previous=totals.get(key)||{name:row.genetica||'Sin genética',quantity:0};previous.quantity+=Number(row.cantidad)||0;totals.set(key,previous)}
 return [...totals.values()].sort((a,b)=>a.name.localeCompare(b.name,'es')).map(x=>`${x.name}${sala==='Madres'?'':` (${x.quantity})`}`).join(' · ')||'Sala vacía';
}
async function bindCroquisSalaControls(){
 for(const host of app.querySelectorAll('[data-croquis-management]')){
   if(host.dataset.loading==='1')continue;host.dataset.loading='1';const sala=host.dataset.croquisManagement;
   try{
     const q=await db.rpc('estado_croquis_sala',{p_sala:sala});if(q.error)throw q.error;if(!host.isConnected)continue;
     const data=q.data,period=data.periodo,occupied=data.detalle.length>0;
     host.innerHTML=`<div><strong>${occupied?'Sala ocupada':'Sala vacía'}</strong><p class="muted">${occupied?`Fecha de ingreso: ${croquisDate(period?.fecha_ingreso)}`:'El próximo ingreso abrirá un nuevo período.'}</p></div><div class="croquis-room-actions">${canModify()&&occupied&&period?'<button class="secondary" type="button" data-edit-entry>Fecha de ingreso</button>':''}<button class="secondary" type="button" data-room-history>Historial</button>${canModify()?`<button class="danger" type="button" data-empty-room ${!occupied||!period?'disabled':''}>Vaciar sala</button>`:''}</div>`;
     host.querySelector('[data-room-history]').onclick=()=>openCroquisRoomHistory(sala);
     const entry=host.querySelector('[data-edit-entry]');if(entry)entry.onclick=()=>localEditor('Fecha de ingreso · '+sala,`<label class="field-label">Fecha real de ingreso<input class="text-input" type="date" name="fecha" value="${escapeHtml(period.fecha_ingreso||'')}" max="${ymd(today())}" required></label>`,async f=>{const r=await db.rpc('fecha_ingreso_croquis',{p_sala:sala,p_periodo_id:period.id,p_fecha:f.get('fecha')});if(r.error)throw r.error;render()});
     const empty=host.querySelector('[data-empty-room]');if(empty)empty.onclick=()=>openEmptyCroquisRoom(sala);
   }catch(error){if(host.isConnected)host.innerHTML='<p class="muted">Para usar el historial y vaciar salas, ejecutá el SQL de la versión 3.26.69 en Supabase.</p><small>'+escapeHtml(error.message||'No se pudo cargar el período.')+'</small>'}
 }
}
async function openEmptyCroquisRoom(sala){
 if(!canModify()||document.getElementById('empty-croquis-room-dialog'))return;
 const dlg=document.createElement('dialog');dlg.id='empty-croquis-room-dialog';dlg.className='dialog croquis-management-dialog';
 dlg.innerHTML='<form><h3>Vaciar '+escapeHtml(sala)+'</h3><div data-empty-preview>Cargando contenido actual…</div><label class="field-label">Fecha de vaciado<input class="text-input" name="fecha" type="date" max="'+ymd(today())+'" value="'+ymd(today())+'" required></label><label class="field-label">Motivo<select class="text-input" name="motivo"><option>Cosecha</option><option>Traslado</option><option>Otro</option></select></label><label class="field-label">Observaciones<textarea class="text-input" name="observaciones" maxlength="1000" placeholder="Ej.: destino del traslado"></textarea></label><p data-empty-error role="status"></p><menu><button type="button" class="secondary" data-cancel>Cancelar</button><button type="submit" class="danger" disabled>Vaciar sala y guardar historial</button></menu></form>';
 document.body.append(dlg);dlg.onclose=()=>dlg.remove();dlg.showModal();const form=dlg.querySelector('form'),submit=dlg.querySelector('[type=submit]'),cancel=dlg.querySelector('[data-cancel]'),error=dlg.querySelector('[data-empty-error]');let data=null,saving=false;
 cancel.onclick=()=>{if(!saving)dlg.close()};dlg.oncancel=e=>{if(saving)e.preventDefault()};
 form.onsubmit=async e=>{e.preventDefault();if(saving||!data||submit.disabled)return;saving=true;submit.disabled=true;cancel.disabled=true;
 try{
   const q=await db.rpc('vaciar_sala_croquis',{p_sala:sala,p_periodo_id:data.periodo.id,p_firma:data.firma,p_fecha:form.elements.fecha.value,p_motivo:form.elements.motivo.value,p_observaciones:form.elements.observaciones.value.trim()});if(q.error)throw q.error;
   dlg.close();try{await refresh()}catch(e){alert('La sala se vació y el historial quedó guardado. Recargá la app para actualizar la pantalla.')}
 }catch(e){error.textContent=e.message||'No se pudo vaciar la sala.'}finally{saving=false;submit.disabled=false;cancel.disabled=false}};
 try{
   const q=await db.rpc('estado_croquis_sala',{p_sala:sala});if(q.error)throw q.error;if(!dlg.isConnected)return;data=q.data;
   if(!data.periodo||!data.detalle.length)throw new Error('La sala ya está vacía.');
   const count=data.detalle.reduce((n,row)=>n+Number(row.cantidad),0);
   dlg.querySelector('[data-empty-preview]').innerHTML=`<p><strong>${count} ${sala==='Madres'?'genéticas registradas':'plantas'}</strong> · Ingreso: ${croquisDate(data.periodo.fecha_ingreso)}</p><p>${escapeHtml(croquisInventorySummary(data.detalle,sala))}</p><p class="muted">Se guardará este contenido en el historial y se quitarán sus registros actuales. ${sala==='Madres'?'La lista quedará lista para una nueva carga.':'El croquis conservará sus camas y posiciones.'}</p>`;
   if(data.periodo.fecha_ingreso)form.elements.fecha.min=data.periodo.fecha_ingreso;
   if(sala!=='Flora 1'&&sala!=='Flora 2'&&sala!=='Flora 3')form.elements.motivo.value='Traslado';
   submit.disabled=false;
 }catch(e){error.textContent=e.message;data=null}
}
async function openCroquisRoomHistory(sala){
 const dlg=document.createElement('dialog');dlg.className='dialog croquis-management-dialog';dlg.innerHTML='<h3>Historial · '+escapeHtml(sala)+'</h3><div data-history>Cargando…</div><menu><button class="secondary" type="button">Cerrar</button></menu>';document.body.append(dlg);dlg.onclose=()=>dlg.remove();dlg.querySelector('button').onclick=()=>dlg.close();dlg.showModal();
 try{
   const q=await db.from('palestina_sala_periodos').select('*').eq('sala',sala).order('creado_at',{ascending:false}).limit(100);if(q.error)throw q.error;if(!dlg.isConnected)return;
   dlg.querySelector('[data-history]').innerHTML='<p class="muted">Últimos 100 períodos de esta sala.</p>'+(q.data.map(p=>`<article class="croquis-period"><strong>${croquisDate(p.fecha_ingreso)} → ${p.fecha_vaciado?croquisDate(p.fecha_vaciado):'Ocupación actual'}</strong><span>${escapeHtml(croquisInventorySummary(p.detalle,sala))}</span>${p.motivo?`<span>${escapeHtml(p.motivo)}</span>`:''}${p.observaciones?`<p>${escapeHtml(p.observaciones)}</p>`:''}${p.cerrado_nombre?`<small>Vaciado registrado por: ${escapeHtml(p.cerrado_nombre)}</small>`:''}</article>`).join('')||'<p>Todavía no hay períodos registrados.</p>');
 }catch(e){if(dlg.isConnected)dlg.querySelector('[data-history]').textContent=e.message}
}
async function renderMadresCroquis(){
 $('screen-title').textContent='Madres';app.innerHTML='<button class="secondary" data-madres-back>← Croquis</button><section class="panel" data-madres-list>Cargando…</section>';
 app.querySelector('[data-madres-back]').onclick=()=>{state.room=null;render()};const host=app.querySelector('[data-madres-list]');
 try{
   const q=await db.from('palestina_madres').select('*').order('created_at');if(q.error)throw q.error;if(!host.isConnected)return;
   const rows=q.data.map(row=>({...row,g:state.geneticas.find(g=>g.id===row.genetica_id)})).sort((a,b)=>(a.g?.nombre||'').localeCompare(b.g?.nombre||'','es'));
   host.innerHTML='<div class="supplies-head"><div><h2>Genéticas en Madres</h2><p class="muted">'+rows.length+' genéticas registradas</p></div>'+(canModify()?'<button class="primary" type="button" data-add-mother>+ Agregar genética</button>':'')+'</div><div class="mother-genetics-list">'+(rows.map(row=>'<article class="mother-genetic"><span class="mother-genetic-color" style="background:'+croquisGeneticColor(row.g)+'"></span><div><strong>'+escapeHtml(row.g?.nombre||'Genética no disponible')+'</strong>'+(row.g?.nomenclatura?'<small>'+escapeHtml(row.g.nomenclatura)+'</small>':'')+'</div>'+(canModify()?'<button class="secondary compact-button" type="button" data-remove-mother="'+escapeHtml(row.genetica_id)+'">Quitar</button>':'')+'</article>').join('')||'<p class="muted">Todavía no hay genéticas registradas en esta sala.</p>')+'</div>'+croquisSalaControlsMarkup('Madres');
   const add=host.querySelector('[data-add-mother]');if(add)add.onclick=()=>{
     const available=state.geneticas.filter(g=>g.activa!==false&&!rows.some(x=>x.genetica_id===g.id));
     if(!available.length){alert('No hay otras genéticas activas para agregar. Podés crearlas desde Info cultivo → Genéticas.');return}
     localEditor('Agregar genética a Madres','<label class="field-label">Genética<select class="text-input" name="genetica" required><option value="">Elegí una genética…</option>'+available.map(g=>'<option value="'+escapeHtml(g.id)+'">'+escapeHtml((g.nomenclatura?g.nomenclatura+' — ':'')+g.nombre)+'</option>').join('')+'</select></label>',async f=>{const r=await db.rpc('guardar_madre_croquis',{p_genetica_id:f.get('genetica'),p_presente:true});if(r.error)throw r.error;renderMadresCroquis()});
   };
   host.querySelectorAll('[data-remove-mother]').forEach(button=>button.onclick=async()=>{if(!confirm('¿Quitar esta genética de la lista de Madres?'))return;button.disabled=true;try{const r=await db.rpc('guardar_madre_croquis',{p_genetica_id:button.dataset.removeMother,p_presente:false});if(r.error)throw r.error;await renderMadresCroquis()}catch(e){button.disabled=false;alert(e.message)}});
   bindCroquisSalaControls();
 }catch(e){if(host.isConnected)host.innerHTML='<h2>Madres</h2><p>Ejecutá el SQL de la versión 3.26.69 en Supabase para habilitar la lista.</p><small>'+escapeHtml(e.message)+'</small>'}
}

function localEditor(title,fields,save){
 const dlg=document.createElement('dialog');dlg.className='dialog';dlg.innerHTML='<form><h3>'+escapeHtml(title)+'</h3>'+fields+'<menu><button type="button" class="secondary">Cancelar</button><button class="primary">Guardar</button></menu></form>';document.body.append(dlg);dlg.onclose=()=>dlg.remove();dlg.querySelector('button').onclick=()=>dlg.close();dlg.querySelector('form').onsubmit=async e=>{e.preventDefault();const btn=dlg.querySelector('.primary');if(btn.disabled)return;btn.disabled=true;try{await save(new FormData(e.target));dlg.close()}catch(err){alert(err.message)}finally{btn.disabled=false}};dlg.showModal();
}
function nurseryTrayCount(sala){return sala==='Esquejes'?26:sala==='Vege 1'?12:11}
async function renderSemillero(sala){
 const clone=sala==='Esquejes',unit=clone?'Almácigo':'Bandeja',trayCount=nurseryTrayCount(sala);
 app.innerHTML='<button class="secondary">← Croquis</button><section class="panel">Cargando…</section>';app.firstChild.onclick=()=>{state.room=null;render()};const host=app.lastChild;
 const {data:rows,error}=await db.from('palestina_semillero').select('*').eq('sala',sala);if(!host.isConnected)return;if(error){host.textContent=error.message;return}
 const occupied=rows.reduce((n,r)=>n+Number(r.cantidad),0);
 host.innerHTML='<h2>'+escapeHtml(sala)+'</h2><div class="croquis-metrics"><div><span>'+(clone?'Esquejes':'Plantas')+'</span><strong>'+occupied+'</strong></div><div><span>Capacidad</span><strong>'+(trayCount*(clone?36:9))+'</strong></div><div><span>'+unit+'s</span><strong>'+trayCount+'</strong></div></div><div class="beds-grid nursery-grid" style="--bed-columns:4">'+Array.from({length:trayCount},(_,i)=>{
  const tray=i+1, count=rows.filter(r=>r.bandeja===tray).reduce((n,r)=>n+Number(r.cantidad),0);
  return '<article class="bed-card"><div class="bed-card-head"><strong>'+unit+' '+String(tray).padStart(2,'0')+'</strong>'+(!clone?'<span>'+count+'/9</span>':'')+'</div><div class="'+(clone?'clone-tray-body':'plant-grid')+'">'+Array.from({length:clone?1:9},(_,j)=>{
   const r=rows.find(x=>x.bandeja===tray&&x.posicion===j+1),g=state.geneticas.find(x=>x.id===r?.genetica_id);
   const label=g?(g.nomenclatura||g.nombre):'', color=g?croquisGeneticColor(g):'#64748b';
   return '<button class="'+(clone?'clone-tray-slot':'plant-position')+(r?' occupied':'')+'" data-tray="'+tray+'" data-pos="'+(j+1)+'" '+(!canModify()?'disabled':'')+' style="--plant-color:'+color+'" title="'+escapeHtml(g?.nombre||unit+' '+tray+', posición '+(j+1))+'" aria-label="'+escapeHtml(unit+' '+tray+', posición '+(j+1)+(g?' · '+g.nombre:''))+'">'+(clone?(r?'<span class="clone-genetic">'+escapeHtml(label)+'</span>':'')+'<strong class="clone-count">'+(r?.cantidad||0)+'/36</strong>'+(r?.fecha_inicio?'<small class="clone-start">Inicio: '+escapeHtml(parse(r.fecha_inicio).toLocaleDateString('es-AR'))+'</small>':''):(r?'<span class="plant-code">'+escapeHtml(croquisGeneticCode(g))+'</span>':''))+'</button>';
  }).join('')+'</div></article>';
 }).join('')+'</div>'+resumenGeneticas(rows)+croquisSalaControlsMarkup(sala);
 bindCroquisSalaControls();
 host.querySelectorAll('[data-tray]').forEach(btn=>btn.onclick=()=>{const bandeja=+btn.dataset.tray,posicion=+btn.dataset.pos,r=rows.find(x=>x.bandeja===bandeja&&x.posicion===posicion);
 localEditor(unit+' '+bandeja+(clone?'':' · Maceta '+posicion),'<label>Genética<select class="text-input" name="g"><option value="">Vacío</option>'+state.geneticas.filter(g=>g.activa!==false||g.id===r?.genetica_id).map(g=>'<option value="'+escapeHtml(g.id)+'" '+(g.id===r?.genetica_id?'selected':'')+'>'+escapeHtml(g.nombre)+'</option>').join('')+'</select></label>'+(!clone?'<label class="pc-check"><input type="checkbox" name="fill"> Completar las macetas vacías de esta bandeja con la misma genética</label><p class="muted">Las otras macetas ya ocupadas conservan su genética.</p>':'')+(clone?'<label>Esquejes<input class="text-input" type="number" min="1" max="36" name="n" required value="'+(r?.cantidad||36)+'"></label><label class="field-label">Fecha de inicio<input class="text-input" type="date" name="fecha_inicio" max="'+ymd(today())+'" value="'+escapeHtml(r?.fecha_inicio||'')+'"></label>':''),async f=>{const key={sala,bandeja,posicion},genetica_id=f.get('g'),fill=!clone&&!!f.get('fill');if(fill&&!genetica_id)throw new Error('Elegí una genética para completar la bandeja.');const q=fill?await db.rpc('completar_bandeja_croquis',{p_sala:sala,p_bandeja:bandeja,p_posicion:posicion,p_genetica_id:genetica_id}):await (genetica_id?db.from('palestina_semillero').upsert({...key,genetica_id,cantidad:clone?Number(f.get('n')):1,...(clone?{fecha_inicio:f.get('fecha_inicio')||null}:{})}):db.from('palestina_semillero').delete().match(key));if(q.error)throw q.error;if(host.isConnected)renderSemillero(sala)})});
}
async function renderInsumos(){
 $('screen-title').textContent='Insumos';app.innerHTML='<button class="secondary">← Info cultivo</button><section class="panel">Cargando…</section>';app.firstChild.onclick=openCultivoInfo;const host=app.lastChild, cats=['Cultivo','Personal','Oficina','Limpieza'];
 const {data:rows,error}=await db.from('palestina_insumos').select('*').order('nombre');if(!host.isConnected)return;if(error){host.textContent=error.message;return}
 const fmt=n=>Number(n).toLocaleString('es-AR',{maximumFractionDigits:3});
 const low=rows.filter(x=>Number(x.stock)<=Number(x.minimo)).length;
 host.innerHTML='<button class="secondary" type="button" data-supply-history>Historial de aplicaciones</button><div class="supplies-head"><div><h2>Stock de insumos</h2><p class="muted">'+rows.length+' productos · '+low+' para reponer</p></div>'+(canModify()?'<button class="primary" data-new>+ Agregar insumo</button>':'')+'</div><div class="supplies-tools"><label class="field-label">Buscar producto<input class="text-input" type="search" id="supply-search" placeholder="Nombre del insumo…"></label><label class="field-label">Categoría<select class="text-input" id="supply-category"><option value="">Todas</option>'+cats.map(c=>'<option>'+c+'</option>').join('')+'</select></label><label class="field-label">Estado<select class="text-input" id="supply-status"><option value="">Todos</option><option value="low">Para reponer</option><option value="ok">Stock suficiente</option></select></label></div>'+cats.map(cat=>'<section class="supplies-category" data-supply-category="'+cat+'"><h3>'+cat+'</h3><div class="stock-table-wrap"><table class="stock-table supplies-table"><thead><tr><th>Producto</th><th>Unidad</th><th>Stock actual</th><th>Stock mínimo</th><th>A reponer</th><th>Estado</th>'+(canModify()?'<th>Acciones</th>':'')+'</tr></thead><tbody>'+rows.filter(x=>x.categoria===cat).map(x=>{const low=Number(x.stock)<=Number(x.minimo);return '<tr data-supply-name="'+escapeHtml(x.nombre.toLocaleLowerCase('es'))+'" data-supply-low="'+low+'"><td><strong>'+escapeHtml(x.nombre)+'</strong></td><td>'+escapeHtml(x.unidad)+'</td><td>'+fmt(x.stock)+'</td><td>'+fmt(x.minimo)+'</td><td>'+(x.reponer===null||x.reponer===undefined?'Sin definir':fmt(x.reponer))+'</td><td><span class="payment-badge '+(low?'pending':'paid')+'">'+(low?'Reponer':'Suficiente')+'</span></td>'+(canModify()?'<td><button class="secondary compact-button" data-id="'+escapeHtml(x.id)+'">Editar / stock</button></td>':'')+'</tr>'}).join('')+'</tbody></table></div><p class="muted supply-empty" '+(rows.some(x=>x.categoria===cat)?'hidden':'')+'>Sin productos para mostrar.</p></section>').join('')+'<p class="muted">A reponer es la cantidad de compra definida por vos. Ejemplo: al llegar al mínimo de 10 kg, comprar 80 kg. Se configura desde “Editar / stock”; no se calcula ni se suma al stock automáticamente.</p>';
 const filter=()=>{const query=$('supply-search').value.trim().toLocaleLowerCase('es'),category=$('supply-category').value,status=$('supply-status').value;host.querySelectorAll('[data-supply-category]').forEach(section=>{section.hidden=Boolean(category&&category!==section.dataset.supplyCategory);let visible=0;section.querySelectorAll('tbody tr').forEach(tr=>{tr.hidden=!tr.dataset.supplyName.includes(query)||(status==='low'&&tr.dataset.supplyLow!=='true')||(status==='ok'&&tr.dataset.supplyLow==='true');if(!tr.hidden)visible++});section.querySelector('.supply-empty').hidden=visible>0})};
 $('supply-search').oninput=filter;$('supply-category').onchange=filter;$('supply-status').onchange=filter;
 host.querySelectorAll('[data-new],[data-id]').forEach(btn=>btn.onclick=()=>{const x=rows.find(r=>r.id===btn.dataset.id)||{};const input=(key,label,num)=>'<label class="field-label">'+label+'<input required class="text-input" name="'+key+'" '+(num?'type="number" min="0" step="0.001"':'maxlength="'+(key==='nombre'?120:30)+'"')+' value="'+escapeHtml(x[key]??'')+'"></label>';
 localEditor(x.id?'Editar insumo':'Nuevo insumo','<label>Categoría<select class="text-input" name="categoria">'+cats.map(c=>'<option '+(c===x.categoria?'selected':'')+'>'+c+'</option>').join('')+'</select></label>'+input('nombre','Producto')+input('unidad','Unidad (ej.: litros)')+input('stock','Stock actual',true)+input('minimo','Stock mínimo (avisar al llegar a)',true)+input('reponer','A reponer (cantidad que se debe comprar)',true),async f=>{const payload=Object.fromEntries(f);const q=await (x.id?db.from('palestina_insumos').update(payload).eq('id',x.id).eq('stock',x.stock).select('id').single():db.from('palestina_insumos').insert(payload));if(q.error)throw q.error;if(host.isConnected)renderInsumos()})});
 host.querySelector('[data-supply-history]').onclick=openSupplyHistory;
}
function renderParameters(){
  $('screen-title').textContent='Parámetros';
  const canSetTargets=canManagePalestina();
  const canRecord=canEditTasks();
  const stages=cultivationParameterStages();
  const targets=new Map(state.cultivationParameters.map(row=>[row.etapa,row]));
  const roomFilter=state.cultivationParameterRoom;
  const measurements=state.cultivationMeasurements.filter(row=>roomFilter==='todas'||String(row.sala_id)===roomFilter);
  const value=(row,key)=>escapeHtml(row?.[key]||'—');
  const targetRows=stages.map(stage=>{
    const row=targets.get(stage.id);
    return `<tr><th scope="row">${escapeHtml(stage.label)}</th><td data-label="Temp. °C">${value(row,'temperatura')}</td><td data-label="Luz lux">${value(row,'luz')}</td><td data-label="Humedad sala %">${value(row,'humedad_ambiente')}</td><td data-label="CO₂ ppm">${value(row,'co2')}</td><td data-label="Humedad sustrato %">${value(row,'humedad_sustrato')}</td><td data-label="EC mS/cm">${value(row,'ec')}</td><td data-label="pH">${value(row,'ph')}</td><td data-label="N ppm">${value(row,'n')}</td><td data-label="P ppm">${value(row,'p')}</td><td data-label="K ppm">${value(row,'k')}</td>${canSetTargets?`<td data-label="Acción"><button type="button" class="secondary compact-button" data-edit-parameter-target="${stage.id}">Editar</button></td>`:''}</tr>`;
  }).join('');
  const historyRows=measurements.map(row=>{
    const author=state.perfiles.find(profile=>String(profile.id)===String(row.created_by));
    return `<tr><td data-label="Fecha">${escapeHtml(formatCultivationMeasurementDate(row.fecha))}</td><td data-label="Ubicación"><strong>${escapeHtml(row.sala_nombre||'Sala')}</strong><small>${row.cama_numero?`Cama ${escapeHtml(String(row.cama_numero))}`:'Toda la sala'}</small></td><td data-label="Etapa">${escapeHtml(cultivationStageLabel(row.etapa))}</td><td data-label="Temp.">${formatCultivationValue(row.temperatura,'°C')}</td><td data-label="lux">${formatCultivationValue(row.luz,'lux')}</td><td data-label="HR">${formatCultivationValue(row.humedad_ambiente,'%')}</td><td data-label="CO₂">${formatCultivationValue(row.co2,'ppm')}</td><td data-label="Hum. sustrato">${formatCultivationValue(row.humedad_sustrato,'%')}</td><td data-label="EC">${formatCultivationValue(row.ec,'')}</td><td data-label="pH">${formatCultivationValue(row.ph,'')}</td><td data-label="N">${formatCultivationValue(row.n,'')}</td><td data-label="P">${formatCultivationValue(row.p,'')}</td><td data-label="K">${formatCultivationValue(row.k,'')}</td><td data-label="Observaciones">${escapeHtml(row.observaciones||'—')}</td><td data-label="Registró">${escapeHtml(author?.nombre||'Usuario')}</td><td data-label="Acciones">${canCorrectCultivationMeasurement(row)?`<button type="button" class="secondary compact-button" data-edit-measurement="${escapeHtml(row.id)}">Editar</button> <button type="button" class="danger compact-button" data-delete-measurement="${escapeHtml(row.id)}">Eliminar</button>`:'—'}</td></tr>`;
  }).join('');
  app.innerHTML=`
    <button id="back-cultivo-info" class="secondary cultivo-info-back" type="button">← Info cultivo</button>
    <section class="panel cultivo-info-head parameter-page-head"><div><h2>Parámetros del cultivo</h2><p class="muted">Valores objetivo y mediciones reales de las salas de Palestina.</p></div>${canRecord?'<button id="new-cultivation-measurement" class="primary" type="button">+ Registrar medición</button>':''}</section>
    ${state.cultivationParametersError?`<section class="panel error-panel"><strong>No se pudieron cargar los parámetros.</strong><p>${escapeHtml(state.cultivationParametersError)}</p></section>`:''}
    <section class="panel"><div class="parameter-section-head"><div><h3>Parámetros objetivo por etapa</h3><p class="muted">Los valores pueden escribirse como objetivo o rango, por ejemplo “24–27”.</p></div></div>
      <div class="parameter-table-wrap"><table class="parameter-matrix parameter-responsive-table"><thead><tr><th rowspan="2">Etapa</th><th colspan="4">Sala</th><th colspan="6">Sustrato</th>${canSetTargets?'<th rowspan="2">Acción</th>':''}</tr><tr><th>Temp.<small>°C</small></th><th>Luz<small>lux</small></th><th>Humedad<small>%</small></th><th>CO₂<small>ppm</small></th><th>Humedad<small>%</small></th><th>EC<small>mS/cm</small></th><th>pH</th><th>N<small>ppm</small></th><th>P<small>ppm</small></th><th>K<small>ppm</small></th></tr></thead><tbody>${targetRows}</tbody></table></div>
    </section>
    <section class="panel"><div class="parameter-history-head"><div><h3>Historial de mediciones</h3><p class="muted">Cada registro conserva fecha, sala, cama y responsable.</p></div><div class="parameter-history-filters"><label>Mes<input id="cultivation-parameter-month" class="text-input" type="month" value="${escapeHtml(state.cultivationParameterMonth)}"></label><label>Sala<select id="cultivation-parameter-room" class="text-input"><option value="todas">Todas</option>${parameterRooms().map(room=>`<option value="${escapeHtml(String(room.id))}" ${roomFilter===String(room.id)?'selected':''}>${escapeHtml(room.nombre)}</option>`).join('')}</select></label></div></div>
      ${state.cultivationParametersLoading?'<p class="muted">Cargando mediciones…</p>':measurements.length?`<div class="parameter-table-wrap"><table class="parameter-history-table parameter-responsive-table"><thead><tr><th>Fecha</th><th>Ubicación</th><th>Etapa</th><th>Temp.</th><th>lux</th><th>HR</th><th>CO₂</th><th>Hum. sustrato</th><th>EC</th><th>pH</th><th>N</th><th>P</th><th>K</th><th>Observaciones</th><th>Registró</th><th>Acciones</th></tr></thead><tbody>${historyRows}</tbody></table></div>`:'<div class="empty-state"><strong>Sin mediciones en este período</strong><p>Elegí otro mes o registrá la primera medición.</p></div>'}
    </section>`;
  $('back-cultivo-info').onclick=openCultivoInfo;
  if($('new-cultivation-measurement'))$('new-cultivation-measurement').onclick=()=>openCultivationMeasurementDialog();
  app.querySelectorAll('[data-edit-measurement]').forEach(button=>button.onclick=()=>openCultivationMeasurementDialog(button.dataset.editMeasurement));
  app.querySelectorAll('[data-delete-measurement]').forEach(button=>button.onclick=()=>deleteCultivationMeasurement(button.dataset.deleteMeasurement,button));
  app.querySelectorAll('[data-edit-parameter-target]').forEach(button=>button.onclick=()=>openCultivationTargetDialog(button.dataset.editParameterTarget));
  $('cultivation-parameter-room').onchange=event=>{state.cultivationParameterRoom=event.target.value;renderParameters()};
  $('cultivation-parameter-month').onchange=async event=>{state.cultivationParameterMonth=event.target.value||ymd(new Date()).slice(0,7);state.cultivationParametersReady=false;await loadCultivationParameterData()};
  if(!state.cultivationParametersReady&&!state.cultivationParametersLoading)loadCultivationParameterData();
}
function cultivationParameterStages(){return[{id:'vege',label:'Vege'},...Array.from({length:8},(_,index)=>({id:`flora_${index+1}`,label:`Flora S${index+1}`}))]}
function cultivationStageLabel(stage){return cultivationParameterStages().find(item=>item.id===stage)?.label||stage||'—'}
function parameterRooms(){return state.salas.filter(room=>room.activa!==false&&room.nombre!=='Sala de trabajo').sort((a,b)=>String(a.nombre).localeCompare(String(b.nombre),'es'))}
function parameterStageForRoom(roomName,date){const rule=rr(roomName);if(rule?.type==='flora'){const status=cycle(rule,date);if(status.stage==='flora')return `flora_${Math.max(1,Math.min(8,Number(status.week)||1))}`}return'vege'}
function formatCultivationMeasurementDate(value){const date=new Date(value);return Number.isNaN(date.getTime())?'—':date.toLocaleString('es-AR',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'})}
function formatCultivationValue(value,unit){if(value===null||value===undefined||value==='')return'—';const number=Number(value);return `${escapeHtml(Number.isFinite(number)?number.toLocaleString('es-AR',{maximumFractionDigits:2}):String(value))}${unit?` ${escapeHtml(unit)}`:''}`}
function cultivationMonthRange(month){const match=/^(\d{4})-(\d{2})$/.exec(month||'');const now=new Date(),year=match?Number(match[1]):now.getFullYear(),monthIndex=match?Number(match[2])-1:now.getMonth();return{start:new Date(year,monthIndex,1),end:new Date(year,monthIndex+1,1)}}
async function loadCultivationParameterData(){
  if(state.cultivationParametersLoading)return;
  state.cultivationParametersLoading=true;state.cultivationParametersError=null;
  try{
    const range=cultivationMonthRange(state.cultivationParameterMonth);
    const [targets,measurements]=await Promise.all([
      db.from('cultivo_parametros_objetivo').select('*').order('etapa'),
      db.from('cultivo_mediciones').select('*').gte('fecha',range.start.toISOString()).lt('fecha',range.end.toISOString()).order('fecha',{ascending:false}).limit(1000)
    ]);
    if(targets.error)throw targets.error;if(measurements.error)throw measurements.error;
    state.cultivationParameters=targets.data||[];state.cultivationMeasurements=measurements.data||[];state.cultivationParametersReady=true;
  }catch(error){console.error(error);state.cultivationParametersError=error.message||'Ejecutá la migración V3.26.58 en Supabase.';state.cultivationParametersReady=true}
  finally{state.cultivationParametersLoading=false;if(state.view==='parameters')renderParameters()}
}
function openCultivationTargetDialog(stage){
  if(!canManagePalestina())return;
  const row=state.cultivationParameters.find(item=>item.etapa===stage)||{etapa:stage};state.editCultivationParameter=stage;
  $('cultivation-target-title').textContent=`Objetivos · ${cultivationStageLabel(stage)}`;
  for(const key of ['temperatura','luz','humedad_ambiente','co2','humedad_sustrato','ec','ph','n','p','k'])$(`cultivation-target-${key.replaceAll('_','-')}`).value=row[key]||'';
  $('cultivation-target-dialog').showModal();
}
async function saveCultivationTargetDialog(){
  if(!canManagePalestina()||!state.editCultivationParameter)return;
  const values={};for(const key of ['temperatura','luz','humedad_ambiente','co2','humedad_sustrato','ec','ph','n','p','k'])values[key]=$(`cultivation-target-${key.replaceAll('_','-')}`).value.trim();
  const button=$('save-cultivation-target');button.disabled=true;
  try{const result=await db.rpc('guardar_parametros_cultivo',{p_etapa:state.editCultivationParameter,p_valores:values});if(result.error)throw result.error;closeDialog('cultivation-target-dialog');state.editCultivationParameter=null;state.cultivationParametersReady=false;await loadCultivationParameterData()}
  catch(error){console.error(error);alert(error.message||'No se pudieron guardar los parámetros.')}
  finally{button.disabled=false}
}
function localDateTimeValue(date=new Date()){const offset=date.getTimezoneOffset()*60000;return new Date(date-offset).toISOString().slice(0,16)}
function updateCultivationMeasurementLocation(){
  const room=state.salas.find(item=>String(item.id)===String($('cultivation-measurement-room').value));
  const bedSelect=$('cultivation-measurement-bed');const roomBeds=state.camas.filter(bed=>String(bed.sala_id)===String(room?.id)).sort((a,b)=>Number(a.numero)-Number(b.numero));
  bedSelect.innerHTML=`<option value="">Toda la sala</option>${roomBeds.map(bed=>`<option value="${escapeHtml(String(bed.id))}">Cama ${escapeHtml(String(bed.numero))}</option>`).join('')}`;bedSelect.disabled=!roomBeds.length;
  const measurementDate=new Date($('cultivation-measurement-date').value||Date.now());$('cultivation-measurement-stage').value=parameterStageForRoom(room?.nombre,measurementDate);
}
function parseMeasurementDecimal(value,min,max){
  const text=String(value??'').trim();
  if(!text)return null;
  if(!/^-?\d+(?:[.,]\d+)?$/.test(text))throw new Error('Ingresá un número con coma o punto decimal, sin separadores de miles.');
  const number=Number(text.replace(',','.'));
  if(!Number.isFinite(number)||number<min||number>max)throw new Error(`El valor debe estar entre ${min} y ${max}.`);
  return number;
}
function stepMeasurementTemperature(direction){
  const input=$('cultivation-measurement-temperatura');
  try{
    const value=parseMeasurementDecimal(input.value,-10,60)??0;
    input.value=String(Math.max(-10,Math.min(60,Math.round((value+direction*0.1)*10)/10))).replace('.',',');
    input.dispatchEvent(new Event('input',{bubbles:true}));
  }catch(error){input.focus();alert(error.message)}
}
function canCorrectCultivationMeasurement(row){
  return canEditTasks()&&(canManagePalestina()||row.created_by===state.session?.user?.id);
}
async function deleteCultivationMeasurement(id,button){
  const row=state.cultivationMeasurements.find(item=>item.id===id);
  if(!row||!canCorrectCultivationMeasurement(row))return;
  if(!confirm(`¿Eliminar la medición de ${row.sala_nombre} del ${formatCultivationMeasurementDate(row.fecha)}? Esta acción no se puede deshacer.`))return;
  button.disabled=true;
  try{const result=await db.rpc('eliminar_medicion_cultivo',{p_id:id});if(result.error)throw result.error;state.cultivationParametersReady=false;await loadCultivationParameterData()}
  catch(error){alert(error.message||'No se pudo eliminar la medición.')}
  finally{button.disabled=false}
}
function openCultivationMeasurementDialog(id=null){
  if(!canEditTasks())return;
  const row=id?state.cultivationMeasurements.find(item=>item.id===id):null;
  if(id&&(!row||!canCorrectCultivationMeasurement(row)))return;
  state.editCultivationMeasurement=row?.id||null;
  $('cultivation-measurement-dialog').querySelector('h3').textContent=row?'Editar medición':'Registrar medición';
  const rooms=parameterRooms();$('cultivation-measurement-room').innerHTML=rooms.map(room=>`<option value="${escapeHtml(String(room.id))}">${escapeHtml(room.nombre)}</option>`).join('');
  $('cultivation-measurement-date').value=localDateTimeValue();
  for(const key of ['temperatura','luz','humedad-ambiente','co2','humedad-sustrato','ec','ph','n','p','k'])$(`cultivation-measurement-${key}`).value='';
  $('cultivation-measurement-notes').value='';updateCultivationMeasurementLocation();
  if(row){
    $('cultivation-measurement-date').value=localDateTimeValue(new Date(row.fecha));
    $('cultivation-measurement-room').value=row.sala_id;
    updateCultivationMeasurementLocation();
    $('cultivation-measurement-bed').value=row.cama_id||'';
    $('cultivation-measurement-stage').value=row.etapa;
    for(const key of ['temperatura','luz','humedad_ambiente','co2','humedad_sustrato','ec','ph','n','p','k'])$(`cultivation-measurement-${key.replaceAll('_','-')}`).value=row[key]===null||row[key]===undefined?'':String(row[key]).replace('.',',');
    $('cultivation-measurement-notes').value=row.observaciones||'';
  }
  $('cultivation-measurement-dialog').showModal();
}
async function saveCultivationMeasurementDialog(){
  if(!canEditTasks())return;
  const roomId=$('cultivation-measurement-room').value,bedId=$('cultivation-measurement-bed').value||null,dateValue=$('cultivation-measurement-date').value;
  const keys={temperatura:'temperatura',luz:'luz','humedad-ambiente':'humedad_ambiente',co2:'co2','humedad-sustrato':'humedad_sustrato',ec:'ec',ph:'ph',n:'n',p:'p',k:'k'},values={};
  for(const [inputKey,dataKey] of Object.entries(keys)){
    const input=$(`cultivation-measurement-${inputKey}`);
    try{values[dataKey]=parseMeasurementDecimal(input.value,Number(input.min),Number(input.max))}
    catch(error){input.focus();alert(`${input.closest('label')?.firstChild?.textContent||inputKey}: ${error.message}`);return}
  }
  const button=$('save-cultivation-measurement');button.disabled=true;
  try{
    if(!roomId||!dateValue)throw new Error('Elegí la sala y la fecha de la medición.');
    const editing=state.editCultivationMeasurement;
    const result=await db.rpc(editing?'editar_medicion_cultivo':'registrar_medicion_cultivo',{...(editing?{p_id:editing}:{}),p_sala_id:roomId,p_cama_id:bedId,p_etapa:$('cultivation-measurement-stage').value,p_fecha:new Date(dateValue).toISOString(),p_valores:values,p_observaciones:$('cultivation-measurement-notes').value.trim()||null});
    if(result.error)throw result.error;closeDialog('cultivation-measurement-dialog');state.cultivationParametersReady=false;await loadCultivationParameterData();
  }catch(error){console.error(error);alert(error.message||'No se pudo registrar la medición.')}
  finally{button.disabled=false}
}
function renderAmendmentsView(){
  if(typeof window.renderAmendments!=='function'){
    $('screen-title').textContent='Enmiendas';
    app.innerHTML='<button id="back-cultivo-info" class="secondary cultivo-info-back" type="button">← Info cultivo</button><section class="panel error-panel"><strong>No se pudo cargar Enmiendas.</strong><p>Actualizá la aplicación e intentá nuevamente.</p></section>';
  }else window.renderAmendments();
  const back=$('back-cultivo-info');if(back)back.onclick=openCultivoInfo;
}
function bindMedranoDialogActions(){
  $('medrano-stock-minimum-cancel').onclick=()=>closeDialog('medrano-stock-minimum-dialog');
  $('medrano-stock-minimum-save').onclick=async()=>{const b=$('medrano-stock-minimum-save');b.disabled=true;try{await saveMedranoStockMinimums()}catch(e){console.error(e);alert(e.message||'No se pudieron guardar los mínimos.')}finally{b.disabled=false}};
  $('medrano-payment-dialog').onclose=()=>{if(state.pendingMedranoPayment){state.pendingMedranoPayment=null;render()}};
  $('medrano-payment-cancel').onclick=()=>{state.pendingMedranoPayment=null;closeDialog('medrano-payment-dialog');render()};
  $('medrano-payment-confirm').onclick=async()=>{const b=$('medrano-payment-confirm');b.disabled=true;try{await confirmMedranoPayment()}catch(e){console.error(e);alert(e.message||'No se pudo cobrar la comanda.')}finally{b.disabled=false}};
  $('medrano-cash-cancel').onclick=()=>closeDialog('medrano-cash-dialog');
  $('medrano-cash-amount').oninput=()=>formatMedranoMoneyInput($('medrano-cash-amount'));
  $('medrano-cash-save').onclick=async()=>{const b=$('medrano-cash-save');b.disabled=true;try{await saveMedranoCashMovement()}catch(e){console.error(e);alert(e.message||'No se pudo guardar el movimiento.')}finally{b.disabled=false}};
  $('medrano-cash-closing-cancel').onclick=()=>closeDialog('medrano-cash-closing-dialog');
  $('medrano-cash-closing-cash').oninput=()=>{formatMedranoMoneyInput($('medrano-cash-closing-cash'));updateMedranoCashClosingDifference()};
  $('medrano-cash-closing-digital').oninput=()=>{formatMedranoMoneyInput($('medrano-cash-closing-digital'));updateMedranoCashClosingDifference()};
  $('medrano-cash-closing-save').onclick=async()=>{const b=$('medrano-cash-closing-save');b.disabled=true;try{await saveMedranoCashClosing()}catch(e){console.error(e);alert(e.message||'No se pudo cerrar la Caja.')}finally{b.disabled=false}};
  $('medrano-credit-cancel').onclick=()=>closeDialog('medrano-credit-dialog');
  $('medrano-credit-tokens').oninput=updateMedranoCreditTotal;
  $('medrano-credit-save').onclick=async()=>{const b=$('medrano-credit-save');b.disabled=true;try{await saveMedranoCredit()}catch(e){console.error(e);alert(e.message||'No se pudieron acreditar los Tokens.')}finally{b.disabled=false}};
  $('other-resin').onclick=()=>addLabProductionMaterial('resina');
  $('other-base').onclick=()=>addLabProductionMaterial('aceites');
  $('lab-production-type').onchange=()=>{const type=$('lab-production-type').value;$('lab-production-final-oil-fields').hidden=type!=='aceite_final';if(type==='aceite_final')setupLabFinalOilFields();labProductionMaterialDefaults();$('lab-production-unit').value=({resina:'g',aceite_base:'ml',aceite_final:'unidades',crema:'unidades',capsulas:'unidades',otra_produccion:'unidades'}[type]);$('lab-production-name').value='';$('lab-production-resin-profile').value='';$('lab-production-resin-ratio').value='';labProductionOutputOptions()};
  $('lab-production-add-material').onclick=()=>addLabProductionMaterial($('lab-production-type').value==='aceite_final'?'aceites':'insumos');
  $('lab-production-add-resin').onclick=()=>addLabProductionMaterial('resina');
  $('lab-production-add-prepared-oil').onclick=()=>addLabProductionMaterial('aceites');
  $('lab-production-add-pure-oil').onclick=()=>addLabProductionMaterial('insumos');
  $('lab-final-oil-profile').onchange=()=>syncLabFinalOilSourceRows();
  for(const id of ['lab-final-oil-ratio','lab-final-oil-concentration','lab-final-oil-count'])$(id).oninput=refreshLabFinalOilDraft;
  for(const id of ['lab-final-oil-pure','lab-final-oil-container'])$(id).onchange=refreshLabFinalOilDraft;
  $('lab-production-materials').addEventListener('input',event=>{
    const row=event.target.closest('.lab-production-material');
    if(!row)return;
    const mass=row.querySelector('.lab-material-mass');
    if(!mass)return;
    if(event.target!==mass)mass.value='';
    labProductionOutputOptions();
  });
  $('lab-production-cancel').onclick=()=>{state.editMedranoLabJob=null;state.pendingLabOrderItem=null;$('lab-production-type').disabled=false;closeDialog('lab-production-dialog')};
  $('lab-production-save').onclick=async()=>{const b=$('lab-production-save');b.disabled=true;try{await saveLabProduction()}catch(e){console.error(e);alert(e.message||'No se pudo guardar la producción.')}finally{b.disabled=false}};
  $('lab-production-finish-cancel').onclick=()=>{state.finishMedranoLabJob=null;closeDialog('lab-production-finish-dialog')};
  $('lab-production-finish-confirm').onclick=async()=>{const b=$('lab-production-finish-confirm');b.disabled=true;try{await finishLabProduction()}catch(e){console.error(e);alert(e.message||'No se pudo finalizar la producción.')}finally{b.disabled=false}};
  $('medrano-multi-add').onclick=()=>addMedranoMultiLine();
  const closeMedranoMulti=()=>{
    if($('medrano-multi-save').disabled)return;
    if(state.medranoCreateAttempt&&!confirm('El guardado quedó sin confirmar. Si cerrás, revisá las comandas antes de crear otra. ¿Cerrar igual?'))return;
    state.medranoCreateAttempt=null;
    state.editMedranoMultiOrder=null;
    closeDialog('medrano-multi-dialog');
  };
  $('medrano-multi-cancel').onclick=closeMedranoMulti;
  $('medrano-multi-dialog').oncancel=event=>{event.preventDefault();closeMedranoMulti()};
  $('medrano-multi-save').onclick=async()=>{const button=$('medrano-multi-save');button.disabled=true;try{await saveMedranoMultiOrder()}catch(e){console.error(e);alert(e.message||'No se pudo guardar la comanda.')}finally{button.disabled=false}};
  $('lab-job-type').onchange=()=>{$('lab-job-patient-field').hidden=$('lab-job-type').value!=='comanda_paciente'};
  $('lab-job-unit').onchange=()=>configureWholeUnitInput($('lab-job-quantity'),$('lab-job-unit').value,false);
  $('cancel-lab-job').onclick=()=>{state.editMedranoLabJob=null;closeDialog('lab-job-dialog')};
  $('save-lab-job').onclick=async()=>{const button=$('save-lab-job');button.disabled=true;try{await saveMedranoLabJob()}catch(e){console.error(e);alert(e.message||'No se pudo guardar el trabajo.')}finally{button.disabled=false}};
  $('cancel-lab-transfer').onclick=()=>closeDialog('lab-transfer-dialog');
  $('save-lab-transfer').onclick=async()=>{const b=$('save-lab-transfer');b.disabled=true;try{await sendMedranoLabTransfer()}catch(e){alert(e.message)}finally{b.disabled=false}};
  $('cancel-lab-item').onclick=()=>{state.editLabItem=null;closeDialog('lab-item-dialog')};
  $('lab-item-input-type').onchange=updateLabItemInsumoFields;
  $('lab-item-unit').onchange=updateLabItemInsumoFields;
  $('save-lab-item').onclick=async()=>{const b=$('save-lab-item');b.disabled=true;try{await saveLabItem()}catch(e){alert(e.message)}finally{b.disabled=false}};
  $('cancel-medrano-counter').onclick=()=>closeDialog('medrano-counter-dialog');
  $('save-medrano-counter').onclick=async()=>{const b=$('save-medrano-counter');b.disabled=true;try{await saveMedranoCounterItem()}catch(e){console.error(e);alert(e.message||'No se pudo guardar el producto.')}finally{b.disabled=false}};
  $('cancel-medrano-catalog').onclick=()=>closeDialog('medrano-catalog-dialog');
  $('medrano-catalog-category').onchange=()=>{$('medrano-catalog-unit').value=$('medrano-catalog-category').value==='aceites'?'ml':$('medrano-catalog-category').value==='mostrador'||$('medrano-catalog-category').value==='capsulas'?'unidades':'g'};
  $('save-medrano-catalog').onclick=async()=>{const b=$('save-medrano-catalog');b.disabled=true;try{await saveMedranoCatalogProduct()}catch(e){console.error(e);alert(e.message||'No se pudo guardar el producto.')}finally{b.disabled=false}};
  $('cancel-medrano-lot').onclick=()=>closeDialog('medrano-lot-dialog');
  $('cancel-medrano-reception').onclick=()=>{state.pendingStockTransfer=null;closeDialog('medrano-reception-dialog')};
  $('confirm-medrano-reception').onclick=async()=>{const b=$('confirm-medrano-reception');b.disabled=true;try{await confirmMedranoReception()}catch(e){console.error(e);alert(e.message||'No se pudo confirmar la recepción.')}finally{b.disabled=false}};
  $('save-medrano-lot').onclick=async()=>{const b=$('save-medrano-lot');b.disabled=true;try{await saveMedranoLot()}catch(e){console.error(e);alert(e.message||'No se pudo guardar el lote.')}finally{b.disabled=false}};
  $('cancel-medrano-patient').onclick=()=>{state.editMedranoPatient=null;closeDialog('medrano-patient-dialog')};
  $('save-medrano-patient').onclick=async()=>{const b=$('save-medrano-patient');b.disabled=true;try{await saveMedranoPatient()}catch(e){console.error(e);alert(e.message||'No se pudo guardar el paciente.')}finally{b.disabled=false}};
  $('cancel-medrano-order').onclick=()=>{state.editMedranoOrder=null;closeDialog('medrano-order-dialog')};
  $('save-medrano-order').onclick=async()=>{const b=$('save-medrano-order');b.disabled=true;try{await saveMedranoOrder()}catch(e){console.error(e);alert(e.message||'No se pudo guardar la comanda.')}finally{b.disabled=false}};
  $('cancel-medrano-order-delete').onclick=()=>{state.pendingDeleteMedranoOrder=null;closeDialog('medrano-order-delete-dialog')};
  $('confirm-medrano-order-delete').onclick=async()=>{
    const order=state.pendingDeleteMedranoOrder;
    const reason=$('medrano-order-delete-reason').value.trim();
    if(!order)return;
    if(!reason){alert('Ingresá el motivo de la eliminación.');$('medrano-order-delete-reason').focus();return}
    const b=$('confirm-medrano-order-delete');b.disabled=true;
    try{await deleteMedranoOrder(order.id,reason)}catch(e){console.error(e);alert(e.message||'No se pudo eliminar la comanda.')}finally{b.disabled=false}
  };
}
function appNavigationSnapshot(){
  return {
    site:state.site,
    view:state.view,
    medranoView:state.medranoView,
    palestinaCashMonth:state.palestinaCashMonth||null,
    palestinaPayrollMonth:state.palestinaPayrollMonth||null,
    month:state.month instanceof Date?ymd(state.month).slice(0,7):null,
    day:state.day?ymd(state.day):null,
    room:state.room||null,
    roomDay:state.roomDay?ymd(state.roomDay):null,
    tab:state.tab||'summary',
    todayDay:state.todayDay?ymd(state.todayDay):null,
    selectedHarvest:state.selectedHarvest||null,
    harvestYear:state.harvestYear,
    harvestRoom:state.harvestRoom,
    stockRoom:state.stockRoom||null,
    stockCycle:state.stockCycle||null,
    medranoDispensarioSection:state.medranoDispensarioSection||null,
    medranoDispensarioRoom:state.medranoDispensarioRoom||null,
    medranoOrderHistoryYear:state.medranoOrderHistoryYear||null,
    medranoOrderHistoryMonth:state.medranoOrderHistoryMonth||null,
    medranoPatientHistoryId:state.medranoPatientHistoryId||null,
    medranoDashboardPeriod:state.medranoDashboardPeriod||'month',
    medranoDashboardMonth:state.medranoDashboardMonth||'',
    medranoDateHistory:JSON.parse(JSON.stringify(state.medranoDateHistory||{})),
    medranoStockHistoryScope:state.medranoStockHistoryScope?{...state.medranoStockHistoryScope}:null
  };
}
function appNavigationKey(snapshot=appNavigationSnapshot()){return JSON.stringify(snapshot)}
let appNavigationRestoring=false;
function restoreAppNavigation(snapshot){
  if(!snapshot)return;
  state.site=snapshot.site==='medrano'?'medrano':'palestina';
  localStorage.setItem('rainbows_site',state.site);
  state.view=snapshot.view||'today';
  state.medranoView=snapshot.medranoView||'today';
  state.palestinaCashMonth=snapshot.palestinaCashMonth||null;
  state.palestinaPayrollMonth=snapshot.palestinaPayrollMonth||null;
  state.month=snapshot.month?parse(`${snapshot.month}-01`):new Date(today().getFullYear(),today().getMonth(),1);
  state.day=snapshot.day?parse(snapshot.day):null;
  state.room=snapshot.room||null;
  state.roomDay=snapshot.roomDay?parse(snapshot.roomDay):null;
  state.tab=snapshot.tab||'summary';
  state.todayDay=snapshot.todayDay?parse(snapshot.todayDay):null;
  state.selectedHarvest=snapshot.selectedHarvest||null;
  state.harvestYear=snapshot.harvestYear??'todos';
  state.harvestRoom=snapshot.harvestRoom??'todas';
  state.stockRoom=snapshot.stockRoom||null;
  state.stockCycle=snapshot.stockCycle||null;
  state.medranoDispensarioSection=snapshot.medranoDispensarioSection||null;
  state.medranoDispensarioRoom=snapshot.medranoDispensarioRoom||null;
  state.medranoOrderHistoryYear=snapshot.medranoOrderHistoryYear||null;
  state.medranoOrderHistoryMonth=snapshot.medranoOrderHistoryMonth||null;
  state.medranoPatientHistoryId=snapshot.medranoPatientHistoryId||null;
  state.medranoDashboardPeriod=snapshot.medranoDashboardPeriod||'month';
  state.medranoDashboardMonth=snapshot.medranoDashboardMonth||'';
  state.medranoDateHistory=JSON.parse(JSON.stringify(snapshot.medranoDateHistory||{}));
  state.medranoStockHistoryScope=snapshot.medranoStockHistoryScope?{...snapshot.medranoStockHistoryScope}:null;
}
function syncAppNavigationHistory(){
  if(!state.session||typeof history==='undefined'||appNavigationRestoring)return;
  const snapshot=appNavigationSnapshot(),key=appNavigationKey(snapshot),current=history.state;
  if(!current?.rainbowsApp&&!current?.rainbowsBoundary){
    history.replaceState({rainbowsBoundary:true},'');
    history.pushState({rainbowsApp:true,key,snapshot},'');
    return;
  }
  if(current?.rainbowsBoundary){history.pushState({rainbowsApp:true,key,snapshot},'');return}
  if(current.key!==key)history.pushState({rainbowsApp:true,key,snapshot},'');
  else history.replaceState({rainbowsApp:true,key,snapshot},'');
}
if(typeof window!=='undefined')window.addEventListener('popstate',event=>{
  if(!state.session)return;
  if(event.state?.rainbowsApp){
    appNavigationRestoring=true;
    restoreAppNavigation(event.state.snapshot);
    try{render()}finally{appNavigationRestoring=false}
    return;
  }
  if(event.state?.rainbowsBoundary){
    if(confirm('¿Querés salir de Rainbows?'))history.back();
    else{
      const snapshot=appNavigationSnapshot();
      history.pushState({rainbowsApp:true,key:appNavigationKey(snapshot),snapshot},'');
    }
  }
});
function scheduleDayChangeRefresh(){
  if(state.dayChangeTimer)clearTimeout(state.dayChangeTimer);
  const now=new Date();
  const next=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1,0,0,1);
  const cashView=state.site==='medrano'&&String(state.medranoView).startsWith('administracion-caja');
  const cashNext=new Date(`${medranoCashTodayKey()}T00:00:01-03:00`).getTime()+86400000;
  state.dayChangeTimer=setTimeout(()=>{state.dayChangeTimer=null;if(state.session)refresh()},(cashView?cashNext:next.getTime())-now.getTime());
}
function render(){scheduleDayChangeRefresh();const isPalestina=renderSiteShell();syncAppNavigationHistory();bindMedranoDialogActions();const cb=$('header-config');if(cb&&isPalestina){const ok=currentRole()==='administrador';cb.hidden=!ok;cb.style.display=ok?'inline-flex':'none';cb.onclick=()=>{state.view='settings';state.room=null;state.roomDay=null;state.day=null;render()}}const hb=$('header-help');if(hb)hb.onclick=()=>{
  helpPath=[];guideQuery=null;
  if(isPalestina){state.view='help';state.room=null;state.roomDay=null;state.day=null}
  else{
    if(state.medranoView!=='help')medranoHelpReturn=state.medranoView;
    state.medranoView='help';
  }
  render();
};
if(!isPalestina){renderMedrano();return} $('today-label').textContent=nice(today());
$('cancel-stock-movement').onclick=()=>closeDialog('stock-movement-dialog');
$('stock-movement-cycle').onchange=updateStockMovementItems;
$('stock-movement-type').onchange=updateStockMovementItems;
$('stock-movement-search').oninput=filterStockMovementGenetics;
$('stock-select-all').onclick=()=>selectAllStockMovementItems();
$('stock-clear-all').onclick=()=>clearStockMovementItems();
$('stock-use-all').onclick=()=>useAllAvailableStock();
$('save-stock-movement').onclick=async()=>{const b=$('save-stock-movement');b.disabled=true;try{await saveStockMovement()}catch(e){console.error(e);alert(e.message||'No se pudieron registrar los movimientos.')}finally{b.disabled=false}};
$('cancel-harvest').onclick=()=>{if(!harvestSaveInFlight)closeDialog('harvest-dialog')};
$('add-harvest-line').onclick=()=>{$('harvest-lines').insertAdjacentHTML('beforeend',harvestLineTemplate());bindHarvestLines()};
$('harvest-total').oninput=updateHarvestLineTotal;
$('save-harvest').onclick=handleHarvestSave;
$('delete-harvest').onclick=async()=>{try{await deleteHarvestDialog()}catch(e){console.error(e);alert(e.message||'No se pudo eliminar la cosecha.')}};

document.querySelectorAll('.top-nav button').forEach(b=>{const view=b.dataset.view;const allowed=canViewOperations()&&(view==='harvests'?canViewHarvests():view==='stock'?canViewStock():view==='palestina-administracion'?canManagePalestina():true);b.hidden=!allowed;b.style.display=allowed?'':'none';b.classList.toggle('active',view==='cultivo-info'?cultivoInfoViews.has(state.view):view==='palestina-administracion'?['palestina-administracion','palestina-caja','palestina-sueldos'].includes(state.view):view===state.view)});if(!canViewOperations()){app.innerHTML='<section class="panel error-panel"><strong>Sin permisos</strong><p>Tu usuario no tiene acceso a la información operativa.</p></section>';return}if(state.view==='harvests'&&!canViewHarvests()){state.view='today';state.selectedHarvest=null;}if(state.view==='stock'&&!canViewStock()){state.view='today';state.stockRoom=null;state.stockCycle=null;}if(['palestina-administracion','palestina-caja','palestina-sueldos'].includes(state.view)&&!canManagePalestina())state.view='today';if(state.view==='settings'&&currentRole()!=='administrador')state.view='today';if(state.view==='palestina-administracion')renderPalestinaAdministration();if(state.view==='palestina-caja')renderPalestinaCash();if(state.view==='palestina-sueldos')renderPalestinaPayroll();if(state.view==='today')renderToday();if(state.view==='calendar')renderCalendar();if(state.view==='cultivo-info')renderCultivoInfo();if(state.view==='next-harvests')renderNextHarvests();if(state.view==='amendments')renderAmendmentsView();if(state.view==='parameters')renderParameters();if(state.view==='insumos')renderInsumos();if(state.view==='croquis')renderCroquisView();if(state.view==='rooms')renderRooms();if(state.view==='genetics')renderGenetics();if(state.view==='harvests')renderHarvests();if(state.view==='stock')renderStock();if(state.view==='help')renderHelp();if(state.view==='history')renderHistory();if(state.view==='settings')renderSettings()}
const helpSections={
  Palestina:{
    'Hoy':{
      'Tareas por sala':"El contador muestra cuántas tareas de la sala ya se completaron en la fecha elegida.\nMirá la fecha de arriba y ubicá la sala. Abrí la tarea pendiente.\nElegí quiénes trabajaron. Si aparece el detalle de insumos, compará cada cantidad y unidad con lo usado.\nConfirmá y verificá que la tarea quede realizada y avance el contador.\nSi falta vincular un artículo, revisá su nombre y unidad en Insumos. No registres además una salida manual por el mismo consumo.",
      'Resumen y croquis':"El resumen sirve para seguir el trabajo del día. El croquis muestra la distribución de la sala.\nEntrá en Salas desde Info cultivo y elegí una flora.\nEn Resumen usá las flechas para cambiar de día y consultar las tareas.\nTocá Croquis para ubicar la cama y la posición que buscás.\nLa fecha del resumen corresponde a las tareas. Para consultar períodos de ocupación usá el historial de la sala.",
      'Tareas generales':"Los pendientes generales se muestran aparte de las tareas de cada sala y pueden venir de días anteriores.\nEn Hoy revisá Tareas generales pendientes antes de agregar una nueva.\nUsá el botón de agregar y escribí un nombre que permita identificar el trabajo.\nCuando se termine, marcá la tarea y seleccioná a quienes participaron.\nSi todavía queda trabajo, dejala pendiente. Crear otra con el mismo nombre puede hacer que dos personas hagan lo mismo.",
      'Historial':"El historial reúne los 60 días anteriores a hoy y permite revisar qué quedó registrado.\nAbrí Historial y tocá la fecha que querés consultar.\nBuscá la sala y compará el estado de la tarea con los responsables registrados.\nSi necesitás revisar otra fecha, volvé al listado o buscala en Calendario.\nPara una tarea de hoy usá Hoy. Si encontrás una tarea ya realizada, verificá quién la completó antes de modificarla."
    },
    Calendario:{
      'Consultar un día':"El calendario permite revisar tanto el trabajo previsto como lo realizado en otras fechas.\nUsá las flechas para ubicar el mes. Verificá también el año.\nTocá el número del día y buscá la sala en el detalle.\nRevisá las tareas y sus estados. Volvé al calendario para comparar otra fecha.\nSi no encontrás una tarea, comprobá que no se haya reprogramado. Usá Volver a hoy antes de registrar el trabajo actual.",
      'Ciclos y eventos':"La misma fecha puede corresponder a etapas distintas según la sala. Leé siempre el cartel junto al nombre de la sala.\nUbicá la sala y distinguí el número de ciclo de la semana de la etapa.\nEn Vege comprobá a qué flora se destina el ciclo. Abrí el día para ver las tareas de poda, esquejes o cosecha.\nPara Trimming identificá la flora de origen y buscá la tarea en Sala de trabajo.\nUn cartel indica una actividad programada. Para saber si se hizo, revisá el estado de la tarea. Las continuaciones pueden aparecer en varios días."
    },
    'Info cultivo':{
      'Próximas cosechas':"Esta pantalla muestra las próximas diez fechas previstas para cada sala de flora.\nEntrá en Info cultivo y abrí Próxima cosecha.\nBuscá primero la sala y después el ciclo. Compará la fecha con el calendario.\nAbrí ese día para consultar las tareas relacionadas.\nUna fecha prevista no confirma que el trabajo se haya realizado. Verificá el estado del día antes de organizar al equipo.",
      'Enmiendas':"La tabla es una referencia para identificar la tarea que corresponde a cada sala y etapa.\nElegí la tabla de la sala y ubicá la columna de la etapa que figura en Calendario.\nAbrí la tarea del día. Compará los artículos, cantidades y unidades con el registro que querés hacer.\nAl confirmar, revisá Historial de aplicaciones en Insumos para comprobar qué se descontó.\nSi el artículo figura en gramos en un lugar y en litros en otro, no copies el mismo número. Pedí que revisen el vínculo antes de confirmar.",
      'Genéticas':"La ficha permite identificar una variedad aunque en el croquis aparezca abreviada.\nBuscá primero por nombre y después por nomenclatura.\nAbrí la ficha y compará los datos con la identificación que tenés en la sala.\nSi tenés dos coincidencias, verificá el código exacto antes de elegir una en el croquis.\nUn número o sufijo distinto puede identificar otra variante. Consultá con el encargado si no coincide la etiqueta.",
      'Croquis':"El croquis refleja qué posición ocupa cada genética y permite repetir una carga en toda una pileta o bandeja.\nElegí sala, pileta o bandeja y tocá la maceta correspondiente.\nSeleccioná la genética. Usá la opción de completar únicamente si todas las posiciones que vas a cargar corresponden a la misma variedad.\nRevisá el resumen por genética y compará las cantidades con la sala.\nVaciar sala se usa cuando se desocupa por completo y cierra el período de ocupación. Para corregir una planta, abrí solo su posición.",
      'Madres':"Madres se lleva como una lista de genéticas con cantidades, sin posiciones de macetas.\nDentro de Croquis elegí Madres y buscá el nombre o código de la variedad.\nSi ya existe, actualizá la cantidad de ejemplares. Si es nueva, comprobá primero cómo está identificada.\nGuardá y compará la cantidad que figura en la lista con el recuento físico.\nSi había tres ejemplares y agregaste uno, el total debe quedar en cuatro. Evitá crear una segunda fila por una diferencia de escritura.",
      'Salas':"Cada tarjeta muestra la etapa de la sala y cuánto trabajo se completó en el día.\nEn Info cultivo entrá en Salas y elegí la que querés revisar.\nUsá las flechas para cambiar la fecha. Compará ciclo, etapa y tareas.\nEn las floras podés alternar Resumen y Croquis. Tocá Volver a hoy para regresar a la fecha actual.\nSi el contador parece incorrecto, revisá la fecha y las tareas pendientes de esa sala antes de volver a marcarlas.",
      'Historial de aplicaciones':"Este registro permite rastrear los artículos descontados al confirmar una aplicación.\nAbrí Insumos y entrá en Historial de aplicaciones.\nBuscá la fecha y la sala. Revisá el detalle de artículos asociados a la tarea.\nCompará las cantidades y las unidades con el consumo que querías registrar.\nSi dudás de si se guardó, buscá la aplicación antes de repetirla. Una segunda salida manual también modificaría el saldo.",
      'Parámetros':"La pantalla separa los valores de referencia de las mediciones tomadas en la sala.\nElegí la sala y verificá la fecha y la cama cuando corresponda.\nCargá las lecturas respetando la unidad que muestra cada campo. Revisá las comas decimales.\nGuardá y buscá la lectura en el historial del día para confirmar que quedó en la sala correcta.\nSi una lectura parece fuera de escala, compará el dato guardado con el instrumento y revisá la unidad antes de ingresar otra.",
      'Insumos':"Stock actual indica cuánto queda. El mínimo sirve de referencia para saber qué artículos necesitan reposición.\nBuscá el artículo por nombre o filtrá por categoría y estado.\nVerificá la unidad. Antes de modificar el saldo, consultá las últimas aplicaciones que lo afectaron.\nSi corregís el campo de stock actual, ingresá el total que queda y comprobá el valor de A reponer.\nSi había 8 unidades y recibiste 5, el nuevo saldo es 13. Escribir 5 en un campo de saldo dejaría solo 5."
    },
    Cosechas:{
      'Registrar una cosecha':"La carga asocia los pesos a una sala y un ciclo y genera las existencias correspondientes.\nBuscá el ciclo antes de crear la cosecha. Verificá sala, número y fecha.\nSepará las pesadas por genética y tamaño. Cargá los gramos y compará la suma de las líneas con el total.\nGuardá una vez y revisá la cosecha y sus partidas en Stock Palestina.\nSi la app tarda, buscá el ciclo antes de repetir la carga. Dos registros del mismo trabajo pueden alterar los totales.",
      'Corregir una partida':"El peso cosechado y la cantidad que queda disponible pueden ser diferentes aunque la carga sea correcta.\nLocalizá la cosecha por sala y ciclo y abrí el detalle por genética y tamaño.\nCompará el peso original con el registro de pesaje. Revisá también las salidas del lote.\nCorregí la cosecha solo si el dato original estaba mal. Después verificá los saldos del ciclo.\nSi se cosecharon 500 g y salieron 200 g, corresponde conservar 500 g cosechados y consultar 300 g disponibles."
    },
    'Stock Palestina':{
      'Disponible y ciclos':"El listado de disponibles reúne las partidas con saldo positivo. Los ciclos conservan también las agotadas.\nAbrí Stock Palestina y desplegá el disponible para buscar por genética o lote.\nPara rastrear una partida que ya no aparece, entrá en la sala y elegí su ciclo.\nCompará el stock inicial con el actual y revisá las entradas, salidas y ajustes por fecha.\nQue un lote ya no aparezca en disponibles puede significar que llegó a cero. No hace falta volver a cargar la cosecha.",
      'Registrar movimiento':"Una entrada suma al disponible y una salida lo reduce. El movimiento queda relacionado con la partida original.\nElegí sala, ciclo y tipo de movimiento. Verificá la fecha y el destino u origen.\nSeleccioná las partidas y escribí los gramos de cada una. Usar todo disponible toma el saldo restante.\nRevisá el total de la confirmación y comprobá el saldo en el ciclo después de guardar.\nSi una salida supera el disponible, comprobá las salidas anteriores y el tamaño del lote. No aumentes el peso inicial para poder guardarla.",
      'Transferencias a Medrano':"Un envío queda en viaje hasta que el equipo de Medrano registra la recepción.\nEn una salida elegí Medrano como destino y comprobá los códigos de lote.\nIngresá los gramos enviados por partida, verificá el total y confirmá una vez.\nBuscá el envío en las transferencias. Si informan una diferencia, abrí el detalle y cotejá ambas cantidades antes de resolverla.\nSi Medrano todavía no ve el ingreso, pedile que busque la recepción pendiente. Repetir la salida descontaría otra vez en Palestina."
    },
    Administración:{
      'Caja':"Cada mes empieza con el saldo final del anterior. Los movimientos explican cómo se llega al saldo actual.\nElegí el mes y revisá el saldo inicial. Si no coincide, comprobá primero el cierre del mes anterior.\nEn Movimientos del mes tocá Movimiento. Elegí fecha, artículo, tipo, medio e importe. Usá Nuevo artículo solo si no existe.\nGuardá y verificá el efecto sobre el saldo. Para una carga errónea buscá Editar o Anular en la fila.\nUna corrección en un mes anterior puede afectar meses posteriores. Si el período está cerrado, consultá el historial antes de hacer un ajuste.",
      'Asistencias y sueldos':"La planilla reúne al equipo por mes. Una persona puede tener asistencia y producción en la misma fecha.\nRevisá Valores por jornada y ubicá el día y el empleado. Elegí Completa, Parcial o Por horas según corresponda.\nPara trabajo por producción usá + Producción. Indicá empleado, fecha, trabajo, unidades y valor unitario.\nVerificá ambos conceptos en el día y el total generado del mes. Para modificar una carga usá Corregir registros.\nSi alguien trabajó media jornada y produjo 12 unidades, registrá la media jornada y agregá la producción aparte. No reemplaces una por otra.",
      'Pagos':"Falta pagar incluye el saldo anterior, lo generado y los ajustes, menos los pagos ya registrados.\nEn Resumen de pagos buscá al empleado. Tocá Datos para comprobar la información de pago.\nTocá Pagar. El importe sugerido es el pendiente total. Para un pago semanal reemplazalo por lo efectivamente entregado.\nConfirmá y revisá Pagado en el mes y Falta pagar antes de hacer otro pago.\nSi quedan $80.000 y entregás $30.000, el pendiente debe bajar a $50.000. Si no coincide, revisá el mes, los ajustes y los pagos previos."
    },
    Configuración:{
      'Copias de seguridad':"Una copia manual conserva un punto de referencia antes de realizar cambios importantes.\nEn Configuración revisá la fecha y el estado de la copia más reciente.\nTocá Crear backup manual y esperá la respuesta. Identificá la nueva copia por fecha e identificador.\nVerificá que terminó correctamente antes de descargarla o usarla en una prueba de recuperación.\nCrear una copia y comprobar que se puede recuperar son controles distintos. Antes de restaurar verificá el proyecto de destino y el identificador elegido.",
      'Empleados compartidos':"La lista de empleados permite asignar responsables a las tareas. Las cuentas de acceso se gestionan por separado.\nEn Configuración buscá Empleados compartidos y revisá cómo está escrito cada nombre.\nEscribí un nombre por línea y evitá duplicados por apodos o espacios.\nGuardá la configuración y verificá que la persona aparezca al elegir responsables.\nSi alguien figura en las tareas pero no puede entrar a la app, revisá su cuenta y su estado en Usuarios.",
      'Usuarios y permisos':"El rol determina las áreas visibles y las operaciones disponibles para cada cuenta.\nEn Usuarios comprobá si ya existe una cuenta para ese correo.\nPara un alta usá Crear cuenta. Completá los campos y revisá Permisos por rol antes de elegir el acceso.\nGuardá y verificá el rol y el estado activo de la cuenta en el listado.\nSi falta una sección, revisá primero la sede y el rol. Evitá dar acceso de administrador solo para resolver una duda de navegación.",
      'Versión y acceso':"La versión permite comprobar si el equipo está usando la misma actualización.\nAbrí Configuración y anotá el número completo de versión.\nComparalo con el de otro dispositivo actualizado. Si difieren, guardá el trabajo pendiente y volvé a abrir la app con conexión.\nSi sigue distinto, registrá versión, dispositivo y pantalla donde aparece el problema.\nSi las versiones coinciden pero los botones cambian, compará los roles de ambas cuentas y la sede elegida."
    }
  },
  Medrano:{
    Medrano:{
      'Panel general':"El tablero resume las dispensas del período y permite pasar de una categoría al detalle de cada producto.\nSeleccioná el período. Para revisar un mes concreto elegí el mes y comprobá el año.\nCompará los asociados distintos con las dispensas. Una misma persona puede tener varias entregas.\nBuscá el producto en el detalle y verificá las unidades antes de comparar cantidades.\nSi el tablero no coincide con Caja, revisá cuándo se cobró y cuándo se entregó cada comanda. Pueden ser días distintos."
    },
    Hoy:{
      'Pendientes':"Hoy reúne el trabajo abierto de varios sectores. Cada tarjeta cuenta un tipo de pendiente.\nEmpezá por las comandas pendientes de cobro y los productos en preparación.\nAbrí la tarjeta para consultar el detalle en su módulo. Revisá también los envíos en viaje.\nDespués de registrar la operación, volvé a Hoy y verificá qué queda por resolver.\nUna comanda puede estar pagada y seguir en preparación. Para estar lista para entregar necesita también stock y preparación completos."
    },
    Administración:{
      Comandas:"Una comanda agrupa los productos de un paciente. Guardar, cobrar y entregar son momentos distintos.\nBuscá al paciente y comprobá sus datos. Elegí la fecha y agregá una línea por producto.\nEn cada línea elegí categoría, producto y lote. Verificá la unidad, el disponible y los tokens del pedido completo.\nGuardá y buscá la comanda en pendientes. Tocá Imprimir para identificar el paquete con el código, las iniciales y la fecha. Podés incluir nombre completo o productos. Elegí el papel y confirmá la impresión. Revisá el detalle antes de cobrarla.\nSi no aparece un producto, comprobá que tenga saldo libre, precio y la categoría correcta. Si se cortó la conexión, buscá primero la comanda por paciente.",
      'Aceites a pedido':"Esta opción permite pedir una presentación que todavía debe preparar Laboratorio.\nEn la línea de la comanda elegí Aceites y Preparar a pedido.\nCompletá perfil, proporción, concentración, presentación, portador y cantidad de unidades. Cotejá el origen indicado en el pedido.\nRevisá los tokens antes de guardar y comprobá que el pedido figure en Laboratorio.\nEl porcentaje de Rosin identifica el origen para el precio. Si los valores por gramo difieren y falta ese dato, revisá el pedido antes de cotizar.",
      'Agregar productos':"La ficha comercial define cómo se identifica y cobra el producto. Las existencias se registran por separado.\nBuscá el nombre en Lista de precios y revisá la categoría y unidad de las coincidencias.\nPara un alta manual tocá Agregar producto. Completá nombre, categoría, unidad y tokens por unidad.\nSi viene de una producción terminada, buscá primero la ficha automática. Revisá el lote en Stock Medrano.\nUn producto puede figurar en precios sin tener existencias. Evitá crear otra ficha para corregir la falta de stock.",
      'Historial y eliminadas':"El historial permite reconstruir una comanda anterior y consultar por qué se eliminó.\nEn Comandas abrí el historial y seleccioná el día correspondiente.\nBuscá al paciente y compará los productos, el total y el estado con el comprobante.\nSi no aparece, abrí Eliminadas y revisá el motivo registrado.\nAntes de volver a cargar una comanda que parecía perdida, comprobá también los pendientes y la fecha elegida.",
      Pacientes:"La ficha reúne la identificación del paciente y permite consultar sus operaciones anteriores.\nBuscá por apellido o identificador. Si hay nombres parecidos, cotejá el número de socio y el documento.\nAntes de crear una ficha, descartá que ya exista. Verificá los datos y las fechas de vencimiento.\nAbrí el historial del paciente para revisar los cobros y las entregas que le corresponden.\nUn registro duplicado puede dividir el historial entre dos fichas. Si ya existe más de una, consultá con Administración antes de acreditar tokens.",
      'Caja y tokens':"El efectivo se acumula entre días. La caja digital muestra lo ingresado durante el día y arranca en cero al día siguiente.\nPara cargar saldo a un paciente elegí Acreditar Tokens y verificá la ficha.\nIndicá tokens y medio de pago. Para una operación de caja independiente usá Movimiento e indicá concepto e importe.\nRevisá el movimiento de caja y, si hubo acreditación, el saldo del paciente.\nSi ya cobraste una comanda desde su botón de cobro, comprobá el registro antes de agregar un ingreso manual. Podrías duplicarlo.",
      'Cobrar una comanda':"El cobro tiene en cuenta los tokens que ya tiene el paciente. El importe a recibir puede ser menor que el total del pedido.\nAbrí la comanda pendiente y verificá paciente, productos, total y saldo a favor.\nRevisá el faltante y seleccioná el medio de pago si corresponde. Confirmá solo después de comprobar el importe recibido.\nBuscá el estado Pagada y verificá el movimiento. La entrega se registra aparte en Dispensario.\nSi la comanda suma 10 tokens y el paciente tiene 4, quedan 6 por cubrir. Si la app avisa que cambió el saldo, volvé a revisar antes de cobrar.",
      'Arqueo e historial':"El arqueo compara el efectivo contado con el saldo que calcula la caja. El ingreso digital se revisa por día.\nEn Caja verificá el día, el saldo acumulado y los movimientos de efectivo.\nContá el efectivo y abrí Arqueo y cierre. Compará lo contado con lo esperado y revisá las diferencias antes de confirmar.\nBuscá el cierre en Historial y verificá la fecha y los importes registrados.\nSi hay una diferencia, comprobá primero los medios de pago y los ingresos duplicados. Una operación digital registrada como efectivo altera el conteo.",
      'Lista de precios':"Los precios se expresan en tokens por unidad. Los aceites finales con origen identificado usan el valor por gramo de cada resina.\nBuscá la ficha y revisá si se cobra por gramo, mililitro o unidad. Usá Sin precio para localizar pendientes.\nEn las filas editables ingresá los tokens y guardá. Rosin y Resina BHO tienen valores independientes. En aceites revisá el origen del lote.\nEn fichas compatibles usá Compartir precio para seguir otra tarifa. Cambiar vínculo y Precio independiente conserva el último valor al separar las fichas.\nAl cambiar una tarifa revisá las comandas pendientes sin pagar. Las ya pagadas conservan el importe cobrado."
    },
    Dispensario:{
      'Entregar una comanda':"Para retiros posteriores tocá Imprimir en la comanda pendiente. Compará el código de la etiqueta con el que aparece junto al paciente y verificá la identidad y el pago en la app. Si el pedido cambia, reemplazá la etiqueta. La dispensa confirma la entrega física y descuenta las cantidades de los lotes correspondientes.\nBuscá al paciente y abrí el detalle de la comanda. Compará productos, tamaños, lotes y cantidades con lo que vas a entregar.\nVerificá que esté pagada y que todos los artículos de laboratorio estén listos y vinculados a stock.\nAl entregar, marcá Dispensada y comprobá la salida en Movimientos.\nSi falta un solo artículo, revisá la preparación de esa línea. Evitá descontar el producto con un ajuste mientras la comanda siga pendiente.",
      'Historial':"El historial de Dispensario permite comprobar una entrega anterior sin volver a procesar el pedido.\nAbrí Historial y buscá la fecha de entrega.\nIdentificá al paciente y compará la comanda, sus artículos y las cantidades.\nPara investigar una diferencia, cotejá el lote entregado con el historial de movimientos de stock.\nSi solo encontrás el cobro, buscá también en las comandas pendientes. El pago puede haberse registrado antes de la entrega."
    },
    Laboratorio:{
      'Nueva producción':"Producción registra un trabajo que consume materiales y genera existencias. Para entregar un producto disponible usá el lote existente.\nEn Laboratorio tocá + Producción y elegí el tipo de trabajo. Para un pedido ya registrado abrilo desde su comanda.\nElegí los lotes y revisá las unidades de cada renglón. Controlá el resultado previsto antes de guardar.\nBuscá el trabajo en pendientes. Al guardar se reservan los materiales, incluso mientras el trabajo está en cola. Al finalizar se registra el resultado real. El lote identifica el tipo (CR crema, AC aceite final, CA cápsulas, PR otros preparados), el año de cierre y el número de producción. Por ejemplo, CR26-001. Cada serie vuelve a 001 en enero. Consultá el código en el historial de trabajos.\nLos aceites base quedan como material intermedio. Para buscar un producto disponible para entrega, revisá el lote de producto final.",
      'Otros preparados y precios':"Otro preparado permite registrar una categoría nueva y conservar la relación entre cada fórmula y sus lotes.\nEn + Producción elegí Otro preparado. Escribí o elegí la categoría y completá nombre, unidad y cantidad prevista.\nCargá cada lote una sola vez. Al finalizar, una fórmula conocida vuelve a su producto. Para una fórmula nueva, revisá las opciones compatibles y elegí un producto existente o creá otro. Vincular guarda la elección para futuras producciones.\nBuscá el lote en Stock → Laboratorio → Cremas y otros preparados. Filtrá por categoría y abrí Trazabilidad.\nCada lote guarda su trazabilidad. En Lista de precios, desplegá los lotes de aceite por origen o las fichas vinculadas. Para agrupar tarifas existentes de cremas o cápsulas usá Compartir precio. Verificá el importe antes de vincular.",
      'Trabajos y materiales':"Un trabajo pendiente se puede revisar antes de iniciarlo. Los materiales se reservan al guardar. Editar actualiza la reserva, iniciar la mantiene y cancelar la libera. El stock físico baja al finalizar.\nAbrí el detalle del trabajo y desplegá las materias primas. Cotejá el lote de cada renglón.\nCompará la cantidad requerida con el disponible libre de reservas. Si hace falta corregir, hacelo antes de iniciar.\nTocá Iniciar y comprobá el nuevo estado. Al terminar, ingresá el rendimiento real una sola vez.\nSi el stock físico parece suficiente pero el disponible es menor, consultá otros trabajos y comandas pendientes que usan el mismo lote.",
      'Pedidos del dispensario':"La preparación debe quedar vinculada al renglón del pedido para que Dispensario pueda reconocer el resultado.\nBuscá la comanda pendiente en Laboratorio y cotejá el paciente y la presentación de cada línea.\nSi ya hay producto reservado, verificá el lote. Si requiere elaboración, abrí la preparación desde esa línea.\nAl terminar revisá el estado de cada producto de la comanda y comprobá qué queda pendiente.\nCrear un trabajo suelto puede dejar existencias sin asociar al pedido. Si el lote existe pero la línea sigue pendiente, revisá la vinculación antes de repetir la producción.",
      'Finalización e historial':"El cierre descuenta los materiales y registra lo obtenido. El rendimiento real puede diferir de la cantidad prevista.\nAbrí el trabajo en proceso y compará el detalle con el registro del equipo.\nTocá Finalizar e ingresá la cantidad real en la unidad indicada. Si el formulario pide aclarar una diferencia, verificá los datos antes de seguir.\nBuscá el trabajo entre los finalizados de hoy o en Historial para días anteriores. Cotejá el lote obtenido y su trazabilidad.\nSi la pantalla tarda en actualizarse, revisá el historial y los movimientos antes de repetir la operación. Un trabajo cerrado no se vuelve a iniciar."
    },
    'Stock Medrano':{
      'Dispensario y mostrador':"El saldo físico incluye lo reservado. El disponible indica cuánto queda libre para otras operaciones.\nEn Stock Medrano abrí Dispensario y elegí Flores o Mostrador.\nBuscá por nombre o lote. Comprobá tamaño, unidad y cantidades física, reservada y disponible.\nSi hay una diferencia, revisá los movimientos y las comandas pendientes del mismo artículo.\nSi hay 12 unidades físicas y 5 reservadas, quedan 7 libres. Para un conteo físico incluí las 5 que todavía están en el lugar.",
      'Recepciones desde Palestina':"Una transferencia en viaje todavía requiere que Medrano confirme lo que recibió.\nBuscá el envío en Recepciones pendientes y cotejá el código de cada lote con el material recibido.\nIngresá la cantidad real de cada partida. Revisá cualquier diferencia con lo enviado antes de confirmar.\nComprobá el ingreso en el stock de destino y comunicá las diferencias a Palestina para su revisión.\nSi el envío ya no figura en pendientes, revisá los movimientos antes de agregar stock a mano. Podría estar recibido.",
      'Traslados internos':"El envío y la recepción son dos pasos del mismo traslado entre Dispensario y Laboratorio.\nEn Dispensario ubicá el lote de flores y revisá los gramos disponibles.\nIndicá los gramos y usá «+ Agregar lote» para incluir otras genéticas. Revisá el total y enviá todo junto. Si falla un lote se cancela todo el envío. Confirmá cada lote por separado en Laboratorio. En destino abrí las recepciones pendientes y comprobá el código y el peso real.\nConfirmá la recepción y compará los movimientos de ambos sectores.\nSi ya salió de origen y todavía no aparece disponible en destino, buscá el traslado en viaje antes de repetirlo.",
      'Laboratorio':"El inventario separa materiales, productos intermedios y productos terminados. Cada lote conserva su propio saldo. En Insumos, usá + Ingresar stock para sumar solo la cantidad comprada. Indicá fecha y, si querés, proveedor e importe total. Queda en el historial sin afectar Caja. Para un insumo nuevo usá + Agregar producto. Si ya cargaste la cantidad inicial, evitá registrar esa compra dos veces.\nAbrí Stock Medrano → Laboratorio y elegí la categoría. Para otros preparados entrá en Cremas y otros preparados.\nBuscá el producto por nombre o lote. Compará la unidad y el disponible con el trabajo o pedido.\nEn los productos elaborados tocá Trazabilidad para consultar el trabajo, la fecha y los insumos registrados.\nEn registros anteriores puede aparecer el lote actual del insumo. Si falta una producción vinculada, consultá los movimientos antes de sacar conclusiones.",
      'Mínimos y reposición':"Las alertas de stock permiten identificar artículos que requieren revisión antes de reponer.\nEn Hoy de Medrano localizá las alertas de stock y verificá el sector.\nRevisá los mínimos configurados y comprobá que cada valor esté en la unidad del producto.\nCompará el saldo con las reservas y los traslados pendientes antes de decidir la reposición.\nSi no aparecen alertas, comprobá que haya mínimos configurados. Un artículo sin mínimo puede necesitar revisión igualmente.",
      'Control físico':"El control compara el recuento real con el saldo registrado y permite consultar las diferencias por sector.\nAbrí Control físico y filtrá por sector. Tocá el encabezado de una columna para ordenar la lista.\nIdentificá cada lote y cargá lo contado en la unidad indicada. Incluí las reservas que todavía están físicamente presentes.\nRevisá las diferencias y el motivo antes de confirmar. Consultá el control guardado en el historial.\nSi hubo movimientos durante el conteo, actualizá los datos y volvé a contar los artículos afectados. No uses cero para una fila que todavía no revisaste.",
      'Movimientos':"El historial explica por qué cambió un saldo y permite distinguir una dispensa, un consumo, un traslado o un ajuste.\nAbrí el historial del sector y buscá el producto, lote y fecha que querés investigar.\nCompará el saldo anterior, la cantidad del movimiento y el saldo final. Verificá la unidad.\nBuscá la operación asociada y cotejá su hora y responsable con lo que se hizo.\nSi dos líneas parecen iguales, compará sus lotes y el origen del movimiento. Un traslado puede producir registros en dos sectores."
    }
  }
};

let helpPath=[];
let medranoHelpReturn='stock';
// La ayuda se arma de nuevo en cada navegación, incluso después de un cambio de rol.
function guidesForCurrentRole(){
  if(!canViewOperations())return {};
  const role=currentRole();
  if(role==='administrador')return helpSections;
  if(role==='medrano'&&canAccessMedrano()){
    const m=helpSections.Medrano,admin=m.Administración,stock=m['Stock Medrano'];
    return {Medrano:{
      Administración:{
        Comandas:admin.Comandas,
        'Aceites a pedido':admin['Aceites a pedido'],
        'Historial y eliminadas':admin['Historial y eliminadas'],
        Pacientes:admin.Pacientes,
        'Caja y tokens':admin['Caja y tokens'],
        'Cobrar una comanda':admin['Cobrar una comanda'],
        'Historial de caja':"El historial permite revisar ingresos, egresos y cierres de fechas anteriores.\nEn Caja tocá Historial y elegí el día que querés consultar.\nCompará los movimientos en efectivo con los digitales. Revisá también los movimientos de tokens.\nBuscá el importe y la hora de la operación que querés comprobar.\nEl efectivo se acumula. Para controlar los ingresos digitales de ayer, abrí esa fecha en lugar de tomar el saldo de hoy.",
        'Lista de precios':"Los tokens se muestran por unidad de venta. Revisá la presentación antes de informar un valor.\nBuscá el producto en Administración → Lista de precios.\nCompará la unidad y la presentación. Para aceites revisá también el lote y el origen indicado.\nSi aparece Sin precio, avisá a un administrador e indicá el nombre y el lote exactos.\nDos envases del mismo tamaño pueden tener distinta tarifa. Usá el valor de la fila que corresponde a la presentación solicitada."
      },
      Dispensario:m.Dispensario,
      Laboratorio:m.Laboratorio,
      'Stock Medrano':{
        'Dispensario y mostrador':stock['Dispensario y mostrador'],
        'Recepciones desde Palestina':stock['Recepciones desde Palestina'],
        'Traslados internos':stock['Traslados internos'],
        Laboratorio:stock.Laboratorio,
        Movimientos:stock.Movimientos
      }
    }};
  }
  if(!canComplete())return {};
  const p=helpSections.Palestina;
  const sections={Hoy:p.Hoy,Calendario:p.Calendario,'Info cultivo':{...p['Info cultivo']}};
  if(canViewHarvests())sections.Cosechas=p.Cosechas;
  if(canManagePalestina()){
    if(canViewStock())sections['Stock Palestina']=p['Stock Palestina'];
    sections.Administración=p.Administración;
  }
  return {Palestina:sections};
}
function validGuidePath(guides,path){
  if(!path.length)return true;
  const [site,section,topic]=path;
  if(site==='Comando por voz')return path.length===1&&Boolean(guides.Palestina);
  if(![2,3].includes(path.length)||!Object.hasOwn(guides,site)||!Object.hasOwn(guides[site],section))return false;
  return path.length===2||Object.hasOwn(guides[site][section],topic);
}
let guideQuery=null;
function guideArticle(site,area,title,text){
  const [intro,first,second,third,note]=text.split('\n');
  return `<article class="panel guide-article"><small>${escapeHtml(site)} · ${escapeHtml(area)}</small>
    <h2>${escapeHtml(title)}</h2><p>${escapeHtml(intro)}</p>
    <h3>Paso a paso</h3><ol>${[first,second,third].map(step=>'<li>'+escapeHtml(step)+'</li>').join('')}</ol>
    <aside><strong>Para tener en cuenta</strong><p>${escapeHtml(note)}</p></aside></article>`;
}
function searchGuides(guides,query){
  const normalize=text=>text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const terms=normalize(query).trim().split(/\s+/);
  const matches=[];
  for(const [site,areas] of Object.entries(guides)){
    for(const [area,pages] of Object.entries(areas)){
      for(const [title,content] of Object.entries(pages)){
        const path=[site,area,title],heading=normalize(path.join(' ')),body=normalize(content);
        if(terms.every(word=>heading.includes(word)||body.includes(word)))matches.push({path,score:terms.filter(word=>heading.includes(word)).length});
      }
    }
  }
  return matches.sort((a,b)=>b.score-a.score).map(x=>x.path);
}
function renderHelp(){
  if(guideQuery&&guideQuery.role!==currentRole())guideQuery=null;
  const guides=guidesForCurrentRole();
  if(!validGuidePath(guides,helpPath))helpPath=[];
  if(!Object.keys(guides).length){
    $('screen-title').textContent='Ayuda';
    app.innerHTML='<section class="panel">No hay guías disponibles para este perfil.</section>';
    return;
  }
  const medrano=state.site==='medrano';
  const [site,section,topic]=helpPath;
  const back=()=>{
    if(medrano)state.medranoView=medranoHelpReturn;
    else state.view='today';
    render();
  };
  if(site==='Comando por voz'){
    renderVoiceHelp();
    app.insertAdjacentHTML('afterbegin','<button class="secondary" id="guide-back">← Ayuda</button>');
  }else{
    $('screen-title').textContent='Ayuda';
    const sections=guides[site];
    const pages=sections?.[section];
    const sites=(medrano?['Medrano','Palestina']:['Palestina','Medrano']).filter(name=>guides[name]);
    const button=(label,hint='')=>`<button type="button" class="medrano-stock-card guide-link" data-guide="${escapeHtml(label)}"><strong>${escapeHtml(label)}</strong><span>${escapeHtml(hint)}</span></button>`;
    const group=(name,entries)=>`<section class="panel guide-section"><h2>${escapeHtml(name)}</h2><div class="medrano-stock-grid">${entries.map(([label,hint])=>button(label,hint)).join('')}</div></section>`;
    const home=sites.map(name=>group(name,Object.entries(guides[name]).map(([label,topics])=>[label,Object.keys(topics).slice(0,3).map(t=>t.replace('Recepciones desde Palestina','Recepciones').replace('Transferencias a Medrano','Transferencias')).join(' · ')+(Object.keys(topics).length>3?'…':'') ]))).join('');
    const search='<section class="panel guide-search"><label for="guide-query">¿Qué querés hacer?</label><input class="text-input" type="search" id="guide-query" placeholder="Buscá por tema o palabra clave" autocomplete="off"><div id="guide-results" aria-live="polite"></div></section>';
    const content=topic?guideArticle(site,section,topic,pages[topic]):
      section?group(site+' · '+section,Object.entries(pages).map(([title,text])=>[title,text.split('\n')[0]])):
      search+'<div id="guide-index">'+(guides.Palestina?button('Comando por voz','Ver ejemplos y configurar el micrófono y la lectura de respuestas.'):'')+home+'</div>';
    app.innerHTML='<button class="secondary" id="guide-back">← '+(topic&&guideQuery?'Resultados':topic?escapeHtml(section):section?'Ayuda':'Volver')+'</button>'+content;
    const input=$('guide-query');
    if(input&&!section){
      const update=()=>{
        const results=$('guide-results'),index=$('guide-index');
        if(!results||!index)return;
        const q=input.value.trim();
        index.hidden=Boolean(q);
        const matches=q?searchGuides(guides,q):[];
        results.innerHTML=matches.map(([name,area,title],i)=>`<button type="button" class="guide-result" data-result="${i}"><small>${escapeHtml(name)} · ${escapeHtml(area)}</small><strong>${escapeHtml(title)}</strong></button>`).join('')||(q?'<p>No encontramos ese tema. Probá con menos palabras.</p>':'');
        results.querySelectorAll('[data-result]').forEach(b=>b.onclick=()=>{
          guideQuery={role:currentRole(),value:q};
          helpPath=matches[Number(b.dataset.result)];
          renderHelp();window.scrollTo(0,0);
        });
      };
      if(guideQuery?.role===currentRole()){input.value=guideQuery.value;update()}
      input.oninput=()=>{guideQuery=null;update()};
    }
    app.querySelectorAll('[data-guide]').forEach(b=>b.onclick=()=>{
      const label=b.dataset.guide;
      if(section)helpPath.push(label);
      else if(label==='Comando por voz')helpPath=[label];
      else helpPath=[b.closest('section').querySelector('h2').textContent,label];
      renderHelp();
      window.scrollTo(0,0);
    });
  }
  $('guide-back').onclick=()=>{
    if(helpPath.length===2||topic&&guideQuery)helpPath=[];
    else if(helpPath.length)helpPath.pop();
    else return back();
    renderHelp();
  };
}
function renderVoiceHelp(){
  const sections=guidesForCurrentRole().Palestina;
  if(!sections){helpPath=[];return renderHelp()}
  const stock=Boolean(sections['Stock Palestina']),harvests=Boolean(sections.Cosechas);
  $('screen-title').textContent='Comando por voz';
  app.innerHTML=`
    <section class="panel help-hero help-hero-compact">
      <h2>Comando por voz</h2>
      ${state.site==='medrano'?'<p>Para usar el micrófono, entrá en Palestina con un usuario habilitado.</p>':''}
      <p><strong>Para usar la voz:</strong> tocá 🎙️ una vez y hablá normalmente. El micrófono queda activo para varias órdenes seguidas. Para cerrarlo, tocá 🎙️ otra vez o decí <strong>“cerrar micrófono”</strong>.</p>
      <div class="help-rule"><strong>Regla:</strong> podés hacer consultas desde cualquier pantalla. Las modificaciones por voz solo funcionan en la sección correspondiente y siempre piden confirmación.</div>
    </section>

    <section class="help-quick-grid">
      <article class="panel help-card help-card-quick"><h3>Consultas</h3><ul>
        <li>“¿Qué tareas quedaron pendientes?”</li>
        <li>“¿Cuándo se cosecha Flora 2?”</li>
        ${stock?`<li>“¿Cuánto stock hay de GomuGomu?”</li>`:''}
        ${harvests?`<li>“¿Cuánto produjo Flora 1 ciclo 8?”</li>`:''}
      </ul></article>
      <article class="panel help-card help-card-quick"><h3>Navegación</h3><ul>
        <li>“Abrir Calendario”</li>
        ${stock?`<li>“Ir a Stock”</li>`:''}
        <li>“Ir a Flora 3”</li>
        <li>“Volver a hoy”</li>
      </ul></article>
      <article class="panel help-card help-card-quick"><h3>Acciones disponibles</h3><ul>
        <li>Desde Hoy o Calendario: “Agregar fumigación mañana en Flora 2”.</li><li>También podés completar: “Completar fumigación de Flora 2”. Reprogramar: “Reprogramar fumigación de Flora 2 para mañana”. Cancelar: “Cancelar fumigación de Flora 2”.</li>
        <li>Podés agregar responsables: “La hicieron Cone y Pata”.</li>
        ${harvests?`<li>En Cosechas: “Nueva cosecha de Flora 3 ciclo 10”; con el formulario abierto: “Gomu Gomu 850 gramos”. Después seleccioná el tamaño del lote.</li>`:''}${stock?`<li>En Stock: “Mover todo el stock de Flora 3 ciclo 9 a Medrano”; con la ventana abierta: “Gomu Gomu 850 gramos” o “Usar todo disponible”.</li>`:''}<li>Nada se guarda hasta que confirmás.</li>
      </ul></article>
      <article class="panel help-card help-card-quick"><h3>Consejos</h3><ul>
        <li>Podés decir “Flora tres”, “Flora 3” o incluso si el teléfono escribe “Flora III”.</li>
        <li>Para genéticas, podés decir el nombre o la nomenclatura.</li>
        <li>Si hablás muy rápido y no entiende, repetí un poco más separado.</li>
      </ul></article>
    </section>

    <section class="panel help-voice-settings">
      <div class="help-section-head"><div><h3>Voz de Rainbows</h3><p>Elegí cómo querés escuchar las respuestas en este dispositivo.</p></div></div>
      <div class="help-voice-controls">
        <label class="help-field"><span>Voz</span><select id="help-voice-select"></select></label>
        <label class="help-field"><span>Velocidad <strong id="help-voice-rate-value">1×</strong></span><input id="help-voice-rate" type="range" min="0.75" max="1.35" step="0.05"></label>
        <label class="help-voice-check"><input id="help-voice-enabled" type="checkbox"> <span>Leer respuestas en voz alta</span></label>
        <label class="help-field"><span>Sensibilidad ambiente</span><select id="help-voice-sensitivity"><option value="high">Alta · como hasta ahora</option><option value="normal">Normal · filtra ruido ambiente</option><option value="low">Baja · más estricta</option></select></label>
        <button id="help-voice-test" class="secondary" type="button">Probar voz</button>
      </div>
      <p id="help-voice-note" class="muted small"></p>
    </section>

    <details class="panel help-all-commands">
      <summary>Ver todos los comandos</summary>
      <div class="help-grid help-grid-expanded">
        <article class="help-card"><h3>Generales · navegación</h3><ul>
          <li>“Abrir Hoy / Calendario / Croquis / Salas / Genéticas${harvests?' / Cosechas':''}${stock?' / Stock Palestina':''} / Ayuda”</li>
          <li>“Ir a Flora 1 / 2 / 3” · “Mostrar Vege 1 / Vege 2 / Madres / Esquejes”</li>
          <li>“Ir a mañana” · “Día anterior” · “Volver a hoy”</li>
        </ul></article>
        <article class="help-card"><h3>Tareas · consultas globales</h3><ul>
          <li>“¿Qué tareas hay hoy?”</li><li>“¿Qué tareas están pendientes mañana?”</li><li>“¿Qué tareas hay mañana en Flora 2?”</li><li>“¿Qué tareas se hicieron ayer?”</li><li>“¿Qué hizo Cone hoy?”</li><li>“¿Quién hizo las tareas del 10 de agosto?”</li>
        </ul></article>
        <article class="help-card"><h3>Tareas · crear, completar y reprogramar</h3><ul><li>Crear: “Agregar fumigación mañana en Flora 2”</li><li>Crear: “Crear tarea limpieza el viernes en Vege 1”</li><li>Reprogramar: “Reprogramar fumigación de Flora 2 para mañana”</li><li>Cancelar: “Cancelar fumigación de Flora 2”</li>
          <li>Disponible desde Hoy o desde un día abierto en Calendario.</li><li>“Completar fumigación de Flora 2”</li><li>“Marcar como hecha la poda de Flora 1”</li><li>“Completar riego de Flora 3, lo hicieron Cone y Pata”</li>
        </ul></article>
        <article class="help-card"><h3>Fechas</h3><ul>
          <li>Hoy, ayer, anteayer, mañana y pasado mañana.</li><li>“Lunes”, “martes pasado”, “próximo miércoles”.</li><li>“10 de agosto” o “5 de agosto de 2026”.</li>
        </ul></article>
        <article class="help-card"><h3>Salas · estado y ciclo</h3><ul>
          <li>“¿En qué semana está Flora 1?”</li><li>“¿En qué ciclo está Flora 2?”</li><li>“¿En qué semana estaba Flora 3 ayer?”</li><li>“¿Cuándo se cosecha Flora 2?”</li><li>“¿Cuándo empieza flora en Flora 1?”</li><li>“¿Cuándo es el próximo trasplante de Flora 3?”</li><li>“¿Cuándo es el próximo trimming?” · “¿Cuándo es el próximo trimming de Flora 2?”</li>
        </ul></article>
        <article class="help-card"><h3>Salas · croquis</h3><ul>
          <li>Consulta: “¿Qué genética hay en la cama 4 de Flora 1?”</li><li>Consulta: “¿Cuántas plantas hay en Flora 2?”</li><li>Modificar desde Salas: “En Flora 2 cama 4 poner Mandarin”.</li><li>Modificar una planta: “En Flora 2 cama 4 planta 3 poner Gomu Gomu”.</li><li>Vaciar: “Vaciar cama 8 de Flora 3” · “Vaciar planta 3 de cama 8”.</li><li>Capacidad: “Poner 5 plantas en cama 3 de Flora 1”.</li><li>Los cambios se preparan y siempre requieren Guardar o Confirmar.</li>
        </ul></article>
        ${stock?`<article class="help-card"><h3>Stock Palestina</h3><ul>
          <li>“¿Cuánto stock total hay?”</li><li>“¿Cuánto stock hay de GomuGomu?”</li><li>“¿Cuánto queda del ciclo 9 de Flora 2?”</li><li>“¿Qué salidas hubo a Medrano?”</li><li>“¿Cuánto consumo interno hubo?”</li><li>“¿Qué movimientos hubo hoy?”</li><li>Preparar movimiento: “Mover todo el stock de Flora 3 ciclo 9 a Medrano”.</li><li>Con la ventana abierta: “Gomu Gomu 850 gramos” · “Todo de Mandarin” · “Quitar Sugar Cane” · “Usar todo disponible” · “Seleccionar todas”.</li><li>Los movimientos nunca se guardan por voz: revisá y tocá Guardar movimientos.</li>
        </ul></article>`:''}
        ${harvests?`<article class="help-card"><h3>Cosechas</h3><ul>
          <li>Consulta: “¿Cuánto produjo Flora 1 ciclo 8?”</li><li>Consulta: “¿Cuál fue la última cosecha de Flora 3?”</li><li>Cargar: “Nueva cosecha de Flora 3 ciclo 10”.</li><li>Con el formulario abierto, una pesada por frase: “Gomu Gomu 850 gramos” · “Mandarin 1 kilo 150”.</li><li>Seleccioná Grande, Mediano o Chico en cada genética antes de guardar.</li><li>Podés repetir la misma genética: cada frase agrega otra pesada y el total se suma solo si el tamaño coincide.</li><li>Correcciones: “Quitar última pesada/pasada” · “Corregir última pesada/pasada a 920 gramos”.</li><li>Opcional: “Meta 9 kilos” · “108 plantas”.</li><li>La cosecha nunca se guarda por voz: revisá y tocá Guardar.</li>
        </ul></article>`:''}
        <article class="help-card"><h3>Genéticas</h3><ul>
          <li>“¿Cuál es la nomenclatura de Mandarin Cookies?”</li><li>“¿Cuál es el linaje de GomuGomu?”</li><li>“¿Qué cannabinoides tiene GomuGomu?”</li><li>“¿Qué genéticas están activas?”</li><li>“¿Qué genéticas tienen CBD?”</li>
        </ul></article>
        <article class="help-card"><h3>Control del micrófono</h3><ul>
          <li>“Cerrar micrófono” · “Apagar micrófono” · “Dejar de escuchar”</li><li>También podés tocar nuevamente 🎙️.</li><li>Mientras Rainbows habla, podés tocar <strong>Detener voz</strong>.</li>
        </ul></article>
      </div>
    </details>`;
  setupHelpVoiceSettings();
}
function renderToday(){
  $('screen-title').textContent='Hoy';
  const d=state.todayDay||today(),ts=tasks(d),n=ts.filter(done).length,p=ts.length?Math.round(n/ts.length*100):100;
  const pendingGeneral=state.generalTasks.filter(t=>t.estado!=='realizada');
  const completedGeneral=generalTasksForDate(d);
  app.innerHTML=`<div class="today-date-controls"><button id="today-back" class="secondary" ${same(d,today())?'disabled':''}>Volver a hoy</button><div class="day-navigator"><button id="today-prev" class="secondary nav-day" aria-label="Día anterior">◀</button><div class="room-date-label">${shortRoomDate(d)}</div><button id="today-next" class="secondary nav-day" aria-label="Día siguiente">▶</button></div></div><div class="today-layout">
    <div class="today-main">
      <section class="panel daily-summary"><div class="daily-summary-head"><div>${taskCounter(n,ts.length)}</div></div><div class="progress"><span style="width:${p}%"></span></div></section>
      <div class="today-room-list">${rules.map(r=>{
        const rt=orderedTasks(ts.filter(t=>t.room===r.name)),pr=progress(r,d);
        return`<section class="room-card"><div class="room-head"><div><div class="room-title">${r.name}</div><div class="stage">${roomStatus(r,d)}</div></div><div class="room-head-actions">${taskCounter(pr.done,pr.total)}${canEditTasks()?`<button class="task-menu room-options-button" type="button" data-room-menu="${r.name}" data-room-date="${ymd(d)}" aria-label="Opciones de ${r.name}" title="Opciones de sala">⋮</button>`:''}</div></div><div class="progress"><span style="width:${pr.pct}%"></span></div><div class="room-tasks">${renderRoomTaskGroups(rt)}</div></section>`}).join('')}</div>
    </div>
    <aside class="general-tasks-panel panel">
      <div class="general-tasks-head"><h2 class="${pendingGeneral.length?'status-heading-pending':'status-heading-completed'}">Tareas generales pendientes</h2>${canEditTasks()?'<button id="add-general-task" class="primary compact-button" type="button">+ Agregar tarea</button>':''}</div>
      <div class="general-task-section">${pendingGeneral.length?pendingGeneral.map(generalTaskRow).join(''):'<div class="empty-room-tasks status-heading-completed">No hay tareas generales pendientes</div>'}</div>
      ${completedGeneral.length?`<div class="general-completed-today"><h3 class="status-heading-completed">Tareas generales realizadas</h3><div class="general-task-section">${completedGeneral.map(generalTaskRow).join('')}</div></div>`:''}
    </aside>
  </div>`;
  $('today-prev').onclick=()=>{state.todayDay=add(d,-1);render()};
  $('today-next').onclick=()=>{state.todayDay=add(d,1);render()};
  $('today-back').onclick=()=>{state.todayDay=today();render()};
  bind(d);
  bindGeneralTasks();
}
function renderCalendar(){ $('screen-title').textContent='Calendario';if(state.day){renderDay(state.day);return}const m=state.month,now=today(),currentMonth=m.getFullYear()===now.getFullYear()&&m.getMonth()===now.getMonth(),first=new Date(m.getFullYear(),m.getMonth(),1),start=add(first,-((first.getDay()+6)%7)),days=Array.from({length:42},(_,i)=>add(start,i));app.innerHTML=`<div class="calendar-today-action"><button id="back-today" class="secondary" ${currentMonth?'disabled':''}>Volver a hoy</button></div><div class="toolbar"><button id="prev">‹</button><strong>${monthName(m)}</strong><button id="next">›</button></div><p class="muted calendar-vege-legend">V1 y V2: semana desde el ingreso a Vege; C indica el ciclo de Flora de destino.</p><div class="calendar">${['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'].map(x=>`<div class="dow">${x}</div>`).join('')}${days.map(d=>{const x=tasks(d),n=x.filter(done).length,hasPastPending=diff(d,now)<0&&x.some(t=>!done(t)),hasHarvest=x.some(t=>t.task==='Cosecha');return`<div class="day-cell ${same(d,now)?'today':''} ${hasPastPending?'past-pending':''} ${hasHarvest?'harvest-day':''} ${d.getMonth()===m.getMonth()?'':'dim'}" data-date="${ymd(d)}"><div class="day-num">${d.getDate()}</div><div class="day-state">${rules.filter(r=>r.type==='flora'||r.type==='vege').map(r=>calendarRoomMarkup(r,d,x)).join('')}</div><div class="day-done">${taskCounter(n,x.length)}</div></div>`}).join('')}</div>`;$('back-today').onclick=()=>{state.day=null;state.month=new Date(now.getFullYear(),now.getMonth(),1);render()};$('prev').onclick=()=>{state.month=new Date(m.getFullYear(),m.getMonth()-1,1);render()};$('next').onclick=()=>{state.month=new Date(m.getFullYear(),m.getMonth()+1,1);render()};app.querySelectorAll('[data-date]').forEach(x=>x.onclick=()=>{state.day=parse(x.dataset.date);render()})}
function renderDay(d){
  const ts=tasks(d),n=ts.filter(done).length;
  const completedGeneral=generalTasksForDate(d);
  app.innerHTML=`<div class="calendar-day-top"><button id="back-cal" class="secondary">← Volver</button><button id="calendar-day-today" class="secondary" ${same(d,today())?'disabled':''}>Volver a hoy</button></div><section class="panel"><div class="daily-summary-head calendar-day-summary"><button id="calendar-day-prev" class="secondary nav-day" aria-label="Día anterior">◀</button><div class="calendar-day-title"><h2>${nice(d)}</h2>${taskCounter(n,ts.length)}</div><button id="calendar-day-next" class="secondary nav-day" aria-label="Día siguiente">▶</button>${canEditTasks()?`<button class="primary compact-button" data-new="${ymd(d)}">+ Nueva tarea</button>`:''}</div></section><div class="today-room-list">${rules.map(r=>{const rt=orderedTasks(ts.filter(t=>t.room===r.name)),pr=progress(r,d);return`<section class="room-card"><div class="room-head"><div><div class="room-title">${r.name}</div><div class="stage">${stage(r,d)}</div></div><div class="room-head-actions">${taskCounter(pr.done,pr.total)}${canEditTasks()?`<button class="task-menu room-options-button" type="button" data-room-menu="${r.name}" data-room-date="${ymd(d)}" aria-label="Opciones de ${r.name}" title="Opciones de sala">⋮</button>`:''}</div></div><div class="progress"><span style="width:${pr.pct}%"></span></div><div class="room-tasks">${renderRoomTaskGroups(rt)}</div></section>`}).join('')}</div>${completedGeneral.length?`<section class="panel general-history-day"><h3 class="status-heading-completed">Tareas generales realizadas</h3><div class="general-task-section">${completedGeneral.map(generalTaskRow).join('')}</div></section>`:''}`;
  $('back-cal').onclick=()=>{state.day=null;state.month=new Date(d.getFullYear(),d.getMonth(),1);render()};
  $('calendar-day-prev').onclick=()=>{state.day=add(d,-1);render()};
  $('calendar-day-next').onclick=()=>{state.day=add(d,1);render()};
  $('calendar-day-today').onclick=()=>{state.day=today();render()};
  bind(d);
  bindGeneralTasks();
}
function beds(name){const s=sr(name);return state.camas.filter(c=>c.sala_id===s?.id).sort((a,b)=>a.numero-b.numero)}function plants(b){return state.plantas.filter(p=>p.cama_id===b.id&&p.habilitada).sort((a,b)=>a.posicion-b.posicion)}
function croquisGeneticCode(genetic){
  if(!genetic)return'S/G';
  const nomenclature=String(genetic.nomenclatura||'').trim();
  if(nomenclature)return nomenclature.slice(0,7).toUpperCase();
  const words=String(genetic.nombre||'').trim().split(/\s+/).filter(Boolean);
  if(!words.length)return'S/G';
  if(words.length===1)return words[0].slice(0,5).toUpperCase();
  return words.slice(0,5).map(word=>word[0]).join('').toUpperCase();
}
function croquisGeneticColor(genetic){
  const palette=['#f97316','#22c55e','#3b82f6','#a855f7','#eab308','#06b6d4','#ec4899','#84cc16','#f43f5e','#14b8a6'];
  const key=String(genetic?.id||genetic?.nombre||'sin-genetica');
  let hash=0;
  for(const character of key)hash=((hash<<5)-hash)+character.charCodeAt(0);
  return palette[Math.abs(hash)%palette.length];
}
function renderRooms(){ $('screen-title').textContent='Salas';if(!state.room){app.innerHTML=`<button id="back-cultivo-info" class="secondary cultivo-info-back" type="button">← Info cultivo</button><div class="list">${rules.map(r=>{const pr=progress(r,today());return`<section class="room-card" data-room="${r.name}"><div class="room-head"><div><div class="room-title">${r.name}</div><div class="stage">${roomStatus(r,today())}</div></div><div class="room-head-actions">${taskCounter(pr.done,pr.total)}${canEditTasks()?`<button class="task-menu room-options-button" type="button" data-room-menu="${r.name}" data-room-date="${ymd(today())}" aria-label="Opciones de ${r.name}" title="Opciones de sala">⋮</button>`:''}</div></div></section>`}).join('')}</div>`;$('back-cultivo-info').onclick=openCultivoInfo;app.querySelectorAll('[data-room]').forEach(x=>x.onclick=()=>{state.room=x.dataset.room;state.roomDay=today();render()});app.querySelectorAll('[data-room-menu]').forEach(button=>button.onclick=event=>{event.stopPropagation();openRoomMenu(button.dataset.roomMenu,button.dataset.roomDate)});return}const r=rr(state.room),cro=r.type==='flora',d=state.roomDay||today(),rt=orderedTasks(tasks(d).filter(t=>t.room===r.name)),pr=progress(r,d);app.innerHTML=`<button id="back-room" class="secondary">← Volver</button><section class="panel room-detail-header"><div class="room-head"><div><h2>${r.name}</h2><p class="muted">${roomStatus(r,d)}</p></div><div class="room-head-actions">${taskCounter(pr.done,pr.total)}${canEditTasks()?`<button class="task-menu room-options-button" type="button" data-room-menu="${r.name}" data-room-date="${ymd(d)}" aria-label="Opciones de ${r.name}" title="Opciones de sala">⋮</button>`:''}</div></div><div class="room-date-controls"><button id="room-today" class="secondary room-back-today" ${same(d,today())?'disabled':''}>${same(d,today())?'Hoy':'Volver a hoy'}</button><div class="day-navigator"><button id="room-prev" class="secondary nav-day" aria-label="Día anterior">◀</button><div class="room-date-label">${shortRoomDate(d)}</div><button id="room-next" class="secondary nav-day" aria-label="Día siguiente">▶</button></div></div></section>${cro?`<div class="room-tabs"><button data-tab="summary" class="${state.tab==='summary'?'active':''}">Resumen</button><button data-tab="croquis" class="${state.tab==='croquis'?'active':''}">Croquis</button></div>`:''}${state.tab==='croquis'&&cro?renderCroquis(r):`<div class="section-title">Tareas del ${nice(d)}</div>${renderRoomTaskGroups(rt)}`}`;$('back-room').onclick=()=>{state.room=null;state.roomDay=null;state.tab='summary';render()};$('room-prev').onclick=()=>{state.roomDay=add(d,-1);render()};$('room-next').onclick=()=>{state.roomDay=add(d,1);render()};$('room-today').onclick=()=>{state.roomDay=today();render()};app.querySelectorAll('[data-tab]').forEach(x=>x.onclick=()=>{state.tab=x.dataset.tab;render()});app.querySelectorAll('[data-bed]').forEach(x=>x.onclick=()=>openBed(x.dataset.bed));app.querySelectorAll('[data-plant]').forEach(x=>x.onclick=()=>openPlant(x.dataset.plant));bind(d);app.querySelectorAll('[data-room-menu]').forEach(button=>button.onclick=event=>{event.stopPropagation();openRoomMenu(button.dataset.roomMenu,button.dataset.roomDate||ymd(d))})}
function renderCroquisView(){
  $('screen-title').textContent='Croquis';
  const floraRooms=rules.filter(rule=>rule.type==='flora');
  if(!state.room){
    app.innerHTML=`<button id="back-cultivo-info" class="secondary cultivo-info-back" type="button">← Info cultivo</button><section class="panel cultivo-info-head"><h2>Croquis</h2><p class="muted">Elegí una sala para abrir directamente la distribución actual de camas y plantas.</p></section><section class="harvest-room-selector" aria-label="Salas con croquis">${floraRooms.map(room=>{const roomBeds=beds(room.name),roomPlants=roomBeds.flatMap(plants),occupied=roomPlants.filter(plant=>plant.ocupada).length;return`<button class="panel harvest-room-button" type="button" data-croquis-room="${room.name}"><span>${room.name}</span><strong>${roomBeds.length} camas · ${occupied}/${roomPlants.length} plantas</strong></button>`}).join('')}${['Vege 1','Vege 2','Esquejes','Madres'].map(n=>`<button class="panel harvest-room-button" data-croquis-room="${n}"><span>${n}</span><strong>${n==='Madres'?'Lista de genéticas':n==='Esquejes'?'26 almácigos de 36':nurseryTrayCount(n)+' bandejas de 9'}</strong></button>`).join('')}</section>`;
    $('back-cultivo-info').onclick=openCultivoInfo;
    app.querySelectorAll('[data-croquis-room]').forEach(button=>button.onclick=()=>{state.room=button.dataset.croquisRoom;state.tab='croquis';render()});
    return;
  }
  const room=rr(state.room);
  if(state.room==='Madres'){renderMadresCroquis();return}
  if(['Vege 1','Vege 2','Esquejes'].includes(state.room)){renderSemillero(state.room);return}
  if(!room||room.type!=='flora'){state.room=null;renderCroquisView();return}
  app.innerHTML=`<button id="back-croquis-rooms" class="secondary cultivo-info-back" type="button">← Croquis</button><section class="panel room-detail-header"><div class="room-head"><div><h2>${room.name}</h2><p class="muted">Distribución actual de camas, plantas y genéticas.</p></div></div></section>${renderCroquis(room)}`;
  $('back-croquis-rooms').onclick=()=>{state.room=null;state.tab='summary';render()};
  app.querySelectorAll('[data-bed]').forEach(button=>button.onclick=()=>openBed(button.dataset.bed));
  app.querySelectorAll('[data-plant]').forEach(button=>button.onclick=()=>openPlant(button.dataset.plant));
  bindCroquisSalaControls();
}
function renderCroquis(r){
  const bs=beds(r.name),ps=bs.flatMap(plants),occ=ps.filter(p=>p.ocupada),cols=r.name==='Flora 3'?4:5;
  const readOnly=!canModify();
  return`${croquisSalaControlsMarkup(r.name)}<section class="panel"><div class="croquis-metrics"><div><span>Plantas</span><strong>${occ.length}</strong></div><div><span>Capacidad</span><strong>${ps.length}</strong></div><div><span>Camas</span><strong>${bs.length}</strong></div></div></section><section class="croquis-shell"><div class="side-aisle"><span>Pasillo lateral</span></div><div class="beds-grid" style="--bed-columns:${cols}">${bs.map(b=>{const pp=plants(b),n=pp.filter(p=>p.ocupada).length,safeBedId=escapeHtml(b.id);return`<article class="bed-card"><button class="bed-edit-button" type="button" data-bed="${safeBedId}" ${readOnly?'disabled':''}><div class="bed-card-head"><strong>Cama ${String(b.numero).padStart(2,'0')}</strong><span>${n}/${b.capacidad}</span></div></button><div class="plant-grid">${Array.from({length:9},(_,i)=>{const p=pp.find(x=>x.posicion===i+1);if(!p)return'<span class="plant-position plant-spacer"></span>';const genetic=state.geneticas.find(x=>String(x.id)===String(p.genetica_id));const g=genetic?(genetic.nomenclatura?`${genetic.nomenclatura} — ${genetic.nombre}`:genetic.nombre):'Sin genética asignada';const code=croquisGeneticCode(genetic);const style=p.ocupada?` style="--plant-color:${croquisGeneticColor(genetic)}"`:'';const label=p.ocupada?`Planta ${p.posicion}: ${g}`:`Posición ${p.posicion} vacía`;return`<button class="plant-position ${p.ocupada?'occupied':''}" type="button" data-plant="${escapeHtml(p.id)}" title="${escapeHtml(p.ocupada?g:'Vacía')}" aria-label="${escapeHtml(label)}" ${readOnly?'disabled':''}${style}>${p.ocupada?`<span class="plant-code">${escapeHtml(code)}</span>`:''}</button>`}).join('')}</div></article>`}).join('')}</div><div class="side-aisle"><span>Pasillo lateral</span></div></section>${resumenGeneticas(occ.map(p=>({...p,cantidad:1})))}`;
}


function escapeHtml(value){
  return String(value??'').replace(/[&<>'"]/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[char]));
}


function formatGenotype(genetic){
  const indica=Number(genetic?.porcentaje_indica);
  const sativa=Number(genetic?.porcentaje_sativa);
  if(Number.isFinite(indica)&&Number.isFinite(sativa))return `${indica}% Índica / ${sativa}% Sativa`;
  return genetic?.genotipo||'Genotipo desconocido';
}

function renderGenetics(){
  $('screen-title').textContent='Genéticas';
  const canManage=canManagePalestina();
  const rows=[...state.geneticas].sort((a,b)=>{
    const activeDiff=Number(b.activa!==false)-Number(a.activa!==false);
    return activeDiff||String(a.nombre||'').localeCompare(String(b.nombre||''),'es',{sensitivity:'base'});
  });
  app.innerHTML=`
    <button id="back-cultivo-info" class="secondary cultivo-info-back" type="button">← Info cultivo</button>
    <section class="panel genetics-page-head">
      <div><h2>Genéticas</h2><p class="muted">Listado central de variedades, nomenclaturas, linajes, cannabinoides y genotipos.</p></div>
      ${canManage?'<button id="add-genetic" class="primary compact-button" type="button">+ Nueva genética</button>':''}
    </section>
    <section class="panel genetics-table-panel">
      ${rows.length?`<div class="genetics-table-wrap"><table class="genetics-table"><thead><tr><th>Genética</th><th>Nomenclatura</th><th>Linaje</th><th>Cannabinoides</th><th>Genotipo</th><th>Estado</th>${canManage?'<th></th>':''}</tr></thead><tbody>${rows.map(g=>`<tr class="${g.activa===false?'genetic-archived':''}"><td data-label="Genética"><strong>${escapeHtml(g.nombre||'—')}</strong></td><td data-label="Nomenclatura">${escapeHtml(g.nomenclatura||'—')}</td><td data-label="Linaje">${escapeHtml(g.linaje||'—')}</td><td data-label="Cannabinoides">${escapeHtml(g.cannabinoides||'—')}</td><td data-label="Genotipo">${escapeHtml(formatGenotype(g))}</td><td data-label="Estado"><span class="genetic-status ${g.activa===false?'archived':'active'}">${g.activa===false?'Archivada':'Activa'}</span></td>${canManage?`<td class="genetic-actions"><button class="secondary compact-button" type="button" data-edit-genetic="${g.id}">Editar</button></td>`:''}</tr>`).join('')}</tbody></table></div>`:'<div class="empty-room-tasks">Todavía no hay genéticas cargadas.</div>'}
    </section>`;
  $('back-cultivo-info').onclick=openCultivoInfo;
  if(canManage){
    $('add-genetic').onclick=()=>openGenetic();
    app.querySelectorAll('[data-edit-genetic]').forEach(button=>button.onclick=()=>openGenetic(button.dataset.editGenetic));
  }
}

function openGenetic(id=null){
  if(!canManagePalestina())return;
  const genetic=id?state.geneticas.find(g=>String(g.id)===String(id)):null;
  state.editGenetic=genetic||null;
  $('genetic-dialog-title').textContent=genetic?'Editar genética':'Nueva genética';
  $('genetic-name').value=genetic?.nombre||'';
  $('genetic-code').value=genetic?.nomenclatura||'';
  $('genetic-lineage').value=genetic?.linaje||'';
  $('genetic-cannabinoids').value=genetic?.cannabinoides||'';
  const hasPercentages=genetic?.porcentaje_indica!=null&&genetic?.porcentaje_sativa!=null;
  $('genetic-unknown').checked=!hasPercentages;
  $('genetic-indica').value=hasPercentages?genetic.porcentaje_indica:'';
  $('genetic-sativa').value=hasPercentages?genetic.porcentaje_sativa:'';
  updateGenotypeFields();
  $('genetic-active').value=String(genetic?.activa!==false);
  $('genetic-dialog').showModal();
  setTimeout(()=>$('genetic-name').focus(),0);
}

function updateGenotypeFields(){
  const disabled=$('genetic-unknown').checked;
  $('genetic-indica').disabled=disabled;
  $('genetic-sativa').disabled=disabled;
  if(disabled){$('genetic-indica').value='';$('genetic-sativa').value='';}
}

async function saveGeneticDialog(){
  if(!canManagePalestina())throw new Error('No tenés permiso para modificar genéticas.');
  const nombre=$('genetic-name').value.trim();
  if(!nombre)throw new Error('Completá el nombre de la genética.');
  const payload={
    nombre,
    nomenclatura:$('genetic-code').value.trim()||null,
    linaje:$('genetic-lineage').value.trim()||null,
    cannabinoides:$('genetic-cannabinoids').value.trim()||null,
    porcentaje_indica:null,
    porcentaje_sativa:null,
    genotipo:null,
    activa:$('genetic-active').value==='true'
  };
  const unknown=$('genetic-unknown').checked;
  if(!unknown){
    const indica=Number($('genetic-indica').value);
    const sativa=Number($('genetic-sativa').value);
    if(!Number.isFinite(indica)||!Number.isFinite(sativa))throw new Error('Completá los porcentajes de Índica y Sativa.');
    if(indica<0||indica>100||sativa<0||sativa>100)throw new Error('Los porcentajes deben estar entre 0 y 100.');
    if(indica+sativa!==100)throw new Error('Los porcentajes de Índica y Sativa deben sumar 100.');
    payload.porcentaje_indica=indica;
    payload.porcentaje_sativa=sativa;
    payload.genotipo=`${indica}% Índica / ${sativa}% Sativa`;
  }
  const duplicate=state.geneticas.find(g=>String(g.nombre||'').trim().toLowerCase()===nombre.toLowerCase()&&String(g.id)!==String(state.editGenetic?.id||''));
  if(duplicate)throw new Error('Ya existe una genética con ese nombre.');
  const q=state.editGenetic
    ?await db.from('geneticas').update(payload).eq('id',state.editGenetic.id)
    :await db.from('geneticas').insert(payload);
  if(q.error)throw q.error;
  closeDialog('genetic-dialog');
  state.editGenetic=null;
  await refresh();
}


function formatGrams(value){return `${new Intl.NumberFormat('es-AR',{maximumFractionDigits:2}).format(Number(value)||0)} g`}
function harvestDetails(id){return state.cosechaDetalles.filter(x=>String(x.cosecha_id)===String(id))}
function harvestDeviation(h){const goal=Number(h.meta_gramos)||0;return goal?((Number(h.total_gramos)-goal)/goal)*100:null}
function harvestGeneticName(row){return row.nombre_historico||state.geneticas.find(g=>String(g.id)===String(row.genetica_id))?.nombre||'Sin identificar'}
function groupedHarvestDetails(id){
  const grouped=[];
  const byGenetic=new Map();
  harvestDetails(id).forEach((row,index)=>{
    if(row.genetica_id){
      const key=`${String(row.genetica_id)}|${row.tamano||''}`;
      const existing=byGenetic.get(key);
      if(existing)existing.gramos=Number(existing.gramos||0)+Number(row.gramos||0);
      else{
        const copy={...row,gramos:Number(row.gramos)||0};
        byGenetic.set(key,copy);
        grouped.push(copy);
      }
    }else{
      grouped.push({...row,gramos:Number(row.gramos)||0,_historicalOrder:index});
    }
  });
  return grouped;
}
function renderHarvests(){
  syncAppNavigationHistory();
  $('screen-title').textContent='Cosechas';
  const canManage=canManagePalestina();
  const rooms=['Flora 1','Flora 2','Flora 3'];
  const selectedRoom=rooms.includes(state.harvestRoom)?state.harvestRoom:null;
  const roomHarvests=selectedRoom?state.cosechas.filter(h=>h.sala===selectedRoom):[];
  const years=[...new Set(roomHarvests.map(h=>String(h.fecha||'').slice(0,4)).filter(Boolean))].sort((a,b)=>Number(b)-Number(a));
  const selectedYear=years.includes(String(state.harvestYear))?String(state.harvestYear):null;

  if(!selectedRoom){
    state.harvestYear='todos';
    state.selectedHarvest=null;
    app.innerHTML=`<section class="panel harvest-page-head"><div><h2>Cosechas</h2><p class="muted">Elegí una sala para consultar sus resultados.</p></div>${canManage?'<button id="add-harvest" class="primary compact-button">+ Nueva cosecha</button>':''}</section>
    <section class="harvest-room-selector">${rooms.map(room=>{const count=state.cosechas.filter(h=>h.sala===room).length;return `<button class="panel harvest-room-button" data-harvest-room="${room}"><span>${room}</span><strong>${count} cosecha${count===1?'':'s'}</strong></button>`}).join('')}</section>`;
    app.querySelectorAll('[data-harvest-room]').forEach(b=>b.onclick=()=>{state.harvestRoom=b.dataset.harvestRoom;state.harvestYear='todos';state.selectedHarvest=null;renderHarvests()});
    if(canManage)$('add-harvest').onclick=()=>openHarvest();
    return;
  }

  if(!selectedYear){
    state.selectedHarvest=null;
    app.innerHTML=`<section class="panel harvest-page-head"><div><button id="harvest-back-rooms" class="secondary compact-button">← Salas</button><h2>${escapeHtml(selectedRoom)}</h2><p class="muted">Elegí el año que querés consultar.</p></div>${canManage?'<button id="add-harvest" class="primary compact-button">+ Nueva cosecha</button>':''}</section>
    <section class="harvest-year-selector">${years.length?years.map(year=>{const count=roomHarvests.filter(h=>String(h.fecha).startsWith(year)).length;return `<button class="panel harvest-year-button" data-harvest-year="${year}"><span>${year}</span><strong>${count} cosecha${count===1?'':'s'}</strong></button>`}).join(''):'<section class="panel empty-room-tasks">Todavía no hay cosechas cargadas para esta sala.</section>'}</section>`;
    $('harvest-back-rooms').onclick=()=>{state.harvestRoom='todas';state.harvestYear='todos';state.selectedHarvest=null;renderHarvests()};
    app.querySelectorAll('[data-harvest-year]').forEach(b=>b.onclick=()=>{state.harvestYear=b.dataset.harvestYear;state.selectedHarvest=null;renderHarvests()});
    if(canManage)$('add-harvest').onclick=()=>openHarvest();
    return;
  }

  const harvests=roomHarvests.filter(h=>String(h.fecha).startsWith(selectedYear)).sort((a,b)=>new Date(a.fecha)-new Date(b.fecha)||Number(a.ciclo)-Number(b.ciclo));
  const selected=harvests.find(h=>String(h.id)===String(state.selectedHarvest))||null;
  app.innerHTML=`<section class="panel harvest-page-head"><div><div class="harvest-breadcrumb-actions"><button id="harvest-back-years" class="secondary compact-button">← Años</button><button id="harvest-back-rooms" class="secondary compact-button">Cambiar sala</button></div><h2>${escapeHtml(selectedRoom)} · ${selectedYear}</h2><p class="muted">Seleccioná un ciclo en la tabla para ver su detalle debajo.</p></div>${canManage?'<button id="add-harvest" class="primary compact-button">+ Nueva cosecha</button>':''}</section>
  <section class="panel harvest-summary-panel"><div class="harvest-summary-wrap"><table class="harvest-summary-table"><thead><tr><th>Fecha</th><th>Ciclo</th><th>Total</th><th>Meta</th><th>Desvío</th></tr></thead><tbody>${harvests.length?harvests.map(h=>{const dev=harvestDeviation(h);const active=selected&&String(selected.id)===String(h.id);return `<tr class="${active?'selected':''}" data-harvest-select="${h.id}"><td data-label="Fecha">${parse(h.fecha).toLocaleDateString('es-AR')}</td><td data-label="Ciclo">Ciclo ${h.ciclo}</td><td data-label="Total"><strong>${formatGrams(h.total_gramos)}</strong></td><td data-label="Meta">${h.meta_gramos?formatGrams(h.meta_gramos):'—'}</td><td data-label="Desvío"><span class="${dev==null?'':dev>=0?'positive':'negative'}">${dev==null?'—':`${dev>=0?'+':''}${dev.toFixed(1)}%`}</span></td></tr>`}).join(''):'<tr><td colspan="5">No hay cosechas cargadas para este año.</td></tr>'}</tbody></table></div></section>
  ${selected?renderSelectedHarvestDetail(selected,canManage):'<section class="panel harvest-detail-placeholder">Elegí un ciclo de la tabla para ver el resultado de cada genética.</section>'}`;
  $('harvest-back-years').onclick=()=>{state.harvestYear='todos';state.selectedHarvest=null;renderHarvests()};
  $('harvest-back-rooms').onclick=()=>{state.harvestRoom='todas';state.harvestYear='todos';state.selectedHarvest=null;renderHarvests()};
  app.querySelectorAll('[data-harvest-select]').forEach(row=>row.onclick=()=>{state.selectedHarvest=row.dataset.harvestSelect;renderHarvests()});
  if(canManage){$('add-harvest').onclick=()=>openHarvest();const edit=app.querySelector('[data-edit-selected-harvest]');if(edit)edit.onclick=()=>openHarvest(edit.dataset.editSelectedHarvest)}
}
function renderSelectedHarvestDetail(h,canManage){
  const rows=groupedHarvestDetails(h.id);
  const gpp=Number(h.cantidad_plantas)>0?Number(h.total_gramos)/Number(h.cantidad_plantas):null;
  return `<section class="panel selected-harvest-detail"><div class="selected-harvest-head"><div><h3>${escapeHtml(h.sala)} · Ciclo ${h.ciclo}</h3><p class="muted">${parse(h.fecha).toLocaleDateString('es-AR')} · Total ${formatGrams(h.total_gramos)}${gpp?` · ${gpp.toFixed(2)} g/planta`:''}</p></div>${canManage?`<button class="secondary compact-button" data-edit-selected-harvest="${h.id}">Editar cosecha</button>`:''}</div>${rows.length?`<div class="harvest-detail-table"><div class="harvest-detail-row header"><span>Genética</span><span>Tamaño</span><span>Gramos</span><span>%</span></div>${rows.map(r=>`<div class="harvest-detail-row"><span>${escapeHtml(harvestGeneticName(r))}</span><span>${escapeHtml(stockLotSizes[r.tamano]||'Sin definir')}</span><strong>${formatGrams(r.gramos)}</strong><span>${Number(h.total_gramos)?(Number(r.gramos)/Number(h.total_gramos)*100).toFixed(1):'0'}%</span></div>`).join('')}<div class="harvest-detail-row total-row"><strong>Total</strong><span></span><strong>${formatGrams(h.total_gramos)}</strong><strong>100%</strong></div></div>`:'<p class="muted">Esta cosecha no tiene desglose por genética cargado.</p>'}${h.observaciones?`<p class="harvest-notes"><strong>Observaciones:</strong> ${escapeHtml(h.observaciones)}</p>`:''}</section>`;
}
function harvestLineTemplate(detail=null){
  const selected=detail?.genetica_id||'';
  const historical=detail&&!detail.genetica_id;
  const size=detail?.tamano||'';
  const sizeLocked=Boolean(detail?.id&&size);
  return `<div class="harvest-line" data-existing-id="${detail?.id||''}" data-historical="${historical?'true':'false'}">${historical?`<label class="field-label">Nombre histórico<input class="text-input harvest-line-name" value="${escapeHtml(detail.nombre_historico||'')}" readonly></label>`:`<label class="field-label">Genética<select class="text-input harvest-line-genetic"><option value="">Seleccionar…</option>${state.geneticas.filter(g=>g.activa!==false||String(g.id)===String(selected)).map(g=>`<option value="${g.id}" ${String(g.id)===String(selected)?'selected':''}>${escapeHtml(g.nombre)}</option>`).join('')}</select></label>`}<label class="field-label">Tamaño<select class="text-input harvest-line-size" ${sizeLocked?'disabled title="El tamaño queda fijo al ingresar la cosecha"':''}><option value="">Seleccionar…</option>${Object.entries(stockLotSizes).map(([key,label])=>`<option value="${key}" ${size===key?'selected':''}>${label}</option>`).join('')}</select></label><label class="field-label">Gramos<input class="text-input harvest-line-grams" type="number" min="0" step="0.01" value="${detail?.gramos??''}"></label><button type="button" class="danger compact-button remove-harvest-line">Quitar</button></div>`;
}
function refreshHarvestGeneticOptions(){
  // Las mismas genéticas pueden cargarse en varias filas para registrar bolsas separadas.
  // Al guardar, la app las agrupa y suma automáticamente por genética.
}
function bindHarvestLines(){
  $('harvest-lines').querySelectorAll('.remove-harvest-line').forEach(b=>b.onclick=()=>{b.closest('.harvest-line').remove();updateHarvestLineTotal()});
  $('harvest-lines').querySelectorAll('.harvest-line-grams').forEach(i=>i.oninput=updateHarvestLineTotal);
  updateHarvestLineTotal();
}
function updateHarvestLineTotal(){
  const rows=[...$('harvest-lines').querySelectorAll('.harvest-line')];
  const sum=rows.reduce((total,row)=>total+(Number(row.querySelector('.harvest-line-grams')?.value)||0),0);
  const totalInput=$('harvest-total');
  const shouldCalculate=!state.editHarvest||rows.length>0;
  if(shouldCalculate&&totalInput){
    totalInput.value=Number(sum.toFixed(2));
    totalInput.readOnly=true;
    totalInput.title='Se calcula automáticamente con la suma de los resultados por genética.';
  }else if(totalInput){
    totalInput.readOnly=false;
    totalInput.title='';
  }
  $('harvest-line-total').textContent=shouldCalculate
    ?`Total calculado automáticamente: ${formatGrams(sum)}`
    :'Agregá el detalle por genética para calcular el total automáticamente.';
}
function openHarvest(id=null){
  if(!canViewHarvests())return;
  const dialog=$('harvest-dialog');
  if(harvestSaveInFlight||dialog.open)return;
  harvestSaveCommitted=false;
  harvestSaveRequestKey=crypto.randomUUID();
  const h=id?state.cosechas.find(x=>String(x.id)===String(id)):null;state.editHarvest=h||null;
  $('harvest-dialog-title').textContent=h?'Editar cosecha':'Nueva cosecha';$('harvest-date').value=h?.fecha||ymd(today());$('harvest-room').value=h?.sala||'Flora 1';$('harvest-cycle').value=h?.ciclo||'';$('harvest-goal').value=h?.meta_gramos??'';$('harvest-total').value=h?.total_gramos??'';$('harvest-plants').value=h?.cantidad_plantas??'';$('harvest-notes').value=h?.observaciones||'';$('delete-harvest').hidden=!h;
  $('harvest-lines').innerHTML=(h?harvestDetails(h.id):[]).map(harvestLineTemplate).join('');bindHarvestLines();dialog.showModal();
}
async function handleHarvestSave(){
  if(harvestSaveInFlight)return;
  const button=$('save-harvest');
  harvestSaveInFlight=true;
  harvestSaveCommitted=false;
  button.disabled=true;
  button.textContent='Guardando…';
  try{
    await saveHarvestDialog();
  }catch(e){
    console.error(e);
    const dialog=$('harvest-dialog');
    if(!harvestSaveCommitted&&!dialog.open)dialog.showModal();
    alert(e.message||'No se pudo guardar la cosecha.');
  }finally{
    harvestSaveInFlight=false;
    button.disabled=false;
    button.textContent='Guardar';
  }
}
async function saveHarvestDialog(){
  if(!canManagePalestina())throw new Error('No tenés permiso para editar cosechas.');
  const detailRows=[...$('harvest-lines').querySelectorAll('.harvest-line')];
  const calculatedTotal=detailRows.reduce((total,row)=>total+(Number(row.querySelector('.harvest-line-grams')?.value)||0),0);
  const useCalculatedTotal=!state.editHarvest||detailRows.length>0;
  const payload={fecha:$('harvest-date').value,sala:$('harvest-room').value,ciclo:Number($('harvest-cycle').value),meta_gramos:$('harvest-goal').value===''?null:Number($('harvest-goal').value),total_gramos:useCalculatedTotal?Number(calculatedTotal.toFixed(2)):Number($('harvest-total').value),cantidad_plantas:$('harvest-plants').value===''?null:Number($('harvest-plants').value),observaciones:$('harvest-notes').value.trim()||null,origen:state.editHarvest?.origen||'app'};
  if(!payload.fecha||!payload.ciclo||payload.total_gramos<0)throw new Error('Completá fecha, sala, ciclo y total cosechado.');
  const rawLines=[...$('harvest-lines').querySelectorAll('.harvest-line')].map((row,index)=>{const historical=row.dataset.historical==='true';const geneticId=historical?null:row.querySelector('.harvest-line-genetic')?.value||null;const genetic=state.geneticas.find(g=>String(g.id)===String(geneticId));return{id:row.dataset.existingId||null,genetica_id:geneticId,nombre_historico:historical?row.querySelector('.harvest-line-name').value:(genetic?.nombre||null),tamano:row.querySelector('.harvest-line-size')?.value||null,gramos:Number(row.querySelector('.harvest-line-grams').value),_index:index}}).filter(x=>x.gramos>0);
  if(rawLines.some(x=>!x.nombre_historico))throw new Error('Seleccioná una genética en cada fila cargada.');
  if(rawLines.some(x=>!stockLotSizes[x.tamano]))throw new Error('Seleccioná el tamaño de cada genética cargada.');
  const lines=[];
  const groupedByGenetic=new Map();
  rawLines.forEach(line=>{
    if(!line.genetica_id){
      lines.push(line);
      return;
    }
    const key=String(line.genetica_id);
    const existing=groupedByGenetic.get(key);
    if(existing){
      if(existing.tamano!==line.tamano)throw new Error(`Las pesadas de ${line.nombre_historico} deben tener el mismo tamaño para formar un único lote.`);
      existing.gramos=Number((Number(existing.gramos)+Number(line.gramos)).toFixed(2));
      if(!existing.id&&line.id)existing.id=line.id;
    }else{
      const grouped={...line};
      groupedByGenetic.set(key,grouped);
      lines.push(grouped);
    }
  });
  if(!harvestSaveRequestKey)harvestSaveRequestKey=crypto.randomUUID();
  closeDialog('harvest-dialog');
  const save=await db.rpc('guardar_cosecha_completa_v94',{
    p_version:state.editHarvest?.updated_at??null,
    p_cosecha_id:state.editHarvest?.id||null,
    p_idempotency_key:harvestSaveRequestKey,
    p_fecha:payload.fecha,
    p_sala:payload.sala,
    p_ciclo:payload.ciclo,
    p_meta_gramos:payload.meta_gramos,
    p_total_gramos:payload.total_gramos,
    p_cantidad_plantas:payload.cantidad_plantas,
    p_observaciones:payload.observaciones,
    p_origen:payload.origen,
    p_detalles:lines.map(line=>({id:line.id,genetica_id:line.genetica_id,nombre_historico:line.nombre_historico,tamano:line.tamano,gramos:line.gramos}))
  });
  if(save.error)throw save.error;
  harvestSaveCommitted=true;
  state.editHarvest=null;await refresh();state.view='harvests';render();
}
async function deleteHarvestDialog(){if(!canManagePalestina())throw new Error('No tenés permiso para eliminar cosechas.');if(!state.editHarvest||!confirm(`¿Eliminar ${state.editHarvest.sala} · Ciclo ${state.editHarvest.ciclo}?`))return;const q=await db.from('cosechas').delete().eq('id',state.editHarvest.id);if(q.error)throw q.error;closeDialog('harvest-dialog');state.editHarvest=null;state.selectedHarvest=null;await refresh();state.view='harvests';render()}


function stockCycleItems(cycleId){return state.stockItems.filter(x=>String(x.ciclo_id)===String(cycleId))}
function stockCycleMovements(cycleId){return state.stockMovements.filter(x=>String(x.ciclo_id)===String(cycleId))}
function stockItemCurrent(item){
  const delta=state.stockMovements.filter(m=>m.afecta_stock&&String(m.existencia_id)===String(item.id)).reduce((sum,m)=>{
    const grams=Number(m.gramos)||0;
    return sum+(m.tipo==='entrada'?grams:m.tipo==='salida'?-grams:Number(m.ajuste_delta)||0);
  },0);
  return Math.round(((Number(item.stock_actual_base)||0)+delta)*100)/100;
}
function stockCycleCurrent(cycle){return stockCycleItems(cycle.id).reduce((sum,item)=>sum+stockItemCurrent(item),0)}
function stockMovementTitle(m){
  const item=state.stockItems.find(x=>String(x.id)===String(m.existencia_id));
  return m.nombre_historico||item?.nombre_historico||state.geneticas.find(g=>String(g.id)===String(m.genetica_id))?.nombre||'Sin identificar';
}
function stockMovementDate(m){if(m.fecha)return parse(m.fecha).toLocaleDateString('es-AR');return m.fecha_text||'Sin fecha'}

function stockSearchNormalize(value){
  return String(value??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
}
function stockSortValue(cell,type){
  const raw=cell?.dataset?.sortValue ?? cell?.textContent ?? '';
  if(type==='number'){
    if(cell?.dataset?.sortValue==='')return null;
    const cleaned=String(raw).replace(/[^0-9,.-]/g,'').replace(/\.(?=.*\.)/g,'').replace(',','.');
    const n=Number(cleaned);return Number.isFinite(n)?n:-Infinity;
  }
  if(type==='date'){
    const iso=cell?.dataset?.sortValue;
    if(iso){const t=Date.parse(iso);if(Number.isFinite(t))return t;}
    const m=String(raw).match(/(\d{1,2})\/(\d{1,2})\/(\d{2,4})/);
    if(m){let y=Number(m[3]);if(y<100)y+=2000;return new Date(y,Number(m[2])-1,Number(m[1])).getTime();}
    const t=Date.parse(raw);return Number.isFinite(t)?t:0;
  }
  return stockSearchNormalize(raw);
}
function bindStockTableTools(root=document){
  root.querySelectorAll('[data-stock-table-tools]').forEach(wrapper=>{
    const input=wrapper.querySelector('[data-stock-search]');
    const table=wrapper.querySelector('table');
    if(!table)return;
    const rows=()=>Array.from(table.tBodies?.[0]?.rows||[]).filter(r=>!r.dataset.emptyRow);
    const family=wrapper.querySelector('[data-family-filter]');
    const applyFilter=()=>{
      const q=stockSearchNormalize(input?.value||'');
      rows().forEach(row=>{row.hidden=Boolean(family?.value&&row.dataset.family!==family.value)||!!q&&!stockSearchNormalize(row.textContent).includes(q)});
    };
    family?.addEventListener('change',applyFilter);
    if(input)input.addEventListener('input',applyFilter);
    table.querySelectorAll('th[data-sort-type]').forEach((th,index)=>{
      th.classList.add('stock-sortable');
      th.setAttribute('role','button');
      th.tabIndex=0;
      const sort=()=>{
        const type=th.dataset.sortType||'text';
        const col=Number(th.dataset.sortIndex??index);
        const dir=th.dataset.sortDir==='asc'?'desc':'asc';
        table.querySelectorAll('th[data-sort-type]').forEach(h=>{h.dataset.sortDir='';h.classList.remove('sort-asc','sort-desc')});
        th.dataset.sortDir=dir;th.classList.add(dir==='asc'?'sort-asc':'sort-desc');
        const body=table.tBodies[0];
        rows().sort((a,b)=>{
          const av=stockSortValue(a.cells[col],type),bv=stockSortValue(b.cells[col],type);
          if(av===null||bv===null)return av===bv?0:av===null?1:-1;
          const cmp=(typeof av==='number'&&typeof bv==='number')?av-bv:String(av).localeCompare(String(bv),'es',{numeric:true,sensitivity:'base'});
          return dir==='asc'?cmp:-cmp;
        }).forEach(r=>body.appendChild(r));
        if(input)applyFilter();
      };
      th.addEventListener('click',sort);
      th.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();sort()}});
    });
  });
}
function stockTableToolbar(placeholder='Buscar por lote, genética, fecha, peso...'){
  return `<div class="stock-table-toolbar"><input type="search" class="text-input stock-table-search" data-stock-search placeholder="${escapeHtml(placeholder)}" autocomplete="off" spellcheck="false"></div>`;
}


function transferItems(transferId){
  return (state.stockTransferItems||[]).filter(x=>String(x.transferencia_id)===String(transferId));
}
function transferSentTotal(t){return transferItems(t.id).reduce((s,x)=>s+(Number(x.gramos_enviados)||0),0)}
function transferReceivedTotal(t){return transferItems(t.id).reduce((s,x)=>s+(Number(x.gramos_recibidos)||0),0)}
function transferDifferenceText(item){
  const sent=Number(item.gramos_enviados)||0,rec=Number(item.gramos_recibidos)||0,d=rec-sent;
  if(Math.abs(d)<0.005)return 'Sin diferencia';
  return d<0?`Faltan ${formatGrams(Math.abs(d))}`:`Sobran ${formatGrams(d)}`;
}

function transferDifferenceAmount(item){
  return (Number(item.gramos_recibidos)||0)-(Number(item.gramos_enviados)||0);
}
function transferDifferenceResolved(item){
  return !!item.diferencia_resolucion;
}
async function resolveTransferDifference(itemId, action){
  const item=(state.stockTransferItems||[]).find(i=>String(i.id)===String(itemId));
  if(!item)throw new Error('No se encontró la diferencia.');
  const d=transferDifferenceAmount(item);
  let label='';
  if(action==='recuperado_palestina') label=`¿Confirmar que ${formatGrams(Math.abs(d))} fueron recuperados en Palestina y devolverlos al stock disponible del lote?`;
  else if(action==='perdida') label=`¿Registrar ${formatGrams(Math.abs(d))} como pérdida definitiva del traslado? No se descontará stock otra vez porque ya salió de Palestina.`;
  else if(action==='excedente') label=`¿Registrar ${formatGrams(Math.abs(d))} como excedente recibido en Medrano?`;
  else throw new Error('Resolución inválida.');
  if(!confirm(label))return;
  const q=await db.rpc('resolver_diferencia_transferencia',{p_item_id:itemId,p_resolucion:action,p_observaciones:null});
  if(q.error)throw q.error;
  await refresh();
}
function isMedranoDestination(value){return stockSearchNormalize(value)==='medrano'}
function renderPalestinaTransfers(){
  const inTransit=(state.stockTransfers||[]).filter(t=>t.estado==='en_viaje');
  const differences=(state.stockTransfers||[]).filter(t=>{
    if(t.estado!=='recibido_con_diferencia')return false;
    return transferItems(t.id).some(i=>Math.abs(transferDifferenceAmount(i))>=0.005&&!transferDifferenceResolved(i));
  });
  if(!inTransit.length&&!differences.length)return '';
  const inTransitHtml=inTransit.length?`<section class="panel transfer-panel"><div class="stock-section-head"><div><h3>En viaje a Medrano</h3><p class="muted">Estas cantidades ya salieron del stock disponible de Palestina y todavía no ingresaron al stock de Medrano.</p></div><span class="transfer-badge en-viaje">${inTransit.length} envío${inTransit.length===1?'':'s'}</span></div><div class="transfer-list">${inTransit.map(t=>{const items=transferItems(t.id);return `<div class="transfer-card"><div class="transfer-card-head"><div><strong>${escapeHtml(t.sala_origen||'Palestina')} · Ciclo ${escapeHtml(String(t.ciclo_numero??'—'))}</strong><span>${t.fecha_envio?parse(t.fecha_envio).toLocaleDateString('es-AR'):'—'} · ${formatGrams(transferSentTotal(t))}</span></div><span class="transfer-badge en-viaje">En viaje</span></div><div class="transfer-items-mini">${items.map(i=>`<span><strong>${escapeHtml(i.numero_lote||'—')}</strong> · ${escapeHtml(i.nombre_historico||'Sin genética')} · ${formatGrams(i.gramos_enviados)}</span>`).join('')}</div></div>`}).join('')}</div></section>`:'';
  const diffHtml=differences.length?`<section class="panel transfer-panel transfer-alert"><div class="stock-section-head"><div><h3>⚠ Diferencias de recepción en Medrano</h3><p class="muted">Revisá cada diferencia y cerrala indicando qué ocurrió con ese stock.</p></div><span class="transfer-badge diferencia">${differences.length} alerta${differences.length===1?'':'s'}</span></div><div class="transfer-list">${differences.map(t=>{
    const items=transferItems(t.id).filter(i=>Math.abs(transferDifferenceAmount(i))>=0.005&&!transferDifferenceResolved(i));
    return `<div class="transfer-card"><div class="transfer-card-head"><div><strong>${escapeHtml(t.sala_origen||'Palestina')} · Ciclo ${escapeHtml(String(t.ciclo_numero??'—'))}</strong><span>Recibido ${t.fecha_recepcion?fechaComprobante(t.fecha_recepcion):'—'}</span></div><span class="transfer-badge diferencia">Con diferencia</span></div><div class="transfer-diff-grid">${items.map(i=>{
      const d=transferDifferenceAmount(i);
      const actions=d<0
        ? `<details class="transfer-resolve-menu"><summary class="secondary compact-button">Resolver</summary><div class="transfer-resolve-options"><button type="button" class="secondary compact-button" data-resolve-transfer-item="${i.id}" data-resolution="recuperado_palestina">Recuperado</button><button type="button" class="danger compact-button" data-resolve-transfer-item="${i.id}" data-resolution="perdida">Registrar pérdida</button></div></details>`
        : `<button type="button" class="secondary compact-button" data-resolve-transfer-item="${i.id}" data-resolution="excedente">Registrar excedente</button>`;
      return `<div><strong>${escapeHtml(i.numero_lote||'—')} · ${escapeHtml(i.nombre_historico||'')}</strong><span>Enviado: ${formatGrams(i.gramos_enviados)} · Recibido: ${formatGrams(i.gramos_recibidos)}</span><b>${escapeHtml(transferDifferenceText(i))}</b>${canEditTasks()?actions:''}</div>`;
    }).join('')}</div></div>`;
  }).join('')}</div></section>`:'';
  return inTransitHtml+diffHtml;
}


function stockMovementDayKey(m){
  if(m?.fecha)return String(m.fecha).slice(0,10);
  if(m?.created_at)return String(m.created_at).slice(0,10);
  return 'sin-fecha';
}
function stockMovementDayLabel(key){
  if(!key||key==='sin-fecha')return 'Sin fecha';
  try{return parse(key).toLocaleDateString('es-AR',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}catch(_){return key}
}
function groupStockMovementsByDay(movements){
  const map=new Map();
  (movements||[]).forEach(m=>{
    const key=stockMovementDayKey(m);
    if(!map.has(key))map.set(key,[]);
    map.get(key).push(m);
  });
  return [...map.entries()].sort((a,b)=>String(b[0]).localeCompare(String(a[0])));
}
function renderPalestinaMovementDays(movements){
  const groups=groupStockMovementsByDay(movements);
  if(!groups.length)return '<div class="stock-day-empty">No hay movimientos registrados.</div>';
  return `<div class="stock-day-list">${groups.map(([day,rows])=>{
    const total=rows.reduce((sum,m)=>sum+(Number(m.gramos)||0),0);
    return `<details class="stock-day-group"><summary><div><strong>${escapeHtml(stockMovementDayLabel(day))}</strong><span>${rows.length} movimiento${rows.length===1?'':'s'}</span></div><div class="stock-day-total"><span>Total movido</span><strong>${formatGrams(total)}</strong></div></summary><div class="stock-day-detail"><div class="stock-table-wrap"><table class="stock-table movements"><thead><tr><th>Número de lote</th><th>Genética / detalle</th><th>Tipo</th><th>Destino / origen</th><th>Gramos</th></tr></thead><tbody>${rows.map(m=>{const item=state.stockItems.find(x=>String(x.id)===String(m.existencia_id));const lote=m.numero_lote||item?.numero_lote||'—';return `<tr><td><strong>${escapeHtml(lote)}</strong></td><td>${escapeHtml(stockMovementTitle(m))}</td><td><span class="stock-movement-type ${escapeHtml(m.tipo||'')}">${escapeHtml(m.tipo||'—')}</span></td><td>${escapeHtml(m.destino||'—')}</td><td><strong>${formatGrams(m.gramos)}</strong></td></tr>`}).join('')}</tbody></table></div></div></details>`;
  }).join('')}</div>`;
}
function medranoCompletedTransferRows(){
  return (state.stockTransfers||[]).filter(t=>t.estado==='recibido'||t.estado==='recibido_con_diferencia');
}
function medranoTransferDayKey(t){
  return String(t.fecha_recepcion||t.fecha_envio||t.created_at||'').slice(0,10)||'sin-fecha';
}
function renderMedranoMovementDays(){
  const transfers=medranoCompletedTransferRows();
  const map=new Map();
  transfers.forEach(t=>{const key=medranoTransferDayKey(t);if(!map.has(key))map.set(key,[]);map.get(key).push(t)});
  const groups=[...map.entries()].sort((a,b)=>String(b[0]).localeCompare(String(a[0])));
  if(!groups.length)return '<div class="stock-day-empty">Todavía no hay movimientos recibidos desde Palestina.</div>';
  return `<div class="stock-day-list">${groups.map(([day,trs])=>{
    const detail=trs.flatMap(t=>transferItems(t.id).map(i=>({t,i})));
    const total=detail.reduce((sum,x)=>sum+(Number(x.i.gramos_recibidos ?? x.i.gramos_enviados)||0),0);
    return `<details class="stock-day-group"><summary><div><strong>${escapeHtml(stockMovementDayLabel(day))}</strong><span>${trs.length} traslado${trs.length===1?'':'s'} · ${detail.length} lote${detail.length===1?'':'s'}</span></div><div class="stock-day-total"><span>Total transportado</span><strong>${formatGrams(total)}</strong></div></summary><div class="stock-day-detail"><div class="stock-table-wrap"><table class="stock-table"><thead><tr><th>Sala</th><th>Ciclo</th><th>Lote</th><th>Genética</th><th>Enviado</th><th>Recibido</th></tr></thead><tbody>${detail.map(({t,i})=>`<tr><td>${escapeHtml(t.sala_origen||i.sala_origen||'Palestina')}</td><td>${escapeHtml(String(t.ciclo_numero??i.ciclo_numero??'—'))}</td><td><strong>${escapeHtml(i.numero_lote||'—')}</strong></td><td>${escapeHtml(i.nombre_historico||'—')}</td><td>${formatGrams(i.gramos_enviados)}</td><td><strong>${formatGrams(i.gramos_recibidos ?? i.gramos_enviados)}</strong></td></tr>`).join('')}</tbody></table></div></div></details>`;
  }).join('')}</div>`;
}

function renderStock(){
  syncAppNavigationHistory();
  $('screen-title').textContent='Stock Palestina';
  const canManage=canManagePalestina();
  const rooms=['Flora 1','Flora 2','Flora 3'];
  const total=state.stockCycles.reduce((sum,c)=>sum+stockCycleCurrent(c),0);
  const available=[];
  state.stockCycles.forEach(c=>stockCycleItems(c.id).forEach(item=>{
    const current=stockItemCurrent(item);
    if(current>0)available.push({cycle:c,item,current});
  }));
  available.sort((a,b)=>b.current-a.current);

  if(!state.stockRoom){
    app.innerHTML=`<section class="panel stock-page-head"><div><h2>Stock Palestina</h2><p class="muted">Stock disponible actualmente en el edificio Palestina.</p></div>${canManage?'<button id="stock-add-movement" class="primary compact-button">+ Registrar movimiento</button>':''}</section>
    ${renderPalestinaTransfers()}
    <section class="stock-room-selector">${rooms.map(room=>{const cycles=state.stockCycles.filter(c=>c.sala===room);const roomTotal=cycles.reduce((s,c)=>s+stockCycleCurrent(c),0);return `<button class="panel stock-room-button" data-stock-room="${room}"><span>${room}</span><strong>${formatGrams(roomTotal)}</strong><small>${cycles.length} ciclos</small></button>`}).join('')}</section>
    <button id="stock-current-toggle" class="panel stock-current-summary stock-current-toggle" type="button" aria-expanded="${state.stockOverviewExpanded?'true':'false'}" aria-controls="stock-current-detail"><span>Stock actual disponible</span><strong>${formatGrams(total)}</strong><small>${available.length} partida${available.length===1?'':'s'} con saldo · ${state.stockOverviewExpanded?'Ocultar detalle':'Ver detalle'}</small><span class="stock-toggle-icon" aria-hidden="true">${state.stockOverviewExpanded?'▲':'▼'}</span></button>
    <section id="stock-current-detail" class="panel stock-overview-panel ${state.stockOverviewExpanded?'':'stock-overview-collapsed'}" data-stock-table-tools>${stockTableToolbar('Buscar por lote, genética, fecha, tamaño o peso...')}<div class="stock-table-wrap"><table class="stock-table"><thead><tr><th data-sort-type="text">Lote</th><th data-sort-type="text">Genética</th><th data-sort-type="date">Fecha</th><th data-sort-type="number">Stock inicial</th><th data-sort-type="number">Stock actual</th><th data-sort-type="text">Tamaño</th></tr></thead><tbody>${available.length?available.map(x=>`<tr><td><strong>${escapeHtml(x.item.numero_lote||'—')}</strong></td><td>${escapeHtml(x.item.nombre_historico)}</td><td data-sort-value="${escapeHtml(stockLotDateValue(x.item))}">${stockLotDateHtml(x.item)}</td><td data-sort-value="${Number(x.item.stock_inicial)||0}">${formatGrams(Number(x.item.stock_inicial)||0)}</td><td data-sort-value="${Number(x.current)||0}"><strong>${formatGrams(x.current)}</strong></td><td>${stockLotSizeHtml('palestina',x.item.id,x.item.tamano,canManage)}</td></tr>`).join(''):'<tr data-empty-row="1"><td colspan="6">No hay stock disponible cargado.</td></tr>'}</tbody></table></div></section>`;
    bindStockTableTools(app);
    bindStockLotSizes(app);
    app.querySelectorAll('[data-resolve-transfer-item]').forEach(b=>b.onclick=()=>resolveTransferDifference(b.dataset.resolveTransferItem,b.dataset.resolution));
    $('stock-current-toggle').onclick=()=>{state.stockOverviewExpanded=!state.stockOverviewExpanded;renderStock()};
    app.querySelectorAll('[data-stock-room]').forEach(b=>b.onclick=()=>{state.stockRoom=b.dataset.stockRoom;state.stockCycle=null;renderStock()});
    if(canManage)$('stock-add-movement').onclick=()=>openStockMovement();
    return;
  }

  const cycles=state.stockCycles.filter(c=>c.sala===state.stockRoom).sort((a,b)=>Number(b.ciclo)-Number(a.ciclo));
  const selected=cycles.find(c=>String(c.id)===String(state.stockCycle))||null;
  if(!selected){
    const roomTotal=cycles.reduce((sum,c)=>sum+stockCycleCurrent(c),0);
    app.innerHTML=`<section class="panel stock-page-head"><div><button id="stock-back-home" class="secondary compact-button">← Stock general</button><h2>${escapeHtml(state.stockRoom)}</h2><p class="muted">Stock disponible y ciclos de cosecha de esta sala.</p></div>${canManage?'<button id="stock-add-movement" class="primary compact-button">+ Registrar movimiento</button>':''}</section>
    <section class="stock-kpis stock-room-kpis"><div class="panel"><span>Stock actual</span><strong>${formatGrams(roomTotal)}</strong></div><div class="panel"><span>Ciclos</span><strong>${cycles.length}</strong></div></section>
    <section class="panel stock-detail-panel stock-room-cycles" data-stock-table-tools><h3>Ciclos de cosecha</h3>${stockTableToolbar('Buscar por ciclo, stock o cantidad de genéticas...')}<div class="stock-table-wrap"><table class="stock-table stock-cycle-list-table"><thead><tr><th data-sort-type="number">Ciclo</th><th data-sort-type="number">Stock inicial</th><th data-sort-type="number">Stock actual</th><th data-sort-type="number">Genéticas</th><th></th></tr></thead><tbody>${cycles.length?cycles.map(c=>`<tr data-stock-cycle-row="${c.id}"><td data-sort-value="${Number(c.ciclo)||0}"><strong>Ciclo ${c.ciclo}</strong></td><td data-sort-value="${Number(c.stock_inicial)||0}">${formatGrams(Number(c.stock_inicial)||0)}</td><td data-sort-value="${stockCycleCurrent(c)}"><strong>${formatGrams(stockCycleCurrent(c))}</strong></td><td data-sort-value="${stockCycleItems(c.id).length}">${stockCycleItems(c.id).length}</td><td><button type="button" class="secondary compact-button stock-cycle-open" data-stock-cycle="${c.id}">Ver</button></td></tr>`).join(''):'<tr data-empty-row="1"><td colspan="5">No hay ciclos cargados para esta sala.</td></tr>'}</tbody></table></div></section>`;
    bindStockTableTools(app);
    $('stock-back-home').onclick=()=>{state.stockRoom=null;state.stockCycle=null;renderStock()};
    app.querySelectorAll('[data-stock-cycle]').forEach(b=>b.onclick=()=>{state.stockCycle=b.dataset.stockCycle;renderStock()});
    app.querySelectorAll('[data-stock-cycle-row]').forEach(row=>row.onclick=e=>{if(e.target.closest('button'))return;state.stockCycle=row.dataset.stockCycleRow;renderStock()});
    if(canManage)$('stock-add-movement').onclick=()=>openStockMovement();
    return;
  }

  const canDeleteStockCycle=canManagePalestina();
  app.innerHTML=`<section class="panel stock-page-head"><div><button id="stock-back-room" class="secondary compact-button">← ${escapeHtml(state.stockRoom)}</button><h2>${escapeHtml(state.stockRoom)} · Ciclo ${selected.ciclo}</h2><p class="muted">Detalle de stock y movimientos del ciclo.</p></div><div class="stock-section-actions">${canDeleteStockCycle?'<button id="stock-delete-cycle" class="danger compact-button" type="button">Eliminar registro de stock</button>':''}${canManage?'<button id="stock-add-movement" class="primary compact-button">+ Registrar movimiento</button>':''}</div></section>
  ${renderStockCycleDetail(selected,canManage)}`;
  bindStockTableTools(app);
  bindStockLotSizes(app);
  app.querySelectorAll('[data-stock-correct-item]').forEach(button=>button.onclick=()=>correctPalestinaStockItem(button.dataset.stockCorrectItem));
  app.querySelectorAll('[data-stock-delete-item]').forEach(button=>button.onclick=()=>deletePalestinaStockItem(button.dataset.stockDeleteItem));
  $('stock-back-room').onclick=()=>{state.stockCycle=null;renderStock()};
  if(canDeleteStockCycle)$('stock-delete-cycle').onclick=()=>deletePalestinaStockCycle(selected);
  if(canManage){
    $('stock-add-movement').onclick=()=>openStockMovement(selected.id);
    const addCycle=app.querySelector('[data-stock-add-cycle]');
    if(addCycle)addCycle.onclick=()=>openStockMovement(addCycle.dataset.stockAddCycle);
  }
}
async function deletePalestinaStockCycle(cycle){
  if(!canManagePalestina())return;
  const label=`${cycle.sala} · Ciclo ${cycle.ciclo}`;
  if(!confirm(`¿Eliminar el registro de stock de ${label}?\n\nLa cosecha no se elimina. Se quitarán los ingresos automáticos, pero la acción seguirá bloqueada si hubo salidas o movimientos operativos.`))return;
  const button=$('stock-delete-cycle');
  button.disabled=true;
  button.textContent='Eliminando…';
  try{
    const result=await db.rpc('eliminar_registro_stock_palestina',{p_ciclo_id:cycle.id});
    if(result.error)throw result.error;
    state.stockCycle=null;
    await refresh();
    state.view='stock';
    state.stockRoom=cycle.sala;
    render();
  }catch(e){
    console.error(e);
    alert(e.message||'No se pudo eliminar el registro de stock.');
    button.disabled=false;
    button.textContent='Eliminar registro de stock';
  }
}
function stockCorrectionNumber(raw){
  if(raw===null)return null;
  const normalized=String(raw).trim().replace(/\s/g,'').replace(',','.');
  if(normalized===''||!Number.isFinite(Number(normalized))||Number(normalized)<0)return NaN;
  return Number(normalized);
}
async function correctPalestinaStockItem(itemId){
  if(!canManagePalestina())return;
  const item=state.stockItems.find(row=>String(row.id)===String(itemId));
  if(!item)return;
  const current=stockItemCurrent(item);
  const initialRaw=prompt(`Corregir ${item.nombre_historico}\n\nStock inicial en gramos:`,String(Number(item.stock_inicial)||0));
  const initial=stockCorrectionNumber(initialRaw);
  if(initial===null)return;
  if(Number.isNaN(initial)){alert('Ingresá un stock inicial válido, igual o mayor a cero.');return}
  const currentRaw=prompt(`Corregir ${item.nombre_historico}\n\nStock actual en gramos:`,String(current));
  const actual=stockCorrectionNumber(currentRaw);
  if(actual===null)return;
  if(Number.isNaN(actual)){alert('Ingresá un stock actual válido, igual o mayor a cero.');return}
  const reason=prompt('Motivo de la corrección:','Corrección de carga de cosecha')?.trim();
  if(!reason){alert('Indicá el motivo para que la corrección quede auditada.');return}
  try{
    const result=await db.rpc('corregir_existencia_stock_palestina',{p_existencia_id:item.id,p_stock_inicial:initial,p_stock_actual:actual,p_motivo:reason});
    if(result.error)throw result.error;
    await refresh();
    state.view='stock';state.stockRoom=state.stockRoom||null;state.stockCycle=item.ciclo_id;render();
  }catch(e){console.error(e);alert(e.message||'No se pudieron corregir las cantidades.')}
}
async function deletePalestinaStockItem(itemId){
  if(!canManagePalestina())return;
  const item=state.stockItems.find(row=>String(row.id)===String(itemId));
  if(!item)return;
  if(!confirm(`¿Eliminar únicamente ${item.nombre_historico} · lote ${item.numero_lote||'—'}?\n\nSe quitará esta genética y su ingreso automático. La cosecha original no se elimina.`))return;
  const reason=prompt('Motivo de la eliminación:','Genética duplicada por error de carga')?.trim();
  if(!reason){alert('Indicá el motivo para que la eliminación quede auditada.');return}
  try{
    const result=await db.rpc('eliminar_existencia_stock_palestina',{p_existencia_id:item.id,p_motivo:reason});
    if(result.error)throw result.error;
    await refresh();
    state.view='stock';state.stockCycle=item.ciclo_id;render();
  }catch(e){console.error(e);alert(e.message||'No se pudo eliminar la genética del stock.')}
}
function renderStockCycleDetail(cycle,canManage){
  const items=stockCycleItems(cycle.id);
  const movements=stockCycleMovements(cycle.id);
  const canCorrect=canManagePalestina();
  return `<section class="stock-kpis"><div class="panel"><span>Stock inicial</span><strong>${formatGrams(cycle.stock_inicial)}</strong></div><div class="panel"><span>Stock actual</span><strong>${formatGrams(stockCycleCurrent(cycle))}</strong></div><div class="panel"><span>Genéticas</span><strong>${items.length}</strong></div><div class="panel"><span>Movimientos</span><strong>${movements.length}</strong></div></section>
  <section class="panel stock-detail-panel" data-stock-table-tools><h3>Stock por genética</h3>${stockTableToolbar('Buscar por lote, genética, fecha, tamaño o peso...')}<div class="stock-table-wrap"><table class="stock-table"><thead><tr><th data-sort-type="text">Lote</th><th data-sort-type="text">Genética</th><th data-sort-type="date">Fecha</th><th data-sort-type="number">Stock inicial</th><th data-sort-type="number">Stock actual</th><th data-sort-type="text">Tamaño</th>${canCorrect?'<th>Acciones</th>':''}</tr></thead><tbody>${items.length?items.map(item=>`<tr><td><strong>${escapeHtml(item.numero_lote||'—')}</strong></td><td>${escapeHtml(item.nombre_historico)}</td><td data-sort-value="${escapeHtml(stockLotDateValue(item))}">${stockLotDateHtml(item)}</td><td data-sort-value="${Number(item.stock_inicial)||0}">${formatGrams(Number(item.stock_inicial)||0)}</td><td data-sort-value="${stockItemCurrent(item)}"><strong>${formatGrams(stockItemCurrent(item))}</strong></td><td>${stockLotSizeHtml('palestina',item.id,item.tamano,canManage)}</td>${canCorrect?`<td><div class="stock-section-actions"><button type="button" class="secondary compact-button" data-stock-correct-item="${item.id}">Corregir</button><button type="button" class="danger compact-button" data-stock-delete-item="${item.id}">Eliminar</button></div></td>`:''}</tr>`).join(''):`<tr data-empty-row="1"><td colspan="${canCorrect?7:6}">Sin detalle cargado.</td></tr>`}</tbody></table></div></section>
  <section class="panel stock-detail-panel"><div class="stock-section-head"><div><h3>Registro de movimientos</h3><p class="muted">Agrupado por día. Abrí una fecha para ver el detalle completo.</p></div>${canManage?`<button class="primary compact-button" data-stock-add-cycle="${cycle.id}">+ Movimiento</button>`:''}</div>${renderPalestinaMovementDays(movements)}</section>`;
}

let stockTransferForm=null;
function transferPrefix(){return 'rainbows.traspaso.v97.'+state.session.user.id+':'}
function pendingStockTransfer(prefix){
  for(let i=0;i<localStorage.length;i++){
    const key=localStorage.key(i);
    if(key?.startsWith(prefix)){
      const saved=JSON.parse(localStorage.getItem(key));
      if(saved)return saved;
    }
  }
  return null;
}
function displayStockTransferAttempt(attempt){
  $('stock-movement-fields').hidden=Boolean(attempt);
  const info=$('stock-transfer-pending');
  info.hidden=!attempt;
  if(attempt)info.textContent='Envío a Medrano pendiente de confirmación · '+attempt.p_fecha+' · '+attempt.p_items.map(item=>{
    const stock=state.stockItems.find(row=>row.id===item.existencia_id);
    return (stock?.numero_lote||stock?.nombre_historico||item.existencia_id)+' ('+formatGrams(item.gramos)+')';
  }).join(', ')+'. Reintentá para confirmar este mismo envío.';
  $('save-stock-movement').textContent=attempt?'Reintentar envío':'Guardar movimientos';
}
async function submitStockTransfer(form){
  const attempt=form.attempt;
  if(form.prefix!==transferPrefix())throw new Error('Cambió el usuario. Volvé a abrir el formulario.');
  const key=form.prefix+attempt.p_solicitud;
  // Un reintento usa los datos enviados, incluso si el saldo visible ya cambió.
  const result=await db.rpc('crear_transferencia_medrano_v95',attempt);
  if(result.error){
    if(/^[0-9A-Z]{5}$/.test(result.error.code||'')&&!/^(08|57)/.test(result.error.code)){
      localStorage.removeItem(key);
      form.attempt=null;
      if(form===stockTransferForm)displayStockTransferAttempt(null);
    }
    throw result.error;
  }
  if(!result.data)throw new Error('No se pudo confirmar el envío. Tocá Reintentar envío.');
  localStorage.removeItem(key);
}
function openStockMovement(preselectedCycleId=null){
  if(!canManagePalestina())return;
  try{
    const prefix=transferPrefix(),attempt=pendingStockTransfer(prefix);
    stockTransferForm={prefix,attempt,id:attempt?.p_solicitud||crypto.randomUUID()};
  }catch{alert('No se pudo leer el almacenamiento de envíos. Revisalo antes de continuar.');return}
  const cycles=state.stockCycles.filter(c=>!state.stockRoom||c.sala===state.stockRoom).sort((a,b)=>a.sala.localeCompare(b.sala)||Number(b.ciclo)-Number(a.ciclo));
  const cycleId=preselectedCycleId||state.stockCycle||cycles[0]?.id||'';
  $('stock-movement-cycle').innerHTML=cycles.map(c=>`<option value="${c.id}" ${String(c.id)===String(cycleId)?'selected':''}>${escapeHtml(c.sala)} · Ciclo ${c.ciclo}</option>`).join('');
  $('stock-movement-date').value=ymd(today());
  $('stock-movement-type').value='salida';
  $('stock-movement-destination').value='Medrano';
  $('stock-movement-notes').value='';
  if($('stock-movement-search'))$('stock-movement-search').value='';
  updateStockMovementItems();
  displayStockTransferAttempt(stockTransferForm.attempt);
  $('stock-movement-dialog').showModal();
  return !stockTransferForm.attempt;
}
function stockMovementSelectableItems(){
  const cycleId=$('stock-movement-cycle').value;
  return [...stockCycleItems(cycleId)].sort((a,b)=>String(a.nombre_historico||'').localeCompare(String(b.nombre_historico||''),'es',{sensitivity:'base'}));
}

function normalizeStockSearch(value=''){
  return String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
}
function filterStockMovementGenetics(){
  const input=$('stock-movement-search');
  const q=normalizeStockSearch(input?.value||'');
  const rows=[...$('stock-movement-items').querySelectorAll('[data-stock-movement-row]')];
  rows.forEach(row=>{
    const name=normalizeStockSearch(row.querySelector('.stock-movement-item-name strong')?.textContent||'');
    row.hidden=!!q&&!name.includes(q);
  });
  const visible=rows.filter(r=>!r.hidden).length;
  const count=$('stock-movement-search-count');
  if(count)count.textContent=q?`${visible} genética${visible===1?'':'s'} encontrada${visible===1?'':'s'}`:'';
}

function updateStockMovementItems(){
  const type=$('stock-movement-type').value;
  const items=stockMovementSelectableItems();
  const container=$('stock-movement-items');
  container.innerHTML=items.length?items.map(item=>{
    const current=stockItemCurrent(item);
    const disabled=type==='salida'&&current<=0;
    return `<div class="stock-movement-item-row ${disabled?'disabled':''}" data-stock-movement-row data-item-id="${item.id}" data-current="${current}">
      <input class="stock-movement-check" type="checkbox" aria-label="Seleccionar ${escapeHtml(item.nombre_historico)}" ${disabled?'disabled':''}>
      <div class="stock-movement-item-name"><strong>${escapeHtml(item.nombre_historico)}</strong><span>${type==='salida'?`Disponible: ${formatGrams(current)}`:`Stock actual: ${formatGrams(current)}`}</span></div>
      <label class="stock-movement-grams-label">Cantidad (g)<input class="text-input stock-movement-item-grams" type="number" min="0.01" step="0.01" inputmode="decimal" placeholder="0" disabled></label>
    </div>`;
  }).join(''):'<p class="muted">Este ciclo no tiene genéticas cargadas.</p>';
  filterStockMovementGenetics();
  container.querySelectorAll('[data-stock-movement-row]').forEach(row=>{
    const check=row.querySelector('.stock-movement-check');
    const grams=row.querySelector('.stock-movement-item-grams');
    check.onchange=()=>{
      grams.disabled=!check.checked;
      if(check.checked){setTimeout(()=>grams.focus(),0)}else grams.value='';
      updateStockMovementSummary();
    };
    grams.oninput=updateStockMovementSummary;
  });
  $('stock-use-all').hidden=type!=='salida';
  updateStockMovementSummary();
}
function selectAllStockMovementItems(){
  $('stock-movement-items').querySelectorAll('[data-stock-movement-row]').forEach(row=>{
    const check=row.querySelector('.stock-movement-check');
    const grams=row.querySelector('.stock-movement-item-grams');
    if(check.disabled)return;
    check.checked=true;
    grams.disabled=false;
  });
  updateStockMovementSummary();
}
function clearStockMovementItems(){
  $('stock-movement-items').querySelectorAll('[data-stock-movement-row]').forEach(row=>{
    const check=row.querySelector('.stock-movement-check');
    const grams=row.querySelector('.stock-movement-item-grams');
    check.checked=false;
    grams.value='';
    grams.disabled=true;
  });
  updateStockMovementSummary();
}
function useAllAvailableStock(){
  if($('stock-movement-type').value!=='salida')return;
  $('stock-movement-items').querySelectorAll('[data-stock-movement-row]').forEach(row=>{
    const current=Number(row.dataset.current)||0;
    const check=row.querySelector('.stock-movement-check');
    const grams=row.querySelector('.stock-movement-item-grams');
    if(check.disabled||current<=0)return;
    check.checked=true;
    grams.disabled=false;
    grams.value=String(Math.round(current*100)/100);
  });
  updateStockMovementSummary();
}
function selectedStockMovementRows(){
  return [...$('stock-movement-items').querySelectorAll('[data-stock-movement-row]')].filter(row=>row.querySelector('.stock-movement-check')?.checked);
}
function updateStockMovementSummary(){
  const rows=selectedStockMovementRows();
  const total=rows.reduce((sum,row)=>{
    const grams=Number(row.querySelector('.stock-movement-item-grams')?.value);
    return sum+(Number.isFinite(grams)&&grams>0?grams:0);
  },0);
  const summary=$('stock-movement-summary');
  if(!rows.length){summary.textContent='Ninguna genética seleccionada.';return}
  summary.textContent=`${rows.length} genética${rows.length===1?'':'s'} seleccionada${rows.length===1?'':'s'} · Total cargado: ${formatGrams(total)}`;
}
async function saveStockMovement(){
  if(!canManagePalestina())throw new Error('No tenés permiso para registrar movimientos de Stock Palestina.');
  const form=stockTransferForm;
  if(!form||form.prefix!==transferPrefix())throw new Error('Volvé a abrir el movimiento con tu usuario.');
  if(form.attempt){
    await submitStockTransfer(form);
    if(form===stockTransferForm){closeDialog('stock-movement-dialog');await refresh()}
    return;
  }
  const cycleId=$('stock-movement-cycle').value;
  const type=$('stock-movement-type').value;
  const rows=selectedStockMovementRows();
  if(!cycleId)throw new Error('Seleccioná la sala y el ciclo.');
  if(!rows.length)throw new Error('Seleccioná al menos una genética.');
  const date=$('stock-movement-date').value||ymd(today());
  const destination=$('stock-movement-destination').value.trim()||null;
  const notes=$('stock-movement-notes').value.trim()||null;
  const payloads=[];
  let total=0;
  for(const row of rows){
    const itemId=row.dataset.itemId;
    const item=state.stockItems.find(x=>String(x.id)===String(itemId));
    const grams=Number(row.querySelector('.stock-movement-item-grams')?.value);
    if(!item)throw new Error('No se encontró una de las genéticas seleccionadas.');
    if(!Number.isFinite(grams)||grams<=0)throw new Error(`Ingresá una cantidad válida para ${item.nombre_historico}.`);
    const available=stockItemCurrent(item);
    if(type==='salida'&&grams>available+0.0001)throw new Error(`La salida de ${item.nombre_historico} supera su stock disponible (${formatGrams(available)}).`);
    total+=grams;
    payloads.push({ciclo_id:cycleId,existencia_id:itemId,genetica_id:item.genetica_id||null,nombre_historico:item.nombre_historico||null,numero_lote:item.numero_lote||null,fecha:date,fecha_text:null,tipo:type,destino:destination,gramos:grams,observaciones:notes,afecta_stock:true,origen:'app'});
  }
  const cycle=state.stockCycles.find(c=>String(c.id)===String(cycleId));
  const typeLabel=type==='salida'?'salida':'entrada';
  const destinationLabel=destination?`\nDestino / origen: ${destination}`:'';
  const ok=confirm(`Se registrarán ${payloads.length} ${typeLabel}${payloads.length===1?'':'s'} por un total de ${formatGrams(total)}.\n${cycle?`${cycle.sala} · Ciclo ${cycle.ciclo}`:'Stock'}${destinationLabel}\n\n¿Confirmar movimientos?`);
  if(!ok)return;
  if(type==='salida'&&isMedranoDestination(destination)){
    const missingLot=payloads.find(p=>!String(p.numero_lote||'').trim());
    if(missingLot)throw new Error(`No se puede enviar ${missingLot.nombre_historico||'una genética'} a Medrano porque no tiene número de lote.`);
    const rpcItems=payloads.map(p=>({existencia_id:p.existencia_id,gramos:p.gramos}));
    const attempt={p_solicitud:form.id,p_ciclo_id:cycleId,p_fecha:date,p_observaciones:notes,p_items:rpcItems};
    localStorage.setItem(form.prefix+form.id,JSON.stringify(attempt));
    form.attempt=attempt;
    displayStockTransferAttempt(attempt);
    await submitStockTransfer(form);
    if(form!==stockTransferForm)return;
  }else{
    const q=await db.from('stock_movimientos').insert(payloads);
    if(q.error)throw q.error;
  }
  closeDialog('stock-movement-dialog');
  state.stockRoom=cycle?.sala||state.stockRoom;
  state.stockCycle=cycleId;
  await refresh();
}

function renderHistory(){
  $('screen-title').textContent='Historial';
  if(state.day){
    renderDay(state.day);
    return;
  }
  const end=add(today(),-1);
  const days=Array.from({length:60},(_,i)=>add(end,-i));
  app.innerHTML=`<section class="panel history-intro"><h3>Últimos 60 días</h3><p class="muted">Seleccioná una fecha para ver las tareas, responsables y estado de cada sala.</p></section><div class="history-list">${days.map(d=>{const ts=tasks(d),completed=ts.filter(done).length,generalCompleted=generalTasksForDate(d).length;return`<button class="history-day" data-history-date="${ymd(d)}"><div><strong>${nice(d)}</strong><div class="history-room-status">${rules.filter(r=>r.type==='flora').map(r=>`${r.name.replace('Flora ','F')}: C${cycleNumber(r,d)} · ${cycle(r,d).label}`).join(' · ')}</div>${generalCompleted?`<div class="history-room-status">${generalCompleted} tarea${generalCompleted===1?'':'s'} general${generalCompleted===1?'':'es'} realizada${generalCompleted===1?'':'s'}</div>`:''}</div>${taskCounter(completed,ts.length)}</button>`}).join('')}</div>`;
  app.querySelectorAll('[data-history-date]').forEach(button=>button.onclick=()=>{
    state.day=parse(button.dataset.historyDate);
    render();
  });
}


const BACKUP_FUNCTION='rainbows-backups';
function backupDate(value){
  if(!value)return'—';
  return new Date(value).toLocaleString('es-AR',{dateStyle:'short',timeStyle:'short',hourCycle:'h23',timeZone:'America/Argentina/Buenos_Aires'});
}
function backupSize(bytes){
  const n=Number(bytes||0);
  if(n<1024)return`${n} B`;
  if(n<1024*1024)return`${(n/1024).toFixed(1)} KB`;
  return`${(n/1024/1024).toFixed(1)} MB`;
}
async function backupApi(action,payload={}){
  const {data,error}=await db.functions.invoke(BACKUP_FUNCTION,{body:{action,...payload}});
  if(error){
    let message=error.message||'No se pudo conectar con el sistema de backups.';
    try{
      const body=await error.context?.json?.();
      if(body?.error)message=body.error;
    }catch(_){/* respuesta no JSON */}
    throw new Error(message);
  }
  if(data?.error)throw new Error(data.error);
  return data||{};
}
function setBackupStatus(message,kind=''){
  const el=$('backup-status');
  if(!el)return;
  el.textContent=message;
  el.className=`backup-status ${kind}`.trim();
}
function selectedBackupId(){
  return $('backup-select')?.value||state.backups[0]?.id||'';
}
async function loadBackups(){
  if(currentRole()!=='administrador'||state.backupLoading)return;
  state.backupLoading=true;
  setBackupStatus('Consultando copias guardadas…');
  try{
    const data=await backupApi('list');
    state.backups=data.backups||[];
    state.backupRuns=data.runs||[];
    const select=$('backup-select');
    if(select){
      select.innerHTML=state.backups.length
        ?state.backups.map(b=>`<option value="${escapeHtml(b.id)}">${escapeHtml(backupDate(b.created_at))} · ${escapeHtml(backupSize(b.size_in_bytes))}</option>`).join('')
        :'<option value="">Todavía no hay backups disponibles</option>';
      select.disabled=!state.backups.length;
    }
    const latest=state.backups[0];
    const running=state.backupRuns.find(r=>['queued','in_progress','waiting','pending','requested'].includes(r.status));
    if(running)setBackupStatus(`Proceso en curso: ${running.name||'backup'} (${running.status}).`,'working');
    else if(latest)setBackupStatus(`Último backup: ${backupDate(latest.created_at)} · vence ${backupDate(latest.expires_at)}.`,'ok');
    else setBackupStatus('No hay copias todavía. Podés crear la primera ahora.');
    const download=$('download-backup'),restore=$('restore-backup');
    if(download)download.disabled=!latest;
    if(restore)restore.disabled=!latest;
  }catch(error){
    console.error(error);
    setBackupStatus(error.message,'error');
  }finally{
    state.backupLoading=false;
  }
}
async function createManualBackup(){
  if(!confirm('¿Crear ahora una copia completa de Rainbows?'))return;
  const btn=$('create-backup');
  if(btn)btn.disabled=true;
  setBackupStatus('Solicitando backup manual…','working');
  try{
    await backupApi('create');
    setBackupStatus('Backup solicitado. GitHub lo está generando; puede tardar unos minutos.','working');
    setTimeout(loadBackups,12000);
    setTimeout(loadBackups,30000);
  }catch(error){
    console.error(error);
    setBackupStatus(error.message,'error');
  }finally{
    if(btn)btn.disabled=false;
  }
}
async function downloadBackup(){
  const artifactId=selectedBackupId();
  if(!artifactId)return;
  const btn=$('download-backup');
  if(btn)btn.disabled=true;
  setBackupStatus('Preparando descarga…','working');
  try{
    const data=await backupApi('download',{artifact_id:artifactId});
    if(!data.url)throw new Error('GitHub no devolvió un enlace de descarga.');
    window.location.assign(data.url);
    setBackupStatus('Descarga iniciada.','ok');
  }catch(error){
    console.error(error);
    setBackupStatus(error.message,'error');
  }finally{
    if(btn)btn.disabled=false;
  }
}
async function restoreBackup(){
  const artifactId=selectedBackupId();
  if(!artifactId)return;
  const text=prompt('La restauración reemplazará la información del proyecto de recuperación configurado. Escribí RESTAURAR para continuar.');
  if(text!=='RESTAURAR')return;
  if(!confirm('Última confirmación: ¿iniciar la restauración del backup seleccionado?'))return;
  const btn=$('restore-backup');
  if(btn)btn.disabled=true;
  setBackupStatus('Solicitando restauración…','working');
  try{
    await backupApi('restore',{artifact_id:artifactId,confirmation:'RESTAURAR'});
    setBackupStatus('Restauración solicitada. El proceso se ejecuta de forma segura en GitHub Actions.','working');
    setTimeout(loadBackups,12000);
  }catch(error){
    console.error(error);
    setBackupStatus(error.message,'error');
  }finally{
    if(btn)btn.disabled=false;
  }
}
function renderSettings(){
  if(currentRole()!=='administrador'){state.view='today';render();return}
  $('screen-title').textContent='Config';
  const permissions={administrador:'Acceso total a Palestina y Medrano. Puede gestionar usuarios, roles, empleados, genéticas, tareas, configuración, cosechas, stock y backups.',encargado_p:'Acceso de gestión a toda Palestina: tareas, salas, genéticas, cosechas y movimientos o correcciones de stock. No accede a Config ni a Medrano.',cultivo:'Acceso únicamente a Palestina. Puede crear, editar, completar y reprogramar tareas y trabajar con Hoy, Calendario, Salas y Genéticas. No accede a Medrano, Cosechas, Stock Palestina ni Config.',medrano:'Acceso a toda la sección Medrano y acceso de consulta en Palestina a Hoy, Calendario, Genéticas, Salas y Stock. No puede modificar la operación de Palestina ni acceder a Cosechas o Config.'};
  app.innerHTML=`
    <section class="panel backup-panel">
      <div class="backup-panel-head"><div><h3>Copias de seguridad</h3><p class="muted">Backup completo diario, cifrado antes de salir de Supabase y conservado durante 30 días.</p></div><button id="refresh-backups" class="secondary compact-button">Actualizar</button></div>
      <label class="field-label">Copia guardada<select id="backup-select" class="text-input"><option>Consultando…</option></select></label>
      <div class="backup-actions"><button id="create-backup" class="primary">Crear backup manual</button><button id="download-backup" class="secondary" disabled>Descargar backup</button><button id="restore-backup" class="danger" disabled>Restaurar backup</button></div>
      <p id="backup-status" class="backup-status" aria-live="polite">Consultando copias guardadas…</p>
      <p class="backup-warning">Las descargas permanecen cifradas. La restauración requiere doble confirmación y sólo puede apuntar al proyecto vacío de recuperación; ninguna clave queda dentro de la app.</p>
    </section>
    <section class="panel"><h3>Empleados compartidos</h3><textarea id="emps" class="text-input" style="min-height:150px">${escapeHtml(state.empleados.map(e=>e.nombre).join('\n'))}</textarea></section>
    <button id="save-conf" class="primary">Guardar configuración</button>
    <section class="panel"><h3>Usuarios</h3><div class="user-list">${state.perfiles.map(p=>{const safeId=escapeHtml(p.id),safeName=escapeHtml(p.nombre||'Sin nombre'),safeEmail=escapeHtml(p.email||''),safeDeleteName=escapeHtml(p.nombre||p.email||'este usuario'),self=p.id===state.session.user.id;return`<div class="user-row"><div><strong>${safeName}</strong><div class="user-email">${safeEmail}</div></div><select class="text-input user-role" data-role="${safeId}" ${self?'disabled aria-label="El rol de tu propia cuenta está protegido"':''}>${['administrador','encargado_p','cultivo','medrano'].map(r=>`<option value="${r}" ${normalizeRole(p.rol)===r?'selected':''}>${roleLabel(r)}</option>`).join('')}</select><label class="user-active"><input type="checkbox" data-active="${safeId}" ${p.activo?'checked':''} ${self?'disabled':''}> Activo</label>${self?'<span class="self-account">Tu cuenta protegida</span>':`<button class="danger user-delete" type="button" data-delete-user="${safeId}" data-delete-name="${safeDeleteName}">Eliminar cuenta</button>`}</div>`}).join('')}</div><p class="muted">Tu propia cuenta no puede cambiar de rol ni desactivarse desde la aplicación.</p><p><button id="save-users" class="primary">Guardar usuarios</button></p></section>
    <section class="panel"><h3>Crear cuenta</h3><form id="create-user-form" class="create-user-form"><label class="field-label">Nombre<input id="new-user-name" class="text-input" autocomplete="off" maxlength="120" required></label><label class="field-label">Correo electrónico<input id="new-user-email" class="text-input" type="email" autocomplete="off" maxlength="254" required></label><label class="field-label">Rol<select id="new-user-role" class="text-input"><option value="cultivo">Cultivo</option><option value="encargado_p">Encargado P</option><option value="medrano">Medrano</option><option value="administrador">Administrador</option></select></label><button id="create-user" class="primary" type="submit">Crear y enviar invitación</button><p id="create-user-status" class="muted" role="status" aria-live="polite">La persona recibirá un correo para configurar su acceso.</p></form></section>
    <section class="panel"><h3>Permisos por rol</h3><div class="role-permissions">${Object.entries(permissions).map(([role,text])=>`<div class="role-permission"><strong>${roleLabel(role)}</strong><p>${text}</p></div>`).join('')}</div></section>
    <section class="panel account-summary"><p><strong>Usuario:</strong> ${escapeHtml(state.session.user.email)}</p><p><strong>Rol:</strong> ${roleLabel(currentRole())}</p><p><strong>Tus permisos:</strong> ${permissions[currentRole()]||''}</p><p><strong>Versión:</strong> ${APP_VERSION}</p></section>`;
  $('save-conf').onclick=saveConfig;
  $('create-backup').onclick=createManualBackup;
  $('download-backup').onclick=downloadBackup;
  $('restore-backup').onclick=restoreBackup;
  $('refresh-backups').onclick=loadBackups;
  $('create-user-form').onsubmit=async event=>{event.preventDefault();if(currentRole()!=='administrador')return;const button=$('create-user'),status=$('create-user-status');button.disabled=true;status.textContent='Creando cuenta…';try{const {data,error}=await db.functions.invoke('rainbows-create-user',{body:{nombre:$('new-user-name').value.trim(),email:$('new-user-email').value.trim(),rol:$('new-user-role').value}});if(error){let detail=error.message;try{const response=error.context;if(response?.json){const body=await response.json();detail=body.error||detail}}catch(_){}throw new Error(detail)}if(!data?.ok)throw new Error(data?.error||'No se pudo crear la cuenta.');await refresh();alert('Invitación enviada. La cuenta aparece en Usuarios y ya tiene asignado el rol elegido.')}catch(e){console.error(e);button.disabled=false;status.textContent=e.message||'No se pudo crear la cuenta.'}};
  $('save-users').onclick=async()=>{try{for(const p of state.perfiles){const q=await db.rpc('admin_actualizar_perfil_v2',{objetivo_id:p.id,nuevo_rol:document.querySelector(`[data-role="${p.id}"]`).value,nuevo_activo:document.querySelector(`[data-active="${p.id}"]`).checked});if(q.error)throw q.error}await refresh();alert('Usuarios actualizados.')}catch(e){console.error(e);alert(e.message||'No se pudieron actualizar los usuarios.')}};
  app.querySelectorAll('[data-delete-user]').forEach(btn=>btn.onclick=async()=>{const name=btn.dataset.deleteName;if(!confirm(`¿Eliminar definitivamente la cuenta de ${name}? Esta acción no se puede deshacer.`))return;btn.disabled=true;try{const q=await db.rpc('admin_eliminar_usuario',{objetivo_id:btn.dataset.deleteUser});if(q.error)throw q.error;await refresh();alert('Cuenta eliminada definitivamente.')}catch(e){console.error(e);btn.disabled=false;alert(e.message||'No se pudo eliminar la cuenta. Verificá que esté aplicada la migración V3.17.0.')}});
  loadBackups();
}
async function saveConfig(){const emp=[...new Set($('emps').value.split('\n').map(x=>x.trim()).filter(Boolean))];for(const n of emp)await db.from('empleados').upsert({nombre:n,activo:true},{onConflict:'nombre'});for(const e of state.empleados.filter(e=>!emp.includes(e.nombre)))await db.from('empleados').update({activo:false}).eq('id',e.id);await refresh();alert('Configuración guardada.')}

$('cancel-harvest').onclick=()=>{if(!harvestSaveInFlight)closeDialog('harvest-dialog')};
$('add-harvest-line').onclick=()=>{$('harvest-lines').insertAdjacentHTML('beforeend',harvestLineTemplate());bindHarvestLines()};
$('harvest-total').oninput=updateHarvestLineTotal;
$('save-harvest').onclick=handleHarvestSave;
$('delete-harvest').onclick=async()=>{try{await deleteHarvestDialog()}catch(e){console.error(e);alert(e.message||'No se pudo eliminar la cosecha.')}};

function setAuthPasswordVisibility(visible){
  const input=$('auth-password'),button=$('toggle-auth-password');
  input.type=visible?'text':'password';
  button.textContent=visible?'Ocultar':'Mostrar';
  button.setAttribute('aria-label',visible?'Ocultar contraseña':'Mostrar contraseña');
  button.setAttribute('aria-pressed',String(visible));
}
$('toggle-auth-password').onclick=()=>setAuthPasswordVisibility($('auth-password').type==='password');

$('site-palestina').onclick=()=>setSite('palestina');$('site-medrano').onclick=()=>setSite('medrano');
document.querySelectorAll('.top-nav button').forEach(b=>b.onclick=()=>{const target=b.dataset.view;if(target==='harvests'&&!canViewHarvests()){state.view='today';render();return}if(target==='stock'&&!canViewStock()){state.view='today';render();return}state.view=target;state.room=null;state.roomDay=null;state.day=null;if(state.view!=='stock'){state.stockRoom=null;state.stockCycle=null}render()});$('sign-out').onclick=()=>db.auth.signOut();$('sign-in').onclick=async()=>{
  setAuthPasswordVisibility(false);
  const message=$('auth-message');
  message.textContent='Ingresando…';
  try{
    const q=await db.auth.signInWithPassword({
      email:$('auth-email').value.trim(),
      password:$('auth-password').value
    });
    if(q.error) throw q.error;
    message.textContent='Ingreso correcto. Cargando datos…';
    if(q.data.session) scheduleStart(q.data.session);
  }catch(error){
    console.error(error);
    message.textContent=error.message||'No se pudo iniciar sesión.';
  }
};
$('forgot-password').onclick=async()=>{
  const message=$('auth-message');
  const button=$('forgot-password');
  const email=$('auth-email').value.trim();
  if(!email){
    message.textContent='Ingresá tu correo para recibir el enlace de recuperación.';
    $('auth-email').focus();
    return;
  }
  button.disabled=true;
  message.textContent='Enviando enlace de recuperación…';
  try{
    const redirectTo=`${window.location.origin}${window.location.pathname}`;
    const q=await db.auth.resetPasswordForEmail(email,{redirectTo});
    if(q.error) throw q.error;
    message.textContent='Te enviamos un enlace para recuperar la contraseña. Revisá también la carpeta de spam.';
  }catch(error){
    console.error(error);
    message.textContent=error.message||'No se pudo enviar el enlace de recuperación.';
  }finally{
    button.disabled=false;
  }
};
$('save-reset-password').onclick=async()=>{
  const message=$('reset-password-message');
  const password=$('reset-password').value;
  const confirmation=$('reset-password-confirm').value;
  if(password.length<6){message.textContent='La contraseña debe tener al menos 6 caracteres.';return}
  if(password!==confirmation){message.textContent='Las contraseñas no coinciden.';return}
  message.textContent='Guardando contraseña…';
  try{
    const q=await db.auth.updateUser({password});
    if(q.error) throw q.error;
    message.textContent='Contraseña actualizada correctamente.';
    setTimeout(()=>{
      closeDialog('reset-password-dialog');
      $('reset-password').value='';
      $('reset-password-confirm').value='';
      acceptingInvitation=false;
      if(state.session) scheduleStart(state.session);
    },500);
  }catch(error){
    console.error(error);
    message.textContent=error.message||'No se pudo actualizar la contraseña.';
  }
};

function readableAuthError(error){
  if(!error)return 'No se pudo crear la cuenta.';
  if(typeof error==='string')return error;
  const parts=[
    error.message,
    error.error_description,
    error.details,
    error.hint,
    error.code&&`Código: ${error.code}`
  ].filter(Boolean);
  if(parts.length)return parts.join(' · ');
  try{
    const json=JSON.stringify(error);
    return json&&json!=='{}'&&json!=='[]'?json:'No se pudo crear la cuenta. Revisá la configuración de usuarios en Supabase.';
  }catch(_){
    return 'No se pudo crear la cuenta. Revisá la configuración de usuarios en Supabase.';
  }
}
$('sign-up').onclick=async()=>{
  const message=$('auth-message');
  const button=$('sign-up');
  const nombre=$('auth-name').value.trim();
  const email=$('auth-email').value.trim();
  const password=$('auth-password').value;
  if(!nombre){message.textContent='Ingresá el nombre.';return}
  if(!email){message.textContent='Ingresá el correo.';return}
  if(password.length<6){message.textContent='La contraseña debe tener al menos 6 caracteres.';return}
  message.textContent='Creando cuenta…';
  button.disabled=true;
  try{
    const q=await db.auth.signUp({
      email,
      password,
      options:{
        data:{nombre},
        emailRedirectTo:'https://demianstagnaro.github.io/Rainbows-Cultivo-appx/'
      }
    });
    if(q.error)throw q.error;
    if(!q.data?.user)throw new Error('Supabase no devolvió el usuario creado.');
    message.textContent=q.data.session
      ? 'Cuenta creada. Cargando datos…'
      : 'Cuenta creada. Revisá el correo de confirmación.';
    if(q.data.session)scheduleStart(q.data.session);
  }catch(error){
    console.error('Error al crear cuenta:',error);
    message.textContent=readableAuthError(error);
  }finally{
    button.disabled=false;
  }
};
let startingSessionId=null;
let acceptingInvitation=new URLSearchParams(location.hash.slice(1)).get('type')==='invite';

function scheduleStart(session){
  if(!session?.user?.id) return;
  if(startingSessionId===session.user.id) return;
  startingSessionId=session.user.id;
  setTimeout(()=>start(session),0);
}

async function start(session){
  state.session=session;
  $('auth-screen').hidden=true;$('auth-screen').style.display='none';
  $('app-shell').hidden=false;
  $('app').innerHTML='<section class="panel">Cargando información compartida…</section>';

  try{
    const minimum=await db.rpc('rainbows_version_minima');
    if(minimum.error)throw new Error('No se pudo verificar la versión de Supabase. Revisá la conexión y que esté instalado el SQL 3.26.97.');
    if(APP_VERSION.localeCompare(minimum.data,'en',{numeric:true})<0)throw new Error('Recargá Rainbows para continuar con la versión actualizada.');
    await load();
    if(!state.profile){const message='Tu cuenta no tiene un perfil habilitado. Pedile acceso a un administrador.';$('auth-message').textContent=message;await db.auth.signOut();throw new Error(message);}
    if(!state.profile.activo){const message='Tu usuario está desactivado.';$('auth-message').textContent=message;await db.auth.signOut();throw new Error(message);}
    __resetDataPerfCaches();
    subscribe();
    render();
  }catch(error){
    console.error(error);
    $('app').innerHTML=`<section class="panel error-panel">
      <strong>No se pudieron cargar los datos</strong>
      <p>${escapeHtml(error.message||'Error desconocido')}</p>
      <button type="button" id="retry-load" class="primary">Reintentar</button>
    </section>`;
    const retry=$('retry-load');
    if(retry) retry.onclick=()=>{startingSessionId=null;scheduleStart(session)};
  }finally{
    startingSessionId=null;
  }
}

db.auth.onAuthStateChange((event,session)=>{
  setAuthPasswordVisibility(false);
  if((event==='PASSWORD_RECOVERY'||acceptingInvitation)&&session){
    state.session=session;
    $('auth-screen').hidden=true;$('auth-screen').style.display='none';
    $('app-shell').hidden=true;
    $('reset-password-message').textContent='';
    $('reset-password').value='';
    $('reset-password-confirm').value='';
    $('reset-password-dialog').showModal();
    return;
  }
  if(session){
    scheduleStart(session);
  }else{
    state.session=null;
    startingSessionId=null;
    $('auth-screen').hidden=false;$('auth-screen').style.display='grid';
    $('app-shell').hidden=true;
  }
});

try{
  const {data,error}=await db.auth.getSession();
  if(error) throw error;
  if(data.session) scheduleStart(data.session);
}catch(error){
  console.error(error);
  $('auth-message').textContent=error.message||'No se pudo recuperar la sesión.';
}


// V3.13.1 — Voz: consultas con respuesta persistente separada del estado de escucha.
const VoiceRecognition=window.SpeechRecognition||window.webkitSpeechRecognition;
let voiceRecognition=null;
let voiceListening=false;
let voiceContinuousMode=false;
let voiceRestartTimer=null;
let voiceFatalError=false;
let voiceSpeaking=false;
let voiceSpeechEnabled=localStorage.getItem('rainbows_voice_speech')==='1';
let voiceSpeechVoiceURI=localStorage.getItem('rainbows_voice_uri')||'';
let voiceSpeechRate=Math.min(1.35,Math.max(0.75,Number(localStorage.getItem('rainbows_voice_rate')||1)||1));
let voiceAvailableVoices=[];
let voiceInputSensitivity=localStorage.getItem('rainbows_voice_input_sensitivity')||'high';
let voiceGateStream=null;
let voiceGateContext=null;
let voiceGateAnalyser=null;
let voiceGateFrame=null;
let voiceGateAmbient=0.012;
let voiceGateAmbientReady=false;
let voiceGateAboveSince=0;
let voiceGateCalibratingUntil=0;
let voiceGateWaiting=false;

function normalizeVoiceText(value=''){
  let clean=value.toLocaleLowerCase('es-AR').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9\s]/g,' ').replace(/\s+/g,' ').trim();
  // Alias fonéticos de las salas vegetativas. La antigua “Veges” ahora es “Vege 1”.
  // Si no se dice número, mantenemos compatibilidad y asumimos Vege 1. “Veces” sigue
  // excluido para evitar falsos positivos, tal como se validó en uso real.
  clean=clean.replace(/\b(veges|vejes|vejez|vegez|bejes|begez|veyes|beyes|veggies|veggie|vege)(?:\s+(1|2|uno|una|dos))?\b/g,(_,word,n)=>{
    const num=(n==='2'||n==='dos')?'2':'1';
    return `vege ${num}`;
  });
  // El reconocimiento puede devolver números hablados o romanos. Normalizamos las variantes
  // más habituales antes de interpretar comandos/consultas para que, por ejemplo,
  // “Flora tres”, “Flora III” y “Flora 3” sean equivalentes.
  const words={
    uno:'1',una:'1',dos:'2',tres:'3',cuatro:'4',cinco:'5',seis:'6',siete:'7',ocho:'8',nueve:'9',diez:'10',
    once:'11',doce:'12',trece:'13',catorce:'14',quince:'15',dieciseis:'16',diecisiete:'17',dieciocho:'18',diecinueve:'19',
    veinte:'20',veintiuno:'21',veintidos:'22',veintitres:'23',veinticuatro:'24',veinticinco:'25',veintiseis:'26',veintisiete:'27',veintiocho:'28',veintinueve:'29',treinta:'30',treintaiuno:'31'
  };
  clean=clean.replace(/\b(flora)\s+(iii|ii|i)\b/g,(_,name,roman)=>`${name} ${{i:'1',ii:'2',iii:'3'}[roman]}`);
  clean=clean.replace(/\b(uno|una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|trece|catorce|quince|dieciseis|diecisiete|dieciocho|diecinueve|veinte|veintiuno|veintidos|veintitres|veinticuatro|veinticinco|veintiseis|veintisiete|veintiocho|veintinueve|treinta|treintaiuno)\b/g,m=>words[m]||m);
  return clean;
}
function refreshVoiceList(){
  if(!('speechSynthesis' in window))return [];
  voiceAvailableVoices=window.speechSynthesis.getVoices()||[];
  return voiceAvailableVoices;
}
function spanishVoiceOptions(){
  const all=refreshVoiceList();
  const es=all.filter(v=>String(v.lang||'').toLowerCase().startsWith('es'));
  return es.length?es:all;
}
function selectedVoice(){
  const voices=refreshVoiceList();
  if(voiceSpeechVoiceURI){const saved=voices.find(v=>v.voiceURI===voiceSpeechVoiceURI);if(saved)return saved;}
  return voices.find(v=>String(v.lang||'').toLowerCase()==='es-ar')||voices.find(v=>String(v.lang||'').toLowerCase().startsWith('es'))||null;
}
function populateHelpVoiceSelect(){
  const select=$('help-voice-select');if(!select)return;
  const voices=spanishVoiceOptions();
  select.innerHTML='';
  if(!voices.length){select.innerHTML='<option value="">Voz predeterminada del dispositivo</option>';select.disabled=true;return;}
  select.disabled=false;
  for(const v of voices){const o=document.createElement('option');o.value=v.voiceURI;o.textContent=`${v.name}${v.lang?` · ${v.lang}`:''}${v.default?' · predeterminada':''}`;select.appendChild(o);}
  const current=selectedVoice();if(current)select.value=current.voiceURI;
}
function setupHelpVoiceSettings(){
  const enabled=$('help-voice-enabled'),rate=$('help-voice-rate'),rateValue=$('help-voice-rate-value'),select=$('help-voice-select'),sensitivity=$('help-voice-sensitivity'),test=$('help-voice-test'),note=$('help-voice-note');
  if(enabled)enabled.checked=voiceSpeechEnabled;
  if(rate){rate.value=String(voiceSpeechRate);if(rateValue)rateValue.textContent=`${Number(voiceSpeechRate).toFixed(2).replace(/\.00$/,'').replace(/0$/,'')}×`;}
  if(sensitivity)sensitivity.value=voiceInputSensitivity;
  populateHelpVoiceSelect();
  if(note)note.textContent=('speechSynthesis' in window)?'Las voces disponibles dependen del teléfono, sistema operativo y navegador. En celular, Normal/Baja mantienen la escucha lista y descartan ruido o frases dudosas sin obligarte a encontrar un timing. En computadora conservan el filtro por nivel ambiente. Todo se guarda solo en este dispositivo.':'Este navegador no ofrece lectura de voz.';
  enabled?.addEventListener('change',e=>{voiceSpeechEnabled=Boolean(e.target.checked);localStorage.setItem('rainbows_voice_speech',voiceSpeechEnabled?'1':'0');syncVoiceSpeechToggle();if(!voiceSpeechEnabled)stopVoiceSpeech();});
  rate?.addEventListener('input',e=>{voiceSpeechRate=Number(e.target.value)||1;localStorage.setItem('rainbows_voice_rate',String(voiceSpeechRate));if(rateValue)rateValue.textContent=`${voiceSpeechRate.toFixed(2).replace(/\.00$/,'').replace(/0$/,'')}×`;});
  select?.addEventListener('change',e=>{voiceSpeechVoiceURI=e.target.value||'';localStorage.setItem('rainbows_voice_uri',voiceSpeechVoiceURI);});
  sensitivity?.addEventListener('change',e=>setVoiceInputSensitivity(e.target.value));
  test?.addEventListener('click',()=>{const was=voiceSpeechEnabled;voiceSpeechEnabled=true;speakVoiceResponse('Hola. Esta es la voz de Rainbows.');voiceSpeechEnabled=was;});
}
function showVoicePanel(status='Micrófono apagado',message=''){
  const panel=$('voice-panel');
  if(!panel)return;
  panel.hidden=false;
  $('voice-status').textContent=status;
  if(message)$('voice-transcript').textContent=message;
}
function voiceSpeechText(message=''){
  const clean=String(message||'').trim();
  if(!clean)return '';
  const normalized=normalizeVoiceText(clean);
  // Si la respuesta pide desambiguar, no leemos una lista larga de opciones como
  // si fuera una respuesta definitiva. Las opciones completas quedan en pantalla.
  if(normalized.includes('no estoy seguro de que genetica quisiste decir')){
    return 'No estoy seguro de qué genética quisiste decir. Mirá las opciones en pantalla y decime el nombre o la nomenclatura.';
  }
  // Las respuestas normales (incluidas varias salas) se leen completas mientras
  // sigan siendo razonablemente breves.
  if(clean.length<=320)return clean;

  // Para respuestas extensas conservamos todo el detalle visualmente, pero leemos
  // solo una síntesis para que el modo continuo no resulte pesado.
  const sentences=clean.split(/(?<=[.!?])\s+/).filter(Boolean);
  if(sentences.length>1 && sentences[0].length<=230){
    return `${sentences[0]} Te dejo el detalle completo en pantalla.`;
  }
  const colon=clean.indexOf(':');
  if(colon>0 && colon<=180){
    return `${clean.slice(0,colon)}. Te dejo el detalle completo en pantalla.`;
  }
  const semicolon=clean.indexOf(';');
  if(semicolon>0 && semicolon<=220){
    return `${clean.slice(0,semicolon)}. Te dejo el detalle completo en pantalla.`;
  }
  const cut=clean.slice(0,220).replace(/\s+\S*$/,'').replace(/[,:;.-]+$/,'').trim();
  return `${cut}. Te dejo el detalle completo en pantalla.`;
}
function showVoiceResponse(message=''){
  const box=$('voice-response'), text=$('voice-response-text');
  if(!box||!text)return;
  text.textContent=message;
  box.hidden=!message;
  if(message&&voiceSpeechEnabled)speakVoiceResponse(voiceSpeechText(message));
}
function syncVoiceSpeechToggle(){
  const input=$('voice-speech-toggle');
  if(input)input.checked=voiceSpeechEnabled;
}
function stopVoiceSpeech({resume=true}={}){
  if('speechSynthesis' in window)window.speechSynthesis.cancel();
  const wasSpeaking=voiceSpeaking;
  voiceSpeaking=false;
  const stopBtn=$('voice-speech-stop');if(stopBtn)stopBtn.hidden=true;
  if(resume&&wasSpeaking&&voiceContinuousMode&&!voiceFatalError){$('voice-status').textContent='Escuchando…';scheduleVoiceRestart();}
}
function speakVoiceResponse(message=''){
  if(!voiceSpeechEnabled||!message||!('speechSynthesis' in window))return;
  if(window.speechSynthesis.speaking||window.speechSynthesis.pending)window.speechSynthesis.cancel();
  voiceSpeaking=true;
  if(voiceRestartTimer){clearTimeout(voiceRestartTimer);voiceRestartTimer=null;}
  if(voiceRecognition&&voiceListening){try{voiceRecognition.stop()}catch(_){}}
  const utterance=new SpeechSynthesisUtterance(message);
  const chosen=selectedVoice();
  if(chosen){utterance.voice=chosen;utterance.lang=chosen.lang||'es-AR';}
  else utterance.lang='es-AR';
  utterance.rate=voiceSpeechRate;
  utterance.onstart=()=>{
    voiceSpeaking=true;
    const stopBtn=$('voice-speech-stop');if(stopBtn)stopBtn.hidden=false;
    if(voiceContinuousMode){$('voice-status').textContent='Respondiendo…';setVoiceButtonActive(true);}
  };
  const finish=()=>{
    voiceSpeaking=false;
    const stopBtn=$('voice-speech-stop');if(stopBtn)stopBtn.hidden=true;
    if(voiceContinuousMode&&!voiceFatalError){$('voice-status').textContent='Escuchando…';scheduleVoiceRestart();}
  };
  utterance.onend=finish;
  utterance.onerror=finish;
  window.speechSynthesis.speak(utterance);
}
function closeVoiceResponse(){const box=$('voice-response');if(box)box.hidden=true;}
function setVoiceButtonActive(active){
  const button=$('voice-button');
  if(!button)return;
  button.classList.toggle('listening',active);
  button.setAttribute('aria-pressed',active?'true':'false');
  button.title=active?'Micrófono activo · tocar para apagar':'Comandos de voz';
}
function stopVoiceRecognition({hidePanel=false,message='Micrófono cerrado.'}={}){
  stopVoiceSpeech({resume:false});
  voiceContinuousMode=false;
  voiceFatalError=false;
  if(voiceRestartTimer){clearTimeout(voiceRestartTimer);voiceRestartTimer=null;}
  stopVoiceGate({closeStream:true});
  if(voiceRecognition){try{voiceRecognition.onend=null;voiceRecognition.stop()}catch(_){} voiceRecognition=null;}
  voiceListening=false;
  setVoiceButtonActive(false);
  const panel=$('voice-panel');
  if(panel){
    if(hidePanel)panel.hidden=true;
    else showVoicePanel('Micrófono apagado',message);
  }
}
function closeVoicePanel(){stopVoiceRecognition({hidePanel:true});}
function setVoiceView(view){
  if(!canViewOperations())return false;
  if(view==='harvests'&&!canViewHarvests())return false;
  if(view==='stock'&&!canViewStock())return false;
  state.view=view;state.room=null;state.roomDay=null;state.day=null;
  if(view!=='stock'){state.stockRoom=null;state.stockCycle=null}
  render();
  return true;
}
function voiceCurrentDate(){
  if(state.view==='calendar'&&state.day)return state.day;
  if(state.view==='rooms'&&state.room)return state.roomDay||today();
  if(state.view==='today')return state.todayDay||today();
  return today();
}
function voiceDateFromText(text){
  const clean=normalizeVoiceText(text);
  const base=today();
  if(clean.includes('pasado manana'))return add(base,2);
  if(clean.includes('anteayer'))return add(base,-2);
  if(clean.includes('manana'))return add(base,1);
  if(clean.includes('ayer'))return add(base,-1);
  if(clean.includes('hoy'))return base;

  const months={enero:0,febrero:1,marzo:2,abril:3,mayo:4,junio:5,julio:6,agosto:7,septiembre:8,setiembre:8,octubre:9,noviembre:10,diciembre:11};
  let m=clean.match(/(?:el\s+)?(\d{1,2})\s+de\s+(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|setiembre|octubre|noviembre|diciembre)(?:\s+de\s+(\d{4}))?/);
  if(m){
    const day=Number(m[1]),month=months[m[2]],year=m[3]?Number(m[3]):base.getFullYear();
    const d=new Date(year,month,day);d.setHours(0,0,0,0);
    if(d.getDate()===day&&d.getMonth()===month)return d;
  }
  m=clean.match(/(?:el\s+)?(\d{1,2})\s+(?:del\s+)?(\d{1,2})(?:\s+(?:del\s+)?(\d{2,4}))?/);
  if(m){
    const day=Number(m[1]),month=Number(m[2])-1;let year=m[3]?Number(m[3]):base.getFullYear();
    if(year<100)year+=2000;
    const d=new Date(year,month,day);d.setHours(0,0,0,0);
    if(d.getDate()===day&&d.getMonth()===month)return d;
  }

  const weekdays={domingo:0,lunes:1,martes:2,miercoles:3,jueves:4,viernes:5,sabado:6};
  const weekdayName=Object.keys(weekdays).find(name=>new RegExp(`(^|\s)${name}(\s|$)`).test(clean));
  if(weekdayName){
    const target=weekdays[weekdayName];
    const explicitPast=/(pasado|anterior|ultimo|ultima|habia|hubo|hicieron|hizo|realizadas?)/.test(clean);
    const explicitNext=/(proximo|proxima|que viene|siguiente)/.test(clean);
    let delta=(target-base.getDay()+7)%7;
    if(explicitPast){delta=-((base.getDay()-target+7)%7||7)}
    else if(explicitNext){delta=delta||7}
    else if(delta===0){delta=0}
    return add(base,delta);
  }
  return voiceCurrentDate();
}
function voiceRoomFromText(text,{allowContext=false}={}){
  const match=text.match(/flora\s*(1|2|3)|vege\s*(1|2)|madres|esquejes|sala de trabajo/);
  if(!match){
    // Las consultas son globales. La sala abierta solo se usa como contexto opcional
    // cuando el usuario omite el nombre de la sala.
    if(allowContext&&['rooms','croquis'].includes(state.view)&&state.room)return state.room;
    return null;
  }
  const token=match[0];
  if(token.startsWith('flora'))return `Flora ${match[1]}`;
  if(token.startsWith('vege'))return `Vege ${match[2]}`;
  if(token==='sala de trabajo')return 'Sala de trabajo';
  return token.charAt(0).toUpperCase()+token.slice(1);
}
function voiceEmployeeAliasKeys(name=''){
  const key=normalizeVoiceText(name);
  const known={
    cone:['cone','coni','cony','kone'],
    chomi:['chomi','chomy','yomi','chommy'],
    pata:['pata'],
    lua:['lua'],
    mar:['mar'],
    eric:['eric','erik','erick'],
    tortu:['tortu','tortuga']
  };
  return [...new Set([key,...(known[key]||[])].map(normalizeVoiceText).filter(Boolean))];
}
function voiceEmployeeScore(text,employee){
  const clean=normalizeVoiceText(text);
  const tokens=clean.split(/\s+/).filter(Boolean);
  let best=0;
  for(const alias of voiceEmployeeAliasKeys(employee?.nombre||'')){
    const re=new RegExp(`(^|\\s)${alias.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}(\\s|$)`);
    if(re.test(clean))return 1;
    if(alias.length<4)continue;
    for(let size=1;size<=Math.min(2,tokens.length);size++){
      for(let i=0;i+size<=tokens.length;i++){
        const chunk=tokens.slice(i,i+size).join(' ');
        if(Math.abs(chunk.length-alias.length)>3)continue;
        best=Math.max(best,voiceSimilarity(alias,chunk));
      }
    }
  }
  return best;
}
function voiceEmployeeFromText(text){
  const scored=state.empleados.map(e=>({e,score:voiceEmployeeScore(text,e)})).sort((a,b)=>b.score-a.score);
  if(!scored.length||scored[0].score<0.72)return null;
  if(scored[1]&&scored[1].score>=0.72&&scored[0].score-scored[1].score<0.08)return null;
  return scored[0].e;
}
function voiceTaskLabel(t){
  return `${t.task}${t.room?` en ${t.room}`:''}`;
}
function voiceList(items,limit=8){
  if(!items.length)return '';
  const shown=items.slice(0,limit);
  const text=shown.join(', ');
  return items.length>limit?`${text}, y ${items.length-limit} más`:text;
}
function voiceBedNumberFromText(text){
  const m=normalizeVoiceText(text).match(/cama\s*(?:numero\s*)?(\d{1,2})/);
  return m?Number(m[1]):null;
}
function voiceGeneticSummaryForBed(roomName,bedNumber){
  const room=sr(roomName);
  if(!room)return {message:`No encontré ${roomName} en la base de salas.`};
  const bed=state.camas.find(c=>String(c.sala_id)===String(room.id)&&Number(c.numero)===Number(bedNumber));
  if(!bed)return {message:`No encontré la cama ${bedNumber} de ${roomName}.`};
  const occupied=plants(bed).filter(p=>p.ocupada);
  if(!occupied.length)return {message:`La cama ${bedNumber} de ${roomName} está vacía.`};
  const counts=new Map();
  let noGenetic=0;
  for(const plant of occupied){
    const genetic=state.geneticas.find(g=>String(g.id)===String(plant.genetica_id));
    if(!genetic){noGenetic++;continue;}
    const label=genetic.nomenclatura?`${genetic.nomenclatura} (${genetic.nombre})`:genetic.nombre;
    counts.set(label,(counts.get(label)||0)+1);
  }
  const parts=[...counts.entries()].map(([name,count])=>`${name}: ${count} planta${count===1?'':'s'}`);
  if(noGenetic)parts.push(`sin genética asignada: ${noGenetic}`);
  return {message:`En la cama ${bedNumber} de ${roomName} hay ${occupied.length} planta${occupied.length===1?'':'s'}: ${parts.join(', ')}.`};
}
function voiceNextHarvestDate(r,baseDate){
  let c=cycle(r,baseDate);
  let harvestDate=add(c.fl,56);
  if(diff(baseDate,harvestDate)>0)harvestDate=add(harvestDate,77);
  return harvestDate;
}

function voiceCycleNumberFromText(text){
  const m=normalizeVoiceText(text).match(/ciclo\s*(?:numero\s*)?(\d{1,3})/);
  return m?Number(m[1]):null;
}
function voiceHasExplicitDate(text){
  const clean=normalizeVoiceText(text);
  if(/\b(hoy|ayer|anteayer|manana|pasado manana)\b/.test(clean))return true;
  if(/\b(domingo|lunes|martes|miercoles|jueves|viernes|sabado)\b/.test(clean))return true;
  if(/\b\d{1,2}\s+de\s+(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|setiembre|octubre|noviembre|diciembre)\b/.test(clean))return true;
  if(/\b\d{1,2}\s+(?:del\s+)?\d{1,2}(?:\s+(?:del\s+)?\d{2,4})?\b/.test(clean))return true;
  return false;
}
function voiceStockDateRange(text){
  const clean=normalizeVoiceText(text), base=today();
  if(clean.includes('esta semana')){
    const weekday=(base.getDay()+6)%7;
    return {start:add(base,-weekday),end:add(base,6-weekday),label:'esta semana'};
  }
  if(clean.includes('semana pasada')){
    const weekday=(base.getDay()+6)%7;
    return {start:add(base,-weekday-7),end:add(base,-weekday-1),label:'la semana pasada'};
  }
  if(voiceHasExplicitDate(clean)){
    const d=voiceDateFromText(clean);return {start:d,end:d,label:`el ${nice(d)}`};
  }
  return null;
}
function voiceMovementDateValue(m){
  if(!m.fecha)return null;
  try{return parse(m.fecha)}catch(_){return null}
}
function voiceLevenshtein(a='',b=''){
  a=String(a);b=String(b);
  if(a===b)return 0;
  if(!a.length)return b.length;if(!b.length)return a.length;
  const prev=Array.from({length:b.length+1},(_,i)=>i),cur=new Array(b.length+1);
  for(let i=1;i<=a.length;i++){
    cur[0]=i;
    for(let j=1;j<=b.length;j++)cur[j]=Math.min(cur[j-1]+1,prev[j]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));
    for(let j=0;j<=b.length;j++)prev[j]=cur[j];
  }
  return prev[b.length];
}
function voiceSimilarity(a,b){
  const aa=normalizeVoiceText(a).replace(/\s+/g,''),bb=normalizeVoiceText(b).replace(/\s+/g,'');
  if(!aa||!bb)return 0;
  return 1-(voiceLevenshtein(aa,bb)/Math.max(aa.length,bb.length));
}
function voiceCodeSpokenAliases(code=''){
  const raw=String(code||'').trim();if(!raw)return[];
  const letterNames={a:'a',b:'be',c:'ce',d:'de',e:'e',f:'efe',g:'ge',h:'hache',i:'i',j:'jota',k:'ka',l:'ele',m:'eme',n:'ene',o:'o',p:'pe',q:'cu',r:'erre',s:'ese',t:'te',u:'u',v:'uve',w:'doble ve',x:'equis',y:'ye',z:'zeta'};
  const chars=[...raw.toLowerCase().replace(/[^a-z0-9]/g,'')];
  if(!chars.length)return[];
  const spoken=chars.map(ch=>/\d/.test(ch)?ch:(letterNames[ch]||ch)).join(' ');
  const separated=chars.join(' ');
  const aliases=[raw,spoken,separated,chars.join('')];
  if(/[v]/i.test(raw))aliases.push(spoken.replace(/\buve\b/g,'ve'));
  if(/[w]/i.test(raw))aliases.push(spoken.replace(/\bdoble ve\b/g,'doble u'));
  return aliases;
}
function voiceGeneticAliasKeys(name='',code=''){
  const aliases=[];
  const rawName=String(name||'').trim();
  if(rawName){
    aliases.push(rawName);
    aliases.push(rawName.replace(/([a-záéíóúñ])([A-ZÁÉÍÓÚÑ])/g,'$1 $2'));
    aliases.push(rawName.replace(/[\s_-]+/g,''));
  }
  aliases.push(...voiceCodeSpokenAliases(code));
  return [...new Set(aliases.map(normalizeVoiceText).filter(Boolean))];
}
function voiceGeneticResolver(text,{extraNames=[]}={}){
  const clean=normalizeVoiceText(text),queryTokens=clean.split(' ').filter(Boolean);
  const candidates=[];
  for(const g of state.geneticas){
    const keys=voiceGeneticAliasKeys(g.nombre,g.nomenclatura);
    if(keys.length)candidates.push({genetic:g,label:g.nombre||g.nomenclatura,key:normalizeVoiceText(g.nombre||g.nomenclatura),keys});
  }
  for(const name of extraNames){
    const label=String(name||'').trim();if(!label)continue;
    const key=normalizeVoiceText(label);
    if(!key)continue;
    const existing=candidates.find(c=>c.keys.includes(key));
    if(!existing)candidates.push({genetic:null,label,key,keys:voiceGeneticAliasKeys(label,'')});
  }
  // Coincidencia exacta primero: nombre, nomenclatura y nomenclatura deletreada.
  for(const c of candidates){
    const exact=c.keys.find(k=>new RegExp(`(^|\\s)${k.replace(/[.*+?^${}()|[\\]\\]/g,'\\$&')}(\\s|$)`).test(clean));
    if(exact)return {match:{...c,key:exact},ambiguous:false,score:1};
  }
  // Si no hay coincidencia exacta, toleramos pequeños errores del reconocimiento.
  const scored=[];
  for(const c of candidates){
    let best=0,bestKey=c.key;
    for(const key of c.keys){
      const n=Math.max(1,key.split(' ').length);
      for(let size=Math.max(1,n-1);size<=Math.min(queryTokens.length,n+1);size++){
        for(let i=0;i+size<=queryTokens.length;i++){
          const chunk=queryTokens.slice(i,i+size).join(' ');
          if(chunk.length<3)continue;
          const score=voiceSimilarity(key,chunk);
          if(score>best){best=score;bestKey=key;}
        }
      }
    }
    if(best>=0.72)scored.push({candidate:{...c,key:bestKey},score:best});
  }
  scored.sort((a,b)=>b.score-a.score);
  if(!scored.length)return {match:null,ambiguous:false,score:0};
  const best=scored[0],second=scored[1];
  if(second&&second.score>=0.72&&(best.score-second.score)<0.07&&String(best.candidate.genetic?.id||best.candidate.label)!==String(second.candidate.genetic?.id||second.candidate.label)){
    const suggestions=[...new Map(scored.slice(0,3).map(x=>[String(x.candidate.genetic?.id||x.candidate.label),x.candidate.label])).values()];
    return {match:null,ambiguous:true,score:best.score,suggestions};
  }
  return {match:best.candidate,ambiguous:false,score:best.score};
}
function voiceGeneticAmbiguityMessage(result){
  return result?.ambiguous?`No estoy seguro de qué genética quisiste decir. Las más parecidas son: ${voiceList(result.suggestions||[],3)}. Decime el nombre o la nomenclatura.`:null;
}
function voiceStockGeneticFromText(text){
  const extra=state.stockItems.map(i=>i.nombre_historico).filter(Boolean);
  return voiceGeneticResolver(text,{extraNames:extra});
}
function voiceStockItemMatches(item,genetic){
  if(!genetic)return true;
  const names=[item.nombre_historico,state.geneticas.find(g=>String(g.id)===String(item.genetica_id))?.nombre,state.geneticas.find(g=>String(g.id)===String(item.genetica_id))?.nomenclatura].filter(Boolean).map(normalizeVoiceText);
  return names.includes(genetic.key);
}
function executeVoiceStockQuery(rawText){
  const text=normalizeVoiceText(rawText);
  if(!canViewStock()){
    const stockWords=['stock','existencia','existencias','disponible','disponibles','movimiento','movimientos','salida','salidas','entrada','entradas','ajuste','ajustes','medrano','consumo interno','descarte'];
    if(stockWords.some(w=>text.includes(w)))return {ok:true,message:'Tu usuario no tiene acceso a Stock Palestina.'};
    return null;
  }
  // Si la frase habla explícitamente de tareas, no debe caer nunca en Stock aunque diga 'queda/quedan'.
  const taskWords=['tarea','tareas','pendiente','pendientes','realizada','realizadas','completada','completadas','responsable','responsables','quien hizo','quienes hicieron'];
  if(taskWords.some(w=>text.includes(w)))return null;
  const stockWords=['stock','existencia','existencias','disponible','disponibles','queda','quedan','movimiento','movimientos','salida','salidas','entrada','entradas','ajuste','ajustes','medrano','consumo interno','descarte','descarto','descartado'];
  if(!stockWords.some(w=>text.includes(w)))return null;

  const room=voiceRoomFromText(text,{allowContext:false});
  const cycleNumber=voiceCycleNumberFromText(text);
  const geneticResult=voiceStockGeneticFromText(text);
  const ambiguity=voiceGeneticAmbiguityMessage(geneticResult);if(ambiguity)return {ok:true,message:ambiguity};
  const genetic=geneticResult.match;
  const range=voiceStockDateRange(text);
  const wantsMovements=text.includes('movimiento')||text.includes('salida')||text.includes('entrada')||text.includes('ajuste')||text.includes('medrano')||text.includes('consumo interno')||text.includes('descarte')||text.includes('descarto')||text.includes('descartado');

  if(wantsMovements){
    let moves=[...state.stockMovements];
    if(room){const ids=new Set(state.stockCycles.filter(c=>c.sala===room).map(c=>String(c.id)));moves=moves.filter(m=>ids.has(String(m.ciclo_id)));}
    if(cycleNumber!==null){const ids=new Set(state.stockCycles.filter(c=>(!room||c.sala===room)&&Number(c.ciclo)===cycleNumber).map(c=>String(c.id)));moves=moves.filter(m=>ids.has(String(m.ciclo_id)));}
    if(genetic)moves=moves.filter(m=>{
      const item=state.stockItems.find(i=>String(i.id)===String(m.existencia_id));
      const key=normalizeVoiceText(m.nombre_historico||item?.nombre_historico||stockMovementTitle(m));
      return key===genetic.key||voiceStockItemMatches(item||{},genetic);
    });
    let type=null,destination=null;
    if(text.includes('salida'))type='salida';
    else if(text.includes('entrada'))type='entrada';
    else if(text.includes('ajuste'))type='ajuste';
    if(text.includes('medrano'))destination='medrano';
    else if(text.includes('consumo interno'))destination='consumo interno';
    else if(text.includes('descarte')||text.includes('descarto')||text.includes('descartado'))destination='descarte';
    if(type)moves=moves.filter(m=>normalizeVoiceText(m.tipo||'')===type);
    if(destination)moves=moves.filter(m=>normalizeVoiceText(m.destino||'').includes(destination));
    if(range)moves=moves.filter(m=>{const d=voiceMovementDateValue(m);return d&&diff(range.start,d)<=0&&diff(d,range.end)<=0;});
    moves.sort((a,b)=>String(b.fecha||'').localeCompare(String(a.fecha||''))||String(b.created_at||'').localeCompare(String(a.created_at||'')));
    const total=moves.reduce((sum,m)=>sum+(Number(m.gramos)||0),0);
    const scope=[room,cycleNumber!==null?`ciclo ${cycleNumber}`:null,genetic?.label,range?.label].filter(Boolean).join(' · ');
    if(!moves.length)return {ok:true,message:`No encontré movimientos${scope?` para ${scope}`:''}${destination?` con destino ${destination}`:''}.`};
    const details=moves.slice(0,6).map(m=>{
      const c=state.stockCycles.find(x=>String(x.id)===String(m.ciclo_id));
      return `${stockMovementDate(m)} · ${c?`${c.sala} ciclo ${c.ciclo} · `:''}${stockMovementTitle(m)} · ${m.tipo}${m.destino?` a ${m.destino}`:''} · ${formatGrams(m.gramos)}`;
    });
    return {ok:true,message:`Encontré ${moves.length} movimiento${moves.length===1?'':'s'}${scope?` (${scope})`:''}, por ${formatGrams(total)} en total. ${voiceList(details,6)}.`};
  }

  let cycles=state.stockCycles.filter(c=>(!room||c.sala===room)&&(cycleNumber===null||Number(c.ciclo)===cycleNumber));
  if((room||cycleNumber!==null)&&!cycles.length)return {ok:true,message:`No encontré stock para ${[room,cycleNumber!==null?`ciclo ${cycleNumber}`:null].filter(Boolean).join(' · ')}.`};
  if(!room&&cycleNumber!==null){
    const byCycle=cycles.reduce((acc,c)=>{acc[c.sala]=(acc[c.sala]||0)+stockCycleCurrent(c);return acc;},{});
    const parts=Object.entries(byCycle).map(([sala,total])=>`${sala}: ${formatGrams(total)}`);
    if(!genetic)return {ok:true,message:`Stock actual del ciclo ${cycleNumber}: ${parts.join('; ')||'sin stock cargado'}.`};
  }
  const cycleIds=new Set(cycles.map(c=>String(c.id)));
  const items=state.stockItems.filter(i=>cycleIds.has(String(i.ciclo_id))&&voiceStockItemMatches(i,genetic));
  const total=items.reduce((sum,i)=>sum+stockItemCurrent(i),0);
  const scope=[genetic?.label,room,cycleNumber!==null?`ciclo ${cycleNumber}`:null].filter(Boolean).join(' · ');
  if(genetic){
    if(!items.length)return {ok:true,message:`No encontré stock cargado de ${genetic.label}${room?` en ${room}`:''}${cycleNumber!==null?` ciclo ${cycleNumber}`:''}.`};
    const breakdown=[];
    for(const i of items){const c=state.stockCycles.find(x=>String(x.id)===String(i.ciclo_id));const cur=stockItemCurrent(i);if(cur>0)breakdown.push(`${c?.sala||'Sala'} ciclo ${c?.ciclo??'—'}: ${formatGrams(cur)}`);}
    return {ok:true,message:`Stock actual de ${genetic.label}${room?` en ${room}`:''}${cycleNumber!==null?` ciclo ${cycleNumber}`:''}: ${formatGrams(total)}${breakdown.length?`. ${voiceList(breakdown,8)}`:''}.`};
  }
  if(room&&cycleNumber!==null)return {ok:true,message:`Stock actual de ${room}, ciclo ${cycleNumber}: ${formatGrams(total)}.`};
  if(room)return {ok:true,message:`Stock actual de ${room}: ${formatGrams(total)}.`};
  const grand=state.stockCycles.reduce((sum,c)=>sum+stockCycleCurrent(c),0);
  const byRoom=['Flora 1','Flora 2','Flora 3'].map(r=>`${r}: ${formatGrams(state.stockCycles.filter(c=>c.sala===r).reduce((sum,c)=>sum+stockCycleCurrent(c),0))}`);
  return {ok:true,message:`Stock total actual en Palestina: ${formatGrams(grand)}. ${byRoom.join('; ')}.`};
}



// V3.16.9 — Carga de cosechas por voz.
// La voz prepara el formulario y agrega pesadas, pero nunca guarda en Supabase automáticamente.
function voiceHarvestDialogOpen(){return Boolean($('harvest-dialog')?.open)}
function voicePlainText(value=''){
  return String(value||'').toLocaleLowerCase('es-AR').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/,/g,'.').replace(/[^a-z0-9.\s]/g,' ').replace(/\s+/g,' ').trim();
}
function voiceSpanishInteger(value=''){
  const clean=voicePlainText(value);
  if(!clean)return null;
  const direct=clean.match(/(?:^|\s)(\d+(?:\.\d+)?)(?:\s|$)/);
  if(direct)return Number(direct[1]);
  const units={un:1,uno:1,una:1,dos:2,tres:3,cuatro:4,cinco:5,seis:6,siete:7,ocho:8,nueve:9};
  const teens={diez:10,once:11,doce:12,trece:13,catorce:14,quince:15,dieciseis:16,diecisiete:17,dieciocho:18,diecinueve:19};
  const twenties={veinte:20,veintiuno:21,veintiuna:21,veintidos:22,veintitres:23,veinticuatro:24,veinticinco:25,veintiseis:26,veintisiete:27,veintiocho:28,veintinueve:29};
  const tens={treinta:30,cuarenta:40,cincuenta:50,sesenta:60,setenta:70,ochenta:80,noventa:90};
  const hundreds={cien:100,ciento:100,doscientos:200,doscientas:200,trescientos:300,trescientas:300,cuatrocientos:400,cuatrocientas:400,quinientos:500,quinientas:500,seiscientos:600,seiscientas:600,setecientos:700,setecientas:700,ochocientos:800,ochocientas:800,novecientos:900,novecientas:900};
  let total=0,current=0,seen=false;
  for(const token of clean.split(' ')){
    if(token==='y')continue;
    if(token==='mil'){
      total+=(current||1)*1000;current=0;seen=true;continue;
    }
    if(token in hundreds){current+=hundreds[token];seen=true;continue;}
    if(token in teens){current+=teens[token];seen=true;continue;}
    if(token in twenties){current+=twenties[token];seen=true;continue;}
    if(token in tens){current+=tens[token];seen=true;continue;}
    if(token in units){current+=units[token];seen=true;continue;}
  }
  return seen?total+current:null;
}
function voiceNumberPhraseBeforeUnit(clean,unitPattern){
  const tokens=clean.split(' ');
  const idx=tokens.findIndex(t=>unitPattern.test(t));
  if(idx<0)return null;
  const numberWords=new Set(['un','uno','una','dos','tres','cuatro','cinco','seis','siete','ocho','nueve','diez','once','doce','trece','catorce','quince','dieciseis','diecisiete','dieciocho','diecinueve','veinte','veintiuno','veintiuna','veintidos','veintitres','veinticuatro','veinticinco','veintiseis','veintisiete','veintiocho','veintinueve','treinta','cuarenta','cincuenta','sesenta','setenta','ochenta','noventa','cien','ciento','doscientos','doscientas','trescientos','trescientas','cuatrocientos','cuatrocientas','quinientos','quinientas','seiscientos','seiscientas','setecientos','setecientas','ochocientos','ochocientas','novecientos','novecientas','mil','y']);
  const picked=[];
  for(let i=idx-1;i>=0;i--){
    const t=tokens[i];
    if(/^\d+(?:\.\d+)?$/.test(t)||numberWords.has(t)){picked.unshift(t);continue;}
    break;
  }
  return picked.length?voiceSpanishInteger(picked.join(' ')):null;
}
function voiceWeightFromText(rawText=''){
  const clean=voicePlainText(rawText);
  if(!clean)return null;
  // Casos naturales: “medio kilo” / “un kilo y medio”.
  if(/\bmedio\s+kilo(?:s|gramos?)?\b/.test(clean))return 500;
  const kiloMatch=clean.match(/\b(kilo|kilos|kg|kilogramo|kilogramos)\b/);
  if(kiloMatch){
    const unit=kiloMatch[1], before=clean.slice(0,kiloMatch.index+unit.length);
    let kilos=voiceNumberPhraseBeforeUnit(before,/^(kilo|kilos|kg|kilogramo|kilogramos)$/);
    if(kilos==null&&/\bun\s+(?:kilo|kg|kilogramo)/.test(clean))kilos=1;
    if(kilos==null)kilos=1;
    let grams=0;
    const after=clean.slice((kiloMatch.index||0)+unit.length).trim();
    if(/^y\s+medio\b/.test(after))grams=500;
    else{
      const gramsUnit=after.match(/\b(gramo|gramos|g)\b/);
      const segment=gramsUnit?after.slice(0,gramsUnit.index):after;
      const extra=voiceSpanishInteger(segment);
      if(extra!=null&&extra<1000)grams=extra;
    }
    return Math.round((Number(kilos)*1000+grams)*100)/100;
  }
  const gramUnit=clean.match(/\b(gramo|gramos|g)\b/);
  if(gramUnit){
    const before=clean.slice(0,gramUnit.index+gramUnit[1].length);
    const grams=voiceNumberPhraseBeforeUnit(before,/^(gramo|gramos|g)$/);
    if(grams!=null)return Math.round(Number(grams)*100)/100;
  }
  // Con el formulario de cosecha abierto permitimos “Gomu Gomu 850”.
  const trailing=clean.match(/(?:^|\s)(\d+(?:\.\d+)?)\s*$/);
  return trailing?Number(trailing[1]):null;
}
function voiceHarvestFormPhraseLooksRelevant(rawText=''){
  if(!voiceHarvestDialogOpen())return false;
  const text=normalizeVoiceText(rawText);
  if(/\b(meta|plantas|pesada|pesadas|pasada|pasadas|pesaje|pesajes|cosecha|guardar|cancelar|quitar|sacar|borrar|eliminar|corregir|cambiar|modificar)\b/.test(text))return true;
  const weight=voiceWeightFromText(rawText);
  if(!(weight>0))return false;
  const geneticResult=voiceGeneticResolver(rawText);
  return Boolean(geneticResult?.match||geneticResult?.ambiguous);
}
function voiceHarvestAddLine(genetic,grams){
  const container=$('harvest-lines');if(!container||!genetic?.genetic)return false;
  container.insertAdjacentHTML('beforeend',harvestLineTemplate({genetica_id:genetic.genetic.id,gramos:Number(grams)}));
  bindHarvestLines();
  const row=container.lastElementChild;row?.scrollIntoView?.({block:'nearest',behavior:'smooth'});
  return true;
}
function voiceHarvestCurrentTotal(){
  return [...($('harvest-lines')?.querySelectorAll('.harvest-line')||[])].reduce((sum,row)=>sum+(Number(row.querySelector('.harvest-line-grams')?.value)||0),0);
}
function executeVoiceHarvestAction(rawText){
  const text=normalizeVoiceText(rawText);
  if(!canViewHarvests()&&(text.includes('cosecha')||state.view==='harvests'))return {ok:true,message:'La carga y edición de cosechas está reservada a administradores.'};
  const dialogOpen=voiceHarvestDialogOpen();
  const createAction=/(^|\s)(nueva|nuevo|crear|crea|cargar|carga|registrar|registra|agregar|agrega)(\s|$)/.test(text)&&(text.includes('cosecha')||text.includes('cosechas'));

  if(!dialogOpen&&createAction){
    if(!canEditTasks())return {ok:true,message:'Tu usuario no tiene permiso para cargar cosechas.'};
    if(state.view!=='harvests')return {ok:true,message:'Para cargar una cosecha por voz, abrí Cosechas y repetí la orden. Así Rainbows modifica únicamente esa sección.'};
    const room=voiceRoomFromText(text,{allowContext:false});
    if(!room||!/^Flora [123]$/.test(room))return {ok:true,message:'Entendí que querés cargar una cosecha, pero necesito la sala. Decime por ejemplo: “Nueva cosecha de Flora 3 ciclo 10”.'};
    const d=voiceHasExplicitDate(text)?voiceDateFromText(text):today();
    const rule=rr(room);
    const spokenCycle=voiceCycleNumberFromText(text);
    const inferredCycle=rule?cycleNumber(rule,d):null;
    const cycleValue=spokenCycle||inferredCycle;
    if(!cycleValue)return {ok:true,message:'No pude determinar el ciclo de la cosecha. Decime por ejemplo: “Nueva cosecha de Flora 3 ciclo 10”.'};
    openHarvest();
    $('harvest-date').value=ymd(d);$('harvest-room').value=room;$('harvest-cycle').value=String(cycleValue);
    return {ok:true,message:`Preparé una nueva cosecha de ${room}, ciclo ${cycleValue}, con fecha ${nice(d)}. Ahora podés decir cada pesada, por ejemplo: “Gomu Gomu 850 gramos”, y después seleccionar su tamaño. Nada se guarda hasta que toques Guardar.`};
  }

  if(!dialogOpen)return null;
  if(!canEditTasks())return {ok:true,message:'Tu usuario no tiene permiso para editar cosechas.'};

  if(/\b(guardar|grabar|confirmar)\s+(?:la\s+)?cosecha\b/.test(text))return {ok:true,message:'Por seguridad no guardo la cosecha por voz. Revisá el formulario y tocá Guardar cuando esté correcto.'};
  if(/\b(quitar|quita|sacar|saca|borra|borrar|eliminar|elimina)\s+(?:la\s+)?ultima\s+(?:pesada|pasada|pesaje|carga)\b/.test(text)){
    const rows=$('harvest-lines')?.querySelectorAll('.harvest-line');const last=rows?.[rows.length-1];
    if(!last)return {ok:true,message:'Todavía no hay pesadas para quitar.'};
    last.remove();updateHarvestLineTotal();
    return {ok:true,message:`Quité la última pesada. El total del formulario quedó en ${formatGrams(voiceHarvestCurrentTotal())}.`};
  }
  if(/\b(corregir|corregi|corrige|cambiar|cambia|modificar|modifica)\s+(?:la\s+)?ultima\s+(?:pesada|pasada|pesaje|carga)\b/.test(text)){
    const grams=voiceWeightFromText(rawText);const rows=$('harvest-lines')?.querySelectorAll('.harvest-line');const last=rows?.[rows.length-1];
    if(!last)return {ok:true,message:'Todavía no hay una pesada para corregir.'};
    if(!(grams>0))return {ok:true,message:'Decime el nuevo peso, por ejemplo: “Corregir última pesada a 920 gramos”.'};
    const input=last.querySelector('.harvest-line-grams');if(input)input.value=String(grams);updateHarvestLineTotal();
    return {ok:true,message:`Corregí la última pesada a ${formatGrams(grams)}. El total quedó en ${formatGrams(voiceHarvestCurrentTotal())}.`};
  }
  if(/\bmeta\b/.test(text)){
    const grams=voiceWeightFromText(rawText);
    if(!(grams>=0))return {ok:true,message:'Entendí que querés cargar la meta, pero no pude identificar los gramos.'};
    $('harvest-goal').value=String(grams);
    return {ok:true,message:`Cargué una meta de ${formatGrams(grams)} en el formulario. Revisala antes de guardar.`};
  }
  if(/\bplantas?\b/.test(text)){
    const m=voicePlainText(rawText).match(/(?:^|\s)(\d{1,4})\s+plantas?\b/);const count=m?Number(m[1]):voiceSpanishInteger(voicePlainText(rawText).replace(/\bplantas?\b.*$/,''));
    if(!(count>=0))return {ok:true,message:'Entendí que querés cargar la cantidad de plantas, pero no pude identificar el número.'};
    $('harvest-plants').value=String(Math.round(count));
    return {ok:true,message:`Cargué ${Math.round(count)} plantas en el formulario. Revisalo antes de guardar.`};
  }

  const grams=voiceWeightFromText(rawText);
  if(grams>0){
    const geneticResult=voiceGeneticResolver(rawText);
    const ambiguity=voiceGeneticAmbiguityMessage(geneticResult);if(ambiguity)return {ok:true,message:ambiguity};
    const genetic=geneticResult.match;
    if(!genetic?.genetic)return {ok:true,message:`Entendí ${formatGrams(grams)}, pero no pude identificar la genética. Decime nombre o nomenclatura junto con el peso.`};
    voiceHarvestAddLine(genetic,grams);
    return {ok:true,message:`Agregué ${genetic.label}: ${formatGrams(grams)}. Total actual: ${formatGrams(voiceHarvestCurrentTotal())}. Podés decir la siguiente pesada.`};
  }

  // Si estamos dentro del formulario pero la frase no parece una acción de cosecha,
  // dejamos que continúen funcionando las consultas/navegación globales.
  return null;
}


// V3.16.11 — Preparación de movimientos de Stock por voz.
// Nunca guarda automáticamente: la voz solo abre/completa el formulario existente.
function voiceStockMovementDialogOpen(){return Boolean($('stock-movement-dialog')?.open)}
function voiceStockMovementCycleContext(room=null,cycleNumber=null){
  let cycles=state.stockCycles.filter(c=>(!room||c.sala===room)&&(cycleNumber===null||Number(c.ciclo)===Number(cycleNumber)));
  if(state.stockCycle){
    const selected=cycles.find(c=>String(c.id)===String(state.stockCycle));
    if(selected)return {cycle:selected,ambiguous:false};
  }
  if(cycleNumber!==null){
    if(cycles.length===1)return {cycle:cycles[0],ambiguous:false};
    if(cycles.length>1)return {cycle:null,ambiguous:true,cycles};
    return {cycle:null,ambiguous:false,cycles:[]};
  }
  const withStock=cycles.filter(c=>stockCycleCurrent(c)>0.0001).sort((a,b)=>Number(b.ciclo)-Number(a.ciclo));
  if(withStock.length===1)return {cycle:withStock[0],ambiguous:false};
  if(withStock.length>1)return {cycle:null,ambiguous:true,cycles:withStock};
  if(cycles.length===1)return {cycle:cycles[0],ambiguous:false};
  return {cycle:null,ambiguous:cycles.length>1,cycles};
}
function voiceStockMovementRowForGenetic(genetic){
  if(!genetic)return null;
  return [...($('stock-movement-items')?.querySelectorAll('[data-stock-movement-row]')||[])].find(row=>{
    const item=state.stockItems.find(x=>String(x.id)===String(row.dataset.itemId));
    return item&&voiceStockItemMatches(item,genetic);
  })||null;
}
function voiceSetStockMovementRow(row,grams){
  if(!row)return false;
  const check=row.querySelector('.stock-movement-check');
  const input=row.querySelector('.stock-movement-item-grams');
  if(!check||!input||check.disabled)return false;
  check.checked=true;input.disabled=false;input.value=String(Math.round(Number(grams)*100)/100);updateStockMovementSummary();
  row.scrollIntoView?.({block:'nearest',behavior:'smooth'});return true;
}
function voiceStockMovementFormPhraseLooksRelevant(rawText=''){
  if(!voiceStockMovementDialogOpen())return false;
  const text=normalizeVoiceText(rawText);
  if(/\b(usar todo|todo disponible|seleccionar todas|selecciona todas|limpiar|borrar seleccion|destino|origen|salida|entrada|quitar|sacar|borrar|eliminar|cambiar|corregir|modificar)\b/.test(text))return true;
  const weight=voiceWeightFromText(rawText);
  const geneticResult=voiceStockGeneticFromText(rawText);
  if(weight>0&&(geneticResult?.match||geneticResult?.ambiguous))return true;
  if(/\btodo\b/.test(text)&&(geneticResult?.match||geneticResult?.ambiguous))return true;
  return false;
}
function executeVoiceStockMovementAction(rawText){
  const text=normalizeVoiceText(rawText),dialogOpen=voiceStockMovementDialogOpen();
  if(dialogOpen){
    if(!canEditTasks())return {ok:true,message:'Tu usuario no tiene permiso para registrar movimientos de Stock.'};
    if(/\b(guardar|grabar|confirmar)\b/.test(text)&&(text.includes('stock')||text.includes('movimiento')))
      return {ok:true,message:'Por seguridad no guardo movimientos de Stock por voz. Revisá el formulario y tocá Guardar movimientos cuando esté correcto.'};
    if(/\b(usar|cargar|poner)\s+(?:todo\s+)?(?:el\s+)?(?:stock\s+)?disponible\b/.test(text)||text==='usar todo disponible'){
      if($('stock-movement-type').value!=='salida')return {ok:true,message:'“Usar todo disponible” solo corresponde a una salida. Cambiá el tipo a salida o decime “tipo salida”.'};
      useAllAvailableStock();
      return {ok:true,message:`Cargué todo el stock disponible de las genéticas con saldo. ${$('stock-movement-summary').textContent} Revisá antes de guardar.`};
    }
    if(/\b(seleccionar|selecciona|marcar|marca)\s+(?:a\s+)?todas\b/.test(text)){
      selectAllStockMovementItems();return {ok:true,message:`Seleccioné todas las genéticas disponibles. ${$('stock-movement-summary').textContent}`};
    }
    if(/\b(limpiar|limpia|borrar|borra)\s+(?:la\s+)?seleccion\b/.test(text)||text==='limpiar'){
      clearStockMovementItems();return {ok:true,message:'Limpié la selección de genéticas del movimiento.'};
    }
    if(/\btipo\s+entrada\b/.test(text)||text==='entrada'){$('stock-movement-type').value='entrada';updateStockMovementItems();return {ok:true,message:'Cambié el movimiento a entrada. Revisá las cantidades antes de guardar.'};}
    if(/\btipo\s+salida\b/.test(text)||text==='salida'){$('stock-movement-type').value='salida';updateStockMovementItems();return {ok:true,message:'Cambié el movimiento a salida. Revisá las cantidades antes de guardar.'};}
    if(/\bdestino\s+medrano\b/.test(text)||/\b(?:a|hacia)\s+medrano\b/.test(text)){$('stock-movement-destination').value='Medrano';return {ok:true,message:'Puse Medrano como destino del movimiento.'};}
    if(voiceHasExplicitDate(text)&&(/\bfecha\b/.test(text)||text.split(' ').length<=5)){
      const d=voiceDateFromText(text);$('stock-movement-date').value=ymd(d);return {ok:true,message:`Puse fecha ${nice(d)} en el movimiento.`};
    }
    const geneticResult=voiceStockGeneticFromText(rawText);
    const ambiguity=voiceGeneticAmbiguityMessage(geneticResult);if(ambiguity)return {ok:true,message:ambiguity};
    const genetic=geneticResult.match;
    if(genetic){
      const row=voiceStockMovementRowForGenetic(genetic);
      if(!row)return {ok:true,message:`No encontré ${genetic.label} dentro del ciclo seleccionado para este movimiento.`};
      const remove=/\b(quitar|quita|sacar|saca|borrar|borra|eliminar|elimina)\b/.test(text);
      if(remove){const check=row.querySelector('.stock-movement-check'),input=row.querySelector('.stock-movement-item-grams');check.checked=false;input.value='';input.disabled=true;updateStockMovementSummary();return {ok:true,message:`Quité ${genetic.label} del movimiento.`};}
      const wantsAll=/\b(todo|toda|completo|completa)\b/.test(text);
      let grams=voiceWeightFromText(rawText);
      if(wantsAll&&$('stock-movement-type').value==='salida')grams=Number(row.dataset.current)||0;
      if(!(grams>0))return {ok:true,message:`Entendí ${genetic.label}, pero necesito la cantidad. Podés decir “${genetic.label} 850 gramos” o “todo de ${genetic.label}”.`};
      const available=Number(row.dataset.current)||0;
      if($('stock-movement-type').value==='salida'&&grams>available+0.0001)return {ok:true,message:`No puedo preparar ${formatGrams(grams)} de ${genetic.label}: hay ${formatGrams(available)} disponibles.`};
      if(!voiceSetStockMovementRow(row,grams))return {ok:true,message:`No pude seleccionar ${genetic.label} para este movimiento.`};
      return {ok:true,message:`Cargué ${genetic.label}: ${formatGrams(grams)}. ${$('stock-movement-summary').textContent}`};
    }
    return null;
  }

  const createAction=(/\b(mover|move|trasladar|traslada|transferir|transfiere|registrar|registra|crear|crea|cargar|carga)\b/.test(text)&&/\b(stock|movimiento|salida|entrada)\b/.test(text))||/\b(?:mover|trasladar)\s+todo\b/.test(text);
  if(!createAction)return null;
  if(!canEditTasks())return {ok:true,message:'Tu usuario no tiene permiso para registrar movimientos de Stock.'};
  if(state.view!=='stock')return {ok:true,message:'Para preparar un movimiento por voz, abrí Stock Palestina y repetí la orden. Así Rainbows modifica únicamente esa sección.'};
  const room=voiceRoomFromText(text,{allowContext:false})||state.stockRoom||null;
  const cycleNumber=voiceCycleNumberFromText(text);
  const context=voiceStockMovementCycleContext(room,cycleNumber);
  if(!context.cycle){
    if(!room)return {ok:true,message:'Entendí que querés registrar un movimiento, pero necesito la sala y el ciclo. Decime por ejemplo: “Mover todo el stock de Flora 3 ciclo 9 a Medrano”.'};
    if(context.ambiguous)return {ok:true,message:`Encontré más de un ciclo posible de ${room}. Decime el ciclo para evitar mover stock equivocado.`};
    return {ok:true,message:`No encontré un ciclo de Stock que coincida con ${room}${cycleNumber!==null?` ciclo ${cycleNumber}`:''}.`};
  }
  const type=text.includes('entrada')?'entrada':'salida';
  const d=voiceHasExplicitDate(text)?voiceDateFromText(text):today();
  if(!openStockMovement(context.cycle.id))return {ok:true,message:'Revisá el envío pendiente antes de preparar otro movimiento.'};
  $('stock-movement-type').value=type;updateStockMovementItems();
  $('stock-movement-date').value=ymd(d);
  if(text.includes('medrano'))$('stock-movement-destination').value='Medrano';
  const wantsAll=/\b(todo|todas|completo|completa)\b/.test(text)&&/\bstock\b/.test(text);
  if(wantsAll&&type==='salida')useAllAvailableStock();
  const dest=$('stock-movement-destination').value.trim();
  return {ok:true,message:`Preparé una ${type} de Stock de ${context.cycle.sala}, ciclo ${context.cycle.ciclo}${dest?` ${type==='salida'?'hacia':'desde'} ${dest}`:''}${wantsAll?`, usando todo el stock disponible`:''}. Revisá cantidades y tocá Guardar movimientos cuando esté correcto.`};
}

function voiceHarvestYearFromText(text){
  const clean=normalizeVoiceText(text),base=today();
  const m=clean.match(/\b(20\d{2})\b/);
  if(m)return Number(m[1]);
  if(clean.includes('este ano')||clean.includes('este año'))return base.getFullYear();
  if(clean.includes('ano pasado')||clean.includes('año pasado'))return base.getFullYear()-1;
  return null;
}
function voiceHarvestGeneticFromText(text){
  const extra=state.cosechaDetalles.map(d=>d.nombre_historico).filter(Boolean);
  return voiceGeneticResolver(text,{extraNames:extra});
}
function voiceHarvestDetailMatches(row,genetic){
  if(!genetic)return true;
  const g=state.geneticas.find(x=>String(x.id)===String(row.genetica_id));
  const names=[row.nombre_historico,g?.nombre,g?.nomenclatura].filter(Boolean).map(normalizeVoiceText);
  return names.includes(genetic.key);
}
function voiceHarvestLabel(h){
  return `${h.sala} ciclo ${h.ciclo} (${parse(h.fecha).toLocaleDateString('es-AR')}): ${formatGrams(h.total_gramos)}`;
}
function executeVoiceHarvestQuery(rawText){
  const text=normalizeVoiceText(rawText);
  if(!canViewHarvests()){
    // Las preguntas de calendario ("cuándo se cosecha") siguen permitidas y las resuelve Salas.
    if(text.includes('cuando')&&(text.includes('cosecha')||text.includes('cosechar')))return null;
    const harvestWords=['cosecha','cosechas','cosecho','cosechado','produjo','produccion','rindio','rinde','rendimiento','meta','desvio'];
    if(harvestWords.some(w=>text.includes(w)))return {ok:true,message:'Los resultados de cosecha están reservados a administradores.'};
    return null;
  }
  // “¿Cuándo se cosecha...?” es una consulta de calendario de sala, no de resultados históricos.
  if(text.includes('cuando')&&(text.includes('cosecha')||text.includes('cosechar')))return null;
  const harvestWords=['cosecha','cosechas','cosecho','cosechado','produjo','produccion','produccion total','rindio','rinde','rendimiento','meta','desvio'];
  if(!harvestWords.some(w=>text.includes(w)))return null;

  const room=voiceRoomFromText(text,{allowContext:false});
  const cycleNumber=voiceCycleNumberFromText(text);
  const year=voiceHarvestYearFromText(text);
  const geneticResult=voiceHarvestGeneticFromText(text);
  const ambiguity=voiceGeneticAmbiguityMessage(geneticResult);if(ambiguity)return {ok:true,message:ambiguity};
  const genetic=geneticResult.match;
  const wantsLast=text.includes('ultima cosecha')||text.includes('ultimo ciclo')||text.includes('cosecha mas reciente')||text.includes('ultima que se cosecho');
  const wantsTopGenetic=(text.includes('genetica')||text.includes('variedad'))&&(text.includes('mas produjo')||text.includes('produjo mas')||text.includes('mayor produccion')||text.includes('rindio mas'));
  const wantsDeviation=text.includes('desvio')||text.includes('respecto de la meta')||text.includes('contra la meta')||text.includes('sobre la meta');
  const wantsGoal=text.includes('meta')&&!wantsDeviation;

  let hs=state.cosechas.filter(h=>(!room||h.sala===room)&&(cycleNumber===null||Number(h.ciclo)===cycleNumber)&&(year===null||String(h.fecha).startsWith(String(year))));
  hs.sort((a,b)=>String(b.fecha||'').localeCompare(String(a.fecha||''))||Number(b.ciclo)-Number(a.ciclo));

  if(wantsLast){
    const h=hs[0]||null;
    if(!h)return {ok:true,message:`No encontré cosechas${room?` de ${room}`:''}${year?` en ${year}`:''}.`};
    const dev=harvestDeviation(h);
    return {ok:true,message:`La última cosecha${room?` de ${room}`:''} fue el ${parse(h.fecha).toLocaleDateString('es-AR')}, ciclo ${h.ciclo}: ${formatGrams(h.total_gramos)}${h.meta_gramos?`, meta ${formatGrams(h.meta_gramos)}`:''}${dev==null?'':`, desvío ${dev>=0?'+':''}${dev.toFixed(1)}%`}.`};
  }

  if((cycleNumber!==null||room)&&hs.length===1&&(wantsDeviation||wantsGoal)){
    const h=hs[0],dev=harvestDeviation(h);
    if(wantsGoal)return {ok:true,message:`La meta de ${h.sala}, ciclo ${h.ciclo}, fue ${h.meta_gramos?formatGrams(h.meta_gramos):'no registrada'}. La cosecha real fue ${formatGrams(h.total_gramos)}.`};
    return {ok:true,message:dev==null?`La cosecha de ${h.sala}, ciclo ${h.ciclo}, no tiene una meta registrada para calcular desvío.`:`${h.sala}, ciclo ${h.ciclo}: total ${formatGrams(h.total_gramos)}, meta ${formatGrams(h.meta_gramos)}, desvío ${dev>=0?'+':''}${dev.toFixed(1)}%.`};
  }

  if(wantsTopGenetic){
    if(!hs.length)return {ok:true,message:`No encontré cosechas con esos filtros.`};
    const ids=new Set(hs.map(h=>String(h.id))),totals=new Map();
    state.cosechaDetalles.filter(d=>ids.has(String(d.cosecha_id))).forEach(d=>{
      const name=harvestGeneticName(d);totals.set(name,(totals.get(name)||0)+(Number(d.gramos)||0));
    });
    const top=[...totals.entries()].sort((a,b)=>b[1]-a[1])[0];
    if(!top)return {ok:true,message:'Las cosechas encontradas no tienen desglose por genética cargado.'};
    const scope=[room,cycleNumber!==null?`ciclo ${cycleNumber}`:null,year].filter(Boolean).join(' · ');
    return {ok:true,message:`La genética con mayor producción${scope?` en ${scope}`:''} fue ${top[0]} con ${formatGrams(top[1])}.`};
  }

  if(genetic){
    if(!hs.length)return {ok:true,message:`No encontré cosechas${room?` de ${room}`:''}${cycleNumber!==null?` ciclo ${cycleNumber}`:''}${year?` en ${year}`:''}.`};
    const ids=new Set(hs.map(h=>String(h.id)));
    const rows=state.cosechaDetalles.filter(d=>ids.has(String(d.cosecha_id))&&voiceHarvestDetailMatches(d,genetic));
    const total=rows.reduce((sum,d)=>sum+(Number(d.gramos)||0),0);
    if(!rows.length)return {ok:true,message:`No encontré producción de ${genetic.label}${room?` en ${room}`:''}${cycleNumber!==null?` ciclo ${cycleNumber}`:''}${year?` durante ${year}`:''}.`};
    const byHarvest=rows.map(d=>{const h=state.cosechas.find(x=>String(x.id)===String(d.cosecha_id));return h?`${h.sala} ciclo ${h.ciclo}: ${formatGrams(d.gramos)}`:null}).filter(Boolean);
    return {ok:true,message:`Producción de ${genetic.label}${year?` en ${year}`:''}${room?` en ${room}`:''}${cycleNumber!==null?` ciclo ${cycleNumber}`:''}: ${formatGrams(total)}. ${voiceList(byHarvest,8)}.`};
  }

  if(!hs.length)return {ok:true,message:`No encontré cosechas${room?` de ${room}`:''}${cycleNumber!==null?` ciclo ${cycleNumber}`:''}${year?` en ${year}`:''}.`};

  if(hs.length===1){
    const h=hs[0],dev=harvestDeviation(h),details=harvestDetails(h.id).sort((a,b)=>(Number(b.gramos)||0)-(Number(a.gramos)||0));
    const geneticParts=details.slice(0,6).map(d=>`${harvestGeneticName(d)}: ${formatGrams(d.gramos)}`);
    return {ok:true,message:`${h.sala}, ciclo ${h.ciclo}, cosechado el ${parse(h.fecha).toLocaleDateString('es-AR')}: ${formatGrams(h.total_gramos)}${h.meta_gramos?`. Meta ${formatGrams(h.meta_gramos)}`:''}${dev==null?'':`. Desvío ${dev>=0?'+':''}${dev.toFixed(1)}%`}${geneticParts.length?`. ${voiceList(geneticParts,6)}`:''}.`};
  }

  const total=hs.reduce((sum,h)=>sum+(Number(h.total_gramos)||0),0);
  const scope=[room,year].filter(Boolean).join(' · ');
  const breakdown=hs.slice(0,8).map(voiceHarvestLabel);
  return {ok:true,message:`Encontré ${hs.length} cosecha${hs.length===1?'':'s'}${scope?` para ${scope}`:''}, con ${formatGrams(total)} en total. ${voiceList(breakdown,8)}.`};
}


function voiceGeneticFromText(text){
  return voiceGeneticResolver(text);
}
function voiceGeneticLabel(g){
  return g.nomenclatura?`${g.nombre} (${g.nomenclatura})`:g.nombre;
}
function executeVoiceGeneticQuery(rawText){
  const text=normalizeVoiceText(rawText);
  const geneticResult=voiceGeneticFromText(text);
  const ambiguity=voiceGeneticAmbiguityMessage(geneticResult);if(ambiguity)return {ok:true,message:ambiguity};
  const genetic=geneticResult.match;
  const geneticWords=['genetica','geneticas','nomenclatura','linaje','cannabinoide','cannabinoides','indica','sativa','genotipo','variedad','variedades'];
  const looksLikeQuery=geneticWords.some(w=>text.includes(w))||Boolean(genetic);
  if(!looksLikeQuery)return null;

  // Evitamos tomar consultas ya pertenecientes al croquis o a cosechas.
  if(text.includes('cama')&&(text.includes('genetica')||text.includes('que hay')))return null;
  if((text.includes('produjo')||text.includes('produccion')||text.includes('cosecha'))&&(text.includes('genetica')||genetic))return null;

  const wantsActive=text.includes('activas')||text.includes('activa');
  const wantsArchived=text.includes('archivadas')||text.includes('archivada');
  const cannabinoidTokens=['thc','cbd','cbg'];
  const requestedCannabinoids=cannabinoidTokens.filter(c=>new RegExp(`(^|\\s)${c}(\\s|$)`).test(text));

  if(!genetic){
    let rows=[...state.geneticas];
    if(wantsActive)rows=rows.filter(g=>g.activa!==false);
    if(wantsArchived)rows=rows.filter(g=>g.activa===false);
    if(requestedCannabinoids.length){
      rows=rows.filter(g=>{const value=normalizeVoiceText(g.cannabinoides||'');return requestedCannabinoids.every(c=>value.includes(c));});
    }
    rows.sort((a,b)=>String(a.nombre||'').localeCompare(String(b.nombre||''),'es',{sensitivity:'base'}));
    if(!rows.length){
      const filter=[wantsActive?'activas':null,wantsArchived?'archivadas':null,requestedCannabinoids.length?`con ${requestedCannabinoids.join(' + ').toUpperCase()}`:null].filter(Boolean).join(' ');
      return {ok:true,message:`No encontré genéticas ${filter||'con esos filtros'}.`};
    }
    const labels=rows.map(voiceGeneticLabel);
    const scope=[wantsActive?'activas':null,wantsArchived?'archivadas':null,requestedCannabinoids.length?`con ${requestedCannabinoids.join(' + ').toUpperCase()}`:null].filter(Boolean).join(' ');
    return {ok:true,message:`Genéticas ${scope||'cargadas'}: ${voiceList(labels,12)}.`};
  }

  const g=genetic.genetic;
  const name=voiceGeneticLabel(g);
  if(text.includes('nomenclatura')||text.includes('codigo')||text.includes('abreviatura'))
    return {ok:true,message:`La nomenclatura de ${g.nombre} es ${g.nomenclatura||'no registrada'}.`};
  if(text.includes('linaje'))
    return {ok:true,message:`El linaje de ${name} es ${g.linaje||'no registrado'}.`};
  if(text.includes('cannabinoide')||text.includes('cannabinoides')||requestedCannabinoids.length)
    return {ok:true,message:`Los cannabinoides de ${name} son ${g.cannabinoides||'no registrados'}.`};
  if(text.includes('indica')||text.includes('sativa')||text.includes('genotipo'))
    return {ok:true,message:`El genotipo de ${name} es ${formatGenotype(g)}.`};
  if(text.includes('estado')||wantsActive||wantsArchived)
    return {ok:true,message:`${name} está ${g.activa===false?'archivada':'activa'}.`};

  const parts=[
    `nomenclatura ${g.nomenclatura||'no registrada'}`,
    `linaje ${g.linaje||'no registrado'}`,
    `cannabinoides ${g.cannabinoides||'no registrados'}`,
    `genotipo ${formatGenotype(g)}`,
    `estado ${g.activa===false?'archivada':'activa'}`
  ];
  return {ok:true,message:`${g.nombre}: ${parts.join('; ')}.`};
}

function executeVoiceRoomQuery(rawText){
  const text=normalizeVoiceText(rawText);
  const explicitRoom=voiceRoomFromText(text,{allowContext:false});
  const room=explicitRoom;
  const bedNumber=voiceBedNumberFromText(text);
  const floraRules=rules.filter(r=>r.type==='flora');

  const wantsBed=bedNumber!==null&&(text.includes('genetica')||text.includes('que hay')||text.includes('plantas hay')||text.includes('tiene la cama'));
  const wantsPlants=text.includes('cuantas plantas')||text.includes('cantidad de plantas');
  const wantsBeds=text.includes('cuantas camas')||text.includes('cantidad de camas');
  const wantsHarvest=text.includes('cuando')&&(text.includes('cosecha')||text.includes('cosechar'));
  const wantsFloraStart=text.includes('cuando')&&(text.includes('empieza flora')||text.includes('inicio flora')||text.includes('pasa a flora'));
  const wantsTransplant=text.includes('cuando')&&(text.includes('trasplante')||text.includes('entra a la sala'));
  const wantsTrimming=(text.includes('trimming')||text.includes('triming'))&&(text.includes('cuando')||text.includes('proximo')||text.includes('siguiente'));
  const wantsStatus=text.includes('semana')||text.includes('ciclo')||text.includes('estado')||text.includes('en que esta')||text.includes('en que estan')||text.includes('como esta')||text.includes('como estan');
  const looksLikeRoomQuery=wantsBed||wantsPlants||wantsBeds||wantsHarvest||wantsFloraStart||wantsTransplant||wantsTrimming||wantsStatus;
  if(!looksLikeRoomQuery)return null;

  const selectedRules=room?[rr(room)].filter(Boolean):floraRules;
  if(room&&!selectedRules.length)return null;

  if(wantsBed){
    const targetRules=selectedRules.filter(r=>r.type==='flora');
    if(room&&targetRules.length===0)return {ok:true,message:`${room} no usa el croquis de camas de las salas de flora.`};
    const answers=targetRules.map(r=>voiceGeneticSummaryForBed(r.name,bedNumber).message);
    return {ok:true,message:answers.join(' ')};
  }

  if(wantsPlants){
    const targetRules=selectedRules.filter(r=>r.type==='flora');
    if(room&&targetRules.length===0)return {ok:true,message:`${room} no usa el croquis de plantas de las salas de flora.`};
    const answers=targetRules.map(r=>{
      const bs=beds(r.name),all=bs.flatMap(plants),occupied=all.filter(p=>p.ocupada),used=bs.filter(b=>plants(b).some(p=>p.ocupada)).length;
      return `${r.name}: ${occupied.length} planta${occupied.length===1?'':'s'} en ${used} de ${bs.length} camas`;
    });
    return {ok:true,message:`Actualmente, ${answers.join('; ')}.`};
  }

  if(wantsBeds){
    const targetRules=selectedRules.filter(r=>r.type==='flora');
    if(room&&targetRules.length===0)return {ok:true,message:`${room} no usa camas de las salas de flora.`};
    const answers=targetRules.map(r=>{
      const bs=beds(r.name),used=bs.filter(b=>plants(b).some(p=>p.ocupada)).length;
      return `${r.name}: ${bs.length} camas, ${used} con plantas`;
    });
    return {ok:true,message:answers.join('; ')+'.'};
  }

  const d=voiceDateFromText(text);
  if(wantsHarvest){
    const targetRules=selectedRules.filter(r=>r.type==='flora');
    if(room&&targetRules.length===0)return {ok:true,message:`${room} no tiene ciclos de cosecha de floración.`};
    const answers=targetRules.map(r=>{const h=voiceNextHarvestDate(r,today());return `${r.name}: ${nice(h)} (ciclo ${harvestCycleNumber(r,h)})`;});
    return {ok:true,message:`Próxima cosecha programada: ${answers.join('; ')}.`};
  }
  if(wantsFloraStart){
    const targetRules=selectedRules.filter(r=>r.type==='flora');
    if(room&&targetRules.length===0)return {ok:true,message:`${room} no tiene inicio de floración por ciclo.`};
    const answers=targetRules.map(r=>{let fl=cycle(r,today()).fl;if(diff(today(),fl)>0)fl=add(fl,77);return `${r.name}: ${nice(fl)} (ciclo ${cycleNumber(r,fl)})`;});
    return {ok:true,message:`Próximo inicio de floración: ${answers.join('; ')}.`};
  }
  if(wantsTransplant){
    const targetRules=selectedRules.filter(r=>r.type==='flora');
    if(room&&targetRules.length===0)return {ok:true,message:`${room} no usa el trasplante cíclico de las salas de flora.`};
    const answers=targetRules.map(r=>{let tr=cycle(r,today()).tr;if(diff(today(),tr)>0)tr=add(tr,77);return `${r.name}: ${nice(tr)} (ciclo ${cycleNumber(r,tr)})`;});
    return {ok:true,message:`Próximo trasplante: ${answers.join('; ')}.`};
  }
  if(wantsTrimming){
    const targetRules=selectedRules.filter(r=>r.type==='flora');
    if(room&&targetRules.length===0)return {ok:true,message:`${room} no tiene trimming programado por ciclos de floración.`};
    const from=today();
    const matches=[];
    for(let offset=0;offset<=100;offset++){
      const day=add(from,offset);
      const trims=routine(day).filter(t=>t.room==='Sala de trabajo'&&String(t.task||'').startsWith('Trimming - '));
      for(const t of trims){
        const floraName=String(t.task||'').replace(/^Trimming - /,'');
        if(targetRules.some(r=>r.name===floraName))matches.push({day,floraName,detail:t.detail||''});
      }
      if(matches.length&&(!room||matches.some(x=>x.floraName===room))){
        if(room){
          const specific=matches.filter(x=>x.floraName===room).sort((a,b)=>a.day-b.day)[0];
          if(specific)return {ok:true,message:`Próximo trimming de ${room}: ${nice(specific.day)}${specific.detail?` · ${specific.detail}`:''}.`};
        }
        const earliest=matches.reduce((min,x)=>x.day<min?x.day:min,matches[0].day);
        const sameDay=matches.filter(x=>same(x.day,earliest));
        return {ok:true,message:`Próximo trimming: ${nice(earliest)} · ${sameDay.map(x=>x.floraName).join(' y ')}.`};
      }
    }
    return {ok:true,message:`No encontré un trimming programado en los próximos 100 días${room?` para ${room}`:''}.`};
  }
  if(wantsStatus){
    const answers=selectedRules.map(r=>`${r.name}: ${roomStatus(r,d)}`);
    return {ok:true,message:`El ${nice(d)}, ${answers.join('; ')}.`};
  }
  return null;
}
function executeVoiceTaskQuery(rawText){
  const text=normalizeVoiceText(rawText);
  const queryWords=['que tarea','que tareas','tareas hay','tareas tengo','tareas estan','pendiente','pendientes','que hizo','que hizo hoy','que hizo ayer','quien hizo','quienes hicieron','que tiene','que hay'];
  const looksLikeQuery=queryWords.some(x=>text.includes(x))||text.startsWith('cuantas tareas')||text.startsWith('cuantos pendientes');
  if(!looksLikeQuery)return null;
  const d=voiceDateFromText(text);
  const room=voiceRoomFromText(text);
  const employee=voiceEmployeeFromText(text);
  let ts=tasks(d);
  if(room)ts=ts.filter(t=>t.room===room);
  const wantsPending=text.includes('pendiente')||text.includes('faltan')||text.includes('falta hacer');
  const wantsWho=text.includes('quien hizo')||text.includes('quienes hicieron')||text.includes('quien realizo')||text.includes('quienes realizaron');
  const wantsDone=text.includes('realizada')||text.includes('realizadas')||text.includes('completada')||text.includes('completadas')||text.includes('que hizo');
  if(employee){
    const byEmployee=ts.filter(t=>done(t)&&names(t).some(n=>normalizeVoiceText(n)===normalizeVoiceText(employee.nombre)));
    if(!byEmployee.length)return {ok:true,message:`${employee.nombre} no figura como responsable de tareas realizadas el ${nice(d)}${room?` en ${room}`:''}.`};
    return {ok:true,message:`${employee.nombre} realizó ${byEmployee.length} tarea${byEmployee.length===1?'':'s'} el ${nice(d)}${room?` en ${room}`:''}: ${voiceList(byEmployee.map(voiceTaskLabel))}.`};
  }
  if(wantsWho){
    const completed=ts.filter(done);
    if(!completed.length)return {ok:true,message:`No hay tareas realizadas registradas el ${nice(d)}${room?` en ${room}`:''}.`};
    const detail=completed.map(t=>{
      const responsible=names(t);
      return `${voiceTaskLabel(t)}: ${responsible.length?voiceList(responsible,6):'sin responsable registrado'}`;
    });
    return {ok:true,message:`Responsables de las tareas realizadas el ${nice(d)}${room?` en ${room}`:''}: ${voiceList(detail,10)}.`};
  }
  if(wantsPending){
    const pending=ts.filter(t=>!done(t));
    if(!pending.length)return {ok:true,message:`No hay tareas pendientes el ${nice(d)}${room?` en ${room}`:''}.`};
    return {ok:true,message:`Hay ${pending.length} tarea${pending.length===1?'':'s'} pendiente${pending.length===1?'':'s'} el ${nice(d)}${room?` en ${room}`:''}: ${voiceList(pending.map(voiceTaskLabel))}.`};
  }
  if(wantsDone){
    const completed=ts.filter(done);
    if(!completed.length)return {ok:true,message:`No hay tareas realizadas registradas el ${nice(d)}${room?` en ${room}`:''}.`};
    return {ok:true,message:`Hay ${completed.length} tarea${completed.length===1?'':'s'} realizada${completed.length===1?'':'s'} el ${nice(d)}${room?` en ${room}`:''}: ${voiceList(completed.map(voiceTaskLabel))}.`};
  }
  if(!ts.length)return {ok:true,message:`No hay tareas programadas el ${nice(d)}${room?` en ${room}`:''}.`};
  const completed=ts.filter(done).length;
  const pending=ts.length-completed;
  return {ok:true,message:`El ${nice(d)}${room?` en ${room}`:''} hay ${ts.length} tarea${ts.length===1?'':'s'}: ${completed} realizada${completed===1?'':'s'} y ${pending} pendiente${pending===1?'':'s'}. ${voiceList(ts.map(voiceTaskLabel))}.`};
}
function voiceTaskActionDate(){
  if(state.view==='today')return state.todayDay||today();
  if(state.view==='calendar'&&state.day)return state.day;
  return null;
}
function voiceEmployeesFromText(text){
  const scored=state.empleados.map(e=>({e,score:voiceEmployeeScore(text,e)})).filter(x=>x.score>=0.72).sort((a,b)=>b.score-a.score);
  // Un mismo fragmento no debería elegir dos personas casi idénticas. En caso de
  // duda dejamos que el usuario corrija responsables en el cuadro de confirmación.
  const selected=[];
  for(const item of scored){
    if(selected.some(x=>normalizeVoiceText(x.e.nombre)===normalizeVoiceText(item.e.nombre)))continue;
    selected.push(item);
  }
  return selected.map(x=>x.e);
}
function voiceTaskActionMatch(text,d,extraCommandWords=[]){
  const room=voiceRoomFromText(text,{allowContext:false});
  const pending=tasks(d).filter(t=>!done(t)&&(!room||t.room===room));
  if(!pending.length)return {matches:[],room};
  const commandWords=new Set(['completar','completa','complete','marcar','marca','como','hecha','hecho','realizada','realizado','terminar','termina','finalizar','finaliza','tarea','la','el','de','del','en','por','favor',...extraCommandWords]);
  const queryTokens=normalizeVoiceText(text).split(' ').filter(x=>x&&!commandWords.has(x)&&!/^flora$|^[123]$/.test(x));
  const scored=pending.map(t=>{
    const label=normalizeVoiceText(t.task||'');
    let score=0;
    if(label&&text.includes(label))score=1;
    else{
      const taskTokens=label.split(' ').filter(Boolean);
      if(taskTokens.length){
        const hits=taskTokens.filter(tok=>queryTokens.includes(tok)).length;
        score=Math.max(score,hits/taskTokens.length);
      }
      for(let size=Math.max(1,taskTokens.length-1);size<=Math.min(queryTokens.length,taskTokens.length+1);size++){
        for(let i=0;i+size<=queryTokens.length;i++)score=Math.max(score,voiceSimilarity(label,queryTokens.slice(i,i+size).join(' ')));
      }
    }
    return {task:t,score};
  }).filter(x=>x.score>=0.58).sort((a,b)=>b.score-a.score);
  if(!scored.length)return {matches:[],room};
  const best=scored[0].score;
  return {matches:scored.filter(x=>best-x.score<0.08).map(x=>x.task),room};
}

function voiceCreateTaskNameFromText(rawText){
  const text=normalizeVoiceText(rawText);
  const known=[
    ['calibrar riego','Calibrar riego'],['poda bajos','Poda bajos'],['inicio flora','Inicio flora'],
    ['fumigacion','Fumigacion'],['mantenimiento','Mantenimiento'],['enmienda','Enmienda'],
    ['trasplante','Trasplante'],['esquejes','Esquejes'],['schwazzing','Schwazzing'],
    ['redes','Redes'],['cosecha','Cosecha'],['riego','Riego'],['knf','KNF']
  ];
  for(const [key,label] of known)if(text.includes(key))return label;
  let candidate=text
    .replace(/\b(agregar|agrega|anadir|añadir|crear|crea|programar|programa|nueva|nuevo)\b/g,' ')
    .replace(/\b(tarea(s)?|general(es)?)\b/g,' ')
    .replace(/\b(hoy|ayer|anteayer|manana|pasado manana)\b/g,' ')
    .replace(/\b(lunes|martes|miercoles|jueves|viernes|sabado|domingo)( pasado| proximo| siguiente)?\b/g,' ')
    .replace(/\b(el|para|en|de|del|la|una|un)\b/g,' ')
    .replace(/flora\s*[123]|vege\s*[12]|madres|esquejes/g,' ')
    .replace(/\b\d{1,2}\s+de\s+[a-z]+(?:\s+de\s+20\d{2})?\b/g,' ')
    .replace(/\s+/g,' ').trim();
  if(!candidate)return '';
  return candidate.charAt(0).toUpperCase()+candidate.slice(1);
}
function executeVoiceCreateTaskAction(rawText){
  const text=normalizeVoiceText(rawText);
  const action=/(^|\s)(agregar|agrega|anadir|añadir|crear|crea|programar|programa|nueva tarea|nuevo tarea)(\s|$)/.test(text);
  if(!action)return null;
  if(!canEditTasks())return {ok:true,message:'Tu usuario no tiene permiso para crear tareas.'};

  const explicitGeneral=/\b(tarea\s+general|tareas\s+generales|general)\b/.test(text);
  if(explicitGeneral){
    if(state.view!=='today')return {ok:true,message:'Las tareas generales se administran desde Hoy. Abrí Hoy y repetí la orden para evitar crear algo en la sección equivocada.'};
    const name=voiceCreateTaskNameFromText(rawText);
    if(!name)return {ok:true,message:'Entendí que querés crear una tarea general, pero no pude identificar el nombre. Decime por ejemplo: “Crear tarea general revisar matafuegos”.'};
    openGeneralTask(null);
    $('general-task-name').value=name;
    return {ok:true,message:`Preparé la tarea general “${name}”. Revisá el nombre y el detalle y tocá Guardar para crearla.`};
  }

  if(!(state.view==='today'||state.view==='calendar'))return {ok:true,message:'Para crear una tarea por voz, abrí Hoy o Calendario. Las modificaciones se hacen desde la sección correspondiente para evitar errores.'};
  const room=voiceRoomFromText(text,{allowContext:false});
  if(!room)return {ok:true,message:'Entendí que querés crear una tarea, pero no indicaste una sala ni dijiste “tarea general”. Decime por ejemplo: “Agregar fumigación mañana en Flora 2” o “Crear tarea general revisar matafuegos”.'};
  const name=voiceCreateTaskNameFromText(rawText);
  if(!name)return {ok:true,message:'Entendí la sala, pero no pude identificar el nombre de la tarea. Decime por ejemplo: “Agregar limpieza mañana en Vege 1”.'};
  const d=voiceHasExplicitDate(text)?voiceDateFromText(text):(voiceTaskActionDate()||today());
  openTask(ymd(d),null,room);
  $('task-name').value=name;
  $('task-date').value=ymd(d);
  $('task-room').value=room;
  return {ok:true,message:`Preparé una nueva tarea “${name}” en ${room} para el ${nice(d)}. Revisá los datos y tocá Guardar para crearla.`};
}


function voiceReprogramTargetDate(rawText){
  const text=normalizeVoiceText(rawText);
  // Priorizamos la fecha que aparece después de "para", "al" o "a" porque
  // en órdenes como "reprogramar fumigación de hoy para mañana" esa es la fecha destino.
  const markers=[' para ',' al ',' a '];
  for(const marker of markers){
    const idx=text.lastIndexOf(marker);
    if(idx<0)continue;
    const tail=text.slice(idx+marker.length).trim();
    if(voiceHasExplicitDate(tail))return voiceDateFromText(tail);
  }
  // Si solo se mencionó una fecha, la tomamos como destino.
  return voiceHasExplicitDate(text)?voiceDateFromText(text):null;
}
function executeVoiceReprogramTaskAction(rawText){
  const text=normalizeVoiceText(rawText);
  const action=/(^|\s)(reprogramar|reprograma|mover|mueve|pasar|pasa|cambiar de dia|cambia de dia)(\s|$)/.test(text);
  if(!action)return null;
  if(!text.includes('tarea')&&!['riego','fumigacion','poda','enmienda','mantenimiento','calibrar','calibracion','schwazzing','redes','knf','esquejes','cosecha','trasplante'].some(w=>text.includes(w)))return null;
  if(!canEditTasks())return {ok:true,message:'Tu usuario no tiene permiso para reprogramar tareas.'};
  const sourceDate=voiceTaskActionDate();
  if(!sourceDate)return {ok:true,message:'Para reprogramar una tarea por voz, abrí Hoy o una fecha concreta del Calendario. Así Rainbows sabe qué día contiene la tarea que querés mover.'};
  const targetDate=voiceReprogramTargetDate(rawText);
  if(!targetDate)return {ok:true,message:'Entendí que querés reprogramar una tarea, pero no pude identificar la nueva fecha. Decime por ejemplo: “Reprogramar fumigación de Flora 2 para mañana”.'};
  if(same(sourceDate,targetDate))return {ok:true,message:`La nueva fecha que entendí es la misma que estás viendo: ${nice(sourceDate)}. Decime otra fecha para reprogramarla.`};
  const {matches}=voiceTaskActionMatch(text,sourceDate,['reprogramar','reprograma','mover','mueve','pasar','pasa','cambiar','cambia','dia','para','al','a']);
  if(!matches.length)return {ok:true,message:`No encontré una tarea pendiente que coincida con esa orden el ${nice(sourceDate)}.`};
  if(matches.length>1)return {ok:true,message:`Encontré más de una tarea posible el ${nice(sourceDate)}: ${voiceList(matches.map(voiceTaskLabel),6)}. Decime la tarea y la sala para evitar mover la equivocada.`};
  const task=matches[0];
  openTask(task.date||ymd(sourceDate),task);
  $('task-date').value=ymd(targetDate);
  return {ok:true,message:`Preparé para reprogramar ${task.task} de ${task.room} del ${nice(sourceDate)} al ${nice(targetDate)}. Revisá los datos y tocá Guardar para confirmar.`};
}
function executeVoiceCancelTaskAction(rawText){
  const text=normalizeVoiceText(rawText);
  const action=/(^|\s)(cancelar|cancela|cancelame|anular|anula)(\s|$)/.test(text);
  if(!action)return null;
  if(!text.includes('tarea')&&!['riego','fumigacion','poda','enmienda','mantenimiento','calibrar','calibracion','schwazzing','redes','knf','esquejes','cosecha','trasplante'].some(w=>text.includes(w)))return null;
  if(!canEditTasks())return {ok:true,message:'Tu usuario no tiene permiso para cancelar tareas.'};
  const d=voiceTaskActionDate();
  if(!d)return {ok:true,message:'Para cancelar una tarea por voz, abrí Hoy o una fecha concreta del Calendario. Las modificaciones se hacen desde la sección correspondiente para evitar errores.'};
  const spoken=voiceDateFromText(text);
  const hasDate=voiceHasExplicitDate(text);
  if(hasDate&&!same(spoken,d))return {ok:true,message:`Estás viendo ${nice(d)}, pero entendí una cancelación para ${nice(spoken)}. Abrí primero ese día y repetí la orden.`};
  const {matches}=voiceTaskActionMatch(text,d,['cancelar','cancela','cancelame','anular','anula']);
  if(!matches.length)return {ok:true,message:`No encontré una tarea pendiente que coincida con esa orden el ${nice(d)}.`};
  if(matches.length>1)return {ok:true,message:`Encontré más de una tarea posible el ${nice(d)}: ${voiceList(matches.map(voiceTaskLabel),6)}. Decime la tarea y la sala para evitar cancelar la equivocada.`};
  const task=matches[0];
  // Reutilizamos exactamente la confirmación y la lógica manual existentes.
  // No se modifica nada hasta que el usuario acepte el cuadro de confirmación.
  deleteTask(task).catch(error=>{console.error(error);alert(error.message||'No se pudo cancelar la tarea.');});
  return {ok:true,message:`Preparé la cancelación de ${task.task} de ${task.room} del ${nice(d)}. Confirmá el cuadro que aparece en pantalla para aplicar el cambio.`};
}

function executeVoiceTaskAction(rawText){
  const text=normalizeVoiceText(rawText);
  const action=/(^|\s)(completar|completa|complete|marcar como hecha|marcar como hecho|marcar realizada|marcar realizado|terminar|termina|finalizar|finaliza)(\s|$)/.test(text);
  if(!action)return null;
  if(!text.includes('tarea')&&!['riego','fumigacion','poda','enmienda','mantenimiento','calibrar','calibracion','schwazzing','redes','knf','esquejes'].some(w=>text.includes(w)))return null;
  if(!canComplete())return {ok:true,message:'Tu usuario no tiene permiso para completar tareas.'};
  const d=voiceTaskActionDate();
  if(!d)return {ok:true,message:'Para completar una tarea por voz, abrí Hoy o una fecha concreta del Calendario. Las modificaciones se hacen desde la sección correspondiente para evitar errores.'};
  const spoken=voiceDateFromText(text);
  const hasDate=/\b(hoy|ayer|anteayer|manana|pasado manana|lunes|martes|miercoles|jueves|viernes|sabado|domingo|\d{1,2}\s+de\s+)/.test(text);
  if(hasDate&&!same(spoken,d))return {ok:true,message:`Estás viendo ${nice(d)}, pero entendí una orden para ${nice(spoken)}. Abrí primero ese día y volvé a dar la orden.`};
  const {matches}=voiceTaskActionMatch(text,d);
  if(!matches.length)return {ok:true,message:`No encontré una tarea pendiente que coincida con esa orden el ${nice(d)}.`};
  if(matches.length>1)return {ok:true,message:`Encontré más de una tarea posible el ${nice(d)}: ${voiceList(matches.map(voiceTaskLabel),6)}. Decime la tarea y la sala para evitar modificar la equivocada.`};
  const task=matches[0];
  const employees=voiceEmployeesFromText(text);
  openWorker(task,'dated',employees.map(e=>e.id));
  return {ok:true,message:`Preparé para completar ${task.task} de ${task.room} del ${nice(d)}${employees.length?` y seleccioné a ${voiceList(employees.map(e=>e.nombre),6)} como responsables`:''}. Revisá la confirmación y tocá Guardar para registrar el cambio.`};
}

// V3.16.12 — Modificaciones de Salas/croquis por voz.
// Las órdenes solo funcionan desde Salas o Croquis y nunca escriben en Supabase sin una confirmación manual.
function voicePlantPositionFromText(text){
  const m=normalizeVoiceText(text).match(/(?:planta|posicion)\s*(?:numero\s*)?(\d{1,2})/);
  return m?Number(m[1]):null;
}
function voiceRoomActionLooksRelevant(rawText){
  const text=normalizeVoiceText(rawText);
  const hasTarget=text.includes('cama')||text.includes('planta')||text.includes('posicion');
  const hasAction=/(^|\s)(poner|pone|asignar|asigna|cambiar|cambia|modificar|modifica|vaciar|vacia|dejar vacia|dejar vacio)(\s|$)/.test(text);
  return hasTarget&&hasAction;
}
function executeVoiceRoomAction(rawText){
  const text=normalizeVoiceText(rawText);
  if(!voiceRoomActionLooksRelevant(rawText))return null;
  if(!canEditTasks())return {ok:true,message:'Tu usuario no tiene permiso para modificar el croquis.'};
  if(!['rooms','croquis'].includes(state.view))return {ok:true,message:'Para modificar el croquis por voz, abrí primero Croquis o Salas. Así Rainbows mantiene los cambios dentro de la sección correcta.'};

  const roomName=voiceRoomFromText(text,{allowContext:true});
  if(!roomName)return {ok:true,message:'Entendí un cambio de croquis, pero me falta la sala. Decime por ejemplo: “En Flora 2 cama 4 poner Mandarin”.'};
  const roomRule=rr(roomName);
  if(!roomRule||roomRule.type!=='flora')return {ok:true,message:`${roomName} no usa el croquis de camas de las salas de flora.`};
  const bedNumber=voiceBedNumberFromText(text);
  if(bedNumber===null)return {ok:true,message:'Me falta el número de cama. Decime por ejemplo: “Cama 4 poner Mandarin”.'};
  const roomDb=sr(roomName);
  const bed=state.camas.find(c=>String(c.sala_id)===String(roomDb?.id)&&Number(c.numero)===Number(bedNumber));
  if(!bed)return {ok:true,message:`No encontré la cama ${bedNumber} de ${roomName}.`};
  const bedPlants=plants(bed);
  const plantPosition=voicePlantPositionFromText(text);
  const emptyAction=/(^|\s)(vaciar|vacia|dejar vacia|dejar vacio)(\s|$)/.test(text);

  // “Poner 5/9 plantas en cama X” modifica la capacidad de la cama, no inventa ocupación.
  const capacityMatch=text.match(/(?:poner|pone|cambiar|cambia|modificar|modifica)(?:\s+la)?(?:\s+capacidad)?(?:\s+a|\s+de)?\s*(5|9)\s*plantas?\b/);
  if(capacityMatch&&!plantPosition){
    const capacity=Number(capacityMatch[1]);
    openBed(bed.id);
    $('bed-capacity').value=String(capacity);
    return {ok:true,message:`Preparé la cama ${bedNumber} de ${roomName} con capacidad para ${capacity} plantas. Esto no ocupa ni vacía posiciones. Revisá el formulario y tocá Guardar.`};
  }

  if(plantPosition!==null){
    const plant=bedPlants.find(p=>Number(p.posicion)===Number(plantPosition));
    if(!plant)return {ok:true,message:`No encontré la posición ${plantPosition} en la cama ${bedNumber} de ${roomName}.`};
    if(emptyAction){
      openPlant(plant.id);
      $('plant-status').value='empty';
      $('plant-genetics').value='';
      return {ok:true,message:`Preparé para vaciar la planta ${plantPosition} de la cama ${bedNumber} de ${roomName}. Revisá el formulario y tocá Guardar.`};
    }
    const geneticResult=voiceGeneticResolver(text);
    const ambiguity=voiceGeneticAmbiguityMessage(geneticResult);if(ambiguity)return {ok:true,message:ambiguity};
    const genetic=geneticResult.match?.genetic||null;
    if(!genetic)return {ok:true,message:'Entendí qué planta querés modificar, pero no pude identificar la genética. Decime el nombre o la nomenclatura.'};
    openPlant(plant.id);
    $('plant-status').value='occupied';
    $('plant-genetics').value=String(genetic.id);
    return {ok:true,message:`Preparé la planta ${plantPosition} de la cama ${bedNumber} de ${roomName} con ${genetic.nombre}. Revisá el formulario y tocá Guardar.`};
  }

  if(emptyAction){
    const occupied=bedPlants.filter(p=>p.ocupada);
    if(!occupied.length)return {ok:true,message:`La cama ${bedNumber} de ${roomName} ya está vacía.`};
    openVoiceRoomChange({
      type:'empty-bed',
      roomName,bedNumber,
      plantIds:bedPlants.map(p=>p.id),
      summary:`Vas a vaciar la cama ${bedNumber} de ${roomName}. Se marcarán como vacías sus ${occupied.length} planta${occupied.length===1?'':'s'} ocupada${occupied.length===1?'':'s'} y se quitarán sus genéticas. Nada cambia hasta que toques Confirmar.`
    });
    return {ok:true,message:`Preparé para vaciar la cama ${bedNumber} de ${roomName}. Confirmá el cuadro que aparece en pantalla para aplicar el cambio.`};
  }

  const geneticResult=voiceGeneticResolver(text);
  const ambiguity=voiceGeneticAmbiguityMessage(geneticResult);if(ambiguity)return {ok:true,message:ambiguity};
  const genetic=geneticResult.match?.genetic||null;
  if(!genetic)return {ok:true,message:'Entendí la cama que querés modificar, pero no pude identificar la genética. Decime el nombre o la nomenclatura.'};
  const occupied=bedPlants.filter(p=>p.ocupada);
  if(!occupied.length)return {ok:true,message:`La cama ${bedNumber} de ${roomName} está vacía. Para evitar inventar plantas, Rainbows no asignó ${genetic.nombre}.`};
  openVoiceRoomChange({
    type:'bed-genetic',
    roomName,bedNumber,
    geneticId:genetic.id,
    plantIds:occupied.map(p=>p.id),
    summary:`Vas a cambiar a ${genetic.nombre} la genética de las ${occupied.length} planta${occupied.length===1?'':'s'} ocupada${occupied.length===1?'':'s'} de la cama ${bedNumber} de ${roomName}. Las posiciones vacías no se modifican. Nada cambia hasta que toques Confirmar.`
  });
  return {ok:true,message:`Preparé el cambio de la cama ${bedNumber} de ${roomName} a ${genetic.nombre}. Confirmá el cuadro que aparece en pantalla para aplicarlo.`};
}

function executeGlobalVoiceQuery(rawText){
  // Toda consulta es global: no depende de la ventana activa.
  // Los futuros comandos que MODIFIQUEN datos se resolverán aparte y sí deberán
  // validar la sección activa antes de ofrecer una confirmación.
  const handlers=[executeVoiceTaskQuery,executeVoiceHarvestQuery,executeVoiceStockQuery,executeVoiceRoomQuery,executeVoiceGeneticQuery];
  for(const handler of handlers){
    const result=handler(rawText);
    if(result)return result;
  }
  return null;
}
function isExplicitVoiceNavigation(rawText){
  const text=normalizeVoiceText(rawText);
  // Los verbos explícitos de navegación tienen prioridad sobre las consultas.
  // Evitamos usar "mostrar" acá porque puede significar consulta (ej. "mostrar stock de Flora 1").
  const navVerb=/(^|\s)(ir a|abrir|abrime|entra a|entrar a|llevame a)(\s|$)/.test(text);
  if(!navVerb)return false;
  const destinations=['hoy','inicio','calendario','croquis','salas','sala','geneticas','genetica','cosechas','cosecha','stock palestina','stock','ayuda','instructivo','configuracion','config'];
  if(destinations.some(label=>text.includes(label)))return true;
  return /flora\s*(1|2|3)|vege\s*(1|2)|madres|esquejes/.test(text);
}
function executeVoiceCommand(rawText){
  if(isExplicitVoiceNavigation(rawText))return executeVoiceNavigation(rawText);
  const harvestAction=executeVoiceHarvestAction(rawText);
  if(harvestAction)return harvestAction;
  const stockMovementAction=executeVoiceStockMovementAction(rawText);
  if(stockMovementAction)return stockMovementAction;
  const roomAction=executeVoiceRoomAction(rawText);
  if(roomAction)return roomAction;
  const createTaskAction=executeVoiceCreateTaskAction(rawText);
  if(createTaskAction)return createTaskAction;
  const reprogramTaskAction=executeVoiceReprogramTaskAction(rawText);
  if(reprogramTaskAction)return reprogramTaskAction;
  const cancelTaskAction=executeVoiceCancelTaskAction(rawText);
  if(cancelTaskAction)return cancelTaskAction;
  const taskAction=executeVoiceTaskAction(rawText);
  if(taskAction)return taskAction;
  const globalQuery=executeGlobalVoiceQuery(rawText);
  if(globalQuery)return globalQuery;
  return executeVoiceNavigation(rawText);
}
function executeVoiceNavigation(rawText){
  const text=normalizeVoiceText(rawText);
  if(text.includes('volver a hoy')){
    state.todayDay=today();state.day=null;state.roomDay=state.room?today():null;setVoiceView('today');
    return {ok:true,message:'Listo. Volví a hoy.'};
  }
  if(text.includes('manana')||text.includes('dia siguiente')){
    if(state.view==='calendar'&&state.day){state.day=add(state.day,1);render();}
    else if(state.view==='rooms'&&state.room){state.roomDay=add(state.roomDay||today(),1);render();}
    else {state.todayDay=add(state.todayDay||today(),1);setVoiceView('today');}
    return {ok:true,message:'Listo. Mostré el día siguiente.'};
  }
  if(text.includes('ayer')||text.includes('dia anterior')){
    if(state.view==='calendar'&&state.day){state.day=add(state.day,-1);render();}
    else if(state.view==='rooms'&&state.room){state.roomDay=add(state.roomDay||today(),-1);render();}
    else {state.todayDay=add(state.todayDay||today(),-1);setVoiceView('today');}
    return {ok:true,message:'Listo. Mostré el día anterior.'};
  }
  const roomMatch=text.match(/flora\s*(1|2|3)|vege\s*(1|2)|madres|esquejes/);
  if(roomMatch&&(text.includes('abrir')||text.includes('ir a')||text.includes('mostrar'))){
    const token=roomMatch[0];
    const roomName=token.startsWith('flora')?`Flora ${roomMatch[1]}`:(token.startsWith('vege')?`Vege ${roomMatch[2]}`:token.charAt(0).toUpperCase()+token.slice(1));
    if(!rules.some(r=>r.name===roomName))return {ok:false,message:`No encontré la sala ${roomName}.`};
    const openCroquis=text.includes('croquis')&&roomName.startsWith('Flora ');
    state.view=openCroquis?'croquis':'rooms';state.room=roomName;state.roomDay=openCroquis?null:today();state.day=null;state.tab=openCroquis?'croquis':'summary';render();
    return {ok:true,message:`Listo. Abrí ${openCroquis?'el croquis de ':''}${roomName}.`};
  }
  const destinations=[
    {view:'today',name:'Hoy',labels:['hoy','inicio']},
    {view:'calendar',name:'Calendario',labels:['calendario']},
    {view:'croquis',name:'Croquis',labels:['croquis']},
    {view:'rooms',name:'Salas',labels:['salas','sala']},
    {view:'genetics',name:'Genéticas',labels:['geneticas','genetica']},
    {view:'harvests',name:'Cosechas',labels:['cosechas','cosecha']},
    {view:'stock',name:'Stock Palestina',labels:['stock palestina','stock']},
    {view:'help',name:'Ayuda',labels:['ayuda','instructivo','comandos de voz']},
    {view:'settings',name:'Configuración',labels:['configuracion','config']}
  ];
  const destination=destinations.find(item=>item.labels.some(label=>text.includes(label)));
  if(destination&&(text.includes('abrir')||text.includes('ir a')||text.includes('mostrar')||destination.labels.some(label=>text===label))){
    if(destination.view==='settings'&&currentRole()!=='administrador')return {ok:false,message:'La configuración solo está disponible para administradores.'};
    if(destination.view==='harvests'&&!canViewHarvests())return {ok:false,message:`Tu usuario no tiene acceso a ${destination.name}.`};
    if(destination.view==='stock'&&!canViewStock())return {ok:false,message:`Tu usuario no tiene acceso a ${destination.name}.`};
    setVoiceView(destination.view);
    return {ok:true,message:`Listo. Abrí ${destination.name}.`};
  }
  return {ok:false,message:`Entendí: “${rawText}”, pero todavía no reconozco ese comando. Probá “Abrir Calendario”, “Ir a Flora 2”, “Ir a mañana” o “Volver a hoy”.`};
}
function isVoiceStopCommand(text=''){
  const clean=normalizeVoiceText(text);
  return ['cerrar microfono','cerrar el microfono','apagar microfono','apagar el microfono','dejar de escuchar','para de escuchar','parar de escuchar','detener microfono','detener el microfono'].some(command=>clean.includes(command));
}
function stopVoiceGate({closeStream=false}={}){
  voiceGateWaiting=false;
  voiceGateAboveSince=0;
  if(voiceGateFrame){cancelAnimationFrame(voiceGateFrame);voiceGateFrame=null;}
  if(closeStream){
    if(voiceGateStream){for(const track of voiceGateStream.getTracks())track.stop();voiceGateStream=null;}
    if(voiceGateContext){try{voiceGateContext.close()}catch(_){} voiceGateContext=null;voiceGateAnalyser=null;}
  }
}
function isLikelyMobileVoiceDevice(){
  return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent||'') || Math.min(window.innerWidth||9999,window.innerHeight||9999)<820;
}
function useMobileContinuousVoiceFilter(){
  return isLikelyMobileVoiceDevice() && voiceInputSensitivity!=='high';
}
function mobileVoiceLooksRelevant(rawText='',confidence=0){
  const text=normalizeVoiceText(rawText);
  if(!text||isVoiceStopCommand(text))return true;
  const harvestControlCommand=voiceHarvestDialogOpen()&&(
    /\b(quitar|quita|sacar|saca|borra|borrar|eliminar|elimina)\s+(?:la\s+)?ultima\s+(?:pesada|pasada|pesaje|carga)\b/.test(text)||
    /\b(corregir|corregi|corrige|cambiar|cambia|modificar|modifica)\s+(?:la\s+)?ultima\s+(?:pesada|pasada|pesaje|carga)\b/.test(text)
  );
  if(harvestControlCommand)return true;
  if(voiceHarvestFormPhraseLooksRelevant(rawText))return confidence===0||confidence>=0.24;
  if(voiceStockMovementFormPhraseLooksRelevant(rawText))return confidence===0||confidence>=0.24;
  if(['rooms','croquis'].includes(state.view)&&voiceRoomActionLooksRelevant(rawText))return confidence===0||confidence>=0.24;
  const words=text.split(/\s+/).filter(Boolean);
  if(words.length<2)return false;

  const domainTokens=[
    'tarea','tareas','pendiente','pendientes','realizada','realizadas','responsable','responsables',
    'flora','vege','madres','esquejes','stock','palestina','cosecha','cosechas','genetica','geneticas','calendario','salas','ayuda','config','configuracion',
    'cama','camas','planta','plantas','semana','ciclo','riego','fumigacion','poda','enmienda','mantenimiento','trimming','triming','pesada','pesadas','pasada','pasadas','pesaje','pesajes',
    'medrano','consumo','descarte','nomenclatura','linaje','genotipo','cannabinoide','cannabinoides','thc','cbd','cbg'
  ];
  const intentTokens=[
    'abrir','abrime','entrar','llevame','mostrar','ir a','volver',
    'completar','crear','agregar','programar','reprogramar','mover','cancelar','anular','quitar','sacar','borrar','eliminar','corregir','cambiar','modificar',
    'cuando','cuanto','cuanta','cuantos','cuantas','quien','quienes','cual','cuales','que ','en que',
    'hizo','hicieron','queda','quedan','quedo','produjo','produccion','desvio','meta','salida','salidas','movimiento','movimientos'
  ];
  const temporalTokens=['hoy','ayer','manana','anteayer','pasado manana','lunes','martes','miercoles','jueves','viernes','sabado','domingo'];
  const domainMatches=domainTokens.filter(token=>text.includes(token)).length;
  const hasIntent=intentTokens.some(token=>text.includes(token));
  const hasTemporal=temporalTokens.some(token=>text.includes(token));

  if(voiceInputSensitivity==='low'){
    // En móvil la escucha permanece abierta para no perder el inicio de la frase. Por eso
    // "Baja" filtra después de transcribir: exige una frase coherente, no una palabra suelta
    // captada desde lejos. Aceptamos intención + tema, o al menos dos señales claras del dominio.
    const exactShortCommand=[
      'abrir hoy','abrir inicio','abrir ayuda','abrir calendario','abrir salas','abrir cosechas','abrir stock','abrir geneticas','abrir configuracion',
      'ir a hoy','ir a inicio','ir a ayuda','ir a calendario','ir a salas','ir a cosechas','ir a stock','ir a geneticas','volver a hoy'
    ].some(command=>text===command);
    if(exactShortCommand)return true;
    if(words.length<3)return false;
    const coherent=(hasIntent&&domainMatches>=1)||(domainMatches>=2)||(domainMatches>=1&&hasTemporal&&words.length>=4);
    if(!coherent)return false;
    // Cuando Chrome informa una confianza real, usamos un piso algo mayor. Si devuelve 0,
    // cosa frecuente en Android, no bloqueamos por confianza para no rechazar frases correctas.
    return confidence===0||confidence>=0.32;
  }

  const hasDomain=domainMatches>0;
  return hasDomain||hasIntent||confidence>=0.48;
}
function mobileVoiceCandidateScore(rawText='',confidence=0){
  const text=normalizeVoiceText(rawText);
  if(!text)return -999;
  if(isVoiceStopCommand(text))return 100;
  const words=text.split(/\s+/).filter(Boolean);
  const exactCommands=[
    'abrir hoy','abrir inicio','abrir ayuda','abrir calendario','abrir salas','abrir cosechas','abrir stock','abrir geneticas','abrir configuracion',
    'ir a hoy','ir a inicio','ir a ayuda','ir a calendario','ir a salas','ir a cosechas','ir a stock','ir a geneticas','volver a hoy',
    'ir a manana','ir a ayer','dia anterior','dia siguiente'
  ];
  let score=exactCommands.includes(text)?30:0;
  const harvestControlCommand=voiceHarvestDialogOpen()&&(
    /\b(quitar|quita|sacar|saca|borra|borrar|eliminar|elimina)\s+(?:la\s+)?ultima\s+(?:pesada|pasada|pesaje|carga)\b/.test(text)||
    /\b(corregir|corregi|corrige|cambiar|cambia|modificar|modifica)\s+(?:la\s+)?ultima\s+(?:pesada|pasada|pesaje|carga)\b/.test(text)
  );
  if(harvestControlCommand)score+=40;
  if(voiceHarvestFormPhraseLooksRelevant(rawText))score+=24;
  if(voiceStockMovementFormPhraseLooksRelevant(rawText))score+=24;
  if(['rooms','croquis'].includes(state.view)&&voiceRoomActionLooksRelevant(rawText))score+=24;
  const domainTokens=[
    'tarea','tareas','pendiente','pendientes','realizada','realizadas','responsable','responsables',
    'flora','vege','madres','esquejes','stock','palestina','cosecha','cosechas','genetica','geneticas','calendario','salas','ayuda','config','configuracion',
    'cama','camas','planta','plantas','semana','ciclo','riego','fumigacion','poda','enmienda','mantenimiento','trimming','triming','pesada','pesadas','pasada','pasadas','pesaje','pesajes',
    'medrano','consumo','descarte','nomenclatura','linaje','genotipo','cannabinoide','cannabinoides','thc','cbd','cbg'
  ];
  const intentTokens=[
    'abrir','abrime','entrar','llevame','mostrar','ir a','volver','completar','crear','agregar','programar','reprogramar','mover','cancelar','anular','quitar','sacar','borrar','eliminar','corregir','cambiar','modificar',
    'cuando','cuanto','cuanta','cuantos','cuantas','quien','quienes','cual','cuales','que ','en que','hizo','hicieron','queda','quedan','quedo','produjo','produccion','desvio','meta'
  ];
  const temporalTokens=['hoy','ayer','manana','anteayer','pasado manana','lunes','martes','miercoles','jueves','viernes','sabado','domingo'];
  score+=domainTokens.filter(token=>text.includes(token)).length*4;
  if(intentTokens.some(token=>text.includes(token)))score+=4;
  if(temporalTokens.some(token=>text.includes(token)))score+=2;
  if(/\bflora\s*[123]\b/.test(text))score+=3;
  if(words.length>=2&&words.length<=10)score+=1;
  if(Number(confidence)>0)score+=Math.min(5,Number(confidence)*5);
  return score;
}
function voiceGateThreshold(){
  const mobile=isLikelyMobileVoiceDevice();
  if(voiceInputSensitivity==='low'){
    return mobile?Math.max(0.020,voiceGateAmbient*1.75+0.004):Math.max(0.045,voiceGateAmbient*2.6+0.010);
  }
  return mobile?Math.max(0.012,voiceGateAmbient*1.35+0.0025):Math.max(0.024,voiceGateAmbient*1.9+0.006);
}
function voiceGateSustainMs(){
  if(isLikelyMobileVoiceDevice())return voiceInputSensitivity==='low'?35:20;
  return voiceInputSensitivity==='low'?95:55;
}
async function ensureVoiceGate(){
  if(voiceGateAnalyser&&voiceGateStream)return true;
  if(!navigator.mediaDevices?.getUserMedia)return false;
  try{
    voiceGateStream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});
    const AudioCtx=window.AudioContext||window.webkitAudioContext;
    if(!AudioCtx)return false;
    voiceGateContext=new AudioCtx();
    if(voiceGateContext.state==='suspended')await voiceGateContext.resume().catch(()=>{});
    const source=voiceGateContext.createMediaStreamSource(voiceGateStream);
    voiceGateAnalyser=voiceGateContext.createAnalyser();
    voiceGateAnalyser.fftSize=512;
    voiceGateAnalyser.smoothingTimeConstant=0.25;
    source.connect(voiceGateAnalyser);
    // Conservamos el piso de ruido aprendido entre frases. En móvil el stream
    // debe cerrarse antes de SpeechRecognition, pero recalibrar desde cero en
    // cada vuelta hacía lenta toda la experiencia.
    if(!voiceGateAmbientReady)voiceGateAmbient=0.012;
    return true;
  }catch(error){
    console.warn('No se pudo iniciar detector de voz',error);
    return false;
  }
}
function voiceGateRms(){
  if(!voiceGateAnalyser)return 0;
  const data=new Uint8Array(voiceGateAnalyser.fftSize);
  voiceGateAnalyser.getByteTimeDomainData(data);
  let sum=0;
  for(const v of data){const x=(v-128)/128;sum+=x*x;}
  return Math.sqrt(sum/data.length);
}
async function waitForVoiceActivity(){
  if(!voiceContinuousMode||voiceFatalError||voiceSpeaking||voiceListening)return;
  if(voiceInputSensitivity==='high'){scheduleVoiceRestart();return;}
  // En celular no usamos el gate previo de Web Audio: iniciar SpeechRecognition después
  // de detectar volumen recorta el comienzo de la frase y obliga a buscar el “timing”.
  // Mantenemos el reconocimiento listo y filtramos resultados dudosos después.
  if(useMobileContinuousVoiceFilter()){
    stopVoiceGate({closeStream:true});
    $('voice-status').textContent='Escuchando…';
    $('voice-transcript').textContent='Podés hablar cuando quieras.';
    beginVoiceRecognition({continuous:true,mobileFiltered:true});
    return;
  }
  const ready=await ensureVoiceGate();
  if(!ready){showVoicePanel('Escuchando…','No pude usar el filtro de ruido en este dispositivo; sigo con sensibilidad Alta.');scheduleVoiceRestart();return;}
  stopVoiceGate({closeStream:false});
  voiceGateWaiting=true;
  voiceGateAboveSince=0;
  const mobile=isLikelyMobileVoiceDevice();
  const calibrationMs=voiceGateAmbientReady?(mobile?35:90):(mobile?150:300);
  voiceGateCalibratingUntil=performance.now()+calibrationMs;
  $('voice-status').textContent='Esperando tu voz…';
  $('voice-transcript').textContent='El ruido ambiente no debería abrir una frase hasta que hables cerca del teléfono.';
  const tick=()=>{
    if(!voiceGateWaiting||!voiceContinuousMode||voiceSpeaking||voiceListening){voiceGateFrame=null;return;}
    const now=performance.now();
    const rms=voiceGateRms();
    const calibrating=now<voiceGateCalibratingUntil;
    if(!calibrating)voiceGateAmbientReady=true;
    const threshold=voiceGateThreshold();
    if(calibrating){
      voiceGateAmbient=voiceGateAmbient*0.88+rms*0.12;
      voiceGateAboveSince=0;
    }else if(rms>=threshold){
      if(!voiceGateAboveSince)voiceGateAboveSince=now;
      if(now-voiceGateAboveSince>=voiceGateSustainMs()){
        voiceGateWaiting=false;voiceGateAboveSince=0;voiceGateFrame=null;
        $('voice-status').textContent='Escuchando…';
        // En muchos móviles Web Audio y SpeechRecognition no pueden capturar el
        // micrófono al mismo tiempo. Soltamos el stream del detector antes de
        // iniciar el reconocimiento; en escritorio lo conservamos porque allí
        // la convivencia funciona bien y evita reabrir el micrófono cada frase.
        if(isLikelyMobileVoiceDevice()){
          stopVoiceGate({closeStream:true});
          setTimeout(()=>beginVoiceRecognition({continuous:true,gated:true}),10);
        }else{
          beginVoiceRecognition({continuous:true,gated:true});
        }
        return;
      }
    }else{
      voiceGateAboveSince=0;
      // Actualizamos lentamente el piso de ruido para adaptarnos a ventiladores constantes,
      // pero solo cuando estamos por debajo del umbral de activación.
      voiceGateAmbient=voiceGateAmbient*0.985+rms*0.015;
    }
    voiceGateFrame=requestAnimationFrame(tick);
  };
  voiceGateFrame=requestAnimationFrame(tick);
}
function setVoiceInputSensitivity(value='high'){
  const next=['high','normal','low'].includes(value)?value:'high';
  voiceInputSensitivity=next;
  localStorage.setItem('rainbows_voice_input_sensitivity',next);
  const select=$('help-voice-sensitivity');if(select)select.value=next;
  if(!voiceContinuousMode)return;
  if(voiceRecognition&&voiceListening){try{voiceRecognition.stop()}catch(_){} return;}
  stopVoiceGate({closeStream:next==='high'});
  if(next==='high')scheduleVoiceRestart();else waitForVoiceActivity();
}
function scheduleVoiceRestart(){
  if(!voiceContinuousMode||voiceFatalError||voiceRestartTimer||voiceSpeaking)return;
  if(useMobileContinuousVoiceFilter()){
    voiceRestartTimer=setTimeout(()=>{
      voiceRestartTimer=null;
      if(voiceContinuousMode&&!voiceListening)beginVoiceRecognition({continuous:true,mobileFiltered:true});
    },voiceInputSensitivity==='low'?7:12);
    return;
  }
  if(voiceInputSensitivity!=='high'){waitForVoiceActivity();return;}
  voiceRestartTimer=setTimeout(()=>{
    voiceRestartTimer=null;
    if(voiceContinuousMode&&!voiceListening)beginVoiceRecognition({continuous:true});
  },300);
}
function beginVoiceRecognition(options={}){
  if(!VoiceRecognition){showVoicePanel('Voz no disponible','Este navegador no ofrece reconocimiento de voz. La app sigue funcionando normalmente de forma manual.');return;}
  if(voiceListening)return;
  if(!state.session){showVoicePanel('Iniciá sesión','Los comandos de voz están disponibles después de ingresar.');return;}
  const continuous=Boolean(options.continuous);
  voiceFatalError=false;
  voiceRecognition=new VoiceRecognition();
  voiceRecognition.lang='es-AR';voiceRecognition.interimResults=true;voiceRecognition.continuous=false;voiceRecognition.maxAlternatives=options.mobileFiltered?3:1;
  // En Android, recognition.stop() puede tardar bastante en cerrar una sesión ya finalizada.
  // Para el modo móvil filtrado reciclamos con abort() DESPUÉS de recibir el resultado final:
  // el texto ya está capturado y el micrófono se libera mucho antes para la próxima frase.
  const sessionRecognition=voiceRecognition;
  let fastRecycle=false;
  const recycleMobileSession=()=>{
    if(!options.mobileFiltered)return;
    fastRecycle=true;
    try{
      if(typeof sessionRecognition.abort==='function')sessionRecognition.abort();
      else sessionRecognition.stop();
    }catch(_){try{sessionRecognition.stop()}catch(__){}}
  };
  voiceRecognition.onstart=()=>{
    voiceListening=true;
    if(continuous){voiceContinuousMode=true;setVoiceButtonActive(true);showVoicePanel('Escuchando…','Podés hablar cuando quieras.');}
  };
  voiceRecognition.onresult=event=>{
    let transcript='';let finalText='';let finalConfidence=0;
    for(let i=event.resultIndex;i<event.results.length;i++){
      const result=event.results[i];
      transcript+=result[0]?.transcript||'';
      if(result.isFinal){
        let bestText=result[0]?.transcript||'';
        let bestConfidence=Number(result[0]?.confidence)||0;
        if(options.mobileFiltered){
          let bestScore=mobileVoiceCandidateScore(bestText,bestConfidence);
          for(let j=1;j<Math.min(result.length,3);j++){
            const candidateText=result[j]?.transcript||'';
            const candidateConfidence=Number(result[j]?.confidence)||0;
            const candidateScore=mobileVoiceCandidateScore(candidateText,candidateConfidence);
            if(candidateScore>bestScore){bestText=candidateText;bestConfidence=candidateConfidence;bestScore=candidateScore;}
          }
        }
        finalText+=bestText;
        finalConfidence=Math.max(finalConfidence,bestConfidence);
      }
    }
    const interimLooksUseful=!options.mobileFiltered||voiceInputSensitivity!=='low'||mobileVoiceLooksRelevant(transcript,0);
    $('voice-transcript').textContent=transcript&&interimLooksUseful?`Escuché: “${transcript}”`:'Podés hablar cuando quieras.';
    if(finalText){
      const clean=finalText.trim();
      if(isVoiceStopCommand(clean)){
        $('voice-status').textContent='Micrófono apagado';$('voice-transcript').textContent='Listo. Dejé de escuchar.';
        stopVoiceRecognition({hidePanel:false,message:'Listo. Dejé de escuchar.'});
        return;
      }
      if(options.mobileFiltered&&!mobileVoiceLooksRelevant(clean,finalConfidence)){
        // Ruido o conversación lejana: se descarta y reciclamos esta sesión enseguida.
        // La siguiente escucha se abre automáticamente en onend, sin dejar al reconocedor
        // ocupado con una conversación de fondo durante varios segundos.
        $('voice-status').textContent='Escuchando…';
        $('voice-transcript').textContent='Podés hablar cuando quieras.';
        recycleMobileSession();
        return;
      }
      const result=executeVoiceCommand(clean);
      // En modo filtrado móvil, un resultado totalmente desconocido suele ser ruido o una
      // frase parcial. Lo ignoramos silenciosamente para que el usuario pueda seguir hablando
      // sin cancelar mensajes ni esperar reinicios.
      if(options.mobileFiltered&&result&&result.ok===false&&normalizeVoiceText(String(result.message||'')).includes('todavia no reconozco ese comando')){
        $('voice-status').textContent='Escuchando…';
        $('voice-transcript').textContent='Podés hablar cuando quieras.';
        recycleMobileSession();
        return;
      }
      $('voice-status').textContent=voiceContinuousMode?'Escuchando…':'Micrófono apagado';
      $('voice-transcript').textContent=voiceContinuousMode?'Podés decir otro comando.':'';
      showVoiceResponse(result.message);
      if(options.mobileFiltered&&!voiceSpeaking)recycleMobileSession();
    }
  };
  voiceRecognition.onerror=event=>{
    if(options.mobileFiltered&&fastRecycle&&event.error==='aborted'){
      $('voice-status').textContent='Escuchando…';
      $('voice-transcript').textContent='Podés hablar cuando quieras.';
      return;
    }
    const messages={'not-allowed':'No se concedió permiso para usar el micrófono.','service-not-allowed':'El navegador bloqueó el servicio de reconocimiento de voz.','no-speech':'No escuché ninguna instrucción. Sigo escuchando…','audio-capture':'No se encontró un micrófono disponible.','network':'El reconocimiento de voz no pudo conectarse.'};
    if(['not-allowed','service-not-allowed','audio-capture'].includes(event.error)){
      voiceFatalError=true;voiceContinuousMode=false;setVoiceButtonActive(false);
    }
    if(options.mobileFiltered&&event.error==='no-speech'&&voiceContinuousMode){
      $('voice-status').textContent='Escuchando…';
      $('voice-transcript').textContent='Podés hablar cuando quieras.';
      return;
    }
    showVoicePanel(event.error==='no-speech'&&voiceContinuousMode?'Escuchando…':'No se pudo escuchar',messages[event.error]||`Error de reconocimiento: ${event.error}.`);
  };
  voiceRecognition.onend=()=>{
    voiceListening=false;voiceRecognition=null;
      if(voiceContinuousMode&&!voiceFatalError&&!voiceSpeaking){setVoiceButtonActive(true);if(voiceInputSensitivity==='high'||useMobileContinuousVoiceFilter())scheduleVoiceRestart();else waitForVoiceActivity();}
      else if(voiceSpeaking){setVoiceButtonActive(true);}
    else{setVoiceButtonActive(false);}
  };
  try{voiceRecognition.start()}catch(error){console.error(error);voiceListening=false;if(continuous)scheduleVoiceRestart();else showVoicePanel('No se pudo iniciar','Cerrá cualquier otra escucha activa y probá nuevamente.');}
}
function startVoiceRecognition(){
  if(voiceContinuousMode||voiceListening||voiceGateWaiting){stopVoiceRecognition({hidePanel:false,message:'Micrófono cerrado. Tocá el botón cuando quieras volver a activarlo.'});return;}
  voiceContinuousMode=true;
  setVoiceButtonActive(true);
  const instant=voiceInputSensitivity==='high'||useMobileContinuousVoiceFilter();
  showVoicePanel(instant?'Escuchando…':'Preparando filtro de ruido…','Podés hablar cuando quieras.');
  if(voiceInputSensitivity==='high')beginVoiceRecognition({continuous:true});else waitForVoiceActivity();
}

$('voice-button')?.setAttribute('aria-pressed','false');
syncVoiceSpeechToggle();
refreshVoiceList();
if('speechSynthesis' in window)window.speechSynthesis.addEventListener?.('voiceschanged',()=>{refreshVoiceList();populateHelpVoiceSelect();});
$('voice-button')?.addEventListener('click',()=>startVoiceRecognition());
$('voice-retry')?.addEventListener('click',()=>{if(voiceContinuousMode)stopVoiceRecognition({hidePanel:false});startVoiceRecognition();});
$('voice-close')?.addEventListener('click',closeVoicePanel);
$('voice-speech-toggle')?.addEventListener('change',e=>{voiceSpeechEnabled=Boolean(e.target.checked);localStorage.setItem('rainbows_voice_speech',voiceSpeechEnabled?'1':'0');if(!voiceSpeechEnabled)stopVoiceSpeech();});
$('voice-cancel')?.addEventListener('click',closeVoicePanel);
$('voice-response-close')?.addEventListener('click',closeVoiceResponse);
$('voice-speech-stop')?.addEventListener('click',()=>stopVoiceSpeech({resume:true}));
if(!VoiceRecognition){const button=$('voice-button');if(button){button.classList.add('unsupported');button.title='Reconocimiento de voz no disponible en este navegador';}}

if('serviceWorker'in navigator){
  window.addEventListener('load',()=>navigator.serviceWorker.register(`./sw.js?v=${APP_VERSION}`).catch(console.error));
}
