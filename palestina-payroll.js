import {palestinaCashMoneyInput,palestinaCashToday,palestinaCashMonthShift} from './palestina-cash.js?v=3.26.87';
export const payrollTypes={produccion:'Por producción',mensual:'Sueldo mensual',completa:'Jornada completa',media:'Media jornada',horas:'Por horas',sabado:'Guardia sábado (2 h)',domingo:'Guardia domingo / feriado (2 h)',ausente:'Ausente'};
// Las tarifas tienen dos decimales y las unidades de producción, tres.
function scaledInteger(value,scale){
 const number=Number(value);
 return Number.isSafeInteger(Math.round(number*scale))?BigInt(Math.round(number*scale)):null;
}
function roundedAmount(numerator,denominator){
 if(denominator<=0n)return NaN;
 return Number((2n*numerator+denominator)/(2n*denominator))/100;
}
export function payrollEstimate(t,type,hours){
 const day=Number(t.jornada),base=Number(t.horas);
 if(type==='mensual')return {hours:0,amount:day};
 const h=type==='completa'?base:type==='media'?base/2:type==='horas'?Number(hours):type==='ausente'?0:2;
 if(type==='completa')return {hours:h,amount:day};
 const cents=scaledInteger(day,100),baseUnits=scaledInteger(base,100);
 if(cents===null||baseUnits===null||baseUnits<=0n)return {hours:h,amount:NaN};
 if(type==='media')return {hours:Number((baseUnits+1n)/2n)/100,amount:roundedAmount(cents,2n)};
 if((type==='sabado'||type==='domingo')&&t[type]!=null)return {hours:h,amount:Number(t[type])};
 const units=type==='sabado'?300n:type==='domingo'?400n:scaledInteger(h,100);
 if(type==='horas'&&units!==null){
  const divisor=baseUnits*100n;
  return {hours:h,amount:Number((cents*units+divisor-1n)/divisor)};
 }
 return {hours:h,amount:units===null?NaN:roundedAmount(cents*units,baseUnits)};
}
export function payrollProductionAmount(units,price){
 const quantity=scaledInteger(units,1000),cents=scaledInteger(price,100);
 return quantity===null||cents===null?NaN:roundedAmount(quantity*cents,1000n);
}
export function payrollSummary(employees,records){
 return employees.map(e=>{
  const rows=records.filter(r=>r.empleado_id===e.id&&!r.anulado_at);let accrued=0,paid=0,adjustments=0;
  for(const r of rows){const c=Math.round(Number(r.importe)*100);if(r.clase==='pago')paid+=c;else if(r.clase==='ajuste')adjustments+=c;else accrued+=c}
  const previous=Math.round(Number(e.saldo_anterior||0)*100);
  return {...e,previous:previous/100,accrued:accrued/100,paid:paid/100,adjustments:adjustments/100,balance:(previous+accrued+adjustments-paid)/100,days:rows.filter(r=>r.clase==='asistencia'&&r.tipo!=='ausente'&&r.tipo!=='mensual').length,absences:rows.filter(r=>r.clase==='asistencia'&&r.tipo==='ausente').length};
 });
}
export function payrollDates(month){const [y,m]=month.split('-').map(Number),n=new Date(Date.UTC(y,m,0)).getUTCDate();return Array.from({length:n},(_,i)=>`${month}-${String(i+1).padStart(2,'0')}`)}
const monthlySalaryNames=new Set(['fran','demi','chomi','cone','lua']);
function usesDailyWages(employee){return !monthlySalaryNames.has(String(employee.nombre||'').trim().toLocaleLowerCase('es').normalize('NFD').replace(/[\u0300-\u036f]/g,''))}
function isMonthly(employee){return employee.tarifa?.modalidad==='mensual'||String(employee.nombre||'').trim().toLocaleLowerCase('es')==='norma'}
function normaLast(employees){const isNorma=e=>String(e.nombre||'').trim().toLocaleLowerCase('es')==='norma';return [...employees.filter(e=>!isNorma(e)),...employees.filter(isNorma)]}
export function createPalestinaPayrollController(ctx){
 const {app,db,escapeHtml:esc,formatMoney:money,moneyParse}=ctx;let data=null,serial=0,quickBusy=false;
 const dateText=d=>new Date(d+'T12:00:00').toLocaleDateString('es-AR');
 const dateLabel=d=>new Date(d+'T12:00:00').toLocaleDateString('es-AR',{weekday:'short',day:'2-digit'});
 const err=e=>['PGRST202','PGRST205','42P01','42883'].includes(e?.code)?'Ejecutá Palestina_V32677_asistencias_sueldos.sql en Supabase para habilitar esta sección.':e?.message||'No se pudo completar la operación.';
 const inputMoney=n=>n==null?'':Number(n).toLocaleString('es-AR',{maximumFractionDigits:2});
 const configured=()=>data.empleados.filter(e=>e.tarifa);
 async function loadData(){
  const [q,profiles]=await Promise.all([db.rpc('consultar_sueldos_palestina',{p_mes:ctx.getMonth()+'-01'}),db.rpc('consultar_datos_pago_palestina')]);
  if(q.error)throw q.error;if(profiles.error)throw new Error('No se pudieron cargar los datos de pago. '+(['PGRST202','42883','42P01'].includes(profiles.error.code)?'Ejecutá Palestina_V32686_resumen_pagos.sql en Supabase.':err(profiles.error)));
  return {...q.data,empleados:normaLast(q.data.empleados.map(e=>({...e,datos_pago:(profiles.data||[]).find(p=>p.empleado_id===e.id)||{}})))};
 }
 function paymentDetails(employeeId){
  const employee=data.empleados.find(e=>e.id===employeeId),p=employee.datos_pago||{};
  dialog('Datos de pago · '+employee.nombre,`<label class="field-label">Nombre completo<input class="text-input" name="nombre_completo" maxlength="180" value="${esc(p.nombre_completo||'')}"></label><label class="field-label">DNI<input class="text-input" name="dni" inputmode="numeric" maxlength="20" value="${esc(p.dni||'')}"></label><label class="field-label">Teléfono<input class="text-input" name="telefono" type="tel" maxlength="30" value="${esc(p.telefono||'')}"></label><label class="field-label">Alias / medio de pago<input class="text-input" name="alias" maxlength="120" value="${esc(p.alias||'')}" placeholder="Alias o Efectivo"></label>`,async f=>{
   const q=await db.rpc('guardar_datos_pago_palestina',{p_empleado:employeeId,p_version:p.version||0,p_datos:Object.fromEntries(f)});if(q.error)throw q.error;
  });
 }

 function dialog(title,fields,save,label='Guardar'){
  const dlg=document.createElement('dialog');dlg.className='dialog pc-dialog';dlg.innerHTML=`<form><h3>${esc(title)}</h3>${fields}<p role="status" class="pc-form-error" aria-live="polite"></p><menu><button type="button" class="secondary" data-close>Cancelar</button><button type="submit" class="primary">${esc(label)}</button></menu></form>`;document.body.append(dlg);
  const form=dlg.querySelector('form');let busy=false;dlg.onclose=()=>dlg.remove();dlg.oncancel=e=>{if(busy)e.preventDefault()};dlg.querySelector('[data-close]').onclick=()=>{if(!busy)dlg.close()};
  form.onsubmit=async ev=>{ev.preventDefault();if(busy)return;busy=true;dlg.querySelector('[role=status]').textContent='';const buttons=dlg.querySelectorAll('button');buttons.forEach(b=>b.disabled=true);try{await save(new FormData(form));const grid=app.querySelector('[data-sheet-scroll]'),position=grid?{left:grid.scrollLeft,top:grid.scrollTop,month:ctx.getMonth()}:null;dlg.close();await render();const next=app.querySelector('[data-sheet-scroll]');if(next&&position&&position.month===ctx.getMonth()){next.scrollLeft=position.left;next.scrollTop=position.top}}catch(e){if(dlg.isConnected)dlg.querySelector('[role=status]').textContent=err(e)}finally{busy=false;buttons.forEach(b=>b.disabled=false)}};
  dlg.querySelectorAll('[data-money]').forEach(input=>{input.oninput=()=>{input.value=palestinaCashMoneyInput(input.value);input.dispatchEvent(new Event('change'))};input.onblur=()=>{const n=moneyParse(input.value);if(Number.isFinite(n))input.value=n.toLocaleString('es-AR',{minimumFractionDigits:2,maximumFractionDigits:2})}});
  dlg.showModal();return {dlg,form};
 }
 async function write(operation,values){const q=await db.rpc('guardar_sueldos_palestina',{p_operacion:operation,p_datos:values});if(q.error)throw q.error;return q.data}
 function tariffEditor(employeeId=null){
  if(!data.empleados.some(usesDailyWages))return alert('No hay empleados por jornada para configurar.');
  const {form}=dialog('Valores por jornada',`<label class="field-label">Empleado<select class="text-input" name="empleado">${data.empleados.filter(usesDailyWages).map(e=>`<option value="${esc(e.id)}">${esc(e.nombre)}${e.activo?'':' (inactivo)'}</option>`).join('')}</select></label><label class="pc-check"><input type="checkbox" name="habilitado" checked> Empleado habilitado</label><div class="pc-form-grid"><label class="field-label"><span data-rate-label>Jornada completa ($)</span><input class="text-input" name="jornada" data-money inputmode="decimal" required></label><label class="field-label" data-daily-field>Horas de una jornada completa<input class="text-input" name="horas" inputmode="decimal" value="9" required></label><label class="field-label" data-daily-field>Guardia sábado, 2 h ($)<input class="text-input" name="sabado" data-money inputmode="decimal" placeholder="Opcional"></label><label class="field-label" data-daily-field>Guardia domingo / feriado, 2 h ($)<input class="text-input" name="domingo" data-money inputmode="decimal" placeholder="Opcional"></label></div><p class="muted" data-daily-field>Sin valor fijo de guardia: valor por hora × 2 horas × 1,5 (sábado) o × 2 (domingo / feriado). Los feriados se eligen manualmente. Cambiar valores sólo afecta registros nuevos.</p><label class="field-label">Motivo del cambio (obligatorio al modificar valores)<textarea class="text-input" name="motivo" maxlength="1000"></textarea></label>`,async f=>{
   const employee=data.empleados.find(e=>e.id===f.get('empleado')),t=employee.tarifa;
   const day=moneyParse(f.get('jornada')),hours=isMonthly(employee)?1:Number(String(f.get('horas')).replace(',','.'));
   if(!Number.isFinite(day)||day<=0||!Number.isFinite(hours)||hours<=0||hours>24)throw new Error('Revisá el valor por jornada y las horas.');
   const optional=name=>{const value=String(f.get(name)).trim();if(!value)return null;const n=moneyParse(value);if(!Number.isFinite(n)||n<=0)throw new Error('Los valores fijos de guardia deben ser positivos.');return n};
   await write('tarifa',{empleado_id:employee.id,version:t?.version||0,jornada:day,horas:hours,sabado:isMonthly(employee)?null:optional('sabado'),domingo:isMonthly(employee)?null:optional('domingo'),modalidad:isMonthly(employee)?'mensual':'jornada',habilitado:!!f.get('habilitado'),motivo:f.get('motivo')});
  });
  const fill=()=>{const employee=data.empleados.find(e=>e.id===form.elements.empleado.value),t=employee.tarifa,monthly=isMonthly(employee);form.querySelector('[data-rate-label]').textContent=monthly?'Sueldo mensual ($)':'Jornada completa ($)';form.querySelectorAll('[data-daily-field]').forEach(el=>el.hidden=monthly);for(const k of ['jornada','sabado','domingo'])form.elements[k].value=monthly&&k==='jornada'&&t?.modalidad!=='mensual'?'':inputMoney(t?.[k]);form.elements.horas.value=t?.horas??9;form.elements.habilitado.checked=t?.habilitado??true;form.elements.motivo.value=''};
  if(employeeId)form.elements.empleado.value=employeeId;form.elements.empleado.onchange=fill;fill();
 }
 function recordEditor(clase='asistencia',employeeId=null,date=null,row=null){
  const employees=data.empleados.filter(e=>(row||usesDailyWages(e))&&(e.tarifa||clase!=='asistencia')&&(clase!=='asistencia'||row||e.activo&&e.tarifa.habilitado&&!isMonthly(e)));
  if(!employees.length){tariffEditor();return}
  const today=palestinaCashToday(),month=ctx.getMonth(),defaultDate=month===today.slice(0,7)?today:(month+'-01'>today?today:month+'-01');
  const request=crypto.randomUUID();
  const {form}=dialog(row?'Editar registro':{asistencia:'Registrar asistencia',pago:'Registrar pago',ajuste:'Registrar ajuste'}[clase],`<div class="pc-form-grid"><label class="field-label">Empleado<select class="text-input" name="empleado">${employees.map(e=>`<option value="${esc(e.id)}" ${(row?.empleado_id||employeeId)===e.id?'selected':''}>${esc(e.nombre)}</option>`).join('')}</select></label><label class="field-label">Fecha<input class="text-input" type="date" name="fecha" max="${today}" value="${esc(row?.fecha||date||defaultDate)}" required></label></div>${clase==='asistencia'?`<label class="field-label">Jornada<select class="text-input" name="tipo">${Object.entries(payrollTypes).filter(([k])=>k!=='produccion'&&(k!=='mensual'||row?.tipo==='mensual')).map(([k,v])=>`<option value="${k}" ${row?.tipo===k?'selected':''}>${esc(v)}</option>`).join('')}</select></label><label class="field-label" data-hours>Horas trabajadas<input class="text-input" name="horas" inputmode="decimal" value="${esc(row?.horas??'')}"></label><p class="muted" data-estimate></p><label class="pc-check"><input type="checkbox" name="manual" ${row?.manual?'checked':''}> Usar un importe especial para este día</label><label class="field-label" data-override>Importe especial ($)<input class="text-input" name="especial" data-money inputmode="decimal" value="${row?.manual?esc(inputMoney(row.importe)):''}"></label><p class="muted">Ausente registra $0. Un día en blanco significa sin registro. Los importes especiales requieren una explicación en Notas.</p>`:`<label class="field-label">${clase==='pago'?'Importe pagado':'Importe del ajuste'} ($)<input class="text-input" name="importe" data-money inputmode="decimal" value="${row?esc(inputMoney(row.importe)):''}" required></label>${clase==='pago'?`<label class="field-label">Forma de pago<select class="text-input" name="medio"><option value="efectivo">Efectivo</option><option value="transferencia" ${row?.medio==='transferencia'?'selected':''}>Transferencia</option></select></label><p class="muted">Se registra el pago de sueldo. Si corresponde, cargá también el egreso en Caja: no se genera automáticamente.</p>`:'<p class="muted">Positivo suma a lo adeudado; negativo lo reduce. Usalo para extras, descuentos o saldo previo al comenzar. Detallá el concepto en Notas.</p>'}`}<label class="field-label">Notas${clase==='ajuste'?' / concepto':''}<textarea class="text-input" name="notas" maxlength="1000" ${clase==='ajuste'?'required':''}>${esc(row?.notas||'')}</textarea></label>${row?'<label class="field-label">Motivo de la corrección<textarea class="text-input" name="motivo" minlength="3" maxlength="1000" required></textarea></label>':''}`,async f=>{
   const values={id:row?.id||null,version:row?.version||0,solicitud:request,empleado_id:row?.empleado_id||f.get('empleado'),fecha:f.get('fecha'),clase,tipo:f.get('tipo'),notas:f.get('notas'),motivo:f.get('motivo')||''};
   if(clase==='asistencia'){
    values.horas=Number(String(f.get('horas')||'0').replace(',','.'));values.importe_manual=f.get('manual')?moneyParse(f.get('especial')):null;
    if(f.get('manual')&&(!Number.isFinite(values.importe_manual)||values.importe_manual<0))throw new Error('Revisá el importe especial.');
    if(f.get('tipo')==='horas'&&(!Number.isFinite(values.horas)||values.horas<=0||values.horas>24))throw new Error('Revisá las horas trabajadas.');
   }else{values.importe=moneyParse(f.get('importe'));values.medio=f.get('medio');if(!Number.isFinite(values.importe)||values.importe===0||(clase==='pago'&&values.importe<0))throw new Error('Revisá el importe.');}
   await write('registro',values);
  });
  if(row)form.elements.empleado.disabled=true;
  if(clase==='pago'&&!row){
   const balances=payrollSummary(employees,data.registros);
   const fillBalance=()=>{
    const employee=balances.find(e=>e.id===form.elements.empleado.value);
    form.elements.importe.value=inputMoney(Math.max(0,employee?.balance||0));
   };
   form.elements.empleado.onchange=fillBalance;
   fillBalance();
  }
  if(clase==='asistencia'){
   const refresh=()=>{const employee=data.empleados.find(e=>e.id===form.elements.empleado.value),tariff=row?.tarifa||employee.tarifa,estimate=payrollEstimate(tariff,form.elements.tipo.value,Number(form.elements.horas.value.replace(',','.')));
    form.querySelector('[data-hours]').hidden=form.elements.tipo.value!=='horas';form.querySelector('[data-override]').hidden=!form.elements.manual.checked;
    form.querySelector('[data-estimate]').textContent=`Importe calculado: ${Number.isFinite(estimate.amount)?money(estimate.amount):'Completá las horas'}${row?' · Calculado con los valores guardados en este registro.':''}`;
   };for(const key of ['empleado','tipo','horas','manual']){form.elements[key].onchange=refresh;form.elements[key].oninput=refresh}refresh();
  }
 }
 function productionEditor(employeeId=null,date=null,row=null){
  const employees=data.empleados.filter(e=>(row||usesDailyWages(e))&&(e.activo||row?.empleado_id===e.id));
  if(!employees.length)return alert('No hay empleados activos para registrar producción.');
  const today=palestinaCashToday(),month=ctx.getMonth(),defaultDate=month===today.slice(0,7)?today:month+'-01'>today?today:month+'-01',request=crypto.randomUUID();
  const {form}=dialog(row?.clase==='asistencia'?'Cambiar jornada a producción':row?'Editar trabajo por producción':'Trabajo por producción',`<div class="pc-form-grid"><label class="field-label">Empleado<select class="text-input" name="empleado">${employees.map(e=>`<option value="${esc(e.id)}" ${(row?.empleado_id||employeeId)===e.id?'selected':''}>${esc(e.nombre)}</option>`).join('')}</select></label><label class="field-label">Fecha<input class="text-input" type="date" name="fecha" max="${today}" value="${esc(row?.fecha||date||defaultDate)}" required></label></div><label class="field-label">Trabajo realizado<input class="text-input" name="trabajo" maxlength="180" value="${esc(row?.trabajo||'')}" placeholder="Ej.: poda de piletas" required></label><div class="pc-form-grid"><label class="field-label">Unidades realizadas<input class="text-input" name="unidades" inputmode="decimal" value="${esc(row?.unidades??'')}" placeholder="Ej.: 5" required></label><label class="field-label">Valor por unidad ($)<input class="text-input" name="valor_unidad" data-money inputmode="decimal" value="${esc(inputMoney(row?.valor_unidad))}" required></label></div><p data-production-total class="ps-production-total"></p><p class="muted">Total = unidades × valor por unidad. ${row?.clase==='asistencia'?'Reemplaza la jornada seleccionada: el importe anterior no se suma dos veces.':'Se suma al sueldo pendiente como producción, sin calcular horas ni marcar una jornada.'}</p><label class="field-label">Notas<textarea class="text-input" name="notas" maxlength="1000">${esc(row?.notas||'')}</textarea></label>${row?'<label class="field-label">Motivo de la corrección<textarea class="text-input" name="motivo" minlength="3" maxlength="1000" required></textarea></label>':''}`,async f=>{
   const units=Number(String(f.get('unidades')).trim().replace(',','.')),price=moneyParse(f.get('valor_unidad'));
   if(!Number.isFinite(units)||units<=0||Math.abs(units*1000-Math.round(units*1000))>1e-7)throw new Error('Ingresá unidades positivas, con hasta tres decimales.');
   if(!Number.isFinite(price)||price<=0)throw new Error('Ingresá un valor por unidad mayor que cero.');
   await write('registro',{id:row?.id||null,version:row?.version||0,solicitud:request,empleado_id:row?.empleado_id||f.get('empleado'),fecha:f.get('fecha'),clase:'produccion',tipo:'produccion',trabajo:String(f.get('trabajo')).trim(),unidades:units,valor_unidad:price,notas:f.get('notas'),motivo:f.get('motivo')||''});
  });
  if(row)form.elements.empleado.disabled=true;
  const preview=()=>{const units=Number(form.elements.unidades.value.replace(',','.')),price=moneyParse(form.elements.valor_unidad.value),amount=payrollProductionAmount(units,price);form.querySelector('[data-production-total]').textContent=Number.isFinite(amount)&&units>0&&price>0?'Total a pagar: '+money(amount):'Completá las unidades y el valor por unidad.'};
  form.elements.unidades.oninput=preview;form.elements.unidades.onchange=preview;form.elements.valor_unidad.onchange=preview;preview();
 }
 function cancel(row){dialog('Anular registro',`<p>${esc(data.empleados.find(e=>e.id===row.empleado_id)?.nombre||'Empleado')} · ${dateText(row.fecha)} · ${money(row.importe)}</p><p class="muted">Dejará de afectar los saldos y se conservará en el historial.</p><label class="field-label">Motivo<textarea class="text-input" name="motivo" minlength="3" maxlength="1000" required></textarea></label>`,f=>write('anular',{id:row.id,version:row.version,motivo:f.get('motivo')}),'Anular registro')}
 async function history(id){
  const dlg=document.createElement('dialog');dlg.className='dialog pc-dialog';dlg.innerHTML='<h3>Historial de cambios</h3><div data-history>Cargando…</div><menu><button type="button" class="secondary">Cerrar</button></menu>';document.body.append(dlg);dlg.onclose=()=>dlg.remove();dlg.querySelector('button').onclick=()=>dlg.close();dlg.showModal();
  try{const q=await db.from('palestina_sueldos_auditoria').select('*').eq('entidad_id',id).order('fecha',{ascending:false});if(q.error)throw q.error;if(!dlg.isConnected)return;
   const describe=v=>v?`${v.fecha||''} · ${v.clase||'Valores por jornada'} · ${payrollTypes[v.tipo]||v.tipo||''} · ${money(v.importe??v.jornada)}${v.horas!=null?' · Horas: '+v.horas:''}${v.medio?' · '+v.medio:''}${v.clase==='produccion'?' · '+v.trabajo+' · '+v.unidades+' unidades × '+money(v.valor_unidad):''}${v.clase?'':` · Sábado: ${v.sabado==null?'por hora':money(v.sabado)} · Domingo / feriado: ${v.domingo==null?'por hora':money(v.domingo)} · ${v.habilitado?'Habilitado':'Inactivo'}`}${v.notas?' · '+v.notas:''}`:'—';
   dlg.querySelector('[data-history]').innerHTML=q.data.map(a=>`<article class="pc-audit"><strong>${esc({alta:'Alta',correccion:'Corrección',anulacion:'Anulación',valores:'Valores por jornada'}[a.accion]||a.accion)}</strong><span>${esc(new Date(a.fecha).toLocaleString('es-AR',{timeZone:'America/Argentina/Buenos_Aires',hourCycle:'h23'}))} · ${esc(a.usuario_nombre||'Usuario')}</span>${a.antes?`<span>Antes: ${esc(describe(a.antes))}</span>`:''}<span>Después: ${esc(describe(a.despues))}</span><span>${esc(a.motivo||'')}</span></article>`).join('')||'Sin cambios registrados.';
  }catch(e){if(dlg.isConnected)dlg.querySelector('[data-history]').textContent=err(e)}
 }
 function paymentList(employeeId,date){
  const rows=data.registros.filter(r=>r.clase==='pago'&&r.empleado_id===employeeId&&r.fecha===date&&!r.anulado_at);
  if(rows.length===1)return recordEditor('pago',employeeId,date,rows[0]);
  const dlg=document.createElement('dialog');dlg.className='dialog pc-dialog';dlg.innerHTML=`<h3>Pagos · ${esc(data.empleados.find(e=>e.id===employeeId)?.nombre||'Empleado')} · ${dateText(date)}</h3>${rows.map(r=>`<p>${money(r.importe)} · ${esc(r.medio)} <button class="secondary" type="button" data-open-payment="${r.id}">Editar</button></p>`).join('')}<button class="secondary" type="button" data-close>Cerrar</button>`;document.body.append(dlg);dlg.onclose=()=>dlg.remove();dlg.querySelector('[data-close]').onclick=()=>dlg.close();dlg.querySelectorAll('[data-open-payment]').forEach(b=>b.onclick=()=>{const r=rows.find(r=>r.id===b.dataset.openPayment);dlg.close();recordEditor('pago',employeeId,date,r)});dlg.showModal();
 }
 async function quickCell(cell,host){
  if(quickBusy)return;const check=cell.querySelector('[data-check]'),select=cell.querySelector('[data-kind]'),hours=cell.querySelector('[data-quick-hours]');
  const employeeId=cell.dataset.employee,date=cell.dataset.date,row=data.registros.find(r=>r.clase==='asistencia'&&r.empleado_id===employeeId&&r.fecha===date&&!r.anulado_at),status=host.querySelector('[data-sheet-status]');
  const h=Number(hours.value.replace(',','.'));
  if(check.checked&&select.value==='horas'&&(!Number.isFinite(h)||h<=0||h>24||Math.abs(Math.round(h*100)-h*100)>1e-7)){
   check.checked=!!row;status.textContent='Completá las horas trabajadas (hasta dos decimales) antes de tildar el día.';hours.focus();return;
  }
  if(!check.checked&&!row)return;
  const left=host.querySelector('[data-sheet-scroll]').scrollLeft,top=host.querySelector('[data-sheet-scroll]').scrollTop,run=serial;
  quickBusy=true;host.querySelectorAll('input,select,button').forEach(el=>el.disabled=true);status.textContent='Guardando…';
  try{
   if(!check.checked)await write('anular',{id:row.id,version:row.version,motivo:'Día desmarcado desde la planilla mensual'});
   else await write('registro',{id:row?.id||null,version:row?.version||0,solicitud:crypto.randomUUID(),empleado_id:employeeId,fecha:date,clase:'asistencia',tipo:select.value,horas:h||0,importe_manual:null,notas:row?.notas||'',motivo:row?'Cambio de jornada desde la planilla mensual':''});
   const loaded=await loadData();
   if(run!==serial||!host.isConnected||!ctx.isActive()||!ctx.canManage())return;
   data=loaded;draw(host);host.querySelector('[data-sheet-scroll]').scrollLeft=left;host.querySelector('[data-sheet-scroll]').scrollTop=top;host.querySelector('[data-sheet-status]').textContent='Guardado';
  }catch(e){
   // Volver a consultar evita repetir una carga que pudo haberse guardado antes de un corte de conexión.
   if(run===serial&&host.isConnected&&ctx.isActive()){
    try{data=await loadData();draw(host);host.querySelector('[data-sheet-scroll]').scrollLeft=left;host.querySelector('[data-sheet-scroll]').scrollTop=top;host.querySelector('[data-sheet-status]').textContent=err(e)}
    catch(_){host.innerHTML=`<section class="panel error-panel"><p>${esc(err(e))}</p><p>Volvé a cargar la planilla para comprobar si se guardó.</p><button class="secondary" type="button" data-reload>Volver a cargar</button></section>`;host.querySelector('[data-reload]').onclick=render}
   }
  }finally{quickBusy=false}
 }
 function draw(host){
  const summary=payrollSummary(data.empleados,data.registros),visible=summary.filter(e=>usesDailyWages(e)&&(e.activo||e.days||e.absences||e.accrued||e.paid||e.adjustments||e.previous)),month=ctx.getMonth(),today=palestinaCashToday();
  const total=k=>visible.reduce((s,e)=>s+Math.round(Number(e[k])*100),0)/100,owed=visible.reduce((s,e)=>s+Math.max(0,Math.round(e.balance*100)),0)/100;
  const dailyIds=new Set(visible.map(e=>e.id));
  const live=data.registros.filter(r=>!r.anulado_at&&dailyIds.has(r.empleado_id)),paymentDates=[...new Set(live.filter(r=>r.clase==='pago').map(r=>r.fecha))].sort();
  const options={produccion:'Por producción…',completa:'Completa',media:'Parcial (½)',horas:'Por horas',sabado:'Guardia sáb.',domingo:'Dom. / feriado',ausente:'Ausente'};
  const totalsRow=(label,key,last=total(key))=>`<tr class="ps-total"><th>${label}</th>${visible.map(e=>`<td>${money(e[key])}</td>`).join('')}<td>${money(last)}</td></tr>`;
  host.innerHTML=`<section class="panel ps-panel"><div class="pc-header"><div><h2>Asistencias y sueldos</h2><p class="muted">Una planilla por mes · todos los empleados</p></div><div class="pc-actions"><button class="primary" type="button" data-production-new>+ Producción</button><button class="secondary" type="button" data-tariffs>Valores por jornada</button><button class="secondary" type="button" data-corrections>Corregir registros</button></div></div><div class="pc-month"><button class="secondary" type="button" data-prev aria-label="Mes anterior">‹</button><label class="field-label">Mes<input class="text-input" type="month" min="1900-01" max="2200-12" value="${esc(month)}" data-month></label><button class="secondary" type="button" data-next aria-label="Mes siguiente">›</button></div><p class="muted ps-help">Elegí Completa o Parcial (media jornada) y tildá el día. Se guarda y calcula automáticamente. Para otra duración, elegí Por horas. Los trabajos por producción se cargan con + Producción y se suman por separado. Norma: sueldo mensual, se tilda una sola vez en el día 1 del mes.</p><p class="pc-form-error ps-status" role="status" aria-live="polite" data-sheet-status></p>${!visible.length?'<p>No hay empleados por jornada para mostrar.</p>':`<div class="stock-table-wrap ps-scroll" data-sheet-scroll><table class="stock-table ps-sheet"><thead><tr><th>Día</th>${visible.map(e=>`<th><strong>${esc(e.nombre)}</strong><button type="button" class="ps-rate" data-rate-employee="${esc(e.id)}">${isMonthly(e)?e.tarifa?.modalidad==='mensual'?money(e.tarifa.jornada)+' / mes':'Definir sueldo mensual':e.tarifa?money(e.tarifa.jornada)+' / día':'Definir valor'}</button></th>`).join('')}<th>Total</th></tr></thead><tbody>${payrollDates(month).map(date=>{
   const rows=live.filter(r=>(r.clase==='asistencia'||r.clase==='produccion')&&r.fecha===date),daily=rows.reduce((n,r)=>n+Math.round(Number(r.importe)*100),0)/100;
   return `<tr class="${[0,6].includes(new Date(date+'T12:00:00').getDay())?'pp-weekend':''}"><th>${esc(dateLabel(date))}</th>${visible.map(e=>{
    const r=rows.find(r=>r.clase==='asistencia'&&r.empleado_id===e.id),productions=rows.filter(r=>r.clase==='produccion'&&r.empleado_id===e.id),productionMarkup=productions.map(p=>`<button class="ps-production" type="button" data-production="${p.id}" title="${esc(p.trabajo)}">Producción: ${esc(p.unidades)} u · ${money(p.importe)}</button>`).join(''),monthly=isMonthly(e),disabled=date>today||!r&&(!e.activo||!e.tarifa?.habilitado||monthly&&e.tarifa?.modalidad!=='mensual');
    if(monthly&&date.slice(-2)!=='01')return `<td class="ps-monthly">${r?money(r.importe):'—'}${productionMarkup}</td>`;
    return `<td data-employee="${esc(e.id)}" data-date="${date}" class="ps-day ${r?'ps-marked':''}"><div class="ps-controls"><input type="checkbox" data-check ${r?'checked':''} ${disabled?'disabled':''} aria-label="${esc(e.nombre)} · ${dateText(date)}"><select data-kind ${disabled?'disabled':''} aria-label="Jornada de ${esc(e.nombre)} · ${dateText(date)}">${Object.entries(monthly?{mensual:'Sueldo del mes'}:options).map(([k,v])=>`<option value="${k}" ${(r?.tipo||'completa')===k?'selected':''}>${v}</option>`).join('')}</select></div><input data-quick-hours inputmode="decimal" aria-label="Horas de ${esc(e.nombre)} · ${dateText(date)}" value="${r?.tipo==='horas'?esc(r.horas):''}" placeholder="Horas" ${r?.tipo==='horas'?'':'hidden'} ${disabled?'disabled':''}><span class="ps-amount">${r?money(r.importe):'—'}${r?.manual?' *':''}</span>${productionMarkup}</td>`
   }).join('')}<td class="ps-day-total">${daily?money(daily):'—'}</td></tr>`;
  }).join('')}</tbody><tfoot>${visible.some(e=>e.previous)?totalsRow('Saldo anterior','previous'):''}${totalsRow('Total sueldos','accrued')}${visible.some(e=>e.adjustments)?totalsRow('Ajustes','adjustments'):''}${paymentDates.map(date=>`<tr class="ps-payment"><th>Pago ${dateText(date)}</th>${visible.map(e=>{const rows=live.filter(r=>r.clase==='pago'&&r.fecha===date&&r.empleado_id===e.id),amount=rows.reduce((n,r)=>n+Math.round(Number(r.importe)*100),0)/100;return `<td>${rows.length?`<button class="ps-payment-value" type="button" data-payments-employee="${e.id}" data-payments-date="${date}">${money(amount)}</button>`:'—'}</td>`}).join('')}<td>${money(live.filter(r=>r.clase==='pago'&&r.fecha===date).reduce((n,r)=>n+Math.round(Number(r.importe)*100),0)/100)}</td></tr>`).join('')}${totalsRow('Total pagado','paid')}<tr class="ps-balance"><th>Falta pagar</th>${visible.map(e=>`<td>${money(Math.max(0,e.balance))}${e.balance<0?`<small>Anticipo: ${money(-e.balance)}</small>`:''}</td>`).join('')}<td>${money(owed)}</td></tr><tr class="ps-pay-actions"><th>Pagos semanales</th>${visible.map(e=>`<td><button class="secondary" type="button" data-pay-employee="${e.id}" ${month<=today.slice(0,7)?'':'disabled'}>Pagar</button></td>`).join('')}<td></td></tr></tfoot></table></div>`}<p class="muted ps-help">Podés registrar tantos pagos como necesites durante el mes. Cada pago se descuenta del pendiente. Destildar quita ese día del cálculo. * Importe especial guardado.</p></section><section class="panel ps-payment-summary"><h2>Resumen de pagos</h2><p class="muted">${esc(month)} · Pendiente = saldo anterior + sueldos y producción + ajustes − pagos. Los anticipos se muestran por separado. Para ver meses anteriores, usá las flechas o el selector de mes de arriba.</p><div class="stock-table-wrap"><table class="stock-table"><thead><tr><th>Nombre</th><th>DNI</th><th>Teléfono</th><th>Alias / medio de pago</th><th>Generado en el mes</th><th>Pagado en el mes</th><th>Falta pagar</th><th>Acciones</th></tr></thead><tbody>${visible.map(e=>{const p=e.datos_pago||{};return `<tr><td><strong>${esc(p.nombre_completo||e.nombre)}</strong>${p.nombre_completo?`<small class="ps-person-nickname">${esc(e.nombre)}</small>`:''}</td><td>${esc(p.dni||'—')}</td><td>${esc(p.telefono||'—')}</td><td>${esc(p.alias||'Sin completar')}</td><td>${money(e.accrued)}</td><td>${money(e.paid)}</td><td><strong>${money(Math.max(0,e.balance))}</strong>${e.balance<0?`<small class="ps-person-nickname">Anticipo: ${money(-e.balance)}</small>`:''}</td><td><div class="pc-actions"><button type="button" class="secondary" data-payment-details="${esc(e.id)}">Datos</button><button type="button" class="primary" data-pay-employee="${esc(e.id)}" ${month<=today.slice(0,7)?'':'disabled'}>Pagar</button></div></td></tr>`}).join('')||'<tr><td colspan="8">Sin empleados para mostrar.</td></tr>'}</tbody><tfoot><tr class="ps-balance"><th colspan="4">Total</th><td>${money(total('accrued'))}</td><td>${money(total('paid'))}</td><td>${money(owed)}</td><td></td></tr></tfoot></table></div></section>`;
  host.querySelector('[data-tariffs]').onclick=()=>tariffEditor();host.querySelector('[data-production-new]').onclick=()=>productionEditor();host.querySelectorAll('[data-production]').forEach(b=>b.onclick=()=>{const r=data.registros.find(r=>r.id===b.dataset.production);productionEditor(r.empleado_id,r.fecha,r)});host.querySelectorAll('[data-rate-employee]').forEach(b=>b.onclick=()=>tariffEditor(b.dataset.rateEmployee));
  host.querySelectorAll('[data-pay-employee]').forEach(b=>b.onclick=()=>recordEditor('pago',b.dataset.payEmployee));
  host.querySelectorAll('[data-payments-employee]').forEach(b=>b.onclick=()=>paymentList(b.dataset.paymentsEmployee,b.dataset.paymentsDate));
  host.querySelector('[data-corrections]').onclick=()=>corrections();host.querySelectorAll('[data-payment-details]').forEach(b=>b.onclick=()=>paymentDetails(b.dataset.paymentDetails));
  for(const [sel,step]of [['[data-prev]',-1],['[data-next]',1]])host.querySelector(sel).onclick=()=>{ctx.setMonth(palestinaCashMonthShift(month,step));render()};host.querySelector('[data-month]').onchange=e=>{if(/^\d{4}-\d{2}$/.test(e.target.value)){ctx.setMonth(e.target.value);render()}};
  host.querySelectorAll('.ps-day').forEach(cell=>{
   const check=cell.querySelector('[data-check]'),select=cell.querySelector('[data-kind]'),hours=cell.querySelector('[data-quick-hours]');
   check.onchange=()=>quickCell(cell,host);select.onchange=()=>{if(select.value==='produccion'){const r=data.registros.find(r=>r.clase==='asistencia'&&r.empleado_id===cell.dataset.employee&&r.fecha===cell.dataset.date&&!r.anulado_at);select.value=r?.tipo||'completa';productionEditor(cell.dataset.employee,cell.dataset.date,r);return}hours.hidden=select.value!=='horas';if(select.value==='horas'&&!hours.value){hours.focus();return}if(check.checked)quickCell(cell,host)};
   hours.onchange=()=>{if(check.checked)quickCell(cell,host)};hours.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();hours.blur()}};
  });
 }
 function corrections(){
  const host=document.createElement('dialog');host.className='dialog ps-corrections';host.innerHTML=`<h3>Corregir registros del mes</h3><div class="pc-actions"><button class="secondary" type="button" data-special>Importe especial / otras jornadas</button><button class="secondary" type="button" data-adjustment>Registrar ajuste</button></div><div class="pc-filters"><label class="field-label">Empleado<select class="text-input" data-employee-filter><option value="">Todos</option>${data.empleados.map(e=>`<option value="${esc(e.id)}">${esc(e.nombre)}</option>`).join('')}</select></label><label class="field-label">Tipo<select class="text-input" data-class><option value="">Todos</option><option value="asistencia">Asistencias</option><option value="produccion">Producción</option><option value="pago">Pagos</option><option value="ajuste">Ajustes</option></select></label></div><label class="pc-check"><input type="checkbox" data-cancelled> Mostrar anulados</label><div class="stock-table-wrap"><table class="stock-table"><thead><tr><th>Fecha</th><th>Empleado</th><th>Concepto</th><th>Importe</th><th>Notas</th><th>Acciones</th></tr></thead><tbody data-records></tbody></table></div><div class="pc-actions">${configured().map(e=>`<button class="secondary" type="button" data-tariff-history="${e.id}">Valores: ${esc(e.nombre)}</button>`).join('')}</div><menu><button type="button" class="secondary" data-close-corrections>Cerrar</button></menu>`;document.body.append(host);host.onclose=()=>host.remove();host.querySelector('[data-close-corrections]').onclick=()=>host.close();host.querySelector('[data-special]').onclick=()=>{host.close();recordEditor()};host.querySelector('[data-adjustment]').onclick=()=>{host.close();recordEditor('ajuste')};host.showModal();
  host.querySelectorAll('[data-tariff-history]').forEach(b=>b.onclick=()=>history(b.dataset.tariffHistory));
  const filter=()=>{
   const employee=host.querySelector('[data-employee-filter]').value,clase=host.querySelector('[data-class]').value,cancelled=host.querySelector('[data-cancelled]').checked;
   const rows=data.registros.filter(r=>(!employee||r.empleado_id===employee)&&(!clase||r.clase===clase)&&(cancelled||!r.anulado_at));
   host.querySelector('[data-records]').innerHTML=rows.map(r=>`<tr class="${r.anulado_at?'pc-cancelled':''}"><td>${dateText(r.fecha)}</td><td>${esc(data.empleados.find(e=>e.id===r.empleado_id)?.nombre||'Empleado')}</td><td>${esc(payrollTypes[r.tipo]||{pago:'Pago',ajuste:'Ajuste'}[r.clase])}${r.clase==='produccion'?` · ${esc(r.trabajo)} · ${esc(r.unidades)} u × ${money(r.valor_unidad)}`:''}${r.anulado_at?' · Anulado':''}</td><td>${money(r.importe)}</td><td>${esc(r.notas||'—')}</td><td><div class="pc-actions">${r.anulado_at?'':`<button type="button" class="secondary" data-edit="${r.id}">Editar</button><button type="button" class="secondary" data-annul="${r.id}">Anular</button>`}<button type="button" class="secondary" data-audit="${r.id}">Historial</button></div></td></tr>`).join('')||'<tr><td colspan="6">Sin registros.</td></tr>';
   host.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>{const r=data.registros.find(r=>r.id===b.dataset.edit);host.close();if(r.clase==='produccion')productionEditor(r.empleado_id,r.fecha,r);else recordEditor(r.clase,r.empleado_id,r.fecha,r)});host.querySelectorAll('[data-annul]').forEach(b=>b.onclick=()=>{const row=data.registros.find(r=>r.id===b.dataset.annul);host.close();cancel(row)});host.querySelectorAll('[data-audit]').forEach(b=>b.onclick=()=>history(b.dataset.audit));
  };host.querySelectorAll('[data-employee-filter],[data-class],[data-cancelled]').forEach(el=>el.onchange=filter);filter();
 }
 async function render(){
  const run=++serial;if(!ctx.canManage()||!ctx.isActive())return;ctx.setTitle('Asistencias y sueldos · Palestina');app.innerHTML='<button class="secondary cultivo-info-back" type="button" data-back>← Administración</button><div data-payroll-root><section class="panel">Cargando asistencias…</section></div>';app.querySelector('[data-back]').onclick=ctx.back;const host=app.querySelector('[data-payroll-root]');
  try{const loaded=await loadData();if(run!==serial||!host.isConnected||!ctx.canManage()||!ctx.isActive())return;data=loaded;draw(host)}catch(e){if(run===serial&&host.isConnected){host.innerHTML=`<section class="panel error-panel"><p>${esc(err(e))}</p><button class="secondary" type="button" data-retry>Reintentar</button></section>`;host.querySelector('[data-retry]').onclick=render}}
 }
 return {render};
}
