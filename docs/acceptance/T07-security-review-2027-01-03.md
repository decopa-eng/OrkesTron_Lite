# T07 — Separate local security audit, 2027-01-03

## Scope and integrity

Audited executable source `d7b06d99863d591a210edeb6d3def9d3605d930b`, tree `aa652f86848e94bf4ea81661ccb626d50eca641e`. Reconstructed the current source from the verified RC.10 ZIP (SHA-256 dd9f5875363aa9cd4fae05c11ee5c0330e21d1ebe26ab9a090ecd5177ec2c8d1) and the two exact focus-binding changes. Independently recalculated Git blob SHA-1 and compared every path with the current recursive tree: 41/41 PASS, modes 100644. No access to a real account or browser session.

## Separate local static and negative test pass

| Check | Result |
|---|---|
| Source syntax | 37 JavaScript files, Node 22.16.0, PASS |
| AST inspection | TypeScript 5.8.3, 61,207 nodes, 68 resolved local imports |
| Direct dynamic-code/network/HTML sink patterns, external message receiver and dynamic import | 0 matched |
| Common hardcoded token/key string patterns | 0 matched; not comprehensive secret-history scanning |
| Manifest/CSP | MV3, two ChatGPT hosts, four normal and two optional permissions; local script only, connect/object/base/frame-ancestor/form-action blocked; no registered content scripts or externally_connectable / web_accessible_resources |
| Privileged operations | one scripting entry point, one explicit clipboard call, eight storage access locations identified; inspected boundaries |
| Runtime IPC negative checks | unauthorized sender, frame, origin, URL and malformed message rejection; no forbidden service invocation |
| Backup and record isolation | rejected reserved keys, checkpoint/feature insertion; no prototype mutation detected |
| Native target validation | rejected foreign/invalid route, incognito, frozen, discarded, loading and pending-navigation targets |
| Feature opt-in | invalid confirmation rejected for both modes; no preference writes |
| Total separate runtime assertions | 149 scenarios PASS; 0 forbidden service or native target mutations |

Manual source review of messaging/background, manifest, settings/backup writer, native metadata/focus, feature gate and existing isolated execution boundary. No confirmed critical or high vulnerability in the tested scope. Existing injection and optional permission entry points are sensitive surfaces; authorization/actual provider compatibility and native field execution remain separate. No new permissions or activation, no live account testing, no provider requests, no output extraction.

## Existing exact regression

[Foundation CI 53358103932](https://github.com/decopa-eng/OrkesTron_Lite/actions/runs/53358103932), job 165248178170: all steps SUCCESS, **278/278**, fail 0, skip 0. Chromium synthetic UI/DOM, service performance and package reference PASS, R09/R10 100 and 500 review=[].

## Limitations

Local AST rule inspection and negative fixtures are separate from the product's CI, not a third-party security assessment. No Daybreak native launch tool/context in this session; its scan was not run. The rule set is not exhaustive taint analysis, exploitability proof or commit-history/secret scanning. A clean result is not a defect-free guarantee. Actual Edge/Windows, provider authorization/suitability and live result verification remain untested. No new production change required by the tested findings. T07 2/20 exact, 18 IN_PROGRESS, 0 development BLOCKED, RELEASE_READY=false.
