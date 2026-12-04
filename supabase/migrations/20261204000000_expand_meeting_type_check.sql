-- meetings.meeting_type の CHECK 制約を拡張し、「本会議」「委員会」に加えて「定例会」「臨時会」を許可する
alter table public.meetings
  drop constraint if exists meeting_type_check;

alter table public.meetings
  add constraint meeting_type_check
  check (meeting_type in ('本会議', '委員会', '定例会', '臨時会'));
