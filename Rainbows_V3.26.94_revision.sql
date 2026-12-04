begin;


revoke update on public.medrano_dispensario_lotes from authenticated;
grant update (tamano) on public.medrano_dispensario_lotes to authenticated;
create or replace function public.restringir_alta_directa_lote()
returns trigger language plpgsql set search_path='' as $$
begin
 -- current_user es 'authenticated' sólo cuando la fila llega directo por la API; las funciones del sistema corren como su dueño.
 if current_user='authenticated' and not public.usuario_rainbows_admin() then
  raise exception 'Sólo Administración puede ingresar lotes sin traspaso.';
 end if;
 return new;
end $$;
drop trigger if exists restringir_alta_directa_lote on public.medrano_dispensario_lotes;
create trigger restringir_alta_directa_lote before insert on public.medrano_dispensario_lotes
 for each row execute function public.restringir_alta_directa_lote();
revoke execute on function public.restringir_alta_directa_lote() from public,anon,authenticated;




-- N1 · Cobro bloqueado por decimales.
-- La app envía el faltante calculado en coma flotante (8,40 − 7,04 = 1,3600000000000003).
-- El servidor compara a 2 decimales, que es la escala con la que se guardan totales y saldos.
create or replace function public.cobrar_comanda_v93(p_id uuid,p_medio text,p_paciente uuid,p_total numeric,p_faltante numeric)
returns void language plpgsql security definer set search_path='' as $$
declare pedido public.medrano_comandas_multiproducto; saldo numeric;
begin
 if not public.usuario_rainbows_medrano() then raise exception 'Sin permiso'; end if;
 select * into strict pedido from public.medrano_comandas_multiproducto where id=p_id for update;
 if pedido.estado<>'pendiente' or pedido.pago_estado='historica' then raise exception 'Esta comanda está cerrada y no admite cobros.'; end if;
 if pedido.pago_estado='pagada' then raise exception 'La comanda ya está pagada. Revisá el comprobante antes de recibir dinero.'; end if;
 select saldo_tokens into strict saldo from public.medrano_pacientes where id=pedido.paciente_id for update;
 if pedido.paciente_id is distinct from p_paciente
    or round(pedido.tokens_total,2) is distinct from round(p_total,2)
    or round(greatest(pedido.tokens_total-saldo,0),2) is distinct from round(p_faltante,2) then
  raise exception 'Cambió la comanda o el saldo. Actualizá y revisá el importe antes de cobrar.';
 end if;
 if p_faltante>0 and (p_medio is null or p_medio not in ('efectivo','digital')) then raise exception 'Seleccioná un medio de cobro.'; end if;
 perform public.pagar_comanda_multiproducto(p_id,p_medio);
end $$;
revoke all on function public.cobrar_comanda_v93(uuid,text,uuid,numeric,numeric) from public,anon;
grant execute on function public.cobrar_comanda_v93(uuid,text,uuid,numeric,numeric) to authenticated;

-- A4 · Una comanda dispensada no vuelve a pendiente ni pierde renglones, cualquiera sea su estado de pago.
create or replace function public.proteger_comanda_dispensada()
returns trigger language plpgsql set search_path='' as $$
begin
 if tg_table_name='medrano_comandas_multiproducto' then
  if old.estado='dispensada' and new.estado not in ('dispensada','eliminada') then
   raise exception 'Una comanda dispensada no se puede reabrir ni editar.';
  end if;
  return new;
 end if;
 if exists(select 1 from public.medrano_comandas_multiproducto c where c.id=coalesce(old.comanda_id,new.comanda_id) and c.estado='dispensada') then
  raise exception 'Una comanda dispensada no se puede reabrir ni editar.';
 end if;
 return coalesce(new,old);
end $$;
drop trigger if exists proteger_comanda_dispensada on public.medrano_comandas_multiproducto;
create trigger proteger_comanda_dispensada before update of estado on public.medrano_comandas_multiproducto
 for each row execute function public.proteger_comanda_dispensada();
drop trigger if exists proteger_items_comanda_dispensada on public.medrano_comandas_multiproducto_items;
create trigger proteger_items_comanda_dispensada before insert or delete or update of cantidad,origen_id,tipo on public.medrano_comandas_multiproducto_items
 for each row execute function public.proteger_comanda_dispensada();
revoke execute on function public.proteger_comanda_dispensada() from public,anon,authenticated;



create or replace function public.cerrar_caja_medrano_diaria_digital(
  p_efectivo_real numeric,
  p_digital_real numeric,
  p_fecha date,
  p_observaciones text default null
)
returns uuid
language plpgsql
security definer
set search_path=''
as $$
declare
  v_fecha date;
  v_efectivo_esperado numeric;
  v_digital_esperado numeric;
  v_diferencia_efectivo numeric;
  v_diferencia_digital numeric;
  v_id uuid;
begin
  if not public.usuario_rainbows_admin() then
    raise exception 'Solamente Administración puede realizar el arqueo y cierre de Caja.';
  end if;
  if p_efectivo_real is null or p_efectivo_real<0
     or p_digital_real is null or p_digital_real<0
     or p_efectivo_real::text in ('NaN','Infinity','-Infinity')
     or p_digital_real::text in ('NaN','Infinity','-Infinity') then
    raise exception 'Ingresá montos reales válidos para Efectivo y Digital.';
  end if;

  v_fecha:=(now() at time zone 'America/Argentina/Buenos_Aires')::date;
  if p_fecha is distinct from v_fecha then
    raise exception 'Cambió el día. Volvé a abrir el arqueo antes de confirmar.';
  end if;
  perform pg_advisory_xact_lock(hashtextextended('rainbows-caja-'||v_fecha::text,0));
  if exists(select 1 from public.medrano_caja_arqueos where fecha=v_fecha) then
    raise exception 'La Caja de hoy ya fue cerrada.';
  end if;

  select
    coalesce(sum(case when medio='efectivo' then case when tipo='ingreso' then monto else -monto end else 0 end),0),
    coalesce(sum(case when medio='digital' and origen<>'arqueo' and (created_at at time zone 'America/Argentina/Buenos_Aires')::date=v_fecha then case when tipo='ingreso' then monto else -monto end else 0 end),0)
  into v_efectivo_esperado,v_digital_esperado
  from public.medrano_caja_movimientos;

  v_diferencia_efectivo:=p_efectivo_real-v_efectivo_esperado;
  v_diferencia_digital:=p_digital_real-v_digital_esperado;

  insert into public.medrano_caja_arqueos(
    fecha,efectivo_esperado,efectivo_real,diferencia_efectivo,
    digital_esperado,digital_real,diferencia_digital,observaciones,cerrado_por,digital_diario
  ) values(
    v_fecha,v_efectivo_esperado,p_efectivo_real,v_diferencia_efectivo,
    v_digital_esperado,p_digital_real,v_diferencia_digital,
    nullif(btrim(coalesce(p_observaciones,'')),''),auth.uid(),true
  ) returning id into v_id;

  return v_id;
end;
$$;

