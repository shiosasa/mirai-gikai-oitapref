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
    E'・本ページは特定の立候補予定者・政党等の支持や不支持を目的とせず、有権者の判断材料となる事実情報を中立かつ公平に整理して掲載します。\n・立候補予定者は公職選挙法上の立候補表明に関する報道や公式発表等をもとに掲載し、並び順は全員「ふりがな五十音順」で固定しています。\n・報道・会見情報の収集や要約、公式ホームページ・SNS・選挙ドットコム等のリンク調査は、全予定者に対して同一の条件・統一ルールのもとでAIが調査し、管理者が確認したうえで掲載しています。\n・各予定者の情報枠・表示項目・似顔絵サイズは全員同一規格（似顔絵未設定時は共通の「似顔絵作成中」表示）とし、主観的な評価や優劣を示す表現は一切行いません。\n・「報道・会見をもとにAIで整理した情報」は、原則として複数メディアで共通して報じられた事実・発言のみを抽出して出典リンクを併記し、推測による補完は行いません（未発表の項目は「未公表（報道時点）」等と記載）。\n・「本人・事務所の回答情報」は、直接取材や共通アンケートで得られた回答を原文のまま掲載し、AIによる報道整理とは明確に区別して表示します。\n・記載内容は確認日および出典に基づき随時更新します。誤りや最新情報、公式リンク・ご回答の提供は「となりの政治」しおぱんまでお知らせください。'
  ),
  (
    'oita-pref-assembly-2027',
    '2027年 大分県議会議員選挙',
    false,
    false,
    E'・本ページは特定の立候補予定者・政党等の支持や不支持を目的とせず、有権者の判断材料となる事実情報を中立かつ公平に整理して掲載します。\n・立候補予定者は公職選挙法上の立候補表明に関する報道や公式発表等をもとに掲載し、並び順は全員「ふりがな五十音順」で固定しています。\n・報道・会見情報の収集や要約、公式ホームページ・SNS・選挙ドットコム等のリンク調査は、全予定者に対して同一の条件・統一ルールのもとでAIが調査し、管理者が確認したうえで掲載しています。\n・各予定者の情報枠・表示項目・似顔絵サイズは全員同一規格（似顔絵未設定時は共通の「似顔絵作成中」表示）とし、主観的な評価や優劣を示す表現は一切行いません。\n・「報道・会見をもとにAIで整理した情報」は、原則として複数メディアで共通して報じられた事実・発言のみを抽出して出典リンクを併記し、推測による補完は行いません（未発表の項目は「未公表（報道時点）」等と記載）。\n・「本人・事務所の回答情報」は、直接取材や共通アンケートで得られた回答を原文のまま掲載し、AIによる報道整理とは明確に区別して表示します。\n・記載内容は確認日および出典に基づき随時更新します。誤りや最新情報、公式リンク・ご回答の提供は「となりの政治」しおぱんまでお知らせください。'
  )
on conflict (slug) do nothing;
