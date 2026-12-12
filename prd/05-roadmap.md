# 05 — Roadmap & backlog

Roadmap ini adalah rencana, bukan janji. Urutan bisa berubah lewat keputusan di
[07-risiko-dan-keputusan.md](07-risiko-dan-keputusan.md). Setiap item punya ID `BL-xxx`; requirement resminya
ada di [02-ruang-lingkup.md](02-ruang-lingkup.md).

---

## 1. Prinsip prioritas

1. **Jangan kehilangan pekerjaan pengguna.** Data, undo, backup, dan pemulihan lebih dulu daripada fitur baru.
2. **Alur inti harus selalu bisa diekspor.** Perbaikan yang memutus ekspor adalah P0.
3. **Transparansi biaya.** Setiap generate harus punya estimasi sebelum biaya keluar.
4. **Buka akses.** Setelah fondasi, prioritaskan agar aplikasi bisa dipakai tanpa API berbayar.
5. **Perluas platform setelah stabil.** macOS/Linux menyusul setelah keandalan Windows terbukti.

---

## 2. Sekarang / berikutnya / nanti

| Horizon | Fokus |
|---|---|
| **Sekarang (M0–M1)** | Fondasi repo, lisensi, CI, undo/redo, perlindungan caption, backup proyek, diagnostics |
| **Berikutnya (M2–M3)** | Abstraksi penyedia, gambar/TTS lokal, mode tanpa kunci, TTS per adegan, impor media |
| **Nanti (M4–M5)** | macOS/Linux, auto-update, i18n, YouTube upload |

---

## 3. Milestone

### M0 — Fondasi repo & kepercayaan

**Tujuan:** proyek layak disebut open source dan bisa menerima kontribusi eksternal.

**Scope:**

- Inisialisasi repo Git + hosting (GitHub/GitLab) bila belum ada. **Selesai:** `github.com/ardan182/video-motion`
  (publik, tanpa LICENSE). Binary whisper.cpp tidak di-commit; `npm run fetch:whisper` mengunduhnya.
- `LICENSE` (keputusan di dokumen 08), `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`.
- Issue template (bug, fitur) dan PR template dengan checklist PRD.
- CI: `npm ci`, `npm run typecheck`, `npm run build`.
- Vitest untuk `src/shared/` (caption, timeline, motion, overlays, script).
- ESLint + Prettier (atau Biome) dengan aturan minimal; jangan memblokir kontribusi karena format.
- Sinkronisasi angka dokumen (gaya visual, font, model) dengan kode.
- Release checklist dan template changelog.

**Exit criteria:**

- [ ] Repo bisa di-clone, di-install, di-typecheck, dan di-build oleh orang luar.
- [ ] `npm run fetch:whisper` berhasil di mesin bersih (binary tidak ada di repo).
- [ ] CI hijau untuk PR pertama dari kontributor eksternal.
- [ ] Ada minimal 10 unit test untuk modul bersama.
- [ ] Ada file lisensi dan panduan kontribusi yang jelas.
- [ ] Tidak ada rahasia/kunci di repo.

### M1 — Keandalan & editor

**Tujuan:** pengguna tidak kehilangan pekerjaan dan bisa memperbaiki kesalahan.

**Scope:** FR-09 (lindungi caption manual), FR-11 (undo/redo), FR-13 (antrean ekspor), FR-14 (backup/arsip/
pembersih aset), NFR-03, NFR-10.

**Exit criteria:**

- [ ] Undo/redo bekerja untuk aksi editor utama, termasuk split dan edit caption.
- [ ] Sinkron Whisper tidak menimpa caption yang diedit manual tanpa konfirmasi.
- [ ] Proyek bisa diekspor/impor sebagai arsip dan dipulihkan di komputer lain.
- [ ] Ada backup database otomatis dan tombol "pulihkan".
- [ ] Diagnostics bundle bisa dibuat tanpa menyertakan kunci API.
- [ ] Ekspor bisa diantrekan dan hasilnya diverifikasi otomatis (durasi video = audio).

### M2 — Bebas kunci berbayar

**Tujuan:** aplikasi bisa dicoba dan dipakai tanpa kunci API berbayar.

**Scope:** FR-16 (abstraksi penyedia), FR-21 spike browser bridge (Flow), FR-17 (mode tanpa kunci), FR-08 (TTS lokal), FR-15 (budget guard),
NFR-08.

**Exit criteria:**

