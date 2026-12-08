-- Presenza dei tutor: un tutor attivo riceve gruppi solo se la sua pagina è aperta
-- e manda un segnale di vita (heartbeat) di recente.

alter table open_day_tutor_accounts add column if not exists last_seen_at timestamptz;

create index if not exists open_day_tutor_accounts_presence_idx
  on open_day_tutor_accounts (active, last_seen_at);
