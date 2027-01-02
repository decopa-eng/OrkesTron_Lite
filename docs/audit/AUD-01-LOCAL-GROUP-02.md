# AUD-01 — Yerel komut ve temel kaynak grubu 02

02.01.2027 · sabit kaynak `4a4706c5df88ea58b607030dedb21f4888d506e2` · [CI 53287373467](https://github.com/decopa-eng/OrkesTron_Lite/actions/runs/53287373467) / job 165023790490 SUCCESS, 232/232, fail/skip 0.

Sekiz dosyanın tamamı okundu, tanımlı işlevleri ve yerel sözleşmeleri önceki testlerle karşılaştırıldı. Yeni somut kusur bulunmadı. Önceki favori ve recent düzeltmeleri aynı CI'da doğrulandı. Bu kayıtta yeni ürün/test değişikliği veya gereksiz CI yok.

| Dosya | Git blob | İncelenen sözleşme | Kanıt |
|---|---|---|---|
| `manifest.json` | `1e344b5402e446a506853fe007e0daf1840d1fab` | MV3 entry points, baseline and optional permissions, host scopes, CSP, local assets; no content scripts, external messaging or web-accessible resources | structure.test.js: manifest and runtime boundaries; T10 production source; package-size.py |
| `package.json` | `6a99b64526716499ef13019265b7ebbbdff654f2` | private ES module package, test script, no declared dependencies; CI timeout is defined separately | structure.test.js: manifest and runtime boundaries; Foundation CI test step |
| `src/core/state.js` | `4d71e975467cfdb918c1d056e0f161897ecd0937` | createState: absent bootstrap defaults to FOUNDATION, wrong version/phase rejects; projects only known output fields | foundation.test.js: default, recreation, invalid state, storage failure |
| `src/services/storage.js` | `4087c711b9ad37dc7d5c3d9cedb2d7358f500b4c` | localStore/read: single local bootstrap key, no writes; storage failure propagated to handler | foundation.test.js: default, recreation, storage failure; unauthorized no read |
| `src/prompts/catalog.js` | `3a0c384f958431a9ea4eff88305630390539f6ea` | catalog: stable ten IDs, TR/EN only, fresh objects; fixed closing text and default ID | command-library.test.js: T04-01 |
| `src/prompts/library.js` | `3e08cb0572c32c016ef924e3bcfdd9f0e5362616` | failCommand, findCommand, previewCommand, listCommands, commandRecord: missing ID is explicit, language/variant validation, custom/builtin precedence, visible filters, original text | command-library.test.js: T04-01–04; aud02-favorites.test.js; aud02-recent.test.js |
| `src/prompts/validation.js` | `6d443d6ed13bafdcf66358cf900a5b6bed04b765` | validatePrompt: rejects empty/nonstring, 4000 UTF-16 code-unit limit, preserves original text | foundation.test.js: prompt preserved; command-library.test.js: T04-04 |
| `src/services/command-library.js` | `ef83feb9c80db53a8cb901aa91918f9f3fe02a3b` | createCommandLibrary, serial/update, list/preview/create/edit/undoEdit/remove/favorite/selectDefault/selectChat/prepare and public wrappers: transaction/revision, rollback, immutable builtin, selected missing ID, ordering, capacity and literal text; prepare changes local recent only | command-library.test.js: T04-01–04 + integration; aud02-favorites.test.js; aud02-recent.test.js |

**Sınır:** REVIEWED dosya bazlı kaynak ve mevcut yerel test incelemesini ifade eder; her hata koşulunun ayrı test edildiği, gerçek Edge saha kabulünün tamamlandığı veya ürünün hazır olduğu anlamına gelmez. T04 hazırlama yerel işlem olarak kalır. Manifest optional permission varlığı gerçek izin/sağlayıcı uygunluğu değildir. settings-store/settings-schema çapraz sözleşmeleri okundu; kalan sınır ve transaction incelemesi tamamlanmadan PARTIAL korunur. Eski checkpoint cross-key review-only sözleşmesi değiştirilmedi.

**Kapsam:** 14/42 REVIEWED, 10/42 PARTIAL, 18/42 OPEN. Ürün kabul sayacı değişmedi (35/73, 7/12); AUD-01 tüm işlev/AC eşlemesi ve gerçek saha açık. RELEASE_READY=false.
