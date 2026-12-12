# 07 — Risiko & keputusan

Dokumen ini mencatat hal yang bisa menggagalkan produk, asumsi yang dipakai, pertanyaan yang belum terjawab, dan
keputusan penting beserta alasannya. Tambahkan entri baru di akhir; jangan menghapus riwayat.

---

## 1. Risk register

| ID | Risiko | Dampak | Kemungkinan | Mitigasi | Pemilik |
|---|---|---|---|---|---|
| R-01 | API Higgsfield berubah/berhenti | Alur gambar/video putus | Sedang | Lapisan penyedia (FR-16), katalog berversi, contract test | Teknis |
| R-02 | Harga/kredit AI naik | Pengguna berhenti | Tinggi | Estimasi wajib, budget guard, default model murah, mode lokal | Produk |
| R-03 | Lisensi FFmpeg (GPL) & aset pihak ketiga | Masalah hukum saat distribusi | Sedang | Pilih lisensi aplikasi dengan sadar, sertakan lisensi, penawaran source FFmpeg | Produk |
| R-04 | Data pengguna hilang | Kepercayaan hancur | Sedang | Autosave, undo, backup DB, arsip proyek, tulis atomik | Teknis |
| R-05 | Kunci API bocor lewat log/issue | Keamanan & biaya | Rendah | Aturan `secrets.ts`, audit log, diagnostics tanpa kunci | Teknis |
| R-06 | Karakter/latar tidak konsisten | Kualitas video rendah | Tinggi | Lembar karakter, prompt berlabel, `needsVisual`, retry | Produk |
| R-07 | Caption Whisper meleset/halusinasi | Video terlihat buruk | Sedang | Tanpa `--prompt`, DTW, pencocokan kata naskah, edit manual | Teknis |
| R-08 | Preview video bergetar (Windows) | Pengalaman editor buruk | Sedang | Switch Chromium, opasitas 0,999, uji GPU lain; ide render canvas | Teknis |
| R-09 | Model AI baru terus muncul | Katalog cepat basi | Tinggi | Katalog JSON + proses update, issue "model request" | Teknis |
| R-10 | Beban support (BYOK, API error) | Waktu maintainer habis | Tinggi | Diagnostics, pesan error ramah, dokumentasi, auto-update | Produk |
| R-11 | Scope creep | Tidak ada rilis | Tinggi | Milestone + Definition of Done + keputusan tertulis | Produk |
| R-12 | Tidak ada kontributor | Proyek stagnan | Sedang | Good first issues, lisensi jelas, CI, dokumentasi | Komunitas |
| R-13 | Voice cloning / impersonasi | Masalah etika & hukum | Rendah | Larangan impersonasi, persetujuan, ToS | Produk |
| R-14 | Disk penuh saat render/generate | File rusak | Sedang | Cek ruang, tulis atomik, bersihkan tmp | Teknis |
| R-15 | Whisper hanya Windows | Fitur tidak merata | Tinggi | Biner per platform (M4) atau sembunyikan dengan jelas | Teknis |
| R-16 | Automasi UI Flow/Nexa/Muse berubah atau melanggar ketentuan penyedia (FR-21) | Bridge rusak massal; akun pengguna ditandai | Tinggi | Spike dulu (BL-036), opt-in + peringatan, DOM adapter berversi, Higgsfield tetap default | Teknis |

---

## 2. Asumsi

1. Pengguna bersedia menyediakan kunci API sendiri (BYOK) pada v1.x.
2. Windows adalah platform utama untuk 6–12 bulan pertama.
3. Video bercerita 16:9 dan 9:16 adalah kasus utama; format lain tidak diprioritaskan.
4. Satu narator per proyek cukup untuk mayoritas pengguna; multi-suara adalah fitur lanjutan.
5. Pengguna memiliki koneksi internet saat generate AI, tetapi tidak saat editing/ekspor.
6. Model AI pihak ketiga tetap tersedia dan harganya tidak melonjak drastis.
7. Kontributor lebih tertarik pada kebebasan (lisensi permissive) daripada copyleft.

---

## 3. Pertanyaan terbuka

| ID | Pertanyaan | Dampak | Rencana |
|---|---|---|---|
| Q-01 | Lisensi final: Apache-2.0, MIT, atau GPL-3.0? | Distribusi & kontribusi | **Ditunda.** Repo publik dirilis tanpa LICENSE (hak cipta dipertahankan); putuskan sebelum menerima kontribusi luar |
| Q-02 | Nama/brand final: tetap Bang Story? | Identitas & domain | Putuskan sebelum rilis publik |
| Q-03 | Apakah perlu telemetry opt-in? | Prioritas & privasi | Tunda sampai M4 |
| Q-04 | Batas budget default per proyek? | Biaya pengguna | Uji dengan pengguna nyata |
| Q-05 | TTS lokal mana yang jadi default? | Kualitas & ukuran installer | Evaluasi Piper vs alternatif |
| Q-06 | Apakah ekspor bisa berjalan di background tanpa aplikasi terbuka? | Arsitektur | Butuh worker/queue terpisah; tunda |
| Q-07 | Cloud sync proyek? | Privasi vs kenyamanan | Di luar scope sampai ada permintaan kuat |
| Q-08 | Dukungan Linux resmi? | Beban uji | Tentukan setelah macOS stabil |
| Q-09 | Apakah akan ada versi berbayar (hosted/cloud)? | Model bisnis | Jaga kode inti tetap open source |
| Q-10 | Bagaimana kebijakan konten (kekerasan, politik, CSAM)? | Hukum & reputasi | Buat pedoman komunitas di M0 |
| Q-11 | Batas fitur browser bridge (FR-21) antara Bang Story terbuka dan PLANET STORY komersial? | Produk & kerja sama | Sempat disepakati dikembangkan bersama; finalkan batasnya (fitur generik vs nilai jual komersial) sebelum BL-037 |

