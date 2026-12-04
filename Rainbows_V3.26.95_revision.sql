-- Rainbows 3.26.95. Requiere las migraciones hasta 3.26.94.
begin;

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
  ultimo public.medrano_caja_arqueos%rowtype;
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

  select * into ultimo from public.medrano_caja_arqueos where fecha<v_fecha order by fecha desc limit 1;
  select coalesce(ultimo.efectivo_real,0)+coalesce(sum(case when tipo='ingreso' then monto else -monto end),0)
    into v_efectivo_esperado from public.medrano_caja_movimientos
   where medio='efectivo' and (created_at at time zone 'America/Argentina/Buenos_Aires')::date<=v_fecha
     and (ultimo.fecha is null or (created_at at time zone 'America/Argentina/Buenos_Aires')::date>ultimo.fecha);

  select coalesce(sum(case when tipo='ingreso' then monto else -monto end),0)
    into v_digital_esperado
    from public.medrano_caja_movimientos
   where medio='digital' and origen<>'arqueo'
     and (created_at at time zone 'America/Argentina/Buenos_Aires')::date=v_fecha;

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
revoke all on function public.cerrar_caja_medrano_diaria_digital(numeric,numeric,date,text) from public,anon,authenticated;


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
  -- P5: una mezcla no hereda la genética del último material. Aceite final: bases; aceite base: resinas/flores.
  if v_job.tipo in ('aceite_final','aceite_base') then
    select case when count(*)=count(s.genetica_id) and count(distinct s.genetica_id)=1 then (array_agg(s.genetica_id))[1] end
      into v_genetica from public.medrano_laboratorio_trabajos_materiales m
      join public.medrano_laboratorio_stock s on s.id=m.stock_id
     where m.trabajo_id=p_id
       and m.categoria=any(case when v_job.tipo='aceite_final' then array['aceites'] else array['resina','flores'] end);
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
revoke all on function public.finalizar_produccion_laboratorio(uuid,numeric) from public,anon;
grant execute on function public.finalizar_produccion_laboratorio(uuid,numeric) to authenticated;


create or replace function public.proteger_caja_palestina_v94() returns trigger language plpgsql security definer set search_path='' as $$
declare inicio date:=new.fecha; apertura numeric; negativo date; delta numeric;
begin
 perform public.bloquear_caja_palestina();
 if tg_op='UPDATE' then inicio:=least(old.fecha,new.fecha); end if;
 if exists(select 1 from public.palestina_caja_cierres where hasta>=inicio) then raise exception 'Ese período de Caja está cerrado. Registrá la corrección en un período abierto.'; end if;
 -- P6: una operación que no reduce el efectivo de ningún día (ingreso, anulación de un egreso, corrección a favor)
 -- no puede crear ni agravar un saldo negativo; se acepta aunque el historial ya tenga días negativos.
 if tg_table_name='palestina_caja_movimientos' and (tg_op='INSERT' or old.fecha=new.fecha) then
  delta:=(case when new.anulado_at is null and new.medio='efectivo' then case when new.tipo='ingreso' then new.monto else -new.monto end else 0 end)
        -(case when tg_op='UPDATE' and old.anulado_at is null and old.medio='efectivo' then case when old.tipo='ingreso' then old.monto else -old.monto end else 0 end);
 elsif tg_table_name='palestina_caja_apertura' and tg_op='UPDATE' and old.fecha=new.fecha then
  delta:=new.monto-old.monto;
 end if;
 if delta is not null and delta>=0 then return new; end if;
 select monto into apertura from public.palestina_caja_apertura where unica;
 select min(fecha) into negativo from (
   select fecha,apertura+sum(sum(case when tipo='ingreso' then monto else -monto end)) over(order by fecha) saldo
   from public.palestina_caja_movimientos where anulado_at is null and medio='efectivo' group by fecha
 ) dia where fecha>=inicio and saldo<0;
 if negativo is not null then raise exception 'La operación dejaría el efectivo negativo el %.',negativo; end if;
 return new;
end $$;
revoke all on function public.proteger_caja_palestina_v94() from public,anon,authenticated;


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
  return jsonb_build_object('numero',recibo.numero,'creado',recibo.creado,'reutilizado',true);
 end if;
 select numero into ultimo from public.medrano_comprobantes_caja where operacion=p_operacion and md5(datos::text)=md5(p_datos::text) and datos=p_datos order by numero desc limit 1;
 if ultimo is distinct from p_anterior then return jsonb_build_object('anterior',ultimo,'creado',(select creado from public.medrano_comprobantes_caja where numero=ultimo)); end if;
 perform public.registrar_caja_v91(p_intento,p_operacion,p_datos);
 insert into public.medrano_comprobantes_caja(intento,operacion,datos) values(p_intento,p_operacion,p_datos) returning * into recibo;
 return jsonb_build_object('numero',recibo.numero);
