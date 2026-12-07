-- Semáforo Financeiro – Conta Delas
-- Rodar inteiro no SQL Editor do Supabase (uma vez). Projeto: Atendimento-social.

-- ========== Papéis ==========
create type public.app_role as enum ('admin', 'voluntario');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nome text not null default '',
  telefone text,
  email text,
  ativo boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.user_roles (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null,
  unique (user_id, role)
);

create or replace function public.has_role(_uid uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _uid and role = _role)
$$;

create or replace function public.is_ativo(_uid uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select ativo from public.profiles where id = _uid), false)
$$;

-- Novo usuário: primeiro vira admin ativo; os demais, voluntário pendente.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare tem_admin boolean;
begin
  select exists (select 1 from public.user_roles where role = 'admin') into tem_admin;
  insert into public.profiles (id, nome, telefone, email, ativo)
  values (new.id,
          coalesce(new.raw_user_meta_data->>'nome', ''),
          new.raw_user_meta_data->>'telefone',
          new.email,
          not tem_admin);
  insert into public.user_roles (user_id, role)
  values (new.id, case when tem_admin then 'voluntario'::public.app_role else 'admin'::public.app_role end);
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;

create policy "perfil: ver o próprio ou admin" on public.profiles for select to authenticated
  using (id = auth.uid() or public.has_role(auth.uid(), 'admin'));
create policy "perfil: admin altera" on public.profiles for update to authenticated
  using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));

create policy "papel: ver o próprio ou admin" on public.user_roles for select to authenticated
  using (user_id = auth.uid() or public.has_role(auth.uid(), 'admin'));
create policy "papel: admin insere" on public.user_roles for insert to authenticated
  with check (public.has_role(auth.uid(), 'admin'));
create policy "papel: admin remove" on public.user_roles for delete to authenticated
  using (public.has_role(auth.uid(), 'admin'));

-- ========== Atendimentos ==========
create table public.atendimentos (
  id uuid primary key default gen_random_uuid(),
  numero bigint generated always as identity,
  voluntario_id uuid not null default auth.uid() references auth.users(id),
  status text not null default 'rascunho' check (status in ('rascunho', 'entregue', 'acompanhado')),
  treino boolean not null default false,
  caso_treino text,
  data date not null default current_date,
  nome text,
  telefone text,
  total_3a int,
  total_3c int,
  cor text check (cor in ('vermelho', 'amarelo', 'verde')),
  gravidade text,
  total_entra numeric,
  total_sai numeric,
  renda_por_pessoa numeric,
  risco boolean not null default false,
  risco_coord_avisada boolean not null default false,
  anonimizado boolean not null default false,
  dados jsonb not null default '{}'::jsonb,
  entregue_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$ begin new.updated_at = now(); return new; end $$;
create trigger atendimentos_touch before update on public.atendimentos
  for each row execute function public.touch_updated_at();

alter table public.atendimentos enable row level security;

create policy "atend: admin vê tudo" on public.atendimentos for select to authenticated
  using (public.has_role(auth.uid(), 'admin'));
create policy "atend: voluntário vê seus rascunhos" on public.atendimentos for select to authenticated
  using (voluntario_id = auth.uid() and status = 'rascunho');
create policy "atend: voluntário ativo cria" on public.atendimentos for insert to authenticated
  with check (voluntario_id = auth.uid() and public.is_ativo(auth.uid()) and status = 'rascunho');
create policy "atend: voluntário edita/entrega rascunho" on public.atendimentos for update to authenticated
  using (voluntario_id = auth.uid() and status = 'rascunho')
  with check (voluntario_id = auth.uid() and status in ('rascunho', 'entregue'));
create policy "atend: admin edita" on public.atendimentos for update to authenticated
  using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));
create policy "atend: voluntário apaga rascunho" on public.atendimentos for delete to authenticated
  using (voluntario_id = auth.uid() and status = 'rascunho');
create policy "atend: admin apaga" on public.atendimentos for delete to authenticated
  using (public.has_role(auth.uid(), 'admin'));

