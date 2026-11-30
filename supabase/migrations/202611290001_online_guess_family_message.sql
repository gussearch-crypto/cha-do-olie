-- Recadinho opcional enviado com o palpite online.
-- Migração aditiva: os palpites existentes permanecem intactos.
-- Publicar junto com a função oliver-games, somente após homologação.
alter table public.oliver_game_guesses
  add column if not exists family_message text;

alter table public.oliver_game_guesses
  drop constraint if exists oliver_game_guesses_family_message_max_length;

alter table public.oliver_game_guesses
  add constraint oliver_game_guesses_family_message_max_length
  check (family_message is null or char_length(family_message) <= 500);

comment on column public.oliver_game_guesses.family_message is
  'Recado opcional, privado para os organizadores, sem participação na classificação.';
