# R10 UI-01 — Kaynak/işlev envanteri

02.01.2027. Baseline `3ea6d609195bb06466d06af17c5ec736aec7e1f0`, plan HEAD `dfa223638c655d32155489ddbbd733836df1ad67`. CI 53316547129/job 165115319567 259/259, DOM/layout/perf/package/R09 PASS. [Sentetik baseline görsel artifact](https://github.com/decopa-eng/OrkesTron_Lite/actions/runs/53316547129/artifacts/18473077000) (artifact metadata digest sha256:7c952233c39a53f3fb6f7352c32c861a353450a8d4d805862029dc85ad8841bd). Bu tur baseline görsel byte'ları yeniden indirilmedi/incelenmedi; UI-05 karşılaştırması açık. Kaynaklar: popup.html 1f05313a18587c1c5486cc4012bfe20a8e923124, popup.css cea36cf6adff06461e5dbe63ca2d05efef1ccf7e, popup.js d4d24f39b12e577b422de9bfcbb7d9fe74afc154, locale.js 42809e1d5ba4e305315373daeee73b3dec82cf27. 174 benzersiz ID, 64 literal bind, 40 döngü hedefi, 346 sözlük key satırı, 42 literal API türü. Başlangıç eşlemesinde tüm literal/döngü hedefleri mevcut. İlk UI diliminde ID dizisi ve popup.js/locale.js değişmiyor. Satır numaraları sabit baseline kaynaklarına aittir; fixture referansı kapsam göstergesidir, bireysel PASS değildir.

| DOM id | Alan/sahip | Olay | popup.js referans satırları | ui-browser fixture referansı |
|---|---|---|---|---|
| `emergency` | Kabuk | click | 197,383 | 25,246,247,254,260,334,369,495,496,543 |
| `nav-sessions` | Kabuk | click (loop) | HTML/CSS | 340 |
| `nav-commands` | Kabuk | click (loop) | HTML/CSS | 117,120 |
| `nav-settings` | Kabuk | click (loop) | HTML/CSS | 118 |
| `window-tools` | Kabuk | render/label/layout | HTML/CSS | bölüm/layout regresyonu; bağımsız assert iddiası yok |
| `open-panel` | Kabuk | click | 358 | 105,365 |
| `open-page` | Kabuk | click | 359 | 105,366 |
| `mode` | Kabuk | render/label/layout | 151 | 129,335 |
| `protection-status` | Kabuk | render/label/layout | 11,12 | bölüm/layout regresyonu; bağımsız assert iddiası yok |
| `status` | Kabuk | render/label/layout | 48,507 | 106 |
| `stop-state` | Kabuk | render/label/layout | 50 | 246,248,255,257,258,543 |
| `error` | Kabuk | render/label/layout | 54,302,361 | 211,266,270,301,303,424,431,554 |
| `error-text` | Kabuk | render/label/layout | 54 | 302,347,381,390,402 |
| `clear-error` | Kabuk | click | 361 | 303,348,355,359,383,393,403,425,433,443 |
| `error-code` | Kabuk | render/label/layout | 54,302 | 232,266,270,274,302,346,353,357,380,389,401,423,431,547 |
| `pending-handoff` | Kabuk | click | 45,73,197,349 | 455 |
| `workspace-content` | Kabuk | render/label/layout | HTML/CSS | 516 |
| `sessions-view` | Oturum | render/label/layout | 23 | 446,478,538,540 |
| `chat-heading` | Oturum | render/label/layout | HTML/CSS | bölüm/layout regresyonu; bağımsız assert iddiası yok |
| `chat-count` | Oturum | render/label/layout | 119 | bölüm/layout regresyonu; bağımsız assert iddiası yok |
| `refresh` | Oturum | click | 193,362 | 128,135,136,142,143,220,232,246,253,255,274,277,439,442,457,465,537,541,543,547,580,587 |
| `list-panel` | Oturum | render/label/layout | 141 | 498 |
| `search` | Oturum | input | 24,46,197,377 | 77,79,209,210 |
| `chat-filter` | Oturum | change | 46,144,378 | 110,111,113,124,125 |
| `selection-mode` | Oturum | click | 139,143,379 | 108,109,112,124 |
| `select-all` | Oturum | click | 192,381 | 112,123,124,125,208,297,341 |
| `clear-selection` | Oturum | click | 140,192,382 | 112,123,124 |
| `selection-count` | Oturum | render/label/layout | 114,118,140 | 123,124,126,208,209,210,341 |
| `chats` | Oturum | render/label/layout | 24,116,319 | 69,70,79,80,83,91,104,107,108,109,110,127,128,136,143,241,291,299,519,520,539 |
| `empty` | Oturum | render/label/layout | 120,121 | 111,562 |
| `batch-toolbar` | Oturum | render/label/layout | 140 | 107,123,124 |
| `batch-review` | Oturum | click | 187,188,413 | 342,343 |
| `batch-pause` | Oturum | click | 187,424 | bölüm/layout regresyonu; bağımsız assert iddiası yok |
| `batch-stop` | Oturum | click | 187,425 | bölüm/layout regresyonu; bağımsız assert iddiası yok |
| `batch-copy` | Oturum | click | 189,190,426 | 297,298 |
| `batch-copy-note` | Oturum | render/label/layout | 191 | bölüm/layout regresyonu; bağımsız assert iddiası yok |
| `batch-panel` | Oturum | render/label/layout | 61,420 | 342,343 |
| `batch-description` | Oturum | render/label/layout | 418 | bölüm/layout regresyonu; bağımsız assert iddiası yok |
| `batch-items` | Oturum | render/label/layout | 419 | 343 |
| `batch-start` | Oturum | click | 192,423 | 342,343 |
| `batch-cancel` | Oturum | click | 422 | 343 |
| `batch-results` | Oturum | render/label/layout | 302,335 | bölüm/layout regresyonu; bağımsız assert iddiası yok |
| `target-panel` | Oturum | render/label/layout | 138 | 479,499,538,554 |
| `back-to-list` | Oturum | click | 144,380 | bölüm/layout regresyonu; bağımsız assert iddiası yok |
| `target-heading` | Oturum | render/label/layout | 112,203,322 | 292,299,462,466,535,540,580 |
| `focus` | Oturum | click | 152,398 | 189,196,240 |
| `target-status` | Oturum | render/label/layout | 204 | bölüm/layout regresyonu; bağımsız assert iddiası yok |
| `live-probe` | Oturum | click | 145,363 | 161 |
| `live-probe-result` | Oturum | render/label/layout | 294,321,366,374,492 | 161,162 |
| `rollover-unavailable` | Oturum | render/label/layout | 162 | bölüm/layout regresyonu; bağımsız assert iddiası yok |
| `rollover-session` | Oturum | render/label/layout | 213 | bölüm/layout regresyonu; bağımsız assert iddiası yok |
| `command` | Oturum | change (loop) | 152,207,330,396 | 281,282 |
| `turn-limit` | Oturum | change (loop) | 41,152,208,330,331,396 | 211,212,296,583 |
| `favorite-chat` | Oturum | change (loop) | 152,208,332,396 | bölüm/layout regresyonu; bağımsız assert iddiası yok |
| `variant-label` | Oturum | render/label/layout | HTML/CSS | 214 |
| `variant-title` | Oturum | render/label/layout | 202 | 214 |
| `variant` | Oturum | change | 152,220,397,399,415 | 215 |
| `settings-note` | Oturum | render/label/layout | HTML/CSS | bölüm/layout regresyonu; bağımsız assert iddiası yok |
| `preview-label` | Oturum | render/label/layout | 202 | 214 |
| `preview` | Oturum | render/label/layout | 215,402 | 69,85,103,215,340,535 |
| `start` | Oturum | click | 158,178,185,186,399 | 69,85,91,103,211,212,213,257,258,281,282,286,287,289,292,293,296,298,299,330,333,361,362,363,364,368,449,450,452,453,464,466,519,520,526,535,536,550,553,581,582,583,584 |
| `pause` | Oturum | click (loop) | 159,179,185,186,400,424 | 213,238 |
| `resume` | Oturum | click (loop) | 160,180,185,186,400 | 238,239,247,455,462,464 |
| `stop` | Oturum | click (loop) | 174,181,400,405 | 158,181,464 |
| `dismiss` | Oturum | click (loop) | 175,182,400 | bölüm/layout regresyonu; bağımsız assert iddiası yok |
| `live-send-panel` | Oturum | render/label/layout | 146,184,185 | 584 |
| `live-send` | Oturum | click | 147,185,186,401 | 584,586,588 |
| `copy-panel` | Oturum | render/label/layout | 183,185 | 213,238 |
| `copy` | Oturum | click | 176,185,186,402 | 168,183,213,217,218,228,234,239,240,242,247,255,257,453,464,536,537,540,541,545,546,550,553,585 |
| `advanced-chat` | Oturum | render/label/layout | 111 | 446,448 |
| `delay` | Oturum | change (loop) | 41,152,208,330,331,396 | 284,286,287 |
| `session-mode` | Oturum | change (loop) | 148,149,152,208,330,396 | 580,582 |
| `sound` | Oturum | change (loop) | 152,208,330,396 | bölüm/layout regresyonu; bağımsız assert iddiası yok |
| `rollover-enabled` | Oturum | change (loop) | 37,163,164,165,210,330 | 448,581 |
| `rollover-length` | Oturum | change (loop) | 37,210,330 | bölüm/layout regresyonu; bağımsız assert iddiası yok |
| `rollover-turns` | Oturum | change (loop) | 37,164,210,330 | 450,452 |
| `rollover-interval-box` | Oturum | render/label/layout | 164 | 452 |
| `rollover-interval` | Oturum | change (loop) | 37,41,210,330,331 | 450,451 |
| `rollover-time` | Oturum | change (loop) | 37,165,210,330 | bölüm/layout regresyonu; bağımsız assert iddiası yok |
| `rollover-seconds-box` | Oturum | render/label/layout | 165 | bölüm/layout regresyonu; bağımsız assert iddiası yok |
| `rollover-seconds` | Oturum | change (loop) | 37,41,210,330,331 | bölüm/layout regresyonu; bağımsız assert iddiası yok |
| `rollover-method` | Oturum | change (loop) | 37,210,330 | bölüm/layout regresyonu; bağımsız assert iddiası yok |
| `rollover-summary` | Oturum | render/label/layout | 212 | bölüm/layout regresyonu; bağımsız assert iddiası yok |
| `reset` | Oturum | click | 152,411 | 283,293 |
| `set-defaults` | Oturum | click | 153,412 | 288 |
| `rollover-actions` | Oturum | render/label/layout | 166 | bölüm/layout regresyonu; bağımsız assert iddiası yok |
| `rollover-limit-kind` | Oturum | change | 40,170,306,321,404,405 | bölüm/layout regresyonu; bağımsız assert iddiası yok |
| `rollover-safe` | Oturum | change | 65,168,169,306,321,380,386,403,404,405,494 | 454,553 |
| `rollover-begin` | Oturum | click | 167,168,405 | 454,553 |
| `handoff-panel` | Oturum | render/label/layout | 45,349 | 455,462,553,556,557 |
| `handoff-heading` | Oturum | render/label/layout | 349 | bölüm/layout regresyonu; bağımsız assert iddiası yok |
| `handoff-source` | Oturum | change | 38,45,171,406 | bölüm/layout regresyonu; bağımsız assert iddiası yok |
| `handoff-candidate` | Oturum | change | 39,44,171,407 | 458,459 |
| `handoff-new` | Oturum | change (loop) | 43,171,172,408,409 | 460 |
| `handoff-context` | Oturum | change (loop) | 43,171,172,408,409 | 460 |
| `handoff-safe` | Oturum | change (loop) | 43,171,172,408,409 | 460 |
| `handoff-commit` | Oturum | click | 172,409 | 459,461,556 |
| `handoff-cancel` | Oturum | click | 173,410 | 455,553,556,557 |
| `commands-view` | Komut | render/label/layout | HTML/CSS | bölüm/layout regresyonu; bağımsız assert iddiası yok |
| `nav-library` | Komut | click | 193,427 | 121 |
| `nav-builder` | Komut | click | 193,428 | 120,327 |
| `commands-panel` | Komut | render/label/layout | 228 | 120,306,327,480 |
| `library-search` | Komut | input | 193,256,288,429 | 310,312 |
| `library-filter` | Komut | change | 193,256,288,430 | 307,308,323,324 |
| `library-count` | Komut | render/label/layout | 261 | 307,311 |
| `library-command` | Komut | change | 193,232,260,277,288,431 | 138,308,311,316,323,325,339,555 |
| `command-editor-status` | Komut | render/label/layout | 240 | bölüm/layout regresyonu; bağımsız assert iddiası yok |
| `command-name` | Komut | input (loop) | 193,234,237,274,433,434,435 | 139,313 |
| `command-text` | Komut | input (loop) | 193,233,274,433 | 139,317,326,339 |
| `command-length` | Komut | render/label/layout | 238 | bölüm/layout regresyonu; bağımsız assert iddiası yok |
| `command-new` | Komut | click | 241,249,434 | 315 |
| `command-reload` | Komut | click | 245,432 | bölüm/layout regresyonu; bağımsız assert iddiası yok |
| `command-edit` | Komut | click | 242,249,250,435 | 309,314,317,325 |
| `command-undo` | Komut | click | 244,436 | 318,319 |
| `command-delete` | Komut | click | 243,437 | 309,314,315,319,324,325 |
| `command-favorite` | Komut | click | 246,247,438 | 320,321,322 |
| `command-default` | Komut | click | 248,439 | bölüm/layout regresyonu; bağımsız assert iddiası yok |
| `builder-panel` | Komut | render/label/layout | 228 | 120,306,327,480 |
| `builder-task` | Komut | change (loop) | 193,440,464,468 | 329,336 |
| `builder-depth` | Komut | change (loop) | 193,440,464,468 | bölüm/layout regresyonu; bağımsız assert iddiası yok |
| `builder-report` | Komut | change (loop) | 193,440,464,468 | bölüm/layout regresyonu; bağımsız assert iddiası yok |
| `builder-principles` | Komut | render/label/layout | 194,440,465 | bölüm/layout regresyonu; bağımsız assert iddiası yok |
| `builder-extra` | Komut | input, change (loop) | 193,440,466,468,469 | 331,337 |
| `builder-warnings` | Komut | render/label/layout | 450,457 | 329,338 |
| `builder-output` | Komut | render/label/layout | 450,457,458,472 | 328,332,333,368 |
| `builder-length` | Komut | render/label/layout | 443,446 | bölüm/layout regresyonu; bağımsız assert iddiası yok |
| `builder-name` | Komut | input | 193,445,470,473 | 330 |
| `builder-reset` | Komut | click | 193,471 | 324 |
| `builder-copy` | Komut | click | 444,472 | 331 |
| `builder-save` | Komut | click | 445,473 | 330,331,554 |
| `settings-view` | Ayar | render/label/layout | HTML/CSS | bölüm/layout regresyonu; bağımsız assert iddiası yok |
| `settings-index` | Ayar | render/label/layout | 82 | 370,481 |
| `settings-heading` | Ayar | render/label/layout | HTML/CSS | bölüm/layout regresyonu; bağımsız assert iddiası yok |
| `settings-defaults` | Ayar | click (loop) | 90 | 371,445 |
| `settings-appearance` | Ayar | click (loop) | HTML/CSS | 332,343,348,511,513 |
| `settings-protection` | Ayar | click (loop) | HTML/CSS | 217,261 |
| `settings-feature` | Ayar | click (loop) | HTML/CSS | 146,579 |
| `settings-backup` | Ayar | click (loop) | HTML/CSS | 344,372,375 |
| `settings-diagnostic` | Ayar | click (loop) | HTML/CSS | 414 |
| `settings-back` | Ayar | click | 82,157,351 | 344,348,370,372,375,414,445,481,513 |
| `defaults-panel` | Ayar | render/label/layout | HTML/CSS | 371 |
| `defaults-heading` | Ayar | render/label/layout | 92 | bölüm/layout regresyonu; bağımsız assert iddiası yok |
| `default-command-value` | Ayar | render/label/layout | 101 | bölüm/layout regresyonu; bağımsız assert iddiası yok |
| `default-turns-value` | Ayar | render/label/layout | 102 | 371 |
| `default-delay-value` | Ayar | render/label/layout | 103 | bölüm/layout regresyonu; bağımsız assert iddiası yok |
| `default-mode-value` | Ayar | render/label/layout | 104 | bölüm/layout regresyonu; bağımsız assert iddiası yok |
| `default-sound-value` | Ayar | render/label/layout | 105 | bölüm/layout regresyonu; bağımsız assert iddiası yok |
| `default-rollover-value` | Ayar | render/label/layout | 107 | bölüm/layout regresyonu; bağımsız assert iddiası yok |
| `defaults-target-note` | Ayar | render/label/layout | 155 | bölüm/layout regresyonu; bağımsız assert iddiası yok |
| `defaults-edit` | Ayar | click | 154,352 | 445 |
| `appearance-panel` | Ayar | render/label/layout | HTML/CSS | 370,512 |
| `language` | Ayar | change (loop) | 197,291,353 | 333,368 |
| `theme` | Ayar | change (loop) | 197,291,353 | 350,353,354,357,358,361 |
| `font-scale` | Ayar | change (loop) | 197,291,353 | 362 |
| `compact` | Ayar | change (loop) | 197,291,353 | 363 |
| `visual-notifications` | Ayar | change (loop) | 197,291,353 | 364 |
| `protection-panel` | Ayar | render/label/layout | HTML/CSS | bölüm/layout regresyonu; bağımsız assert iddiası yok |
| `protection-detail` | Ayar | render/label/layout | 11,12 | 267,275 |
| `system-awake` | Ayar | change | 11,12,197,357 | 217,265,266,267,269,275,277,278 |
| `feature-panel` | Ayar | render/label/layout | HTML/CSS | bölüm/layout regresyonu; bağımsız assert iddiası yok |
| `confirmed-feature` | Ayar | change | 150,299,356 | 146,579 |
| `auto-feature` | Ayar | change | 150,299,355 | 146,147,149 |
| `diagnostic-panel` | Ayar | toggle | 300,477 | bölüm/layout regresyonu; bağımsız assert iddiası yok |
| `diagnostic-enabled` | Ayar | change | 10,197,482 | 414,415,416,417,418,422,423,424,439,442 |
| `diagnostic-status` | Ayar | render/label/layout | 10 | 414,432,440,442 |
| `diagnostic-export` | Ayar | click | 197,484 | bölüm/layout regresyonu; bağımsız assert iddiası yok |
| `diagnostic-clear` | Ayar | click | 197,483 | 431,435 |
| `backup-panel` | Ayar | render/label/layout | HTML/CSS | bölüm/layout regresyonu; bağımsız assert iddiası yok |
| `backup-export` | Ayar | click | 193,485 | bölüm/layout regresyonu; bağımsız assert iddiası yok |
| `backup-file` | Ayar | change | 193,476 | 378 |
| `backup-text` | Ayar | input | 193,475,476,485,486,487 | 345,373,377,382,391,396,399,400,403,405,409,410 |
| `backup-preview` | Ayar | click | 193,486 | 346,374,376,380,384,389,394,396,398,401,404,409,411 |
| `backup-summary` | Ayar | render/label/layout | 474,486 | 374,375,382,391,397,412 |
| `backup-apply` | Ayar | click | 196,487 | 347,374,375,376,382,384,391,394,397,398,402,404,405,412 |

## Dinamik ve native bağlar

- renderList: chatKey/scope gruplama, checkbox change → selectionChanged, seçili sohbet choose → chooseTarget + preview, focus → ui.targets.focus; data-focus-key, title ve aria-label; tek seçili hedef, görünür batch. Bilinmeyen kimlik disabled. renderTarget: immutable snapshot/next variant, state/primary/action, handoff ve error. Handler, veri ve sözleşme değişmez.
- builder principles: checkbox change → builderUpdate, prepare/save exact preview, stale epoch; batch-items: readOnly textarea, başlık ve tam metin, batch start/stop/copy ayrı sonuç. Editor draft/undo, revision ve backup single-use token korunur.
- storage/tab update/remove/replace/permission add/remove, resize/online/offline/focusout: mevcut event refresh, epoch/stop fences. Native panel/page user click ve context; power/scripting izin jesti ve deneysel gate değişmez. Global emergency ayrı handler, görünüm değişimi dış eylem oluşturmaz.
- Literal API türleri: `ui.backup.apply`, `ui.backup.export`, `ui.backup.preview`, `ui.builder.defaults`, `ui.builder.prepare`, `ui.builder.preview`, `ui.builder.save`, `ui.commands.create`, `ui.commands.default`, `ui.commands.edit`, `ui.commands.favorite`, `ui.commands.list`, `ui.commands.remove`, `ui.commands.undo`, `ui.diagnostics.export`, `ui.diagnostics.status`, `ui.features.confirmedSet`, `ui.features.set`, `ui.features.status`, `ui.protection.set`, `ui.protection.status`, `ui.sessions.emergencyStop`, `ui.sessions.list`, `ui.settings.appearance`, `ui.settings.read`, `ui.targets.batchStart`, `ui.targets.change`, `ui.targets.copyChecked`, `ui.targets.focus`, `ui.targets.list`, `ui.targets.liveProbe`, `ui.targets.liveSend`, `ui.targets.prepare`, `ui.targets.preview`, `ui.targets.reset`, `ui.targets.rolloverCancel`, `ui.targets.rolloverCommit`, `ui.targets.rolloverReserve`, `ui.targets.saveChecked`, `ui.targets.setDefaults`, `ui.targets.start`, `ui.targets.stopSelected`. Dinamik api çağrıları diagnostics set/clear ve target action döngülerinde mevcut. Bu tur popup.js değişmediğinden payload/dispatch/state/locale eşitliği korunur.
- Yerel varlık kökeni: 5.3.0 sahibi kullanıcı tarafından R05 yeniden kullanım izni verilmiş referans; yeni header işareti basit özgün SVG geometrisi, ORBIT tasarımına göre yazıldı, üçüncü taraf asset yok. Manifest ve mevcut 48px PNG bildirim/toolbar varlığı değiştirilmedi. Raster ailesi ve 16px optik doğrulama UI-02 açık.
- UX bütçesi: R09 16 ölçüm ve 66 layout fixture referansı korunur; 259/259 baseline CI. Yeni UI eşdeğerliği yalnız yeni CI/görsel kanıt ile kabul edilir. G0 envanter statik kısmı tamam; tasarım ve görsel karşılaştırma UI-02/05 açık. Mevcut 73 AC'nin altı source/package PASS ilk üretim UI değişiminde yeniden açılır.

İnceleme kapsamı: statik/dinamik hedef envanteri ve fixture bağlantıları, tam bağımsız davranış ispatı değil. Her sonraki ekran değişikliğinde ID/handler eşlemesi ve ilgili test izi güncellenecek.

**UI-01 kapanış:** [Foundation 02](ORBIT-FOUNDATION-02.md) ile iki artifact SHA-256/CRC ve altı eşleşen görsel incelendi; kaynak envanteri tamam, UI-01 PASS. Bu, son tasarım freeze veya bütün UI kabulü değildir.
