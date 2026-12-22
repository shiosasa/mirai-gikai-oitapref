alter table public.meeting_sessions
  add column if not exists minutes_pdf_url text,
  add column if not exists minutes_display_mode text not null default 'text'
    check (minutes_display_mode in ('text', 'pdf', 'both'));

comment on column public.meeting_sessions.minutes_pdf_url is '公式議事録PDFのURL';
comment on column public.meeting_sessions.minutes_display_mode is '詳細議事録の表示形式（text: 本文, pdf: 公式PDFリンク, both: 両方）';
