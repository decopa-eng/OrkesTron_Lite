# T11 — R09 geliştirme saha adayı RC.5

2027-01-02 · Geliştirme adayı; nihai yayın değildir.

- Kaynak `0f038c66374df9369d1f5d351249b83ce5b3cc77`; [CI 53248054892](https://github.com/decopa-eng/OrkesTron_Lite/actions/runs/53248054892), job 164898647670, 197/197 PASS, 66 layout, 28 contrast, UX, popup intrinsic/415–420px, responsive 320, 100/500 perf review=[].
- [Paketleme](https://github.com/decopa-eng/OrkesTron_Lite/actions/runs/53248339828), job 164899580450 SUCCESS; [artifact 18445846106](https://github.com/decopa-eng/OrkesTron_Lite/actions/runs/53248339828/artifacts/18445846106), expiry 2027-04-02 04:29:30 UTC.
- Dış ZIP 110520 bayt SHA-256 `6f1ff4d64e40b2f9d760a96d0cf702619fa87c6dfaf70eb7e7989743c5d5d6e8`, iç ZIP 109467 bayt SHA-256 `9bbc913da0cb7223afdf20d28520c6de6ec176dcac91889a52f1af5d2d96620a`. 41 dosya, 328971 kaynak bayt.
- CI pinned git blob/mode, allowlist, manifest referansları, deterministik build ve kaynak byte eşitliği PASS. İndirilen gerçek dış/iç ZIP bağımsız SHA-256/CRC, BUILD.json, checksum, manifest referansları ve 41 unique manifest/src yolu ile toplam kaynak baytı doğrulandı.
- RC.4 popup saha kusuru için yalnız UI sizing ve context ayrımı değişti. Gerçek native Edge popup yeniden teyit edilmedi. Yeni kurulumda deneysel tercihler kapalı; eski tercihler ayrıca kontrol edilir. Otomatik devir UNAVAILABLE.
- [Kurulum/rollback](../INSTALL-DEV-RC5.md), [hedefli saha](R09-RC5-field-gate.md). T11-01–03 PASS; saha açık. 35/73 AC, 7/12 paket. RELEASE_READY=false.
