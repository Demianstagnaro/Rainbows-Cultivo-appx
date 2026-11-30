begin;
create table if not exists public.medrano_comprobantes_caja (
 numero bigint generated always as identity primary key,
 intento uuid unique not null, operacion text not null, datos jsonb not null,
 creado timestamptz not null default clock_timestamp()
);
alter table public.medrano_comprobantes_caja enable row level security;
revoke all on public.medrano_comprobantes_caja from public,anon,authenticated;
create index if not exists medrano_comprobantes_busqueda on public.medrano_comprobantes_caja(operacion,md5(datos::text),numero desc);

create or replace function public.registrar_caja_v93(p_intento uuid,p_operacion text,p_datos jsonb,p_anterior bigint default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare recibo public.medrano_comprobantes_caja; ultimo bigint;
begin
 if not public.usuario_rainbows_medrano() then raise exception 'Sin permiso'; end if;
 if p_intento is null or p_datos is null then raise exception 'Faltan datos del comprobante'; end if;
 perform pg_advisory_xact_lock(hashtextextended(p_operacion||p_datos::text,93));
 select * into recibo from public.medrano_comprobantes_caja where intento=p_intento;
 if found then
  if recibo.operacion<>p_operacion or recibo.datos<>p_datos then raise exception 'El comprobante corresponde a otros datos'; end if;
  return jsonb_build_object('numero',recibo.numero);
 end if;
 select numero into ultimo from public.medrano_comprobantes_caja where operacion=p_operacion and md5(datos::text)=md5(p_datos::text) and datos=p_datos order by numero desc limit 1;
 if ultimo is distinct from p_anterior then return jsonb_build_object('anterior',ultimo); end if;
 perform public.registrar_caja_v91(p_intento,p_operacion,p_datos);
 insert into public.medrano_comprobantes_caja(intento,operacion,datos) values(p_intento,p_operacion,p_datos) returning * into recibo;
 return jsonb_build_object('numero',recibo.numero);
end $$;
create or replace function public.cobrar_comanda_v93(p_id uuid,p_medio text,p_paciente uuid,p_total numeric,p_faltante numeric)
returns void language plpgsql security definer set search_path='' as $$
declare pedido public.medrano_comandas_multiproducto; saldo numeric;
begin
 if not public.usuario_rainbows_medrano() then raise exception 'Sin permiso'; end if;
 select * into strict pedido from public.medrano_comandas_multiproducto where id=p_id for update;
 if pedido.pago_estado='pagada' then raise exception 'La comanda ya está pagada. Revisá el comprobante antes de recibir dinero.'; end if;
 select saldo_tokens into strict saldo from public.medrano_pacientes where id=pedido.paciente_id for update;
 if pedido.paciente_id is distinct from p_paciente or pedido.tokens_total is distinct from p_total or greatest(pedido.tokens_total-saldo,0) is distinct from p_faltante then
 raise exception 'Cambió la comanda o el saldo. Actualizá y revisá el importe antes de cobrar.';
 end if;
 if p_faltante>0 and (p_medio is null or p_medio not in ('efectivo','digital')) then raise exception 'Seleccioná un medio de cobro.'; end if;
 perform public.pagar_comanda_multiproducto(p_id,p_medio);
end $$;
create or replace function public.arqueo_contado_v93(p_efectivo_real numeric,p_digital_real numeric,p_fecha date,p_observaciones text)
returns uuid language plpgsql security definer set search_path='' as $$
begin
 if not public.usuario_rainbows_admin() then raise exception 'Sin permiso'; end if;
 return public.cerrar_caja_medrano_diaria_digital(p_efectivo_real,p_digital_real,p_fecha,p_observaciones);
end $$;
revoke execute on function public.registrar_caja_v91(uuid,text,jsonb),public.pagar_comanda_multiproducto(uuid,text),public.cerrar_caja_medrano_diaria_digital(numeric,numeric,date,text) from public,anon,authenticated;
revoke all on function public.registrar_caja_v93(uuid,text,jsonb,bigint),public.cobrar_comanda_v93(uuid,text,uuid,numeric,numeric),public.arqueo_contado_v93(numeric,numeric,date,text) from public,anon;
grant execute on function public.registrar_caja_v93(uuid,text,jsonb,bigint),public.cobrar_comanda_v93(uuid,text,uuid,numeric,numeric),public.arqueo_contado_v93(numeric,numeric,date,text) to authenticated;
notify pgrst,'reload schema';
commit;