end $$;
revoke all on function public.registrar_caja_v93(uuid,text,jsonb,bigint) from public,anon;
grant execute on function public.registrar_caja_v93(uuid,text,jsonb,bigint) to authenticated;

create or replace function public.guardar_precio_lista_medrano(p_tipo text,p_id uuid,p_tamano text,p_tokens numeric)
returns void language plpgsql security definer set search_path='' as $$
begin
  if not public.usuario_rainbows_admin() then raise exception 'Sólo Administración puede cambiar la lista de precios.'; end if;
  if p_tokens is null or p_tokens<0 or p_tokens::text in ('NaN','Infinity','-Infinity') then raise exception 'Ingresá un valor de Tokens válido.'; end if;
  if p_tipo='flores' then
    if p_tamano not in ('grande','mediano','chico') then raise exception 'Tamaño de flor inválido.'; end if;
    insert into public.medrano_precios_flores(tamano,tokens_por_gramo,actualizado_por,updated_at)
    values(p_tamano,p_tokens,auth.uid(),now()) on conflict(tamano) do update
    set tokens_por_gramo=excluded.tokens_por_gramo,actualizado_por=auth.uid(),updated_at=now();
  elsif p_tipo='resina' then
    insert into public.medrano_precios_categorias(categoria,tokens_por_unidad,unidad,actualizado_por,updated_at)
    values('resina',p_tokens,'g',auth.uid(),now()) on conflict(categoria) do update
    set tokens_por_unidad=excluded.tokens_por_unidad,actualizado_por=auth.uid(),updated_at=now();
    update public.medrano_catalogo_productos set tokens_por_unidad=p_tokens,updated_at=now() where categoria='resina';
    update public.medrano_laboratorio_stock set tokens_por_unidad=p_tokens,updated_at=now() where categoria='resina';
  elsif p_tipo in ('aceites','cremas','capsulas','mostrador') then
    update public.medrano_catalogo_productos set tokens_por_unidad=p_tokens,actualizado_por=auth.uid(),updated_at=now()
    where id=p_id and categoria=p_tipo;
    if not found then raise exception 'Producto no encontrado.'; end if;
    if p_tipo='mostrador' then update public.medrano_mostrador_productos set tokens_por_unidad=p_tokens,updated_at=now() where catalogo_producto_id=p_id;
    else update public.medrano_laboratorio_stock set tokens_por_unidad=p_tokens,updated_at=now() where catalogo_producto_id=p_id; end if;
  else raise exception 'Tipo inválido.';
  end if;
  if p_tipo='flores' then
    update public.medrano_comandas_multiproducto_items i set cantidad=i.cantidad from public.medrano_comandas_multiproducto c
    where c.id=i.comanda_id and c.estado='pendiente' and c.pago_estado<>'pagada' and i.tipo='flores'
      and i.origen_id in (select id from public.medrano_dispensario_lotes where tamano=p_tamano);
  elsif p_tipo='resina' then
    update public.medrano_comandas_multiproducto_items i set cantidad=i.cantidad from public.medrano_comandas_multiproducto c
    where c.id=i.comanda_id and c.estado='pendiente' and c.pago_estado<>'pagada' and i.tipo='resina';
  elsif p_tipo='mostrador' then
    update public.medrano_comandas_multiproducto_items i set cantidad=i.cantidad from public.medrano_comandas_multiproducto c
    where c.id=i.comanda_id and c.estado='pendiente' and c.pago_estado<>'pagada' and i.tipo='mostrador'
      and i.origen_id in (select id from public.medrano_mostrador_productos where catalogo_producto_id=p_id);
  else
    update public.medrano_comandas_multiproducto_items i set cantidad=i.cantidad from public.medrano_comandas_multiproducto c
    where c.id=i.comanda_id and c.estado='pendiente' and c.pago_estado<>'pagada' and i.tipo=p_tipo
      and i.origen_id in (select id from public.medrano_laboratorio_stock where catalogo_producto_id=p_id);
  end if;
