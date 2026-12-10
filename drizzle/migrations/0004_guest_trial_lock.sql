create table public.guest_trial_locks (
  fingerprint text primary key,
  started_at timestamptz not null default now()
);

comment on table public.guest_trial_locks is 'Anti-abuso do teste gratuito de 30 minutos: hash anonimo do aparelho e horario do primeiro inicio. Nenhum dado pessoal.';

grant all on public.guest_trial_locks to service_role;

alter table public.guest_trial_locks enable row level security;

-- sem policies: o acesso do cliente acontece apenas pela funcao guest_trial_claim abaixo

create or replace function public.guest_trial_claim(p_fingerprint text)
returns timestamptz
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_started timestamptz;
begin
  if p_fingerprint is null or p_fingerprint !~ '^[a-f0-9]{16}$' then
    return null;
  end if;

  insert into public.guest_trial_locks (fingerprint) values (p_fingerprint)
    on conflict (fingerprint) do nothing;

  select started_at into v_started
    from public.guest_trial_locks
   where fingerprint = p_fingerprint;

  if v_started is not null and v_started < now() - interval '7 days' then
    update public.guest_trial_locks
       set started_at = now()
     where fingerprint = p_fingerprint;
    v_started := now();
  end if;

  return v_started;
end;
$$;

comment on function public.guest_trial_claim(text) is 'Devolve o inicio do teste gratuito do aparelho; renova se o registro tiver mais de 7 dias.';

grant execute on function public.guest_trial_claim(text) to anon, authenticated, service_role;