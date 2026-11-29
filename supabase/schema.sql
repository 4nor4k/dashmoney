-- Schema completo do app (instalação do zero).
-- Rode inteiro no Supabase: SQL Editor > New query.
-- Pode rodar de novo sem quebrar nada (if not exists / drop policy if exists).

create extension if not exists "pgcrypto";

-- PERFIS -------------------------------------------------------------
-- O app usa um perfil por usuário (criado sozinho no primeiro acesso).
-- A cor do perfil é a cor de destaque do app.
create table if not exists perfis (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references auth.users(id) on delete cascade,
  nome text not null,
  cor text not null default '#f5f5f3',
  cor_bg text not null default '#2a2a28',
  criado_em timestamptz not null default now()
);

-- CONTAS -------------------------------------------------------------
create table if not exists contas (
  id uuid primary key default gen_random_uuid(),
  perfil_id uuid not null references perfis(id) on delete cascade,
  nome text not null,
  tipo text not null check (tipo in ('comum', 'cartao_credito')),
  limite numeric,
  icone text not null default 'ti-building-bank',
  cor text not null default '#8a8a87',
  ordem integer,
  criado_em timestamptz not null default now()
);

-- CATEGORIAS ---------------------------------------------------------
create table if not exists categorias (
  id uuid primary key default gen_random_uuid(),
  perfil_id uuid not null references perfis(id) on delete cascade,
  nome text not null,
  tipo text not null check (tipo in ('despesa', 'receita')),
  icone text not null default 'ti-dots',
  cor text not null default '#8a8a87',
  limite_mensal numeric, -- só despesa; vazio = sem limite
  criado_em timestamptz not null default now()
);

-- RECORRENCIAS -------------------------------------------------------
-- 'fixa' repete todo mês sem fim; 'parcelada' tem numero_parcelas.
create table if not exists recorrencias (
  id uuid primary key default gen_random_uuid(),
  perfil_id uuid not null references perfis(id) on delete cascade,
  tipo text not null check (tipo in ('fixa', 'parcelada')),
  valor_original numeric not null,
  data_inicio date not null,
  numero_parcelas integer,
  ativa boolean not null default true,
  criado_em timestamptz not null default now()
);

-- TRANSACOES ---------------------------------------------------------
-- Nascem 'pendente' e só entram no saldo como 'pago'/'recebido'.
create table if not exists transacoes (
  id uuid primary key default gen_random_uuid(),
  perfil_id uuid not null references perfis(id) on delete cascade,
  conta_id uuid not null references contas(id) on delete cascade,
  categoria_id uuid references categorias(id) on delete set null,
  recorrencia_id uuid references recorrencias(id) on delete cascade,
  tipo text not null check (tipo in ('despesa', 'receita')),
  valor numeric not null,
  data date not null default current_date,
  anotacao text,
  status text not null default 'pendente' check (status in ('pendente', 'pago', 'recebido')),
  parcela_atual integer,
  criado_em timestamptz not null default now()
);

create index if not exists transacoes_perfil_data_idx on transacoes (perfil_id, data);

-- SEGURANÇA (RLS) ----------------------------------------------------
-- Cada usuário só enxerga o que pertence aos próprios perfis.
alter table perfis enable row level security;
alter table contas enable row level security;
alter table categorias enable row level security;
alter table recorrencias enable row level security;
alter table transacoes enable row level security;

drop policy if exists "usuario ve apenas seus proprios perfis" on perfis;
create policy "usuario ve apenas seus proprios perfis"
  on perfis for all
  using (usuario_id = auth.uid())
  with check (usuario_id = auth.uid());

do $$
declare
  t text;
begin
  foreach t in array array['contas', 'categorias', 'recorrencias', 'transacoes'] loop
    execute format('drop policy if exists "usuario ve apenas %1$s dos seus perfis" on %1$I', t);
    execute format(
      'create policy "usuario ve apenas %1$s dos seus perfis" on %1$I for all
         using (exists (select 1 from perfis where perfis.id = %1$I.perfil_id and perfis.usuario_id = auth.uid()))
         with check (exists (select 1 from perfis where perfis.id = %1$I.perfil_id and perfis.usuario_id = auth.uid()))',
      t
    );
  end loop;
end $$;
