-- Participação sem direito à premiação nos palpites do Oliver.
-- Aditiva: todos os registros existentes permanecem elegíveis até ação administrativa.
alter table public.oliver_game_guesses
  add column if not exists award_eligible boolean not null default true;

comment on column public.oliver_game_guesses.award_eligible is
  'Participa da brincadeira e recebe pontuação; somente true concorre aos prêmios.';

-- O default mantém elegíveis palpites antigos e futuros.
