-- =============================================================
-- Invitación XV años: base de datos
-- Pega todo este archivo en Supabase > SQL Editor y ejecútalo.
-- =============================================================

-- Quién puede entrar al panel
create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);

-- Lista de invitados (una fila por familia)
create table public.invitados (
  id            uuid primary key default gen_random_uuid(),
  familia       text not null,
  telefono      text,
  lugares       int  not null check (lugares > 0),
  confirmados   int  not null default 0,
  estado        text not null default 'pendiente'
                check (estado in ('pendiente', 'confirmado', 'no_asiste')),
  token         text not null unique
                default substr(replace(gen_random_uuid()::text, '-', ''), 1, 12),
  enviada_en    timestamptz,
  respondio_en  timestamptz,
  notas         text,
  creado_en     timestamptz not null default now(),
  constraint confirmados_validos check (confirmados >= 0 and confirmados <= lugares)
);

create index invitados_telefono_idx on public.invitados (telefono);

-- ¿El usuario actual es administrador?
create or replace function public.es_admin()
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (select 1 from admins where user_id = auth.uid())
$$;

-- Seguridad: nadie lee ni modifica la tabla directamente salvo los admins
alter table public.invitados enable row level security;
alter table public.admins    enable row level security;

create policy "Los admins gestionan invitados"
  on public.invitados for all to authenticated
  using (public.es_admin()) with check (public.es_admin());

create policy "Cada admin ve su propio registro"
  on public.admins for select to authenticated
  using (user_id = auth.uid());

-- -------------------------------------------------------------
-- Acceso de los invitados: SOLO a su propia invitación, con su código
-- -------------------------------------------------------------
create or replace function public.obtener_invitacion(p_token text)
returns table (familia text, lugares int, confirmados int, estado text)
language sql stable security definer set search_path = public
as $$
  select i.familia, i.lugares, i.confirmados, i.estado
  from invitados i
  where i.token = p_token
$$;

create or replace function public.responder_invitacion(p_token text, p_confirmados int)
returns table (familia text, lugares int, confirmados int, estado text)
language plpgsql security definer set search_path = public
as $$
#variable_conflict use_column
declare
  v invitados;
begin
  select * into v from invitados where token = p_token;
  if not found then
    raise exception 'Invitación no encontrada';
  end if;
  if p_confirmados is null or p_confirmados < 0 or p_confirmados > v.lugares then
    raise exception 'Número de asistentes no válido';
  end if;

  update invitados
     set confirmados  = p_confirmados,
         estado       = case when p_confirmados = 0 then 'no_asiste' else 'confirmado' end,
         respondio_en = now()
   where id = v.id;

  return query
    select i.familia, i.lugares, i.confirmados, i.estado
    from invitados i where i.id = v.id;
end
$$;

revoke execute on function public.obtener_invitacion(text)        from public;
revoke execute on function public.responder_invitacion(text, int) from public;
grant  execute on function public.obtener_invitacion(text)        to anon, authenticated;
grant  execute on function public.responder_invitacion(text, int) to anon, authenticated;
grant  execute on function public.es_admin()                      to authenticated;

-- Actualización en vivo del panel cuando alguien confirma
alter publication supabase_realtime add table public.invitados;

-- =============================================================
-- DESPUÉS de crear tu usuario en Authentication > Users,
-- ejecuta esto con tu correo para darte acceso al panel:
--
-- insert into public.admins (user_id)
-- select id from auth.users where email = 'tu-correo@ejemplo.com';
-- =============================================================
