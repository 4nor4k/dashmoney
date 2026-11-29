-- Para bancos criados antes desta versão. Rode no Supabase: SQL Editor > New query.
-- Adiciona o limite mensal de gasto por categoria (vazio = sem limite).
-- Pode rodar mais de uma vez sem problema.

alter table categorias add column if not exists limite_mensal numeric;
