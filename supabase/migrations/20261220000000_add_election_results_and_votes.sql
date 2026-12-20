-- 選挙特設ページ: 開票結果（当確・当選・無投票当選・落選表記なし）および任意得票数の追加
alter table public.election_candidates
  add column if not exists election_result text not null default 'none'
    check (election_result in ('none', 'projected', 'elected', 'uncontested')),
  add column if not exists vote_count integer
    check (vote_count is null or vote_count >= 0);
