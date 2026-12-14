import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';

function loadCalendar(){
  const source=fs.readFileSync(new URL('../app.js',import.meta.url),'utf8');
  const prefix=source.slice(0,source.indexOf("const CONTINUE_MARKER="))
    .replace(/^import .*;$/gm,'');
  const context={
    console,Date,Intl,Map,Set,Math,
    document:{getElementById:()=>({})},
    localStorage:{getItem:()=>null,setItem:()=>{}}
  };
  vm.runInNewContext(`const createClient=()=>({});\n${prefix}\nglobalThis.calendar={rules,parse,ymd,add,diff,cycle,cycleNumber,roomStatus,compactCycleLabel,harvest,harvestCycleNumber,upcomingHarvestDates,routine,cloneTransfer,vegesOccupied,vegeCalendarCycle,calendarRoomState,calendarRoomMarkup};`,context);
  return context.calendar;
}

const calendar=loadCalendar();
const room=name=>calendar.rules.find(rule=>rule.name===name);
const taskNames=date=>calendar.routine(calendar.parse(date)).map(task=>`${task.room}|${task.task}`);

test('Flora 2 cosecha el 26/08/2026 y avanza de ciclo',()=>{
  const date=calendar.parse('2026-08-26');
  const flora2=room('Flora 2');
  assert.equal(calendar.harvest(flora2,date),true);
  assert.equal(calendar.harvestCycleNumber(flora2,date),9);
  assert.equal(calendar.cycleNumber(flora2,date),10);
  assert.ok(taskNames('2026-08-26').includes('Flora 2|Cosecha'));
});

test('las cosechas mantienen una separación de 77 días',()=>{
  const cases=[
    ['Flora 1','2026-07-15','2026-09-30'],
    ['Flora 2','2026-08-26','2026-11-11'],
    ['Flora 3','2026-07-15','2026-09-30']
  ];
  for(const [name,first,second] of cases){
    assert.equal(calendar.harvest(room(name),calendar.parse(first)),true);
    assert.equal(calendar.harvest(room(name),calendar.parse(second)),true);
    assert.equal(calendar.diff(calendar.parse(second),calendar.parse(first)),77);
  }
});

test('Info cultivo calcula las próximas 10 cosechas de cada sala',()=>{
  const from=calendar.parse('2026-10-14');
  const expectedFirst={'Flora 1':'2026-12-16','Flora 2':'2026-11-11','Flora 3':'2026-12-16'};
  for(const name of ['Flora 1','Flora 2','Flora 3']){
    const dates=calendar.upcomingHarvestDates(room(name),from,10);
    assert.equal(dates.length,10);
    assert.equal(calendar.ymd(dates[0]),expectedFirst[name]);
    assert.ok(dates.every(date=>calendar.harvest(room(name),date)));
    for(let index=1;index<dates.length;index++)assert.equal(calendar.diff(dates[index],dates[index-1]),77);
  }
});

test('el calendario abrevia la etapa y Hoy la muestra completa',()=>{
  const flora1=room('Flora 1'),date=calendar.parse('2026-10-14');
  assert.equal(calendar.compactCycleLabel(flora1,date),'V S3');
  assert.equal(calendar.roomStatus(flora1,date),'Ciclo 11 · Vege S3');
});

test('el día de cosecha incluye cosecha, trasplante y enmienda',()=>{
  const tasks=taskNames('2026-09-30');
  for(const flora of ['Flora 1','Flora 3']){
    assert.ok(tasks.includes(`${flora}|Cosecha`));
    assert.ok(tasks.includes(`${flora}|Trasplante`));
    assert.ok(tasks.includes(`${flora}|Enmienda`));
  }
});

test('la transferencia de esquejes ocupa Vege dos días después de cosecha',()=>{
  const transfer=calendar.parse('2026-08-28');
  assert.equal(calendar.cloneTransfer(transfer),true);
  assert.equal(calendar.vegesOccupied(transfer),true);
  const tasks=taskNames('2026-08-28');
  assert.ok(tasks.includes('Vege 1|Trasplante'));
  assert.ok(tasks.includes('Vege 2|Trasplante'));
});

