# 08 — Kontribusi & lisensi

Dokumen ini menjawab: **dengan aturan apa orang lain boleh memakai, mengubah, dan menjual proyek ini, serta
bagaimana cara berkontribusi.**

> Catatan: dokumen ini bukan nasihat hukum. Sebelum distribusi publik, minta tinjauan hukum untuk lisensi dan
> kepatuhan FFmpeg.

---

## 1. Lisensi

### 1.1 Rekomendasi

| Bagian | Lisensi yang disarankan | Alasan |
|---|---|---|
| Kode aplikasi (`src/`, `resources/fonts` kecuali font) | **Apache-2.0** | Komersial, modifikasi, distribusi bebas; ada perlindungan paten; atribusi jelas |
| Dokumentasi (`docs/`, `prd/`) | CC BY 4.0 atau Apache-2.0 | Mudah dibagikan dan diterjemahkan |
| FFmpeg (`ffmpeg-static`) | GPL (mengikuti build) | Wajib patuh; sertakan lisensi & penawaran source |
| whisper.cpp | MIT | Sertakan lisensi |
| Model Whisper Small | MIT | Diunduh terpisah, bukan bagian installer |
| Font caption | OFL / Apache 2.0 | Sertakan lisensi masing-masing |
| Logo/ikon penyedia | Merek pemiliknya | Jangan mengklaim kepemilikan |

**Alternatif:**

- **MIT** — paling sederhana, paling ramah, tanpa perlindungan paten eksplisit.
- **GPL-3.0** — turunan wajib open source; cocok kalau tujuan utamanya menjaga ekosistem tetap terbuka, tetapi
  mengurangi minat sebagian perusahaan.
- **Dual license** — Apache-2.0 + komersial; hanya jika ada model bisnis yang jelas.

**Keputusan final ada di [07-risiko-dan-keputusan.md](07-risiko-dan-keputusan.md) (Q-01).** Setelah diputuskan:

1. Tambahkan file `LICENSE` di root.
2. Tambahkan `NOTICE`/`THIRD-PARTY-LICENSES.md` untuk komponen pihak ketiga.
3. Perbarui `README.md` dan `package.json` (`license`).
4. Pastikan `resources/licenses` tetap ikut dipaketkan.

### 1.2 Kepatuhan FFmpeg

FFmpeg yang dibundel berlisensi GPL. Saat mendistribusikan aplikasi:

- Sertakan teks lisensi FFmpeg.
- Sediakan penawaran source code FFmpeg (atau tautan ke source yang sesuai).
- Jangan mengklaim FFmpeg sebagai milik proyek.
- Pertimbangkan build LGPL tanpa komponen GPL untuk mengurangi kewajiban, dengan konsekuensi fitur tertentu
  (misalnya encoder) bisa berbeda.

### 1.3 Kode dari kontributor

Dengan mengirim PR, kontributor menyetujui kontribusinya dilisensikan di bawah lisensi proyek. Untuk perubahan
besar, pertimbangkan DCO (`Signed-off-by`) atau CLA sederhana. Jangan memakai CLA yang terlalu rumit untuk
proyek komunitas kecil.

---

## 2. Governance

Model awal: **maintainer-led** dengan diskusi terbuka.

| Peran | Tanggung jawab |
|---|---|
| **Maintainer** | Menentukan roadmap, merge PR, rilis, menjaga lisensi & keamanan |
| **Kontributor** | Mengirim issue/PR, mengikuti konvensi, memperbarui PRD bila perlu |
| **Reviewer** | Meninjau PR di area tertentu (mis. caption, ekspor, UI) |
| **Pengguna** | Melaporkan bug, memberi masukan |

Aturan:

- Keputusan besar (lisensi, arsitektur, penyedia baru, telemetry) lewat diskusi terbuka + ADR.
- Perubahan kecil bisa langsung PR.
- Maintainer boleh menolak fitur yang tidak sejalan dengan visi/non-goals.
- Konflik kepentingan (mis. pekerjaan di penyedia AI tertentu) harus diungkapkan.

---

## 3. Alur kontribusi

