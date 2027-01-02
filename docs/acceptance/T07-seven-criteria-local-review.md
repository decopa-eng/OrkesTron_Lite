# T07-01/02/06/07/08/09/10 — RC.9 sonrası kabul dilimi

T07-01/02: native metadata project-scope maximum 128 aligned with existing durable scope contract; overlong route remains UNKNOWN. User-initiated focus rechecks exact scope/origin/window/active and permission after tab activation before window focus, and after window focus; avoids focusing stale window after observed navigation/move/permission loss. No new automatic focus or provider access; native APIs are not transactional. Three targeted regressions added, CI pending. T07-06/07 and T07-08/09/10 retain prior local evidence, no new F or live provider suitability claimed. RC.9 immutable. Changed main T11 candidate gates reopen until exact CI/package evidence.

| AC | RC.9 yerel kanıt | Açık kapı |
|---|---|---|
| 01 | metadata, normal/project, duplicate, loading/close | Edge gerçek metadata |
| 02 | exact preview/clipboard/NOT_SENT, explicit focus | Edge clipboard/native focus |
| 06 | ownership/readback/restore/override/permission/restart tests | Edge native autoDiscardable |
| 07 | opt-in/system-only/release tests | Windows system power |
| 08 | metadata lifecycle/strict fixtures, stale/short response/unknown | izinli gerçek sinyal ve saha |
| 09 | local contract, approval and exact reservation, fixture no-send | izinli gerçek yol ve saha |
| 10 | durable counter, ordered proof/restart/stale fixture | izinli gerçek teslim/tamamlanma |

RC.9 CI 53349278140 270/270. New source CI pending. No live authorization inferred; no new permission or provider integration. F NOT_TESTED for all seven. RELEASE_READY=false.