-- Lista do voluntário depois de entregar: só nº, data, cor (sem dados pessoais).
create or replace function public.meus_atendimentos()
returns table (id uuid, numero bigint, data date, status text, cor text, gravidade text, treino boolean)
language sql stable security definer set search_path = public as $$
  select id, numero, data, status, cor, gravidade, treino
  from public.atendimentos where voluntario_id = auth.uid()
  order by numero desc
$$;

create or replace function public.resumo_voluntarios()
returns table (voluntario_id uuid, total bigint, vermelho bigint, amarelo bigint, verde bigint)
language sql stable security definer set search_path = public as $$
  select voluntario_id, count(*),
         count(*) filter (where cor = 'vermelho'),
         count(*) filter (where cor = 'amarelo'),
         count(*) filter (where cor = 'verde')
  from public.atendimentos
  where public.has_role(auth.uid(), 'admin') and not treino
  group by voluntario_id
$$;

-- ========== Acompanhamento 45–60 dias ==========
create table public.acompanhamentos (
  id uuid primary key default gen_random_uuid(),
  atendimento_id uuid not null references public.atendimentos(id) on delete cascade,
  data date not null default current_date,
  conseguiu_falar boolean,
  passo_feito text check (passo_feito in ('sim', 'em_parte', 'nao')),
  roda jsonb,
  observacoes text,
  registrado_por uuid default auth.uid(),
  created_at timestamptz not null default now()
);
alter table public.acompanhamentos enable row level security;
create policy "acomp: só admin" on public.acompanhamentos for all to authenticated
  using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));

-- ========== Configurações (valores de referência) ==========
create table public.configuracoes (
  chave text primary key,
  valor jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.configuracoes enable row level security;
create policy "config: logado lê" on public.configuracoes for select to authenticated using (true);
create policy "config: admin grava" on public.configuracoes for all to authenticated
  using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));

insert into public.configuracoes (chave, valor) values ('referencias', '{"salario_minimo": 1621, "bolsa_familia": 218, "bpc": 405.25, "tarifa_social": 810.50, "desconto_social": 1621}'::jsonb);

-- ========== Permissões para contas logadas (as regras RLS acima continuam valendo) ==========
grant select, update on public.profiles to authenticated;
grant select, insert, delete on public.user_roles to authenticated;
grant select, insert, update, delete on public.atendimentos to authenticated;
grant select, insert, update, delete on public.acompanhamentos to authenticated;
grant select, insert, update on public.configuracoes to authenticated;
grant usage, select on all sequences in schema public to authenticated;
grant execute on function public.has_role(uuid, public.app_role), public.is_ativo(uuid), public.meus_atendimentos(), public.resumo_voluntarios() to authenticated;

-- ========== Coordenação define nova senha de um voluntário (o e-mail padrão do Supabase não chega aos voluntários) ==========
create or replace function public.admin_definir_senha(_uid uuid, _senha text)
returns void language plpgsql security definer set search_path = public, extensions, auth as $$
begin
  if not public.has_role(auth.uid(), 'admin') then raise exception 'Apenas a coordenação pode definir senhas'; end if;
  if length(coalesce(_senha, '')) < 6 then raise exception 'A senha precisa ter pelo menos 6 caracteres'; end if;
  update auth.users set encrypted_password = extensions.crypt(_senha, extensions.gen_salt('bf')), updated_at = now() where id = _uid;
  if not found then raise exception 'Usuário não encontrado'; end if;
end $$;
revoke execute on function public.admin_definir_senha(uuid, text) from public, anon;
grant execute on function public.admin_definir_senha(uuid, text) to authenticated;

-- ========== Serviços extras da rede (cadastrados pela coordenação) ==========
create table public.servicos (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  descricao text,
  contato text,
  ativo boolean not null default true,
  ordem int not null default 0,
  created_at timestamptz not null default now()
);
alter table public.servicos enable row level security;
create policy "servicos: logado lê" on public.servicos for select to authenticated using (true);
create policy "servicos: admin grava" on public.servicos for all to authenticated
  using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));
grant select, insert, update, delete on public.servicos to authenticated;
