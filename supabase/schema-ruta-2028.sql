-- Pastoral Juvenil, Ruta 2028.
-- Ejecutar en Supabase → SQL Editor, después de schema-v2.sql.
-- No modifica categorias, canciones ni misas.
--
-- Estas tablas guardan datos de jóvenes. RLS queda activo y sin políticas:
-- anon y authenticated no leen ni escriben. service_role sí, porque
-- en Supabase tiene BYPASSRLS. La app habla con estas tablas solo
-- desde el servidor, con SUPABASE_SERVICE_ROLE_KEY.

create table if not exists ruta_jovenes (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  fecha_nacimiento date,
  contacto text,
  fecha_ingreso date,
  activo boolean not null default true,
  cargo text,
  notas text,
  creado_en timestamptz not null default now()
);

create table if not exists ruta_sesiones (
  id text primary key,
  orden int not null,
  mes text not null,
  fase text,
  numero int not null,
  tipo text not null,
  tema text not null,
  objetivo text,
  actividad text,
  cita text,
  material text,
  responsable_texto text,
  responsable_id uuid references ruta_jovenes(id) on delete set null,
  estado text not null default 'pendiente'
    check (estado in ('pendiente', 'realizada', 'recorrida', 'cancelada')),
  notas text,
  fecha date,
  tema_md text,
  material_md text,
  tema_url text,
  material_url text
);

create index if not exists idx_ruta_sesiones_orden on ruta_sesiones(orden);
create index if not exists idx_ruta_sesiones_responsable on ruta_sesiones(responsable_id);

create table if not exists ruta_asistencia (
  joven_id uuid not null references ruta_jovenes(id) on delete cascade,
  sesion_id text not null references ruta_sesiones(id) on delete cascade,
  presente boolean not null,
  primary key (joven_id, sesion_id)
);

create index if not exists idx_ruta_asistencia_sesion on ruta_asistencia(sesion_id);

create table if not exists ruta_compromisos (
  id uuid primary key default gen_random_uuid(),
  joven_id uuid not null references ruta_jovenes(id) on delete cascade,
  sesion_id text references ruta_sesiones(id) on delete set null,
  texto text not null,
  estado text not null default 'pendiente'
    check (estado in ('pendiente', 'cumplido', 'no cumplido')),
  creado_en timestamptz not null default now()
);

create index if not exists idx_ruta_compromisos_joven on ruta_compromisos(joven_id);
create index if not exists idx_ruta_compromisos_sesion on ruta_compromisos(sesion_id);

create table if not exists ruta_seguimiento (
  id uuid primary key default gen_random_uuid(),
  joven_id uuid not null references ruta_jovenes(id) on delete cascade,
  nota text not null,
  creado_en timestamptz not null default now()
);

create index if not exists idx_ruta_seguimiento_joven on ruta_seguimiento(joven_id);

alter table ruta_jovenes enable row level security;
alter table ruta_sesiones enable row level security;
alter table ruta_asistencia enable row level security;
alter table ruta_compromisos enable row level security;
alter table ruta_seguimiento enable row level security;

alter table ruta_jovenes force row level security;
alter table ruta_sesiones force row level security;
alter table ruta_asistencia force row level security;
alter table ruta_compromisos force row level security;
alter table ruta_seguimiento force row level security;

revoke all on table ruta_jovenes from public, anon, authenticated;
revoke all on table ruta_sesiones from public, anon, authenticated;
revoke all on table ruta_asistencia from public, anon, authenticated;
revoke all on table ruta_compromisos from public, anon, authenticated;
revoke all on table ruta_seguimiento from public, anon, authenticated;

grant select, insert, update, delete on table ruta_jovenes to service_role;
grant select, insert, update, delete on table ruta_sesiones to service_role;
grant select, insert, update, delete on table ruta_asistencia to service_role;
grant select, insert, update, delete on table ruta_compromisos to service_role;
grant select, insert, update, delete on table ruta_seguimiento to service_role;
