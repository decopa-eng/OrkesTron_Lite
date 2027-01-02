# AUD-CI-01 — Foundation CI takılma kök nedeni

02.01.2027 · önceki aday 94eecdf14ba29cf3b240f1bd6c4c1b0ac148331c · [run 53281305521](https://github.com/decopa-eng/OrkesTron_Lite/actions/runs/53281305521), job 165004438973.

- Job başladı 09:56:05 UTC, npm test başladı 09:56:13, iki mevcut sentetik coordinator testi FAIL; son log 09:56:13.896, cancellation 10:01:22. 5 dakikalık job sınırıyla uyumlu. Sonraki testler skipped; bu başarı değil.
- AUD-02-08 waitState, persist edilen 3–300s ayar sınırını iç çağrı sözleşmesine yanlış uyguladı. Mevcut coordinator e.wait=0 başlangıç sentinel'ini kullanır; CLOCK_CHANGED ile fixture launch gerçekleşmiyor ve sonraki testin beklediği sinyal gelmiyor.
- Düzeltme: sadece 0 iç sentinel, finite clock/negative/fractional/drift kontrolleri aynen; settings-schema 3–300 aynen. Mevcut default-off ve izin sınırları değişmedi, yeni etkinleştirme yok. Test başlangıç assertion ve test timeout; Node CI 30s test timeout. Job 5 dakika, diğer tüm CI kapıları korunur.
- Yerel Node v22.16.0; RC.5 kaynak kopyası + önceki clock hash eşleşmesi (6db8756181a41c4b01533e2d0da0bd43ba547730cef3cdcadb6720913405a8c3) ile iki hedefli test çalıştırıldı: önce 0/2 (READY/CLOCK_CHANGED, started 0/2), sonra 2/2 PASS. Yeni SHA bceb17131cf3e0d03206a98367c2e9bef385c9828c149350795e4ac3dfe69216. Tam test seti kaynak 210fdb670af50c53b433b5f3144c031132c0ea0b, CI 53282483190 job 165008148425 SUCCESS: 214/214, fail/skip 0. Node 30s sınırı ile tamamlandı; tüm diğer CI adımları da SUCCESS. Takılma regresyonu giderildi. Önceki 53260334175 ve 53261177491 iptallerinin aynı sebepten olduğuna kesin hüküm verilmez.

RELEASE_READY=false.