test('Schwazzing comienza en Flora S4 y deja de programarse en Flora S3',()=>{
  const cases=[
    ['Flora 1','2026-11-04','2026-11-11'],
    ['Flora 2','2026-09-30','2026-10-07'],
    ['Flora 3','2026-11-04','2026-11-11']
  ];
  for(const [name,thirdWeek,fourthWeek] of cases){
    assert.equal(calendar.cycle(room(name),calendar.parse(thirdWeek)).week,3);
    assert.equal(calendar.cycle(room(name),calendar.parse(fourthWeek)).week,4);
    assert.ok(!taskNames(thirdWeek).includes(`${name}|Schwazzing`));
    assert.ok(taskNames(fourthWeek).includes(`${name}|Schwazzing`));
    assert.ok(taskNames(fourthWeek).includes(`${name}|Enmienda`));
  }
});

test('Madres alterna Enmienda 1, 2 y 3 cada 14 días',()=>{
  const cases=[
    ['2026-07-28','Enmienda 1'],
    ['2026-08-11','Enmienda 2'],
    ['2026-08-25','Enmienda 3'],
    ['2026-09-08','Enmienda 1'],
    ['2026-09-22','Enmienda 2'],
    ['2026-10-06','Enmienda 3']
  ];
  for(const [date,name] of cases){
    const amendment=calendar.routine(calendar.parse(date)).find(task=>task.room==='Madres'&&task.task.startsWith('Enmienda'));
    assert.equal(amendment?.task,name);
    assert.equal(amendment?.id,`${date}|Madres|Enmienda`);
  }
  assert.equal(calendar.routine(calendar.parse('2026-09-29')).some(task=>task.room==='Madres'&&task.task.startsWith('Enmienda')),false);
});


test('Vege cuenta semanas desde el ingreso y muestra el ciclo de Flora de destino',()=>{
  const cases=[['2026-10-02',11,1],['2026-10-08',11,1],['2026-10-09',11,2],['2026-11-10',11,6],['2026-11-13',12,1]];
  for(const [date,number,week] of cases){
    const current=calendar.vegeCalendarCycle(calendar.parse(date));
    assert.equal(current.number,number,date);assert.equal(current.week,week,date);
    for(const name of ['Vege 1','Vege 2'])assert.equal(calendar.calendarRoomState(room(name),calendar.parse(date)),`${name.replace('Vege ','V')}: C${number} · S${week}`);
  }
  assert.equal(calendar.vegeCalendarCycle(calendar.parse('2026-10-02')).destinations.join(','),'Flora 2');
  assert.equal(calendar.vegeCalendarCycle(calendar.parse('2026-11-13')).destinations.join(','),'Flora 1,Flora 3');
});
test('Vege queda vacía al trasladar a Flora y reinicia la semana con el nuevo ingreso',()=>{
  for(const day of ['2026-11-11','2026-11-12','2026-12-16','2026-12-17']){
    assert.equal(calendar.vegeCalendarCycle(calendar.parse(day)),null,day);
    assert.equal(calendar.calendarRoomState(room('Vege 1'),calendar.parse(day)),'V1: Vacía');
  }
  assert.equal(calendar.vegeCalendarCycle(calendar.parse('2026-12-18')).week,1);
  assert.equal(calendar.vegeCalendarCycle(calendar.parse('2026-12-18')).number,12);
  assert.equal(calendar.calendarRoomState(room('Flora 1'),calendar.parse('2026-11-11')),'F1: C11 · F S4');
});

