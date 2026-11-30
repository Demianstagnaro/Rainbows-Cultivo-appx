-- Rainbows 3.26.87. Requiere las migraciones de comandas y caja ya instaladas.
begin;

create table if not exists public.medrano_solicitudes_comanda (
  usuario_id uuid not null,
  solicitud_id uuid not null,
  datos jsonb not null,
  comanda_id uuid not null references public.medrano_comandas_multiproducto(id),
  primary key (usuario_id, solicitud_id)
);
alter table public.medrano_solicitudes_comanda enable row level security;
revoke all on public.medrano_solicitudes_comanda from public, anon, authenticated;

create or replace function public.crear_comanda_medrano_v87(
  p_solicitud uuid, p_paciente uuid, p_fecha date, p_items jsonb
)
returns uuid language plpgsql security definer set search_path='' as $$
declare
  usuario uuid := auth.uid();
  entrada jsonb := jsonb_build_array(p_paciente, p_fecha, p_items);
  anterior public.medrano_solicitudes_comanda%rowtype;
  comanda uuid;
begin
  if usuario is null or not coalesce(public.usuario_rainbows_medrano(), false) then
    raise exception 'Sin permiso para guardar comandas.';
  end if;
  if p_solicitud is null then raise exception 'Falta identificar el intento de guardado.'; end if;

  -- El registro del intento y la comanda se confirman en la misma transacción.
  perform pg_advisory_xact_lock(32687, hashtext(usuario::text || ':' || p_solicitud::text));
  select * into anterior from public.medrano_solicitudes_comanda
    where usuario_id=usuario and solicitud_id=p_solicitud;
  if found then
    if anterior.datos is distinct from entrada then
      raise exception 'El intento de guardado ya corresponde a otra comanda.';
    end if;
    return anterior.comanda_id;
  end if;

  comanda := public.guardar_comanda_multiproducto(null, p_paciente, p_fecha, p_items);
  insert into public.medrano_solicitudes_comanda(usuario_id, solicitud_id, datos, comanda_id)
    values (usuario, p_solicitud, entrada, comanda);
  return comanda;
end;
$$;

revoke all on function public.crear_comanda_medrano_v87(uuid,uuid,date,jsonb) from public, anon, authenticated;
grant execute on function public.crear_comanda_medrano_v87(uuid,uuid,date,jsonb) to authenticated;
-- La RPC con reintegro sigue invocando esta función desde su contexto SECURITY DEFINER.
revoke execute on function public.eliminar_comanda_multiproducto(uuid,text) from public, anon, authenticated;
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
      raise exception 'El stock cambió desde el conteo. Actualizá la lista y volvé a contar el producto antes de guardar.';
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
create table if not exists public.medrano_intentos_caja(
 usuario uuid not null, intento uuid not null, operacion text not null, datos jsonb not null,
 primary key(usuario,intento)
);
alter table public.medrano_intentos_caja enable row level security;
revoke all on public.medrano_intentos_caja from public,anon,authenticated;

create or replace function public.registrar_caja_v91(p_intento uuid,p_operacion text,p_datos jsonb)
returns uuid language plpgsql security definer set search_path='' as $$
declare previo public.medrano_intentos_caja;
begin
 if auth.uid() is null or not public.usuario_rainbows_medrano() then raise exception 'Sin permiso.'; end if;
 insert into public.medrano_intentos_caja values(auth.uid(),p_intento,p_operacion,p_datos) on conflict do nothing;
 if not found then
  select * into strict previo from public.medrano_intentos_caja where usuario=auth.uid() and intento=p_intento;
  if previo.operacion<>p_operacion or previo.datos<>p_datos then raise exception 'El intento corresponde a otra operación.'; end if;
  return p_intento;
 end if;
 if p_operacion='acreditar_tokens_paciente' then
  perform public.acreditar_tokens_paciente((p_datos->>'p_paciente')::uuid,(p_datos->>'p_tokens')::numeric,p_datos->>'p_medio',p_datos->>'p_detalle');
 elsif p_operacion='registrar_movimiento_caja' then
  perform public.registrar_movimiento_caja(p_datos->>'p_tipo',p_datos->>'p_medio',(p_datos->>'p_monto')::numeric,p_datos->>'p_concepto');
 else raise exception 'Operación inválida.'; end if;
 return p_intento;
end; $$;
revoke all on function public.registrar_caja_v91(uuid,text,jsonb) from public,anon;
grant execute on function public.registrar_caja_v91(uuid,text,jsonb) to authenticated;
revoke execute on function public.acreditar_tokens_paciente(uuid,numeric,text,text),public.registrar_movimiento_caja(text,text,numeric,text) from public,anon,authenticated;
notify pgrst,'reload schema';
commit;