end; $$;
create or replace function public.guardar_producto_catalogo_medrano(
  p_id uuid,p_categoria text,p_nombre text,p_unidad text,p_tokens numeric,p_activo boolean default true)
returns uuid language plpgsql security definer set search_path='' as $$
declare v_id uuid;v_nombre text:=btrim(p_nombre);
begin
  if not public.usuario_rainbows_admin() then raise exception 'Sólo Administración puede cambiar la lista de precios.'; end if;
  if p_categoria not in ('resina','aceites','cremas','capsulas','mostrador') or nullif(v_nombre,'') is null
     or p_unidad not in ('g','ml','unidades') or p_tokens is null or p_tokens<0
     or p_tokens::text in ('NaN','Infinity','-Infinity') then raise exception 'Revisá categoría, producto, unidad y Tokens.'; end if;
  if p_categoria='resina' and (v_nombre not in ('Rosin','Resina BHO') or p_unidad<>'g') then
    raise exception 'Las resinas disponibles son Rosin y Resina BHO, en gramos.'; end if;
  if p_id is null then
    insert into public.medrano_catalogo_productos(categoria,nombre,unidad,grupo_precio,tokens_por_unidad,activo,creado_por,actualizado_por)
    values(p_categoria,v_nombre,p_unidad,case when p_categoria='resina' then 'resina_general' end,p_tokens,p_activo,auth.uid(),auth.uid())
    on conflict (categoria,lower(btrim(nombre))) do update set activo=excluded.activo,updated_at=now(),actualizado_por=auth.uid()
    returning id into v_id;
  else
    update public.medrano_catalogo_productos set nombre=v_nombre,unidad=p_unidad,tokens_por_unidad=p_tokens,
      activo=p_activo,actualizado_por=auth.uid(),updated_at=now() where id=p_id returning id into v_id;
    if v_id is null then raise exception 'Producto no encontrado.'; end if;
  end if;
  if p_categoria='resina' then
    insert into public.medrano_precios_categorias(categoria,tokens_por_unidad,unidad,actualizado_por,updated_at)
    values('resina',p_tokens,'g',auth.uid(),now()) on conflict(categoria) do update
    set tokens_por_unidad=excluded.tokens_por_unidad,actualizado_por=auth.uid(),updated_at=now();
    update public.medrano_catalogo_productos set tokens_por_unidad=p_tokens,updated_at=now() where categoria='resina';
  end if;
  return v_id;
end; $$;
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
   v_horas:=case v_tipo when 'completa' then (v_tarifa->>'horas')::numeric when 'media' then (v_tarifa->>'horas')::numeric/2 when 'horas' then (p_datos->>'horas')::numeric when 'ausente' then 0 when 'mensual' then 0 else 2 end;
   if v_horas is null or v_horas<0 or v_horas>24 or (v_tipo not in ('ausente','mensual') and v_horas=0) or v_horas<>round(v_horas,2) then raise exception 'Revisá las horas trabajadas (hasta dos decimales).';end if;
   v_calculado:=round(case v_tipo when 'mensual' then (v_tarifa->>'jornada')::numeric when 'sabado' then coalesce((v_tarifa->>'sabado')::numeric,(v_tarifa->>'jornada')::numeric*3/(v_tarifa->>'horas')::numeric) when 'domingo' then coalesce((v_tarifa->>'domingo')::numeric,(v_tarifa->>'jornada')::numeric*4/(v_tarifa->>'horas')::numeric) else (v_tarifa->>'jornada')::numeric*v_horas/(v_tarifa->>'horas')::numeric end,2);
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

alter table public.medrano_comandas_multiproducto add column if not exists revision_edicion bigint not null default 0;
create or replace function public.revisar_comanda_v95() returns trigger language plpgsql set search_path='' as $$
begin
 new.revision_edicion:=old.revision_edicion+1;
 return new;
end $$;
revoke all on function public.revisar_comanda_v95() from public,anon,authenticated;
drop trigger if exists revision_edicion_v95 on public.medrano_comandas_multiproducto;
create trigger revision_edicion_v95 before update on public.medrano_comandas_multiproducto for each row execute function public.revisar_comanda_v95();
do $$ begin
 if to_regprocedure('public.pagar_comanda_multiproducto_interno_v95(uuid,text)') is null then
  alter function public.pagar_comanda_multiproducto(uuid,text) rename to pagar_comanda_multiproducto_interno_v95;
 end if;