test('Veges repite enmiendas a los 10, 20 y 30 días y mantiene la completa en el trasplante',()=>{
 const entry=calendar.parse('2026-11-13');
 for(const name of ['Vege 1','Vege 2']){
  const transplant=calendar.routine(entry).find(t=>t.room===name&&t.task==='Trasplante');assert.match(transplant.detail,/Enmienda completa/);
  for(let days=1;days<=33;days++){
   const date=calendar.add(entry,days),rows=calendar.routine(date).filter(t=>t.room===name&&t.task==='Enmienda');
   assert.equal(rows.length,[10,20,30].includes(days)?1:0,`${name} día ${days}`);
   if(rows.length)assert.match(rows[0].detail,new RegExp(`${days} días desde ingreso`));
  }
 }
});
test('Veges corta enmiendas al pasar a Flora aunque coincida con el día 40 y reinicia con otro ingreso',()=>{
 const entry=calendar.parse('2026-12-18');assert.equal(calendar.cloneTransfer(entry),true);
 for(const name of ['Vege 1','Vege 2']){
  for(let days=0;days<40;days++){
   const tasks=calendar.routine(calendar.add(entry,days)).filter(t=>t.room===name&&t.task==='Enmienda');
   assert.equal(tasks.length,[7,14,21,28,35].includes(days)?1:0,name+' día '+days);
   if(tasks.length)assert.match(tasks[0].detail,/Cada 7 días/);
  }
  const exit=calendar.add(entry,40);assert.equal(calendar.ymd(exit),'2027-01-27');assert.equal(calendar.vegesOccupied(exit),false);
  assert.equal(calendar.routine(exit).some(t=>t.room===name&&t.task==='Enmienda'),false);
  assert.equal(calendar.routine(calendar.add(entry,1)).some(t=>t.room===name&&t.task==='Enmienda'),false);
 }
});
test('se conservan las fechas de enmiendas anteriores al cambio del 16/11/2026',()=>{
 for(const days of [14,28])assert(calendar.routine(calendar.add(calendar.parse('2026-10-02'),days)).some(t=>t.room==='Vege 1'&&t.task==='Enmienda'));
 assert.equal(calendar.routine(calendar.parse('2026-10-12')).some(t=>t.room==='Vege 1'&&t.task==='Enmienda'),false);
});

test('el calendario marca la sala y el día de poda, corte de esquejes y cosecha',()=>{
 const markup=(name,day,extra=[])=>{
   const date=calendar.parse(day);
   return calendar.calendarRoomMarkup(room(name),date,[...calendar.routine(date),...extra]);
 };
 for(const name of ['Flora 1','Flora 3']){
   assert.match(markup(name,'2026-10-20'),/>Poda bajos</);
   assert.match(markup(name,'2026-10-20'),/>Esquejes</);
   assert.match(markup(name,'2026-11-11'),/>Poda S4</);
   assert.match(markup(name,'2026-12-16'),/>COSECHA</);
 }
 assert.doesNotMatch(markup('Flora 2','2026-10-20'),/calendar-event/);
 assert.doesNotMatch(markup('Flora 1','2026-10-21',[{room:'Flora 1',task:'Esquejes',continuationDay:2}]),/>Esquejes</);
});

test('al mover la cosecha de Flora 1 el aviso cambia de fecha solo en esa sala',()=>{
  const original=calendar.parse('2026-12-16');
  const nueva=calendar.parse('2026-12-18');
  const cosecha={room:'Flora 1',task:'Cosecha'};
  const tareasOriginales=calendar.routine(original).filter(t=>t.room!==cosecha.room || t.task!==cosecha.task);
  const tareasNuevas=[...calendar.routine(nueva),cosecha];
  assert.doesNotMatch(calendar.calendarRoomMarkup(room('Flora 1'),original,tareasOriginales),/>COSECHA</);
  assert.match(calendar.calendarRoomMarkup(room('Flora 3'),original,tareasOriginales),/>COSECHA</);
  assert.match(calendar.calendarRoomMarkup(room('Flora 1'),nueva,tareasNuevas),/>COSECHA</);
  assert.doesNotMatch(calendar.calendarRoomMarkup(room('Flora 3'),nueva,tareasNuevas),/>COSECHA</);
});

test('Floras tienen una enmienda al iniciar cada semana 1 a 6',()=>{
  for(const name of ['Flora 1','Flora 2','Flora 3']){
    const start=calendar.cycle(room(name),calendar.parse('2027-06-01')).fl;
    for(let day=0;day<56;day++){
      const date=calendar.add(start,day);
      const tasks=calendar.routine(date).filter(t=>t.room===name && t.task==='Enmienda');
      assert.equal(tasks.length,day<42 && day%7===0 ? 1 : 0,name+' '+calendar.ymd(date));
    }
  }
});

test('Trimming aparece por flora de origen en las fechas de Sala de trabajo',()=>{
  const date=calendar.parse('2026-12-28');
  const tasks=calendar.routine(date);
  const count=(name,rows)=>calendar.calendarRoomMarkup(room(name),date,rows).split('>Trimming<').length-1;
  for(const name of ['Flora 1','Flora 3'])assert.equal(count(name,tasks),1);
  assert.equal(count('Flora 2',tasks),0);
  const task={room:'Sala de trabajo',task:'Trimming - Flora 2',continuationDay:2};
  assert.equal(count('Flora 2',[task,task]),1);
  assert.equal(count('Flora 1',[task]),0);
});
