# Fixture interim 29-NULL

Lokasi: `scripts/fixtures/` — dipakai self-test
`scripts/qa_checklist_complete.mjs --self-test` (wajib FAIL dengan tepat 29 NULL).

Sumber: `out/qa/rombongan-gelap-subuh-v2/stills_checklist.json` (file saat ini SUDAH
lengkap: 57 shot-check terisi semua — 44 pass + 13 fail; 39 location-check terisi;
`out/` di-gitignore jadi tidak ada histori git untuk keadaan interim).

Keadaan interim (18:31–18:46 WIB, sebelum commit `ad7a1df`): 28/57 shot-check
terisi, 29 NULL milik 15 shot interim — detail per-check tidak ada di repo,
hanya agregat "20 PASS / 9 FAIL" dari handoff (laporan §5.3 butir 4).

Fixture ini merekonstruksi keadaan itu secara deterministik dari file lengkap:
verdict+frame+note di-NULL-kan untuk check milik 15 shot
{10,12,15,23,24,28,29,30,31,32,33,34,35,36,37} = 6×3 + 2×2 + 7×1 = 29 check.
Gate harus FAIL dan menyebut tepat 29 NULL.