- [ ] Ada minimal satu penyedia gambar lokal (ComfyUI/SDXL) yang bisa dipilih.
- [ ] Ada minimal satu TTS lokal yang bisa dipilih.
- [ ] Proyek demo/offline bisa membuat video lengkap tanpa kunci.
- [ ] Estimasi dan budget guard berjalan untuk semua penyedia.
- [ ] Tidak ada cabang kode khusus Higgsfield di renderer.

### M3 — Alur kreator

**Tujuan:** kreator rutin bisa memakai aset sendiri dan mengontrol suara per adegan.

**Scope:** FR-08 (per adegan/multi-suara), FR-12 (impor media), FR-09 (SRT impor/ekspor), FR-21 browser bridge penuh (Gemini Canvas, Nexa, Muse), template intro/outro,
brand kit, thumbnail & metadata, pronunciation dictionary.

**Exit criteria:**

- [ ] Pengguna bisa memakai foto/video/audio sendiri sebagai media klip.
- [ ] Narasi bisa satu take atau per adegan; multi-suara bekerja.
- [ ] SRT bisa diimpor/diekspor dan tetap sinkron.
- [ ] Ada template proyek (gaya, caption, musik, overlay) yang bisa dipakai ulang.
- [ ] Thumbnail dan metadata (judul/deskripsi/tag) bisa dibuat dari naskah.

### M4 — Lintas platform

**Tujuan:** aplikasi bisa dipasang dan diperbarui di lebih dari satu OS.

**Scope:** FR-18, FR-19, NFR-05, NFR-07.

**Exit criteria:**

- [ ] Whisper berjalan di macOS (biner sesuai platform) atau fitur disembunyikan dengan jelas.
- [ ] Installer macOS dibuat dan diuji.
- [ ] Linux AppImage dibuat dan diuji.
- [ ] Auto-update aman (signature, rollback).
- [ ] UI bahasa Inggris tersedia; navigasi keyboard dan kontras diuji.
- [ ] Mode portable (tanpa installer) tersedia.

### M5 — Publikasi

**Tujuan:** video bisa diunggah ke YouTube tanpa keluar aplikasi.

**Scope:** FR-20.

**Exit criteria:**

- [ ] OAuth YouTube berjalan dan token disimpan aman.
- [ ] Unggah video + thumbnail + metadata.
- [ ] Jadwal publikasi dan status unggahan terlihat.
- [ ] Analytics sederhana (opsional, opt-in).
- [ ] A/B thumbnail (opsional).

---

## 4. Backlog