create table if not exists public.medrano_intentos_cancelados(intento uuid primary key);
alter table public.medrano_intentos_cancelados enable row level security;
revoke all on public.medrano_intentos_cancelados from public,anon,authenticated;
create or replace function public.resolver_intento_caja_v94(p_intento uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare recibo public.medrano_comprobantes_caja;
begin
 if not public.usuario_rainbows_medrano() then raise exception 'Sin permiso'; end if;
 perform pg_advisory_xact_lock(hashtextextended(p_intento::text,94));
 select * into recibo from public.medrano_comprobantes_caja where intento=p_intento;
 if found then return jsonb_build_object('numero',recibo.numero,'creado',recibo.creado); end if;
 insert into public.medrano_intentos_cancelados values(p_intento) on conflict do nothing;
 return jsonb_build_object('cancelado',true);
end $$;
revoke all on function public.resolver_intento_caja_v94(uuid) from public,anon;
grant execute on function public.resolver_intento_caja_v94(uuid) to authenticated;

create or replace function public.registrar_caja_v93(p_intento uuid,p_operacion text,p_datos jsonb,p_anterior bigint default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare recibo public.medrano_comprobantes_caja; ultimo bigint;
begin
 if not public.usuario_rainbows_medrano() then raise exception 'Sin permiso'; end if;
 if p_intento is null or p_datos is null then raise exception 'Faltan datos del comprobante'; end if;
 perform pg_advisory_xact_lock(hashtextextended(p_intento::text,94));
 if exists(select 1 from public.medrano_intentos_cancelados where intento=p_intento) then raise exception 'Este intento fue cancelado. Abrí un movimiento nuevo.'; end if;
 perform pg_advisory_xact_lock(hashtextextended(p_operacion||p_datos::text,93));
 select * into recibo from public.medrano_comprobantes_caja where intento=p_intento;
 if found then
  if recibo.operacion<>p_operacion or recibo.datos<>p_datos then raise exception 'El comprobante corresponde a otros datos'; end if;
  return jsonb_build_object('numero',recibo.numero);
 end if;
 select numero into ultimo from public.medrano_comprobantes_caja where operacion=p_operacion and md5(datos::text)=md5(p_datos::text) and datos=p_datos order by numero desc limit 1;
 if ultimo is distinct from p_anterior then return jsonb_build_object('anterior',ultimo,'creado',(select creado from public.medrano_comprobantes_caja where numero=ultimo)); end if;
 perform public.registrar_caja_v91(p_intento,p_operacion,p_datos);
 insert into public.medrano_comprobantes_caja(intento,operacion,datos) values(p_intento,p_operacion,p_datos) returning * into recibo;
 return jsonb_build_object('numero',recibo.numero);
end $$;

-- Una sola lectura coherente del historial utilizado para los saldos.
create or replace function public.movimientos_caja_v94() returns jsonb
language sql stable security invoker set search_path='' as $$
 select coalesce(jsonb_agg(to_jsonb(m) order by m.created_at desc,m.id),'[]'::jsonb)
 from public.medrano_caja_movimientos m where public.usuario_rainbows_medrano()
$$;
revoke all on function public.movimientos_caja_v94() from public,anon;
grant execute on function public.movimientos_caja_v94() to authenticated;

create or replace function public.guardar_comanda_multiproducto(p_id uuid,p_paciente uuid,p_fecha date,p_items jsonb)
returns uuid language plpgsql security definer set search_path='' as $$
declare
  v_id uuid;v_estado text;v_paciente text;v_line jsonb;v_tipo text;v_origen uuid;v_catalogo uuid;v_qty numeric;
  v_name text;v_unit text;v_old record;v_pedido boolean;v_receta jsonb;v_perfil text;v_ratio text;v_base text;
  v_concentracion numeric;v_presentacion numeric;v_profile_parts text[];v_ratio_parts text[];v_index integer;
begin
  if not public.usuario_rainbows_medrano() then raise exception 'Sin permiso para guardar comandas.'; end if;
  if p_fecha is null or p_paciente is null or coalesce(jsonb_typeof(p_items),'')<>'array' or jsonb_array_length(p_items) not between 1 and 30 then
    raise exception 'Seleccioná un paciente, fecha y al menos un producto (máximo 30).';
  end if;
  select nullif(btrim(concat_ws(' ',nombre,apellido)),'') into v_paciente from public.medrano_pacientes where id=p_paciente;
  if found and v_paciente is null then raise exception 'Completá el nombre del paciente antes de crear la comanda.'; end if;
  if v_paciente is null then raise exception 'Paciente no encontrado.'; end if;
  if p_id is not null then
    select estado into v_estado from public.medrano_comandas_multiproducto where id=p_id for update;
    if not found or v_estado='eliminada' then raise exception 'Comanda no disponible.'; end if;
    if v_estado='dispensada' then raise exception 'Una comanda dispensada no se puede editar.'; end if;
    if exists(select 1 from public.medrano_comandas_multiproducto where id=p_id and pago_estado='pagada') then raise exception 'Una comanda pagada no se puede editar.'; end if;
    for v_old in select id,receta,cantidad from public.medrano_comandas_multiproducto_items
      where comanda_id=p_id and preparacion_trabajo_id is not null for update loop
      select ordinality::integer-1 into v_index from jsonb_array_elements(p_items) with ordinality
       where (value->>'pedido_laboratorio')::boolean and value->'receta'=v_old.receta and (value->>'cantidad')::numeric=v_old.cantidad limit 1;
      if not found then raise exception 'Conservá el aceite y su cantidad. Hay una producción vinculada.'; end if;
      p_items:=p_items-v_index;
    end loop;
    -- Las ediciones toman el conjunto de lotes anteriores y nuevos en el mismo orden que las altas.
    for v_old in
      select tipo,origen_id from public.medrano_comandas_multiproducto_items where comanda_id=p_id
      union select item->>'tipo',(item->>'origen_id')::uuid from jsonb_array_elements(p_items) as x(item)
      order by tipo,origen_id nulls last
    loop
      if v_old.origen_id is null then continue; end if;
      if v_old.tipo='flores' then perform 1 from public.medrano_dispensario_lotes where id=v_old.origen_id for update;
      elsif v_old.tipo='mostrador' then perform 1 from public.medrano_mostrador_productos where id=v_old.origen_id for update;
      else perform 1 from public.medrano_laboratorio_stock where id=v_old.origen_id for update; end if;
    end loop;
    delete from public.medrano_comandas_multiproducto_items where comanda_id=p_id and preparacion_trabajo_id is null;
    update public.medrano_comandas_multiproducto set paciente_id=p_paciente,paciente_nombre=v_paciente,fecha=p_fecha,
      estado='pendiente',dispensada_at=null,dispensada_por=null,updated_at=now() where id=p_id;
    v_id:=p_id;
  else
    insert into public.medrano_comandas_multiproducto(paciente_id,paciente_nombre,fecha,creado_por)
    values(p_paciente,v_paciente,p_fecha,auth.uid()) returning id into v_id;
  end if;
  for v_line in select value from jsonb_array_elements(p_items) order by value->>'tipo',coalesce(value->>'origen_id',value->>'catalogo_producto_id') loop
    v_tipo:=case when coalesce((v_line->>'pedido_laboratorio')::boolean,false) then 'aceites' else v_line->>'tipo' end;
    v_qty:=(v_line->>'cantidad')::numeric;v_pedido:=coalesce((v_line->>'pedido_laboratorio')::boolean,false);
    if v_qty is null or v_qty<=0 or v_qty::text in ('NaN','Infinity','-Infinity') then raise exception 'Cantidad inválida.'; end if;
    if v_pedido then
      v_catalogo:=null;v_receta:=v_line->'receta';
      v_perfil:=v_receta->>'perfil';v_ratio:=regexp_replace(replace(coalesce(v_receta->>'proporcion',''),'-',':'),'[[:space:]]','','g');v_base:=nullif(btrim(v_receta->>'base'),'');
      begin v_concentracion:=(v_receta->>'concentracion')::numeric;v_presentacion:=(v_receta->>'presentacion_ml')::numeric;
      exception when others then raise exception 'La receta del aceite no es válida.'; end;
      if v_perfil not in ('THC','CBD','CBN','THC-CBD','THC-CBN','CBD-CBN','THC-CBD-CBN')
         or v_ratio !~ '^[0-9]+([.,][0-9]+)?(:[0-9]+([.,][0-9]+)?)*$' or v_base is null or v_concentracion<=1 or v_presentacion<=0 or v_qty<>trunc(v_qty) then
        raise exception 'Completá una receta válida para el aceite a pedido.';
      end if;
      v_profile_parts:=string_to_array(v_perfil,'-');v_ratio_parts:=string_to_array(v_ratio,':');
      if cardinality(v_profile_parts)<>cardinality(v_ratio_parts) then
        raise exception 'El ratio debe tener un valor por cada cannabinoide del perfil.';
      end if;
      for v_index in 1..cardinality(v_ratio_parts) loop
        if replace(v_ratio_parts[v_index],',','.')::numeric<=0 then raise exception 'Todos los valores del ratio deben ser mayores a cero.'; end if;
      end loop;
      v_receta:=jsonb_set(v_receta,'{proporcion}',to_jsonb(v_ratio),true);
      if public.precio_tokens_aceite(v_concentracion,v_presentacion) is null then
        raise exception 'Configurá primero el precio general de Resina en la Lista de precios.';
      end if;
      v_name:=left('Aceite a pedido · '||v_perfil||' · Ratio '||replace(v_ratio,'-',':')||' · 1:'||v_concentracion::text||' · '||v_presentacion::text||' ml · '||v_base,180);
      insert into public.medrano_comandas_multiproducto_items(
        comanda_id,tipo,origen_id,catalogo_producto_id,pedido_laboratorio,receta,nombre,cantidad,unidad,preparacion_estado
      ) values(v_id,'aceites',null,v_catalogo,true,v_receta,v_name,v_qty,'unidades','en_proceso');
      continue;
    end if;
    v_origen:=(v_line->>'origen_id')::uuid;v_catalogo:=null;v_receta:=null;
    if v_tipo='flores' then select concat_ws(' · ',nombre_historico,codigo_lote),'g' into v_name,v_unit from public.medrano_dispensario_lotes where id=v_origen for update;
    elsif v_tipo='mostrador' then select nombre,'unidades' into v_name,v_unit from public.medrano_mostrador_productos where id=v_origen and activo for update;
    elsif v_tipo in ('resina','aceites','cremas','capsulas') then select nombre,unidad into v_name,v_unit from public.medrano_laboratorio_stock where id=v_origen and categoria=v_tipo and activo for update;
    else raise exception 'Tipo de producto inválido.'; end if;
    if v_name is null then raise exception 'El producto ya no está disponible.'; end if;
    if v_unit='unidades' and v_qty<>trunc(v_qty) then raise exception 'Las unidades deben ser enteras.'; end if;
    insert into public.medrano_comandas_multiproducto_items(comanda_id,tipo,origen_id,nombre,cantidad,unidad)
    values(v_id,v_tipo,v_origen,v_name,v_qty,v_unit);
  end loop;
  return v_id;
end;
$$;

alter table public.medrano_traslados_laboratorio add column if not exists gramos_recibidos numeric check (gramos_recibidos between 0 and gramos);

create or replace function public.recibir_flores_laboratorio_v94(p_traslado_id uuid,p_recibido numeric)
returns void language plpgsql security definer set search_path='' as $$
declare v_t public.medrano_traslados_laboratorio;v_disponible numeric;v_usuario text;
begin
  if not public.usuario_rainbows_medrano() then raise exception 'No tenés permiso para recibir stock.'; end if;
  select * into v_t from public.medrano_traslados_laboratorio where id=p_traslado_id for update;
  if not found or v_t.estado<>'en_viaje' then raise exception 'Este traslado ya fue recibido o no existe.'; end if;
  if p_recibido is null or p_recibido<0 or p_recibido>v_t.gramos then raise exception 'El peso recibido debe estar entre cero y el peso enviado.'; end if;
  insert into public.medrano_operaciones(id,tipo,referencia_id,estado,detalle,creado_por)
  values(p_traslado_id,'traslado',p_traslado_id,'recibido',v_t.gramos||' g · Dispensario → Laboratorio',v_t.enviado_por)
  on conflict(id) do update set estado='recibido',updated_at=now();
  perform set_config('rainbows.operacion_id',p_traslado_id::text,true);perform set_config('rainbows.operacion_tipo','traslado',true);perform set_config('rainbows.referencia_id',p_traslado_id::text,true);
  perform set_config('rainbows.stock_accion','Traslado Dispensario → Laboratorio · recepción',true);
  insert into public.medrano_laboratorio_stock(categoria,nombre,lote,genetica_id,origen_lote_id,cantidad,unidad)
  values('flores',v_t.nombre,v_t.codigo_lote,v_t.genetica_id,v_t.lote_id,p_recibido,'g')
  on conflict(origen_lote_id) do update set cantidad=public.medrano_laboratorio_stock.cantidad+excluded.cantidad;
  update public.medrano_traslados_laboratorio set estado='recibido',gramos_recibidos=p_recibido,recibido_por=auth.uid(),recibido_at=now() where id=p_traslado_id;
  select coalesce((to_jsonb(l)->>'gramos_actual')::numeric,0) into v_disponible from public.medrano_dispensario_lotes l where id=v_t.lote_id;
  select coalesce(nullif(btrim(nombre),''),email) into v_usuario from public.perfiles where id=auth.uid();
  insert into public.medrano_stock_historial(sector,categoria,producto,lote,cantidad_anterior,cantidad_nueva,unidad,accion,detalle,
    usuario_id,usuario_nombre,operacion_id,operacion_tipo,referencia_id)
  values('dispensario','flores',v_t.nombre,v_t.codigo_lote,v_disponible,v_disponible,'g','Traslado recibido por Laboratorio',
    p_recibido||' g recibidos de '||v_t.gramos||' g enviados sin un nuevo descuento',auth.uid(),coalesce(v_usuario,'Sistema'),p_traslado_id,'traslado',p_traslado_id);
  perform set_config('rainbows.stock_accion','',true);perform set_config('rainbows.operacion_id','',true);perform set_config('rainbows.operacion_tipo','',true);perform set_config('rainbows.referencia_id','',true);
end; $$;

revoke all on function public.recibir_flores_laboratorio(uuid), public.recibir_flores_laboratorio_v94(uuid,numeric) from public,anon,authenticated;
grant execute on function public.recibir_flores_laboratorio_v94(uuid,numeric) to authenticated;

create or replace function public.finalizar_produccion_laboratorio(p_id uuid,p_retorno numeric)
returns void language plpgsql security definer set search_path='' as $$
declare
  v_job public.medrano_laboratorio_trabajos%rowtype;v_material record;v_stock public.medrano_laboratorio_stock%rowtype;
  v_disponible numeric;
  v_categoria text;v_destino uuid;v_genetica uuid;v_lote text;v_resultado_lote text;v_perfil text;v_proporcion text;
  v_base text;v_concentracion numeric;v_tamano_capsula numeric;v_presentacion numeric;v_presentacion_unidad text;
  v_nombre_comercial text;v_es_base boolean:=false;v_resinas integer:=0;v_detalle text;
begin
  if not public.usuario_rainbows_medrano() then raise exception 'Sin permiso para finalizar producción.'; end if;
  if p_retorno is null or p_retorno<=0 or p_retorno::text in ('NaN','Infinity','-Infinity') then raise exception 'Ingresá el rendimiento real, mayor a cero.'; end if;
  select * into v_job from public.medrano_laboratorio_trabajos where id=p_id for update;
  if not found or not v_job.produccion_controlada or v_job.estado not in ('pendiente','en_proceso') then raise exception 'La producción ya fue cerrada o no existe.'; end if;
  if v_job.tipo='resina' and (v_job.producto not in ('Rosin','Resina BHO') or v_job.resultado_unidad<>'g') then raise exception 'La extracción debe producir Rosin o Resina BHO en gramos.'; end if;
  if v_job.tipo='aceite_base' and v_job.resultado_unidad<>'ml' then raise exception 'El aceite debe quedar en mililitros.'; end if;
  if v_job.tipo='aceite_final' and (v_job.resultado_unidad<>'unidades' or v_job.producto not like 'Aceite · %') then raise exception 'El aceite final debe quedar en goteros.'; end if;
  if v_job.tipo='crema' and (v_job.resultado_unidad<>'unidades' or v_job.producto not like 'Crema · %') then raise exception 'La crema debe quedar expresada en frascos.'; end if;
  if v_job.tipo='capsulas' and (v_job.resultado_unidad<>'unidades' or v_job.producto not like 'Cápsulas · %') then raise exception 'El resultado debe ser Cápsulas expresadas en unidades.'; end if;
  if v_job.resultado_unidad='unidades' and p_retorno<>trunc(p_retorno) then raise exception 'Las unidades deben ser enteras.'; end if;
  perform public.validar_rendimiento_medrano(p_id,p_retorno);
  if v_job.tipo='aceite_final' and (select public.vehiculos_aceite_medrano(puro.nombre,
       array(select ma.stock_id from public.medrano_laboratorio_trabajos_materiales ma where ma.trabajo_id=p_id and ma.categoria='aceites' order by array_position(string_to_array(v_job.resultado_metadata->>'perfil','-'),(select s.perfil_cannabinoide from public.medrano_laboratorio_stock s where s.id=ma.stock_id))))
       from public.medrano_laboratorio_stock puro where puro.id=(v_job.resultado_metadata->>'aceite_puro_id')::uuid)
       is distinct from v_job.resultado_metadata->>'base' then raise exception 'Revisá los vehículos y volvé a guardar la receta antes de cerrar.';end if;
  v_categoria:=case v_job.tipo when 'resina' then 'resina' when 'aceite_base' then 'aceites' when 'aceite_final' then 'aceites' when 'crema' then 'cremas' else 'capsulas' end;
  v_perfil:=nullif(v_job.resultado_metadata->>'perfil','');v_proporcion:=nullif(v_job.resultado_metadata->>'proporcion','');
  v_base:=nullif(v_job.resultado_metadata->>'base','');v_concentracion:=nullif(v_job.resultado_metadata->>'concentracion','')::numeric;
  v_tamano_capsula:=nullif(v_job.resultado_metadata->>'tamano_gramos','')::numeric;
  v_presentacion:=coalesce(nullif(v_job.resultado_metadata->>'presentacion_cantidad','')::numeric,nullif(v_job.resultado_metadata->>'presentacion_ml','')::numeric);
  v_presentacion_unidad:=coalesce(nullif(v_job.resultado_metadata->>'presentacion_unidad',''),case when v_job.resultado_metadata?'presentacion_ml' then 'ml' end);
  v_es_base:=v_job.tipo='aceite_base';
  if v_job.tipo='capsulas' and coalesce(v_tamano_capsula,0)<=0 then raise exception 'Falta el tamaño de las cápsulas.'; end if;
  if v_job.tipo='crema' and (coalesce(v_presentacion,0)<=0 or v_presentacion_unidad<>'g' or coalesce(v_concentracion,0)<=1) then raise exception 'Falta la presentación o concentración de la crema.'; end if;
  if not exists(select 1 from public.medrano_laboratorio_trabajos_materiales where trabajo_id=p_id) then raise exception 'Faltan materias primas.'; end if;
  v_nombre_comercial:=case
    when v_job.tipo='capsulas' then left('Cápsulas · '||round(v_tamano_capsula,3)::text||' g · '||coalesce(v_perfil,'Sin definir')
      ||case when v_proporcion is null then '' else ' · Ratio '||replace(v_proporcion,'-',':') end,180)
    else v_job.producto end;
  v_detalle:='Producción de '||v_job.producto;
  insert into public.medrano_operaciones(id,tipo,referencia_id,estado,detalle,creado_por)
  values(p_id,'produccion',p_id,'finalizada',v_detalle,auth.uid())
  on conflict(id) do update set estado='finalizada',detalle=excluded.detalle,updated_at=now();
  perform set_config('rainbows.operacion_id',p_id::text,true);perform set_config('rainbows.operacion_tipo','produccion',true);perform set_config('rainbows.referencia_id',p_id::text,true);
  for v_material in select * from public.medrano_laboratorio_trabajos_materiales where trabajo_id=p_id order by stock_id loop
    select * into v_stock from public.medrano_laboratorio_stock where id=v_material.stock_id for update;
    if not found or not v_stock.activo or v_stock.categoria<>v_material.categoria or v_stock.unidad<>v_material.unidad then raise exception 'Cambió el insumo %. Revisá la comanda.',v_material.nombre; end if;
    v_disponible:=v_stock.cantidad-public.stock_reservado_medrano('laboratorio',v_stock.categoria,v_stock.id,p_id);
    if v_material.cantidad>v_disponible then
      raise exception 'Stock insuficiente de %: libre de otras reservas % %, solicitado % %.',
        v_material.nombre,greatest(v_disponible,0),v_stock.unidad,v_material.cantidad,v_material.unidad;
    end if;
    if v_stock.categoria='resina' then v_resinas:=v_resinas+1; end if;
    if v_job.tipo in ('resina','aceite_base','crema','capsulas') and v_stock.categoria in ('flores','resina') then
      v_genetica:=v_stock.genetica_id;v_lote:=v_stock.lote;
      if v_job.tipo in ('crema','capsulas') then v_perfil:=v_stock.perfil_cannabinoide;v_proporcion:=v_stock.proporcion_cannabinoides; end if;
    end if;
    perform set_config('rainbows.stock_accion','Producción laboratorio · consumo',true);
    update public.medrano_laboratorio_stock set cantidad=cantidad-v_material.cantidad where id=v_stock.id;
  end loop;
  if v_job.tipo='aceite_final' then
    select case when count(*)=count(s.genetica_id) and count(distinct s.genetica_id)=1 then (array_agg(s.genetica_id))[1] end
      into v_genetica from public.medrano_laboratorio_trabajos_materiales m
      join public.medrano_laboratorio_stock s on s.id=m.stock_id where m.trabajo_id=p_id and m.categoria='aceites';
  end if;
  if v_job.tipo in ('crema','capsulas') and v_resinas<>1 then raise exception 'La elaboración debe usar una sola resina trazable.'; end if;
  if v_job.tipo='resina' then
    select id into v_destino from public.medrano_laboratorio_stock where categoria='resina' and activo and nombre=v_job.producto and unidad='g'
      and genetica_id is not distinct from v_genetica and lote is not distinct from v_lote and perfil_cannabinoide is not distinct from v_perfil
      and proporcion_cannabinoides is not distinct from v_proporcion order by created_at limit 1 for update;
  elsif v_job.tipo='aceite_base' then v_destino:=null;
  elsif v_job.tipo in ('aceite_final','crema','capsulas') then v_destino:=null;
  else v_destino:=v_job.resultado_stock_id;
  end if;
  perform set_config('rainbows.stock_accion','Producción laboratorio · resultado',true);
  if v_destino is null then
    v_destino:=gen_random_uuid();
    v_resultado_lote:=case when v_job.tipo='aceite_base' then 'AB-' when v_job.tipo='aceite_final' then 'AF-' when v_job.tipo='crema' then 'CR-' when v_job.tipo='capsulas' then 'CP-' else '' end
      ||case when v_job.tipo in ('aceite_base','aceite_final','crema','capsulas') then upper(substr(replace(v_destino::text,'-',''),1,6)) else coalesce(v_lote,'') end;
    insert into public.medrano_laboratorio_stock(id,categoria,nombre,nombre_comercial,genetica_id,lote,perfil_cannabinoide,proporcion_cannabinoides,
      base_aceite,concentracion_denominador,es_aceite_base,cantidad,unidad,presentacion_cantidad,presentacion_unidad)
    values(v_destino,v_categoria,v_job.producto,case when v_es_base then null else v_nombre_comercial end,v_genetica,nullif(v_resultado_lote,''),v_perfil,v_proporcion,
      v_base,v_concentracion,v_es_base,p_retorno,v_job.resultado_unidad,v_presentacion,v_presentacion_unidad);
  else update public.medrano_laboratorio_stock set cantidad=cantidad+p_retorno where id=v_destino;
  end if;
  update public.medrano_laboratorio_trabajos set estado='finalizado',resultado_stock_id=v_destino,resultado_cantidad=p_retorno,
    finalizado_at=now(),finalizado_por=auth.uid(),actualizado_por=auth.uid(),updated_at=now() where id=p_id;
  insert into public.medrano_laboratorio_trabajos_eventos(trabajo_id,accion,estado_anterior,estado_nuevo,usuario_id)
  values(p_id,'estado',v_job.estado,'finalizado',auth.uid());
  perform set_config('rainbows.stock_accion','',true);perform set_config('rainbows.operacion_id','',true);perform set_config('rainbows.operacion_tipo','',true);perform set_config('rainbows.referencia_id','',true);
end; $$;

create or replace function public.registrar_control_stock_medrano(
  p_items jsonb,
  p_observaciones text default null
)
returns jsonb
language plpgsql
security definer
set search_path=''
as $$
declare
  v_control_id uuid:=gen_random_uuid();
  v_item jsonb;
  v_sector text;
  v_categoria text;
  v_stock_id uuid;
  v_real numeric;
  v_sistema numeric;
  v_reservado_comandas numeric:=0;
  v_reservado_produccion numeric:=0;
  v_reservado numeric:=0;
  v_disponible numeric:=0;
  v_producto text;
  v_lote text;
  v_unidad text;
  v_diferencia numeric;
  v_estado text;
  v_ajuste boolean;
  v_contados integer:=0;
  v_diferencias integer:=0;
  v_ajustados integer:=0;
  v_pendientes integer:=0;
  v_responsable text;
  v_notas text:=nullif(btrim(coalesce(p_observaciones,'')),'');
begin
  if not public.usuario_rainbows_admin() then
    raise exception 'Solamente Administración puede registrar controles físicos de stock.';
  end if;
  if p_items is null or jsonb_typeof(p_items)<>'array'
     or jsonb_array_length(p_items)=0 or jsonb_array_length(p_items)>500 then
    raise exception 'El control debe incluir entre 1 y 500 productos contados.';
  end if;
  if v_notas is not null and length(v_notas)>1000 then
    raise exception 'Las observaciones no pueden superar los 1000 caracteres.';
  end if;

  perform pg_advisory_xact_lock(hashtextextended('rainbows-control-fisico-stock',0));
  select coalesce(nullif(btrim(nombre),''),email,'Administración')
    into v_responsable
  from public.perfiles
  where id=auth.uid() and activo is true and lower(btrim(rol))='administrador';
  if v_responsable is null then
    raise exception 'No se encontró un perfil Administrador activo.';
  end if;

  insert into public.medrano_stock_controles(
    id,observaciones,creado_por,responsable_nombre
  ) values(v_control_id,v_notas,auth.uid(),v_responsable);

  insert into public.medrano_operaciones(id,tipo,referencia_id,estado,detalle,creado_por)
  values(v_control_id,'ajuste',v_control_id,'registrada','Control físico de stock',auth.uid());

  for v_item in
    select value from jsonb_array_elements(p_items)
    order by value->>'sector',value->>'categoria',value->>'stock_id'
  loop
    begin
      v_sector:=nullif(btrim(v_item->>'sector'),'');
      v_categoria:=nullif(btrim(v_item->>'categoria'),'');
      v_stock_id:=nullif(v_item->>'stock_id','')::uuid;
      v_real:=nullif(v_item->>'cantidad_real','')::numeric;
    exception when others then
      raise exception 'Hay un producto con datos inválidos en el control.';
    end;
    if v_stock_id is null or v_real is null or v_real<0
       or v_real::text in ('NaN','Infinity','-Infinity') then
      raise exception 'Las cantidades contadas deben ser números válidos mayores o iguales a cero.';
    end if;

    if v_sector='dispensario' and v_categoria='flores' then
      select l.gramos_actual,
             coalesce(nullif(btrim(g.nombre),''),nullif(btrim(l.nombre_historico),''),'Flores'),
             l.codigo_lote,'g'
        into v_sistema,v_producto,v_lote,v_unidad
      from public.medrano_dispensario_lotes l
      left join public.geneticas g on g.id=l.genetica_id
      where l.id=v_stock_id
      for update of l;
    elsif v_sector='dispensario' and v_categoria='mostrador' then
      select cantidad,nombre,null::text,'unidades'
        into v_sistema,v_producto,v_lote,v_unidad
      from public.medrano_mostrador_productos
      where id=v_stock_id and (activo or cantidad<0)
      for update;
    elsif v_sector='laboratorio'
          and v_categoria in ('flores','resina','aceites','cremas','capsulas','insumos') then
      select s.cantidad,
             concat_ws(' · ',s.nombre,nullif(btrim(s.perfil_cannabinoide),''),
               case when nullif(btrim(s.proporcion_cannabinoides),'') is not null
                    then 'Ratio '||replace(btrim(s.proporcion_cannabinoides),'-',':') end,
               case when nullif(btrim(g.nombre),'') is not null then 'Genética '||btrim(g.nombre) end),
             s.lote,s.unidad
        into v_sistema,v_producto,v_lote,v_unidad
      from public.medrano_laboratorio_stock s
      left join public.geneticas g on g.id=s.genetica_id
      where s.id=v_stock_id and s.categoria=v_categoria and (s.activo or s.cantidad<0)
      for update of s;
    else
      raise exception 'El sector o la categoría del control no son válidos.';
    end if;

    if not found then
      raise exception 'Uno de los productos ya no existe o cambió de categoría. Actualizá la pantalla y volvé a contar.';
    end if;
    if v_unidad='unidades' and v_real<>trunc(v_real) then
      raise exception 'El conteo de “%” debe expresarse en unidades enteras.',v_producto;
    end if;

    select coalesce(sum(i.cantidad),0)
      into v_reservado_comandas
    from public.medrano_comandas_multiproducto_items i
    join public.medrano_comandas_multiproducto c on c.id=i.comanda_id
    where c.estado='pendiente' and c.eliminada_at is null
      and i.tipo=v_categoria and i.origen_id=v_stock_id;

    if v_sector='laboratorio' then
      select coalesce(sum(m.cantidad),0)
        into v_reservado_produccion
      from public.medrano_laboratorio_trabajos_materiales m
      join public.medrano_laboratorio_trabajos t on t.id=m.trabajo_id
      where m.stock_id=v_stock_id and m.categoria=v_categoria
        and t.produccion_controlada and t.estado='en_proceso';
    else
      v_reservado_produccion:=0;
    end if;

    v_reservado:=coalesce(v_reservado_comandas,0)+coalesce(v_reservado_produccion,0);
    v_disponible:=v_sistema-v_reservado;
    if v_sistema is distinct from (v_item->>'cantidad_sistema')::numeric then
      raise exception 'El stock cambió desde el conteo de %. Actualizá la lista y volvé a contarlo.',v_producto;
    end if;
    v_diferencia:=v_real-v_sistema;
    if v_diferencia<>0 and (v_notas is null or length(v_notas)<5) then
      raise exception 'Explicá en Observaciones el motivo de las diferencias (al menos 5 caracteres).';
    end if;

    v_ajuste:=false;
    if v_real<v_reservado then
      v_estado:='requiere_revision';
      v_pendientes:=v_pendientes+1;
    elsif v_diferencia=0 then
      v_estado:='coincide';
    else
      v_estado:='ajustado';
      v_ajuste:=true;
      v_ajustados:=v_ajustados+1;
    end if;

    insert into public.medrano_stock_control_items(
      control_id,sector,categoria,stock_id,producto,lote,unidad,
      cantidad_sistema,cantidad_reservada,cantidad_disponible,cantidad_real,
      diferencia,estado,ajuste_aplicado
    ) values(
      v_control_id,v_sector,v_categoria,v_stock_id,v_producto,v_lote,v_unidad,
      v_sistema,v_reservado,v_disponible,v_real,v_diferencia,v_estado,v_ajuste
    );
    v_contados:=v_contados+1;
    if v_diferencia<>0 then v_diferencias:=v_diferencias+1; end if;

    if v_ajuste then
      perform set_config('rainbows.operacion_id',v_control_id::text,true);
      perform set_config('rainbows.operacion_tipo','ajuste',true);
      perform set_config('rainbows.referencia_id',v_control_id::text,true);
      perform set_config(
        'rainbows.stock_accion',
        'Control físico de stock · '||v_producto||
        case when nullif(btrim(coalesce(v_lote,'')),'') is not null then ' · Lote '||v_lote else '' end||
        ' · sistema '||v_sistema||' '||v_unidad||
        ' · contado '||v_real||' '||v_unidad||
        ' · Motivo: '||v_notas,
        true
      );
      if v_sector='dispensario' and v_categoria='flores' then
        update public.medrano_dispensario_lotes set gramos_actual=v_real where id=v_stock_id;
      elsif v_sector='dispensario' and v_categoria='mostrador' then
        update public.medrano_mostrador_productos set cantidad=v_real,updated_at=now() where id=v_stock_id;
      else
        update public.medrano_laboratorio_stock set cantidad=v_real,updated_at=now() where id=v_stock_id;
      end if;
    end if;
  end loop;

  update public.medrano_stock_controles
  set productos_contados=v_contados,
      productos_con_diferencia=v_diferencias,
      productos_ajustados=v_ajustados,
      productos_pendientes_revision=v_pendientes
  where id=v_control_id;

  update public.medrano_operaciones
  set detalle='Control físico de stock · '||v_contados||' contados · '||
      v_diferencias||' diferencias · '||v_ajustados||' ajustados · '||
      v_pendientes||' pendientes de revisión',updated_at=now()
  where id=v_control_id;

  perform set_config('rainbows.stock_accion','',true);
  perform set_config('rainbows.operacion_id','',true);
  perform set_config('rainbows.operacion_tipo','',true);
  perform set_config('rainbows.referencia_id','',true);

  return jsonb_build_object(
    'control_id',v_control_id,
    'productos_contados',v_contados,
    'productos_con_diferencia',v_diferencias,
    'productos_ajustados',v_ajustados,
    'productos_pendientes_revision',v_pendientes
  );
end;
$$;

create or replace function public.guardar_cosecha_completa_v94(
  p_cosecha_id uuid,
  p_idempotency_key uuid,
  p_fecha date,
  p_sala text,
  p_ciclo integer,
  p_meta_gramos numeric,
  p_total_gramos numeric,
  p_cantidad_plantas integer,
  p_observaciones text,
  p_origen text,
  p_detalles jsonb, p_version timestamptz
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_cosecha_id uuid;
  v_operacion public.cosecha_operaciones%rowtype;
  v_payload_hash text;
  v_detalle jsonb;
  v_detalle_id uuid;
  v_genetica_id uuid;
  v_nombre text;
  v_tamano text;
  v_gramos numeric;
  v_total numeric := 0;
  v_stock_sincronizado boolean := false;
begin
  if not public.usuario_rainbows_palestina_gestion() then
    raise exception 'Sin permisos para guardar cosechas.';
  end if;
  if p_idempotency_key is null then
    raise exception 'Falta la clave de seguridad del guardado. Cerrá el formulario y volvé a abrirlo.';
  end if;
  if p_fecha is null or p_sala not in ('Flora 1','Flora 2','Flora 3') or coalesce(p_ciclo,0) <= 0 then
    raise exception 'Completá fecha, sala y ciclo.';
  end if;
  if p_meta_gramos is not null and p_meta_gramos < 0 then
    raise exception 'La meta no puede ser negativa.';
  end if;
  if p_cantidad_plantas is not null and p_cantidad_plantas < 0 then
    raise exception 'La cantidad de plantas no puede ser negativa.';
  end if;
  if jsonb_typeof(coalesce(p_detalles,'[]'::jsonb)) <> 'array' then
    raise exception 'El detalle de la cosecha no es válido.';
  end if;
  if p_cosecha_id is null and jsonb_array_length(coalesce(p_detalles,'[]'::jsonb)) = 0 then
    raise exception 'Agregá al menos una genética con su peso y tamaño.';
  end if;

  v_payload_hash := md5(jsonb_build_object(
    'cosecha_id',p_cosecha_id,'fecha',p_fecha,'sala',p_sala,'ciclo',p_ciclo,
    'meta',p_meta_gramos,'total',p_total_gramos,'plantas',p_cantidad_plantas,
    'observaciones',p_observaciones,'origen',p_origen,'detalles',coalesce(p_detalles,'[]'::jsonb)
  )::text);

  perform pg_advisory_xact_lock(hashtextextended('rainbows-cosecha-op-'||p_idempotency_key::text,0));

  select * into v_operacion
  from public.cosecha_operaciones
  where idempotency_key = p_idempotency_key;
  if found then
    if v_operacion.payload_hash is distinct from v_payload_hash then
      raise exception 'La solicitud de guardado ya fue utilizada con otros datos. Cerrá el formulario y volvé a abrirlo.';
    end if;
    return jsonb_build_object('cosecha_id',v_operacion.cosecha_id,'reutilizada',true,'stock_sincronizado',v_operacion.stock_sincronizado);
  end if;

  perform pg_advisory_xact_lock(hashtextextended('rainbows-cosecha-'||p_sala||'-'||p_ciclo::text,0));

  if p_cosecha_id is null then
    if exists(select 1 from public.cosechas where sala=p_sala and ciclo=p_ciclo) then
      raise exception 'Ya existe una cosecha de % · Ciclo %. Abrila para editarla en lugar de crear otra.',p_sala,p_ciclo;
    end if;
    insert into public.cosechas(
      fecha,sala,ciclo,meta_gramos,total_gramos,cantidad_plantas,observaciones,origen
    ) values (
      p_fecha,p_sala,p_ciclo,p_meta_gramos,coalesce(p_total_gramos,0),p_cantidad_plantas,
      nullif(btrim(coalesce(p_observaciones,'')),''),coalesce(nullif(btrim(p_origen),''),'app')
    ) returning id into v_cosecha_id;
  else
    select id into v_cosecha_id
    from public.cosechas
    where id=p_cosecha_id
    for update;
    if found and (select updated_at from public.cosechas where id=v_cosecha_id) is distinct from p_version then raise exception 'La cosecha cambió. Volvé a cargarla antes de editar.'; end if;
    if not found then raise exception 'La cosecha que intentás editar ya no existe.'; end if;
    if exists(select 1 from public.cosechas where sala=p_sala and ciclo=p_ciclo and id<>p_cosecha_id) then
      raise exception 'Ya existe otra cosecha de % · Ciclo %.',p_sala,p_ciclo;
    end if;
    update public.cosechas
    set fecha=p_fecha,sala=p_sala,ciclo=p_ciclo,meta_gramos=p_meta_gramos,
        total_gramos=coalesce(p_total_gramos,0),cantidad_plantas=p_cantidad_plantas,
        observaciones=nullif(btrim(coalesce(p_observaciones,'')),''),
        origen=coalesce(nullif(btrim(p_origen),''),origen),updated_at=now()
    where id=v_cosecha_id;
  end if;

  if exists (
    select 1
    from jsonb_array_elements(coalesce(p_detalles,'[]'::jsonb)) d
    where coalesce((d->>'gramos')::numeric,0) <= 0
       or d->>'tamano' not in ('grande','mediano','chico')
       or nullif(btrim(coalesce(d->>'nombre_historico','')),'') is null
  ) then
    raise exception 'Cada genética debe tener nombre, tamaño y gramos mayores a cero.';
  end if;

  if exists (
    select 1
    from jsonb_array_elements(coalesce(p_detalles,'[]'::jsonb)) d
    where nullif(d->>'genetica_id','') is not null
    group by d->>'genetica_id'
    having count(*) > 1
  ) then
    raise exception 'Una genética está repetida. Unificá sus pesadas antes de guardar.';
  end if;

  if exists (
    select 1
    from jsonb_array_elements(coalesce(p_detalles,'[]'::jsonb)) d
    where nullif(d->>'id','') is not null
    group by nullif(d->>'id','')::uuid
    having count(*) > 1
  ) then
    raise exception 'Hay un detalle de cosecha repetido. Revisá el desglose.';
  end if;

  delete from public.cosecha_geneticas cg
  where cg.cosecha_id=v_cosecha_id
    and not exists (
      select 1
      from jsonb_array_elements(coalesce(p_detalles,'[]'::jsonb)) d
      where nullif(d->>'id','')::uuid=cg.id
    );

  for v_detalle in select value from jsonb_array_elements(coalesce(p_detalles,'[]'::jsonb))
  loop
    v_detalle_id:=nullif(v_detalle->>'id','')::uuid;
    v_genetica_id:=nullif(v_detalle->>'genetica_id','')::uuid;
    v_nombre:=btrim(v_detalle->>'nombre_historico');
    v_tamano:=v_detalle->>'tamano';
    v_gramos:=(v_detalle->>'gramos')::numeric;

    if v_detalle_id is null then
      insert into public.cosecha_geneticas(
        cosecha_id,genetica_id,nombre_historico,tamano,gramos
      ) values (
        v_cosecha_id,v_genetica_id,v_nombre,v_tamano,v_gramos
      );
    else
      update public.cosecha_geneticas
      set genetica_id=v_genetica_id,nombre_historico=v_nombre,tamano=v_tamano,gramos=v_gramos
      where id=v_detalle_id and cosecha_id=v_cosecha_id;
      if not found then raise exception 'Uno de los detalles de la cosecha cambió o ya no existe.'; end if;
    end if;
  end loop;

  if jsonb_array_length(coalesce(p_detalles,'[]'::jsonb)) > 0 then
    select coalesce(sum(gramos),0) into v_total from public.cosecha_geneticas
    where cosecha_id=v_cosecha_id;
    update public.cosechas set total_gramos=round(v_total,2),updated_at=now() where id=v_cosecha_id;
  end if;

  -- La función histórica de sincronización se ejecuta dentro de esta misma
  -- transacción. Si falla, también se revierten cosecha y genéticas. Las
  -- cosechas históricas sin desglose y nunca vinculadas siguen siendo editables.
  if jsonb_array_length(coalesce(p_detalles,'[]'::jsonb)) > 0
     or exists(select 1 from public.stock_ciclos where cosecha_id=v_cosecha_id) then
    perform public.sincronizar_cosecha_stock(v_cosecha_id);
    v_stock_sincronizado:=true;
  end if;

  insert into public.cosecha_operaciones(idempotency_key,cosecha_id,payload_hash,stock_sincronizado)
  values(p_idempotency_key,v_cosecha_id,v_payload_hash,v_stock_sincronizado);

  return jsonb_build_object('cosecha_id',v_cosecha_id,'reutilizada',false,'stock_sincronizado',v_stock_sincronizado);
end;
$$;

revoke all on function public.guardar_cosecha_completa(uuid,uuid,date,text,integer,numeric,numeric,integer,text,text,jsonb),public.guardar_cosecha_completa_v94(uuid,uuid,date,text,integer,numeric,numeric,integer,text,text,jsonb,timestamptz) from public,anon,authenticated;
grant execute on function public.guardar_cosecha_completa_v94(uuid,uuid,date,text,integer,numeric,numeric,integer,text,text,jsonb,timestamptz) to authenticated;

-- Cierre explícito, sin cerrar ni recalcular meses al instalar.
create table if not exists public.palestina_caja_cierres(
 hasta date primary key, cerrado_por uuid not null, creado timestamptz not null default now()
);
alter table public.palestina_caja_cierres enable row level security;
revoke all on public.palestina_caja_cierres from public,anon,authenticated;

create or replace function public.cerrar_mes_palestina_v94(p_mes date,p_saldo numeric)
returns void language plpgsql security definer set search_path='' as $$
declare fin date:=(date_trunc('month',p_mes)+interval '1 month - 1 day')::date; resumen jsonb; saldo numeric;
begin
 if not public.usuario_rainbows_palestina_gestion() then raise exception 'Sin permiso'; end if;
 perform public.bloquear_caja_palestina();
 if fin is null or fin >= (now() at time zone 'America/Argentina/Buenos_Aires')::date
 or not exists(select 1 from public.palestina_caja_apertura where fecha<=fin) then raise exception 'Elegí un mes terminado con apertura registrada.'; end if;
 if exists(select 1 from public.palestina_caja_cierres where hasta>=fin) then raise exception 'El mes ya está cerrado.'; end if;
 resumen:=public.consultar_caja_palestina(p_mes);
 select (resumen->>'saldo_inicial')::numeric+coalesce(sum(case when m.tipo='ingreso' then m.monto else -m.monto end),0) into saldo
 from public.palestina_caja_movimientos m where fecha between date_trunc('month',p_mes)::date and fin and medio='efectivo' and anulado_at is null;
 if saldo is distinct from p_saldo or saldo<0 then raise exception 'Revisá el saldo antes de cerrar el mes.'; end if;
 insert into public.palestina_caja_cierres values(fin,auth.uid(),now());
end $$;

create or replace function public.proteger_caja_palestina_v94() returns trigger language plpgsql security definer set search_path='' as $$
declare inicio date:=new.fecha; apertura numeric; negativo date;
begin
 perform public.bloquear_caja_palestina();
 if tg_op='UPDATE' then inicio:=least(old.fecha,new.fecha); end if;
 if exists(select 1 from public.palestina_caja_cierres where hasta>=inicio) then raise exception 'Ese período de Caja está cerrado. Registrá la corrección en un período abierto.'; end if;
 select monto into apertura from public.palestina_caja_apertura where unica;
 select min(fecha) into negativo from (
   select fecha,apertura+sum(sum(case when tipo='ingreso' then monto else -monto end)) over(order by fecha) saldo
   from public.palestina_caja_movimientos where anulado_at is null and medio='efectivo' group by fecha
 ) dia where fecha>=inicio and saldo<0;
 if negativo is not null then raise exception 'La operación dejaría el efectivo negativo el %.',negativo; end if;
 return new;
end $$;
drop trigger if exists verificar_periodo on public.palestina_caja_movimientos;
create trigger verificar_periodo after insert or update on public.palestina_caja_movimientos for each row execute function public.proteger_caja_palestina_v94();
drop trigger if exists verificar_periodo on public.palestina_caja_apertura;
create trigger verificar_periodo after insert or update on public.palestina_caja_apertura for each row execute function public.proteger_caja_palestina_v94();
revoke all on function public.proteger_caja_palestina_v94(),public.cerrar_mes_palestina_v94(date,numeric) from public,anon,authenticated;
grant execute on function public.cerrar_mes_palestina_v94(date,numeric) to authenticated;

create or replace function public.consultar_caja_palestina(p_mes date)
returns jsonb language plpgsql security definer set search_path='' as $$
declare v_inicio date;v_fin date;v_apertura public.palestina_caja_apertura%rowtype;v_inicial numeric:=0;v_rows jsonb;v_cats jsonb;v_articulos jsonb;
begin
 if not public.usuario_rainbows_palestina_gestion() then raise exception 'Sin permisos para Administración de Palestina.'; end if;
 if p_mes is null or p_mes<date '1900-01-01' or p_mes>date '2200-12-31' then raise exception 'Elegí un mes válido.'; end if;
 perform public.bloquear_caja_palestina();
 v_inicio:=date_trunc('month',p_mes)::date;v_fin:=(v_inicio+interval '1 month')::date;
 select * into v_apertura from public.palestina_caja_apertura where unica;
 if v_apertura.id is not null and v_apertura.fecha<v_fin then
  select v_apertura.monto+coalesce(sum(case when tipo='ingreso' then monto else -monto end),0) into v_inicial
  from public.palestina_caja_movimientos where medio='efectivo' and anulado_at is null and fecha<v_inicio;
 end if;
 select coalesce(jsonb_agg(to_jsonb(m) order by m.fecha desc,m.creado_at desc,m.id),'[]') into v_rows
 from public.palestina_caja_movimientos m where fecha>=v_inicio and fecha<v_fin;
 select coalesce(jsonb_agg(to_jsonb(c) order by orden,nombre),'[]') into v_cats from public.palestina_caja_categorias c;
 select coalesce(jsonb_agg(to_jsonb(a) order by nombre),'[]') into v_articulos from public.palestina_caja_articulos a where activo;
 return jsonb_build_object('cerrado',exists(select 1 from public.palestina_caja_cierres where hasta>=v_inicio),'apertura',case when v_apertura.id is null then null else to_jsonb(v_apertura) end,'saldo_inicial',v_inicial,'movimientos',v_rows,'categorias',v_cats,'articulos',v_articulos);
end; $$;
notify pgrst,'reload schema';
commit;