---

## 4. Decision log

Format: **ID — keputusan — alasan — konsekuensi — status**.

### ADR-001 — Pratinjau dan ekspor memakai aturan yang sama

- **Keputusan:** aturan gerak, transisi, caption, overlay, dan potongan suara ditulis di `src/shared/` dan
  dipakai Player serta exporter.
- **Alasan:** hasil ekspor harus sama dengan yang dilihat pengguna; menghitung ulang di dua sisi menghasilkan bug.
- **Konsekuensi:** perubahan aturan visual harus lewat `shared/`; tidak boleh ada logika duplikat.
- **Status:** diterima.

### ADR-002 — Narasi satu take sebagai default

- **Keputusan:** narasi dibuat utuh untuk banyak adegan lalu dipotong otomatis; mode per adegan ditambahkan
  sebagai opsi.
- **Alasan:** TTS per klip menghasilkan intonasi berbeda dan merusak konsistensi.
- **Konsekuensi:** perlu deteksi jeda/Whisper; mode per adegan harus eksplisit agar tidak mengacak alur.
- **Status:** diterima; FR-08 menambahkan mode per adegan.

### ADR-003 — BYOK, tanpa backend cloud

- **Keputusan:** semua kunci API milik pengguna, disimpan terenkripsi; tidak ada server Bang Story.
- **Alasan:** privasi, biaya, dan keberlanjutan proyek open source.
- **Konsekuensi:** pengguna harus menyiapkan kunci; error penyedia harus ditangani dengan baik.
- **Status:** diterima.

### ADR-004 — SQLite + folder proyek lokal

- **Keputusan:** data di SQLite (`studio.db`), aset di folder proyek dengan path relatif.
- **Alasan:** cepat, portabel, tidak butuh server; proyek bisa disalin utuh.
- **Konsekuensi:** perlu migrasi hati-hati, backup, dan pembersihan aset.
- **Status:** diterima.

### ADR-005 — Whisper lokal, bukan API caption

- **Keputusan:** caption memakai whisper.cpp + model Small yang diunduh terpisah.
- **Alasan:** akurasi waktu per kata tanpa biaya API dan tanpa mengirim audio ke pihak lain.
- **Konsekuensi:** installer lebih besar/unduhan 488 MB; biner per platform; tanpa model, caption memakai
  perkiraan.
- **Status:** diterima.

### ADR-006 — Windows dulu

- **Keputusan:** installer dan Whisper difokuskan ke Windows lebih dulu.
- **Alasan:** mayoritas pengguna dan pemilik proyek memakai Windows; sumber daya terbatas.
- **Konsekuensi:** macOS/Linux menyusul; fitur platform-specific harus jelas.
- **Status:** diterima untuk v1.x.

### ADR-007 — Higgsfield sebagai penyedia pertama

- **Keputusan:** gambar dan video memakai Higgsfield pada v1.0.
- **Alasan:** katalog model luas (48) dan satu API key.
- **Konsekuensi:** ketergantungan tinggi; FR-16 menambahkan abstraksi penyedia.
- **Status:** diterima; akan diperluas.

### ADR-008 — Lisensi permissive untuk kode aplikasi

- **Keputusan yang disarankan:** Apache-2.0 untuk kode aplikasi; komponen pihak ketiga tetap lisensinya
  masing-masing.
- **Alasan:** memungkinkan penggunaan komersial, modifikasi, dan distribusi; ada perlindungan paten.
- **Konsekuensi:** wajib mematuhi GPL FFmpeg yang dibundel; perlu file LICENSE dan NOTICE.
- **Status:** **usulan**, belum diterima. Per 2026-12-12 repo `ardan182/video-motion` dipublikasikan **tanpa**
  LICENSE (`package.json` memakai `"license": "UNLICENSED"`), jadi secara hukum orang lain belum boleh memakai
  atau menjual kode ini. Tambahkan LICENSE sebelum menerima kontribusi eksternal atau mengumumkan rilis.

### ADR-009 — PRD wajib diperbarui

- **Keputusan:** setiap perubahan perilaku harus memperbarui PRD di PR yang sama.
- **Alasan:** mencegah dokumen basi dan keputusan hilang.
- **Konsekuensi:** PR tanpa update PRD ditolak; ada checklist di template PR.
- **Status:** diterima.

### ADR-010 — Tidak ada telemetry default

- **Keputusan:** aplikasi tidak mengirim data penggunaan secara default.
- **Alasan:** privasi adalah diferensiasi.
- **Konsekuensi:** metrik produk dikumpulkan lewat riset pengguna/opt-in, bukan otomatis.
- **Status:** diterima sampai ada keputusan baru (Q-03).

---

## 5. Proses perubahan keputusan

1. Tulis usulan di issue/PR dengan format singkat: masalah, opsi, rekomendasi, dampak.
2. Diskusikan minimal di satu issue; jangan mengubah keputusan besar diam-diam.
3. Tambahkan entri ADR baru di dokumen ini, jangan menimpa yang lama.
4. Perbarui requirement/roadmap terkait.
5. Catat di changelog PRD.

---

## 6. Masalah yang diketahui

Daftar bug dan batasan yang belum selesai ada di
[`../docs/masalah-diketahui.md`](../docs/masalah-diketahui.md). Ringkasan yang paling relevan untuk roadmap:

- Gerak kamera di atas video bergetar di pratinjau Windows.
- Belum ada undo/redo (FR-11).
- Whisper hanya Windows (FR-18).
- Sinkron caption menimpa edit manual (FR-09).
- Riwayat aset setelah split ada di klip asal.
- Caption sulit digeser utuh.
- Sebagian model belum diuji generate sungguhan.