| ID | Item | FR | Prioritas | Milestone | Catatan |
|---|---|---|---|---|---|
| BL-001 | Repo publik + LICENSE + CONTRIBUTING | — | P0 | M0 | Repo publik sudah ada (`ardan182/video-motion`); LICENSE & CONTRIBUTING belum |
| BL-002 | CI typecheck + build | NFR-06 | P0 | M0 | GitHub Actions |
| BL-003 | Vitest untuk `shared/` | NFR-06 | P0 | M0 | Mulai dari caption & timeline |
| BL-004 | ESLint/Prettier minimal | NFR-06 | P1 | M0 | Jangan reformat seluruh repo sekaligus |
| BL-005 | Sinkronisasi angka dokumen | — | P1 | M0 | 16 gaya, 15 font, 48 model |
| BL-006 | Template issue/PR + checklist PRD | — | P1 | M0 | PRD wajib diperbarui |
| BL-007 | Undo/redo editor | FR-11 | P1 | M1 | Riwayat snapshot renderer + IPC aksi main |
| BL-008 | Lindungi caption manual saat sinkron | FR-09 | P0 | M1 | Lewati `meta.editedWords` atau konfirmasi |
| BL-009 | Backup DB otomatis + pulihkan | FR-14 | P1 | M1 | Sebelum migrasi & saat tutup |
| BL-010 | Arsip proyek (ekspor/impor) | FR-14 | P1 | M1 | ZIP berisi DB proyek + aset |
| BL-011 | Pembersih aset lama | FR-14 | P1 | M1 | Tampilkan ukuran, konfirmasi |
| BL-012 | Diagnostics bundle | NFR-10 | P1 | M1 | Tanpa kunci API |
| BL-013 | Antrean ekspor + verifikasi | FR-13 | P1 | M1 | Cek durasi video/audio otomatis |
| BL-014 | Cek ruang disk sebelum render | NFR-09 | P1 | M1 | Pesan yang bisa ditindaklanjuti |
| BL-015 | Abstraksi penyedia gambar/video | FR-16 | P1 | M2 | Registry + capability |
| BL-016 | Penyedia gambar lokal (ComfyUI/SDXL) | FR-16, FR-17 | P1 | M2 | Mulai dari ComfyUI HTTP |
| BL-017 | TTS lokal (Piper) | FR-08, FR-17 | P1 | M2 | Kualitas boleh lebih rendah |
| BL-018 | Mode demo/offline | FR-17 | P2 | M2 | Aset contoh + tanpa kunci |
| BL-019 | Budget guard | FR-15, NFR-08 | P1 | M2 | Batas per proyek/hari |
| BL-020 | TTS per adegan | FR-08 | P1 | M3 | Mode B; simpan di proyek |
| BL-021 | Multi-suara per klip | FR-08 | P2 | M3 | Narator + karakter |
| BL-022 | Impor foto/video/audio sendiri | FR-12 | P1 | M3 | Copy ke folder proyek |
| BL-023 | SRT impor/ekspor | FR-09 | P1 | M3 | Jaga sinkron dengan suara |
| BL-024 | Template intro/outro & brand kit | — | P2 | M3 | Watermark, caption, musik |
| BL-025 | Thumbnail & metadata dari naskah | — | P2 | M3 | Judul, deskripsi, tag, bab |
| BL-026 | Kamus pengucapan | FR-08 | P2 | M3 | Ganti ejaan untuk TTS |
| BL-027 | Whisper macOS/Linux | FR-18 | P1 | M4 | Biner per platform |
| BL-028 | Installer macOS + notarization | FR-18 | P1 | M4 | Butuh sertifikat |
| BL-029 | Linux AppImage | FR-18 | P2 | M4 | Uji di distro utama |
| BL-030 | Auto-update | FR-18 | P1 | M4 | Signature + rollback |
| BL-031 | i18n ID/EN | FR-19 | P2 | M4 | Jangan hardcode teks baru |
| BL-032 | Aksesibilitas & keyboard | NFR-07 | P2 | M4 | Fokus, kontras, ARIA |
| BL-033 | YouTube OAuth + upload | FR-20 | P3 | M5 | Simpan token aman |
| BL-034 | Jadwal & status unggahan | FR-20 | P3 | M5 | Antrean |
| BL-035 | Analytics opt-in | — | P3 | M5 | Jangan default |
| BL-036 | Spike browser bridge Flow: 1 klip end-to-end (buka tab, isi prompt, unggah lembar karakter, Generate, unduh) | FR-21 | P2 | M2 | Extension + kode baru milik Bang Story; ukur waktu & kegagalan DOM |
| BL-037 | Browser bridge penuh: Gemini Canvas (gambar/naskah), Nexa (video/narasi), Muse (video) | FR-21 | P2 | M3 | Opt-in per penyedia; token sesi lokal; peringatan risiko akun/ToS |

---

## 5. Definisi selesai (Definition of Done)

Sebuah item selesai kalau **semua** poin berikut terpenuhi:

- [ ] Acceptance criteria di PRD terpenuhi.
- [ ] `npm run typecheck` dan `npm run build` hijau.
- [ ] Unit test ditambahkan untuk logika di `src/shared/` (bila ada).
- [ ] Perubahan UI diuji dengan dev harness + screenshot/console.
- [ ] Perubahan ekspor diuji dengan ekspor demo + ffmpeg.
- [ ] Tidak ada kunci API di log, error, atau file.
- [ ] PRD diperbarui (status, roadmap, changelog, keputusan).
- [ ] `CHANGELOG.md` diperbarui untuk perubahan yang terlihat pengguna.
- [ ] Dokumentasi `docs/` diperbarui bila cara kerja berubah.
- [ ] Tidak ada regresi pada bug yang sudah diperbaiki.

---

## 6. Checklist rilis

1. Tentukan versi (semver): mayor untuk perubahan merusak, minor untuk fitur, patch untuk perbaikan.
2. `npm version <versi> --no-git-tag-version`.
3. Perbarui `CHANGELOG.md`.
4. Perbarui PRD (status requirement & changelog).
5. `npm run typecheck` dan `npm run build`.
6. Uji proyek demo: `seed` → `speech` → `export`.
7. Periksa durasi video/audio dan cuplikan frame.
8. `npm run dist` (Windows) atau target platform terkait.
9. Uji installer di folder data bersih.
10. Publikasikan + tandai milestone.
