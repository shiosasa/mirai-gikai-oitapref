-- 選挙特設ページ設定テーブル
create table if not exists public.election_settings (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  is_published boolean not null default false,
  show_on_top boolean not null default false,
  notice_date date,
  early_voting_start date,
  early_voting_end date,
  voting_date date,
  policy_note text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 立候補予定者テーブル
create table if not exists public.election_candidates (
  id uuid primary key default gen_random_uuid(),
  election_id uuid not null references public.election_settings(id) on delete cascade,
  election_slug text not null references public.election_settings(slug) on update cascade on delete cascade,
  district text,
  name text not null,
  kana text not null,
  age integer,
  status text not null default '新人' check (status in ('現職', '新人', '元職')),
  party_support text not null default '無所属',
  profile_summary text not null default '',
  policy_tags text[] not null default '{}',
  avatar_url text,
  social_links jsonb not null default '[]'::jsonb,
  press_summary text not null default '',
  press_sources jsonb not null default '[]'::jsonb,
  is_ai_summarized boolean not null default false,
  issue_answers jsonb not null default '{}'::jsonb,
  contact_status text not null default '未依頼' check (contact_status in ('未依頼', '依頼中', '回答済', '回答辞退')),
  direct_headline text not null default '',
  direct_answers jsonb not null default '{}'::jsonb,
  answered_at date,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_election_candidates_election_id_kana
  on public.election_candidates (election_id, kana);

create index if not exists idx_election_candidates_election_slug_kana
  on public.election_candidates (election_slug, kana);

-- RLS 有効化（ポリシー未定義＝デフォルト全拒否。すべて createAdminClient() 経由で制御）
alter table public.election_settings enable row level security;
alter table public.election_candidates enable row level security;

-- 似顔絵画像用 Storage バケット
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'election-images',
  'election-images',
  true,
  5242880,
  array['image/png', 'image/jpeg', 'image/webp', 'image/gif']
)
on conflict (id) do nothing;

-- 初期シードデータ（初期状態はすべて非公開: is_published = false, show_on_top = false）
insert into public.election_settings (
  slug,
  title,
  is_published,
  show_on_top,
  policy_note
)
values
  (
    'oita-pref-governor-2027',
    '2027年 大分県知事選挙',
    false,
    false,
    '中立性・公平性を最優先し、すべての立候補予定者をふりがな五十音順・同一項目で掲載しています。出馬会見や報道をAIで整理した情報（出典リンク付き）と、本人・事務所へのアンケート回答（回答ステータス付き）を明確に分けて記載しています。似顔絵が未登録の場合は共通の「似顔絵作成中」表示となります。'
  ),
  (
    'oita-pref-assembly-2027',
    '2027年 大分県議会議員選挙',
    false,
    false,
    '中立性・公平性を最優先し、選挙区ごとにすべての立候補予定者をふりがな五十音順・同一項目で掲載しています。出馬会見や報道をAIで整理した情報（出典リンク付き）と、本人・事務所へのアンケート回答（回答ステータス付き）を明確に分けて記載しています。似顔絵が未登録の場合は共通の「似顔絵作成中」表示となります。'
  )
on conflict (slug) do nothing;