end $$;
revoke all on function public.pagar_comanda_multiproducto_interno_v95(uuid,text) from public,anon,authenticated;
create or replace function public.pagar_comanda_multiproducto(
  p_id uuid,
  p_medio text default null
)
returns void language plpgsql security invoker set search_path='' as $$
begin
 if current_user not in ('authenticated','anon') then perform public.pagar_comanda_multiproducto_interno_v95(p_id,p_medio);return;end if;
 raise exception 'Recargá Rainbows para continuar con la versión actualizada.';
end $$;
revoke all on function public.pagar_comanda_multiproducto(uuid,text) from public,anon;
grant execute on function public.pagar_comanda_multiproducto(uuid,text) to authenticated;
do $$ begin
 if to_regprocedure('public.guardar_comanda_multiproducto_interno_v95(uuid,uuid,date,jsonb)') is null then
  alter function public.guardar_comanda_multiproducto(uuid,uuid,date,jsonb) rename to guardar_comanda_multiproducto_interno_v95;
 end if;
end $$;
revoke all on function public.guardar_comanda_multiproducto_interno_v95(uuid,uuid,date,jsonb) from public,anon,authenticated;
create or replace function public.guardar_comanda_multiproducto(p_id uuid,p_paciente uuid,p_fecha date,p_items jsonb)
returns uuid language plpgsql security invoker set search_path='' as $$
begin
 if current_user not in ('authenticated','anon') then return public.guardar_comanda_multiproducto_interno_v95(p_id,p_paciente,p_fecha,p_items);end if;
 raise exception 'Recargá Rainbows para continuar con la versión actualizada.';
end $$;
revoke all on function public.guardar_comanda_multiproducto(uuid,uuid,date,jsonb) from public,anon;
grant execute on function public.guardar_comanda_multiproducto(uuid,uuid,date,jsonb) to authenticated;
create or replace function public.guardar_cosecha_completa(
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
  p_detalles jsonb
)
returns jsonb language plpgsql security invoker set search_path='' as $$
begin
 
 raise exception 'Recargá Rainbows para continuar con la versión actualizada.';
end $$;
revoke all on function public.guardar_cosecha_completa(uuid,uuid,date,text,integer,numeric,numeric,integer,text,text,jsonb) from public,anon;
grant execute on function public.guardar_cosecha_completa(uuid,uuid,date,text,integer,numeric,numeric,integer,text,text,jsonb) to authenticated;
create or replace function public.recibir_flores_laboratorio(p_traslado_id uuid)
returns void language plpgsql security invoker set search_path='' as $$
begin
 
 raise exception 'Recargá Rainbows para continuar con la versión actualizada.';
end $$;
revoke all on function public.recibir_flores_laboratorio(uuid) from public,anon;
grant execute on function public.recibir_flores_laboratorio(uuid) to authenticated;

create or replace function public.editar_comanda_v95(p_id uuid,p_paciente uuid,p_fecha date,p_items jsonb,p_revision bigint)
returns uuid language plpgsql security definer set search_path='' as $$
declare revision bigint;
begin
 if not public.usuario_rainbows_medrano() then raise exception 'Sin permiso para editar comandas.'; end if;
 select revision_edicion into revision from public.medrano_comandas_multiproducto where id=p_id for update;
 if not found then raise exception 'Comanda no disponible.'; end if;
 if p_revision is distinct from revision then raise exception 'La comanda cambió. Recargá la lista y revisá la última versión antes de editar.'; end if;
 return public.guardar_comanda_multiproducto_interno_v95(p_id,p_paciente,p_fecha,p_items);
end $$;
revoke all on function public.editar_comanda_v95(uuid,uuid,date,jsonb,bigint) from public,anon;
grant execute on function public.editar_comanda_v95(uuid,uuid,date,jsonb,bigint) to authenticated;
create or replace function public.rainbows_version_minima() returns text language sql stable security invoker set search_path='' as $$ select '3.26.95'::text $$;
revoke all on function public.rainbows_version_minima() from public,anon;
grant execute on function public.rainbows_version_minima() to authenticated;
revoke all on function public.guardar_precio_lista_medrano(text,uuid,text,numeric), public.guardar_producto_catalogo_medrano(uuid,text,text,text,numeric,boolean) from public,anon;
grant execute on function public.guardar_precio_lista_medrano(text,uuid,text,numeric), public.guardar_producto_catalogo_medrano(uuid,text,text,text,numeric,boolean) to authenticated;
notify pgrst,'reload schema';
commit;
