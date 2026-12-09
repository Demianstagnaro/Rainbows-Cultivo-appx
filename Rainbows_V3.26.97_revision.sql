-- Requiere 3.26.96 y el circuito de traspasos instalado.
begin;
create table if not exists public.stock_transferencias_solicitudes(
  usuario_id uuid not null,
  solicitud_id uuid not null,
  datos jsonb not null,
  transferencia_id uuid not null,
  creado timestamptz not null default now(),
  primary key(usuario_id,solicitud_id)
);
alter table public.stock_transferencias_solicitudes enable row level security;
revoke all on public.stock_transferencias_solicitudes from public,anon,authenticated;

create or replace function public.crear_transferencia_medrano_v95(
  p_solicitud uuid,p_ciclo_id uuid,p_fecha date,p_observaciones text,p_items jsonb)
returns uuid language plpgsql security definer set search_path='' as $$
declare usuario uuid:=auth.uid();entrada jsonb:=jsonb_build_array(p_ciclo_id,p_fecha,p_observaciones,p_items);anterior public.stock_transferencias_solicitudes%rowtype;envio uuid;
begin
  if usuario is null then raise exception 'Sin permiso.'; end if;
  if p_solicitud is null then raise exception 'Falta identificar el intento de envío.'; end if;
  perform pg_advisory_xact_lock(32695,hashtext(usuario::text||':'||p_solicitud::text));
  select * into anterior from public.stock_transferencias_solicitudes where usuario_id=usuario and solicitud_id=p_solicitud;
  if found then
    if anterior.datos is distinct from entrada then raise exception 'El intento de envío ya corresponde a otros datos.'; end if;
    return anterior.transferencia_id;
  end if;
  envio:=public.crear_transferencia_medrano(p_ciclo_id,p_fecha,p_observaciones,p_items);
  insert into public.stock_transferencias_solicitudes(usuario_id,solicitud_id,datos,transferencia_id) values(usuario,p_solicitud,entrada,envio);
  return envio;
end $$;
revoke all on function public.crear_transferencia_medrano_v95(uuid,uuid,date,text,jsonb) from public,anon;
grant execute on function public.crear_transferencia_medrano_v95(uuid,uuid,date,text,jsonb) to authenticated;
revoke execute on function public.crear_transferencia_medrano(uuid,date,text,jsonb) from public,anon,authenticated;
create or replace function public.guardar_sueldos_palestina(p_operacion text,p_datos jsonb)
returns uuid language plpgsql security definer set search_path='' as $$
declare e uuid;v_id uuid;v_req uuid;v_version int;v_fecha date;v_clase text;v_tipo text;v_nombre text;v_motivo text;v_notas text;
 t public.palestina_sueldos_tarifas%rowtype;o public.palestina_sueldos_registros%rowtype;n public.palestina_sueldos_registros%rowtype;
 v_solicitud_datos jsonb;
 v_antes jsonb;v_despues jsonb;v_tarifa jsonb;v_horas numeric;v_importe numeric;v_calculado numeric;v_manual boolean:=false;v_modalidad text;v_unidades numeric;v_valor numeric;v_trabajo text;
