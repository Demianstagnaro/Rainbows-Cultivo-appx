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
commit;
