# AUD-01 — RC.5 AST başlangıç envanteri

Sabit kaynak `0f038c66374df9369d1f5d351249b83ce5b3cc77`, doğrulanmış dağıtım ZIP SHA-256 `9bbc913da0cb7223afdf20d28520c6de6ec176dcac91889a52f1af5d2d96620a`; CI 53248054892. Yerel TypeScript JS parser (dev ortamında kurulu, projeye bağımlılık eklenmedi) ile bütün 37 JS dosyasının syntax tree taraması. Function declaration/expression, arrow, method, getter/setter ve constructor düğümleri dahil; anonim callback ayrı sayılır. Sadece syntactic inventory; davranış, çağrı grafiği ve AC eşlemesi tamamlanmadı. 68 statik relative import/export edge, eksik hedef ve çevrim yok. 1109 function-like node, parse diagnostic 0. 3 JS dışı src asset ve manifest/package ayrıca kapsamda. Dosya bazlı fonksiyon sayıları aşağıda; bütün davranış durumları OPEN.

| JS dosyası | Satır (LF split) | Function-like | Import edge |
|---|---:|---:|---:|
| `src/adapters/chatgpt/capabilities.js` | 2 | 1 | 0 |
| `src/adapters/chatgpt/live-probe.js` | 71 | 20 | 1 |
| `src/adapters/chatgpt/live-send.js` | 277 | 72 | 2 |
| `src/adapters/chatgpt/tabs.js` | 62 | 12 | 0 |
| `src/background.js` | 78 | 37 | 16 |
| `src/core/continuation-lifecycle.js` | 50 | 7 | 0 |
| `src/core/delivery-evidence.js` | 40 | 5 | 3 |
| `src/core/response-monitor.js` | 33 | 9 | 2 |
| `src/core/rollover-evidence.js` | 25 | 5 | 3 |
| `src/core/rollover-policy.js` | 63 | 18 | 0 |
| `src/core/rollover-transfer.js` | 46 | 9 | 2 |
| `src/core/session-clock.js` | 14 | 2 | 0 |
| `src/core/session-record.js` | 31 | 7 | 1 |
| `src/core/settings-schema.js` | 104 | 32 | 4 |
| `src/core/state.js` | 6 | 1 | 0 |
| `src/prompts/builder.js` | 76 | 12 | 1 |
| `src/prompts/catalog.js` | 93 | 2 | 0 |
| `src/prompts/library.js` | 30 | 9 | 2 |
| `src/prompts/validation.js` | 7 | 1 | 0 |
| `src/services/automatic-continuation.js` | 78 | 23 | 2 |
| `src/services/backup.js` | 20 | 5 | 1 |
| `src/services/browser-status.js` | 67 | 22 | 0 |
| `src/services/chat-targets.js` | 235 | 100 | 2 |
| `src/services/command-library.js` | 108 | 49 | 3 |
| `src/services/diagnostics.js` | 58 | 35 | 0 |
| `src/services/feature-gate.js` | 58 | 18 | 0 |
| `src/services/local-scheduler.js` | 36 | 9 | 0 |
| `src/services/messaging.js` | 120 | 5 | 2 |
| `src/services/protection.js` | 187 | 52 | 1 |
| `src/services/sessions.js` | 472 | 167 | 10 |
| `src/services/settings-store.js` | 130 | 51 | 2 |
| `src/services/storage.js` | 4 | 2 | 0 |
| `src/services/worker-boundary.js` | 79 | 34 | 3 |
| `src/ui/locale.js` | 358 | 3 | 0 |
| `src/ui/model.js` | 53 | 23 | 0 |
| `src/ui/popup.js` | 508 | 246 | 5 |
| `src/ui/presentation.js` | 24 | 4 | 0 |

Sonraki: AUD-01 fonksiyon/AC/test eşlemesi, AUD-02 saf yerel çekirdek ve prompt/backup doğruluk incelemesi. Yeni yetki veya etkinleştirme yok.