begin
 if not public.usuario_rainbows_palestina_gestion() then raise exception 'Sin permisos para modificar Asistencias y sueldos.';end if;
 perform pg_advisory_xact_lock(32677,1);
 select coalesce(nullif(nombre,''),email,'Usuario') into v_nombre from public.perfiles where id=auth.uid();
 v_motivo:=btrim(coalesce(p_datos->>'motivo',''));v_notas:=btrim(coalesce(p_datos->>'notas',''));
 if length(v_motivo)>1000 or length(v_notas)>1000 then raise exception 'Notas y motivo admiten hasta 1000 caracteres.';end if;
 v_version:=coalesce((p_datos->>'version')::integer,0);v_id:=nullif(p_datos->>'id','')::uuid;
 if p_operacion='anular' then
  select * into o from public.palestina_sueldos_registros where id=v_id for update;
  if not found then raise exception 'No se encontró el registro.';end if;
  if o.anulado_at is not null then return o.id;end if;
  if o.version<>v_version then raise exception 'El registro cambió. Actualizá la pantalla.';end if;
  if length(v_motivo)<3 then raise exception 'Indicá el motivo de la anulación.';end if;
  update public.palestina_sueldos_registros set anulado_at=now(),motivo_anulacion=v_motivo,version=version+1,actualizado_at=now() where id=o.id returning * into n;
  v_antes:=to_jsonb(o);v_despues:=to_jsonb(n);
 elsif p_operacion='tarifa' then
  e:=(p_datos->>'empleado_id')::uuid;
  if not exists(select 1 from public.empleados where id=e) then raise exception 'Elegí un empleado existente.';end if;
  select * into t from public.palestina_sueldos_tarifas where empleado_id=e for update;v_antes:=case when found then to_jsonb(t) else null end;
  if coalesce(t.version,0)<>v_version then raise exception 'Los valores cambiaron. Actualizá la pantalla.';end if;
  if t.empleado_id is not null and length(v_motivo)<3 then raise exception 'Indicá el motivo del cambio de valores.';end if;
  v_modalidad:=coalesce(p_datos->>'modalidad',t.modalidad,'jornada');
  if v_modalidad not in ('jornada','mensual') then raise exception 'Modalidad no válida.';end if;
  v_importe:=(p_datos->>'jornada')::numeric;v_horas:=(p_datos->>'horas')::numeric;
  if v_importe is null or v_importe<=0 or v_importe::text in ('NaN','Infinity','-Infinity') or v_importe<>round(v_importe,2) or v_importe>9999999999.99 or v_horas is null or v_horas<=0 or v_horas>24 or v_horas<>round(v_horas,2) then raise exception 'Revisá el valor por jornada y las horas de una jornada completa.';end if;
  insert into public.palestina_sueldos_tarifas(empleado_id,habilitado,jornada,horas,sabado,domingo,modalidad)
  values(e,coalesce((p_datos->>'habilitado')::boolean,true),v_importe,v_horas,nullif(p_datos->>'sabado','')::numeric,nullif(p_datos->>'domingo','')::numeric,v_modalidad)
  on conflict(empleado_id) do update set modalidad=excluded.modalidad,habilitado=excluded.habilitado,jornada=excluded.jornada,horas=excluded.horas,sabado=excluded.sabado,domingo=excluded.domingo,version=public.palestina_sueldos_tarifas.version+1,actualizado_at=now() returning * into t;
  v_id:=e;v_despues:=to_jsonb(t);
 elsif p_operacion='registro' then
  v_req:=(p_datos->>'solicitud')::uuid;
  if v_id is null then
   if v_req is null then raise exception 'Volvé a abrir el formulario.';end if;
   v_solicitud_datos:=p_datos - array['solicitud','id','version','motivo'];
   select * into n from public.palestina_sueldos_registros where solicitud=v_req;
   if found then
    if n.creado_por is distinct from auth.uid()
       or n.solicitud_datos is distinct from v_solicitud_datos then
     raise exception 'La solicitud ya corresponde a otro guardado. Actualizá Sueldos y verificá el registro antes de seguir.';
    end if;
    return n.id;
   end if;
  else
   select * into o from public.palestina_sueldos_registros where id=v_id for update;
   if not found or o.anulado_at is not null then raise exception 'El registro ya no está vigente.';end if;
   if o.version<>v_version then raise exception 'Otra persona modificó el registro. Actualizá la pantalla.';end if;
   if length(v_motivo)<3 then raise exception 'Indicá el motivo de la corrección.';end if;
   v_antes:=to_jsonb(o);
  end if;
  e:=(p_datos->>'empleado_id')::uuid;v_fecha:=(p_datos->>'fecha')::date;v_clase:=p_datos->>'clase';v_tipo:=p_datos->>'tipo';
  if v_fecha is null or v_fecha<date '1900-01-01' or v_fecha>(now() at time zone 'America/Argentina/Buenos_Aires')::date then raise exception 'La fecha debe ser válida y no posterior a hoy.';end if;
  if v_clase is null or v_clase not in ('asistencia','pago','ajuste','produccion') or (o.id is not null and o.clase<>v_clase and not(o.clase='asistencia' and o.tipo<>'mensual' and v_clase='produccion')) then raise exception 'Elegí un tipo de registro válido.';end if;
  select * into t from public.palestina_sueldos_tarifas where empleado_id=e;
  if not exists(select 1 from public.empleados where id=e) then raise exception 'Elegí un empleado existente.';end if;
  if v_clase='asistencia' and t.empleado_id is null then raise exception 'Configurá primero los valores por jornada del empleado.';end if;
  if o.id is null and v_clase='asistencia' and (not t.habilitado or not exists(select 1 from public.empleados where id=e and activo)) then raise exception 'El empleado no está habilitado para nuevas asistencias.';end if;
  if v_clase='produccion' then
   if o.id is null and not exists(select 1 from public.empleados where id=e and activo) then raise exception 'Elegí un empleado activo.';end if;
   v_tipo:='produccion';v_trabajo:=btrim(coalesce(p_datos->>'trabajo',''));v_unidades:=(p_datos->>'unidades')::numeric;v_valor:=(p_datos->>'valor_unidad')::numeric;
   if length(v_trabajo) not between 1 and 180 then raise exception 'Indicá el trabajo realizado (hasta 180 caracteres).';end if;
   if v_unidades is null or v_unidades<=0 or v_unidades::text in ('NaN','Infinity','-Infinity') or v_unidades<>round(v_unidades,3) or v_unidades>999999999.999 then raise exception 'Ingresá unidades positivas con hasta tres decimales.';end if;
   if v_valor is null or v_valor<=0 or v_valor::text in ('NaN','Infinity','-Infinity') or v_valor<>round(v_valor,2) or v_valor>999999999999.99 then raise exception 'Ingresá un valor por unidad positivo, con hasta dos decimales.';end if;
   v_importe:=round(v_unidades*v_valor,2);v_calculado:=v_importe;
  elsif v_clase='asistencia' then
   v_tarifa:=case when o.id is not null and o.empleado_id=e and not(v_tipo='mensual' and o.tipo<>'mensual') then o.tarifa else to_jsonb(t) end;
   if v_tipo is null or v_tipo not in ('completa','media','horas','sabado','domingo','ausente','mensual') then raise exception 'Elegí la jornada realizada.';end if;
   if v_tipo='mensual' then
    if coalesce(v_tarifa->>'modalidad','jornada')<>'mensual' then raise exception 'Configurá primero el sueldo mensual del empleado.';end if;
    if extract(day from v_fecha)<>1 then raise exception 'El sueldo mensual se registra el primer día del mes.';end if;
   elsif coalesce(v_tarifa->>'modalidad','jornada')='mensual' then raise exception 'Para este empleado elegí Sueldo mensual, una sola vez por mes.';end if;
   v_horas:=case v_tipo when 'completa' then (v_tarifa->>'horas')::numeric when 'media' then round((v_tarifa->>'horas')::numeric/2,2) when 'horas' then (p_datos->>'horas')::numeric when 'ausente' then 0 when 'mensual' then 0 else 2 end;
   if v_horas is null or v_horas<0 or v_horas>24 or (v_tipo not in ('ausente','mensual') and v_horas=0) or v_horas<>round(v_horas,2) then raise exception 'Revisá las horas trabajadas (hasta dos decimales).';end if;
   if v_tipo='media' then
    v_calculado:=round((v_tarifa->>'jornada')::numeric/2,2);
   elsif v_tipo='horas' then
    v_calculado:=ceil((v_tarifa->>'jornada')::numeric*v_horas/(v_tarifa->>'horas')::numeric);
   else
    v_calculado:=round(case v_tipo when 'mensual' then (v_tarifa->>'jornada')::numeric when 'sabado' then coalesce((v_tarifa->>'sabado')::numeric,(v_tarifa->>'jornada')::numeric*3/(v_tarifa->>'horas')::numeric) when 'domingo' then coalesce((v_tarifa->>'domingo')::numeric,(v_tarifa->>'jornada')::numeric*4/(v_tarifa->>'horas')::numeric) else (v_tarifa->>'jornada')::numeric*v_horas/(v_tarifa->>'horas')::numeric end,2);
   end if;
   v_manual:=nullif(p_datos->>'importe_manual','') is not null;
   v_importe:=case when v_manual then (p_datos->>'importe_manual')::numeric else v_calculado end;
   if v_tipo='ausente' and v_importe<>0 then raise exception 'Una ausencia tiene importe cero. Usá Ajuste para otro concepto.';end if;
   if v_manual and length(v_notas)<3 then raise exception 'Explicá el motivo del importe especial en Notas.';end if;
   if exists(select 1 from public.palestina_sueldos_registros where empleado_id=e and fecha=v_fecha and clase='asistencia' and anulado_at is null and id is distinct from v_id) then raise exception 'Ya hay una asistencia de ese empleado en esa fecha. Editá la existente.';end if;
  else
   v_importe:=(p_datos->>'importe')::numeric;v_tipo:=v_clase;
   if v_importe=0 or (v_clase='pago' and v_importe<0) then raise exception 'El pago debe ser positivo; el ajuste no puede ser cero.';end if;
   if v_clase='pago' and coalesce(p_datos->>'medio','') not in ('efectivo','transferencia') then raise exception 'Elegí el medio de pago.';end if;
   if v_clase='ajuste' and length(v_notas)<3 then raise exception 'Indicá el concepto del ajuste.';end if;
  end if;
  if v_importe is null or v_importe::text in ('NaN','Infinity','-Infinity') or abs(v_importe)>999999999999.99 or v_importe<>round(v_importe,2) or (v_clase='asistencia' and v_importe<0) then raise exception 'Ingresá un importe válido, con hasta dos decimales.';end if;
  if o.id is null then
   insert into public.palestina_sueldos_registros(solicitud,solicitud_datos,empleado_id,fecha,clase,tipo,horas,tarifa,calculado,manual,importe,medio,notas,creado_por,creado_nombre,trabajo,unidades,valor_unidad)
   values(v_req,v_solicitud_datos,e,v_fecha,v_clase,v_tipo,v_horas,v_tarifa,v_calculado,v_manual,v_importe,case when v_clase='pago' then p_datos->>'medio' end,v_notas,auth.uid(),v_nombre,v_trabajo,v_unidades,v_valor) returning * into n;
  else
   update public.palestina_sueldos_registros set empleado_id=e,fecha=v_fecha,clase=v_clase,tipo=v_tipo,trabajo=v_trabajo,unidades=v_unidades,valor_unidad=v_valor,horas=v_horas,tarifa=v_tarifa,calculado=v_calculado,manual=v_manual,importe=v_importe,medio=case when v_clase='pago' then p_datos->>'medio' end,notas=v_notas,version=version+1,actualizado_at=now() where id=o.id returning * into n;
  end if;
  v_id:=n.id;v_despues:=to_jsonb(n);
 else raise exception 'Operación no válida.';
 end if;
 insert into public.palestina_sueldos_auditoria(entidad_id,accion,antes,despues,motivo,usuario_id,usuario_nombre)
 values(v_id,case when p_operacion='anular' then 'anulacion' when p_operacion='tarifa' then 'valores' when o.id is null then 'alta' else 'correccion' end,v_antes,v_despues,v_motivo,auth.uid(),v_nombre);
 return v_id;
end; $$;
create or replace function public.rainbows_version_minima() returns text language sql stable security invoker set search_path='' as $$ select '3.26.97'::text $$;
notify pgrst,'reload schema';
commit;