```text
1. Cari issue / buka issue baru (bug atau usulan)
2. Diskusikan pendekatan (terutama untuk fitur besar)
3. Fork + branch: feat/..., fix/..., docs/...
4. Implementasi + test + update PRD/CHANGELOG
5. Jalankan npm run typecheck && npm run build (dan npm test bila ada)
6. Buka PR dengan deskripsi & screenshot
7. Review → perbaikan → merge
8. Rilis mengikuti milestone
```

### 3.1 Branch & commit

- Branch: `feat/<ringkas>`, `fix/<ringkas>`, `docs/<ringkas>`, `chore/<ringkas>`.
- Commit: kalimat imperatif singkat, contoh `Add undo history for timeline edits`.
- Satu PR = satu tujuan. Jangan campur refactor besar dengan fitur.

### 3.2 Checklist PR

- [ ] Menyebut requirement ID (`FR-xx`/`NFR-xx`) atau issue.
- [ ] Acceptance criteria terpenuhi.
- [ ] `npm run typecheck` dan `npm run build` hijau.
- [ ] Test ditambahkan/diperbarui (bila logika `shared/`).
- [ ] PRD diperbarui (status/changelog/keputusan).
- [ ] `CHANGELOG.md` diperbarui untuk perubahan yang terlihat pengguna.
- [ ] Dokumentasi `docs/` diperbarui bila cara kerja berubah.
- [ ] Tidak ada kunci API, data pengguna, atau file besar yang ikut ter-commit.
- [ ] Screenshot/video untuk perubahan UI (bila relevan).

### 3.3 Review

Reviewer memeriksa:

- Perilaku sesuai PRD, bukan hanya "kode jalan".
- Tidak ada duplikasi aturan visual di luar `shared/`.
- Tidak ada regresi pada bug yang sudah diperbaiki.
- Penanganan error jelas dan berbahasa Indonesia.
- Performa dan keamanan tidak memburuk.

---

## 4. Good first issues

Contoh tugas ramah pemula:

- Menambah test untuk `splitNarration` atau `layoutCaptionLines`.
- Memperbaiki teks UI yang tidak konsisten.
- Menambah model Higgsfield dari dokumentasi + update katalog.
- Menambah bahasa di `LANGUAGES` (termasuk contoh suara bila ada).
- Menambah dokumentasi troubleshooting.
- Menambah screenshot ke dokumentasi.

Setiap issue pemula harus punya: tujuan, file yang disentuh, cara menguji, dan acceptance criteria.

---

## 5. Code of conduct (ringkas)

- Hormati semua orang; kritik ide, bukan orang.
- Jangan mengirim spam, konten ilegal, atau kunci API orang lain.
- Jangan melakukan impersonasi suara/tokoh tanpa izin.
- Laporkan pelanggaran ke maintainer secara privat.
- Maintainer boleh memblokir kontributor yang melanggar.

Untuk versi lengkap, gunakan Contributor Covenant dan sesuaikan.

---

## 6. Kebijakan keamanan

- **Jangan** membuka issue publik untuk kerentanan (bocor kunci, RCE, path traversal).
- Hubungi maintainer secara privat (email/kanal yang tercantum di README).
- Sertakan langkah reproduksi, versi, dan dampak.
- Target respons awal: 3 hari kerja; perbaikan sesuai tingkat keparahan.
- Jangan menguji dengan data/kunci pengguna nyata.

---

## 7. Komunikasi & keputusan

| Kebutuhan | Saluran |
|---|---|
| Bug | Issue dengan template |
| Fitur | Issue diskusi + label `proposal` |
| Perubahan besar | RFC singkat di issue + ADR di PRD |
| Keamanan | Privat ke maintainer |
| Rilis | `CHANGELOG.md` + catatan rilis |

---

## 8. Definition of contributor

Seorang kontributor diakui setelah:

- Minimal satu PR yang di-merge, atau
- Minimal satu issue bug yang valid dengan reproduksi jelas, atau
- Kontribusi dokumentasi/terjemahan yang signifikan.

Kontributor berulang bisa diundang menjadi reviewer di area tertentu.

---

## 9. Hal yang tidak diterima

- Menambahkan ketergantungan berbayar yang wajib untuk alur inti tanpa keputusan produk.
- Menambahkan telemetry default.
- Menghapus atribusi lisensi.
- Mengirim kunci API, database pengguna, atau aset berhak cipta.
- Membuat fitur yang melanggar ToS penyedia AI.
- Menambahkan voice cloning tanpa persetujuan.
