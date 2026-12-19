-- 選挙特設ページ: 動的争点項目・選挙公報対応の拡張
alter table public.election_settings
  add column if not exists issue_fields jsonb not null default '[]'::jsonb;

alter table public.election_candidates
  add column if not exists source_category text not null default 'press'
    check (source_category in ('press', 'gazette', 'hybrid')),
  add column if not exists gazette_url text,
  add column if not exists gazette_published_at date,
  add column if not exists official_url text,
  add column if not exists sns_url text,
  add column if not exists source_note text;

-- 2027年 大分県知事選挙の日程・掲載基準初期値を更新（初期状態は非公開のまま）
update public.election_settings
set
  notice_date = '2027-03-25',
  early_voting_start = '2027-03-26',
  early_voting_end = '2027-04-10',
  voting_date = '2027-04-11',
  is_published = false,
  show_on_top = false,
  updated_at = now()
where slug = 'oita-pref-governor-2027';

-- 初期シード候補者: 佐藤 樹一郎（2026年12月15日 再選出馬表明報道ベース・初期状態は非公開）
insert into public.election_candidates (
  election_id,
  election_slug,
  district,
  name,
  kana,
  age,
  status,
  party_support,
  profile_summary,
  policy_tags,
  avatar_url,
  social_links,
  source_category,
  gazette_url,
  gazette_published_at,
  press_summary,
  press_sources,
  is_ai_summarized,
  issue_answers,
  contact_status,
  direct_headline,
  direct_answers,
  answered_at,
  source_note,
  is_published
)
select
  es.id,
  es.slug,
  null,
  '佐藤 樹一郎',
  'さとう じゅいちろう',
  69,
  '現職',
  '無所属（推薦未発表）',
  E'元経済産業省官僚、元大分市長（2期）。\n2023年4月の大分県知事選挙で初当選し、現在1期目。',
  array['広域交通網の整備', '少子高齢化・物価高対策', '遠隔教育の推進'],
  null,
  '[]'::jsonb,
  'press',
  null,
  null,
  '2026年12月15日の定例記者会見で、2027年4月の知事選に再選（2期目）を目指して無所属で立候補することを表明しました。「これまで築いてきた県政の歩みを止めることなく、その先の大分を作っていきたい」と述べ、東九州新幹線や豊予海峡ルートなどの広域交通ネットワーク整備や、少子高齢化・物価高対策に取り組む意向を示しました。',
  '[]'::jsonb,
  true,
  jsonb_build_object(
    'childcare_education', '遠隔教育の推進や少子化対策など、1期目の取組を発展させる意向を示しています。',
    'medical_welfare', '少子高齢化への対応を進める意向を示しています（具体策は報道時点では未公表）。',
    'industry_tourism', '物価高への対応に取り組む意向を示しています（具体策は報道時点では未公表）。',
    'infrastructure_disaster', '東九州新幹線や豊予海峡ルートなど広域交通ネットワークの整備を重視する意向を示しています。'
  ),
  '未依頼',
  '',
  '{}'::jsonb,
  null,
  '2026年12月15日 知事定例記者会見・複数報道をもとに整理（初期下書き）',
  false
from public.election_settings es
where es.slug = 'oita-pref-governor-2027'
  and not exists (
    select 1
    from public.election_candidates ec
    where ec.election_id = es.id
      and ec.name = '佐藤 樹一郎'
  );
