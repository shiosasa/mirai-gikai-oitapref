-- 選挙特設ページ向け匿名AIインタビュー対応: interview_configs を election_settings にも紐付け可能にする
alter table public.interview_configs
  alter column bill_id drop not null;

alter table public.interview_configs
  add column if not exists election_id uuid references public.election_settings(id) on delete cascade;

create unique index if not exists interview_configs_election_id_key
  on public.interview_configs(election_id)
  where election_id is not null;

alter table public.interview_configs
  drop constraint if exists interview_configs_bill_or_election_check;

alter table public.interview_configs
  add constraint interview_configs_bill_or_election_check
  check (bill_id is not null or election_id is not null);

-- 既存の選挙設定レコードに対して初期インタビュー設定を登録（mode = 'bulk', status = 'closed'）
insert into public.interview_configs (
  bill_id,
  election_id,
  name,
  status,
  mode,
  estimated_duration,
  themes,
  knowledge_source
)
select
  null,
  es.id,
  es.title || ' 市民インタビュー',
  'closed'::public.interview_config_status_enum,
  'bulk'::public.interview_mode_enum,
  5,
  array['投票・参加の意識', '地域の課題・理想像', '候補者選びの視点'],
  '【中立性・公平性ルール】' || E'\n'
    || '・特定の立候補予定者、政党、会派を推奨または批判しないでください。' || E'\n'
    || '・選挙権の有無にかかわらず、有権者でない方の意見も歓迎して丁寧に聴き取ってください。' || E'\n'
    || '・「投票に行かない」「まだ決めていない」という理由も否定や説得をせず、フラットに受け止めて理由を聴き取ってください。'
from public.election_settings es
where not exists (
  select 1
  from public.interview_configs ic
  where ic.election_id = es.id
);

-- 初期4問を登録
insert into public.interview_questions (
  interview_config_id,
  question_order,
  question,
  quick_replies
)
select
  ic.id,
  q.question_order,
  q.question,
  q.quick_replies
from public.interview_configs ic
cross join (
  values
    (
      1,
      '今回の選挙の有権者（投票できる方）ですか？普段の暮らしとの関わりとあわせて教えてください。',
      array['有権者です', '有権者ではない（転入・未成年など）', '答えたくない']
    ),
    (
      2,
      '今回の選挙で投票に行く予定はありますか？行く理由・行かない理由、または迷っている理由を教えてください。',
      array['投票に行く予定', 'まだ迷っている', '今回は行かない予定']
    ),
    (
      3,
      'これからの県政や地域について、どんな街・暮らしになってほしいですか？力を入れてほしいテーマがあれば教えてください。',
      null::text[]
    ),
    (
      4,
      '投票先を選ぶうえで重視したい視点や、候補者・県政へ伝えたい自由なメッセージがあれば教えてください。',
      null::text[]
    )
) as q(question_order, question, quick_replies)
where ic.election_id is not null
  and not exists (
    select 1
    from public.interview_questions iq
    where iq.interview_config_id = ic.id
  );
