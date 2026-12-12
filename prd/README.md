# PRD Bang Story

> **PRD ini adalah sumber kebenaran untuk _apa_ yang dibangun, untuk _siapa_, dan _kenapa_.**
> Cara membangunnya (arsitektur, prompt, FFmpeg, UI) ada di [`../docs/`](../docs/README.md).

| Item | Nilai |
|---|---|
| Versi PRD | 1.0 |
| Status | Aktif — v1.0 sudah rilis, v1.1 sedang direncanakan |
| Pemilik produk | Pemilik proyek Bang Story |
| Terakhir diperbarui | 12 Desember 2026 |
| Milestone aktif | **M0 — Fondasi repo & kepercayaan** (lihat [05-roadmap.md](05-roadmap.md)) |
| Versi aplikasi saat ini | 1.0.0 |
| Lisensi yang disarankan | Apache-2.0 untuk kode aplikasi (lihat [08-kontribusi-dan-lisensi.md](08-kontribusi-dan-lisensi.md)) |

---

## 1. Kontrak wajib: baca dulu sebelum melanjutkan

Setiap manusia **dan** AI agent yang melanjutkan proyek ini wajib mengikuti urutan ini:

1. Baca file ini sampai selesai.
2. Baca [01-produk.md](01-produk.md) dan [02-ruang-lingkup.md](02-ruang-lingkup.md).
3. Baca bab PRD yang terkait tugas (lihat peta di bawah).
4. Baca dokumen `docs/` yang relevan untuk cara implementasinya.
5. Setelah selesai, **perbarui PRD di PR yang sama**: status requirement, roadmap, keputusan, atau changelog.

Pekerjaan yang mengubah perilaku aplikasi **dianggap belum selesai** kalau PRD tidak diperbarui.

### Ritual 5 menit sebelum menulis kode

```text
[ ] Saya tahu requirement ID yang saya kerjakan (FR-xx / NFR-xx / BL-xxx).
[ ] Saya tahu milestone aktif dan apakah tugas ini masuk scope milestone itu.
[ ] Saya sudah baca docs/ yang mengatur bagian yang akan saya ubah.
[ ] Saya tahu cara menguji perubahan ini (typecheck, build, dev harness, ekspor).
[ ] Saya tahu bagian PRD mana yang harus diperbarui setelah selesai.
```

### Peta baca berdasarkan tugas

| Tugas | Wajib dibaca |
|---|---|
| Menentukan fitur / prioritas | [01-produk.md](01-produk.md), [02-ruang-lingkup.md](02-ruang-lingkup.md), [05-roadmap.md](05-roadmap.md) |
| Mengubah alur pengguna / UI | [03-alur-pengguna.md](03-alur-pengguna.md), [docs/konvensi.md](../docs/konvensi.md), [docs/editor-dan-ekspor.md](../docs/editor-dan-ekspor.md) |
| Menambah penyedia AI / model | [04-teknis.md](04-teknis.md), [docs/layanan-ai.md](../docs/layanan-ai.md) |
| Mengubah database / tipe klip | [04-teknis.md](04-teknis.md), [docs/data-model.md](../docs/data-model.md) |
| Mengubah ekspor / caption / narasi | [03-alur-pengguna.md](03-alur-pengguna.md), [docs/keputusan-teknis.md](../docs/keputusan-teknis.md), [docs/editor-dan-ekspor.md](../docs/editor-dan-ekspor.md) |
| Menyiapkan rilis | [05-roadmap.md](05-roadmap.md), [06-kualitas.md](06-kualitas.md), [docs/pengembangan.md](../docs/pengembangan.md) |
| Menerima kontribusi | [08-kontribusi-dan-lisensi.md](08-kontribusi-dan-lisensi.md), [docs/konvensi.md](../docs/konvensi.md) |

---

## 2. Aturan penulisan PRD

1. **ID requirement tidak pernah dipakai ulang.** Kalau sebuah requirement dibatalkan, tandai `cut`, jangan hapus
   lalu pakai ID-nya untuk hal lain.
2. **Status hanya boleh salah satu:** `planned`, `in-progress`, `done`, `cut`.
3. **Perubahan scope harus tercatat.** Tambahkan keputusan di [07-risiko-dan-keputusan.md](07-risiko-dan-keputusan.md)
   sebelum atau bersamaan dengan perubahan requirement.
4. **Jangan menyalin detail implementasi.** PRD menjelaskan _apa/kenapa_; tunjukkan ke `docs/` untuk _bagaimana_.
5. **Angka kapabilitas harus dicek ke kode.** Contoh: jumlah gaya visual, model Higgsfield, font caption, dan
   bahasa. Jangan menyalin angka dari dokumen lama tanpa memeriksa `src/shared/`.
6. **Setiap PR yang mengubah perilaku wajib menyentuh PRD.** Minimal changelog di file ini; idealnya status
   requirement dan roadmap.
7. **Tulis dalam Bahasa Indonesia** dengan istilah teknis Inggris. Kode dan komentar tetap berbahasa Inggris.

---

## 3. Ringkasan produk

**Bang Story** adalah aplikasi desktop (Electron + React + TypeScript) yang mengubah ide cerita menjadi video
YouTube siap ekspor. Satu alur:

```text
Ide cerita → Naskah (LLM) → Rencana visual → Gambar / video AI → Suara narator → Caption Whisper
           → Editor timeline (gerak kamera, transisi, musik, overlay) → MP4 (FFmpeg)
```

**Diferensiasi:**

- Satu pipeline dan satu database lokal; tidak ada backend cloud.
- BYOK — kunci API milik pengguna, tanpa markup biaya AI.
- Pratinjau editor identik dengan hasil ekspor karena aturan visual ditulis sekali di `src/shared/`.
- Data dan aset tetap di komputer pengguna.
- Open source, gratis, dan boleh dikembangkan serta dijual komersial.

---

## 4. Status saat ini (v1.0.0)

| Area | Status |
|---|---|
| Empat langkah produksi (Ide → Naskah → Storyboard → Editor) | Selesai |
| 16 gaya visual (2D, 3D, realistis) | Selesai |
| 48 model Higgsfield (14 gambar, 34 video) | Selesai |
| LLM: Gemini, OpenRouter, Groq, endpoint custom | Selesai |
| TTS: Gemini TTS, ElevenLabs | Selesai |
| Narasi satu take lalu dipotong per adegan | Selesai |
| Caption Whisper lokal (Windows) | Selesai; macOS/Linux belum |
| Editor timeline lengkap | Selesai; undo/redo belum |
| Ekspor MP4 720p/1080p/4K, 30/60 fps, SRT opsional | Selesai |
| Manajemen aset, backup proyek, auto-update | Belum |
| Repo publik + installer binary Whisper | Repo: `github.com/ardan182/video-motion`; binary Whisper diunduh lewat `npm run fetch:whisper` |
| CI, unit test, LICENSE, CONTRIBUTING | Belum |

Detail requirement dan prioritas ada di [02-ruang-lingkup.md](02-ruang-lingkup.md).

---

## 5. Indeks dokumen

| Dokumen | Isi |
|---|---|
| [01-produk.md](01-produk.md) | Visi, masalah, persona, prinsip, metrik keberhasilan |
| [02-ruang-lingkup.md](02-ruang-lingkup.md) | Requirement fungsional/non-fungsional, MVP, non-goals, prioritas |
| [03-alur-pengguna.md](03-alur-pengguna.md) | Perjalanan pengguna per langkah, acceptance criteria, edge case |
| [04-teknis.md](04-teknis.md) | Arsitektur, data, keamanan, performa, rencana abstraksi penyedia |
| [05-roadmap.md](05-roadmap.md) | Milestone M0–M5, backlog ber-ID, definisi selesai, rilis |
| [06-kualitas.md](06-kualitas.md) | Strategi uji, CI, dev harness, verifikasi ekspor, observability |
| [07-risiko-dan-keputusan.md](07-risiko-dan-keputusan.md) | Risk register, asumsi, pertanyaan terbuka, decision log |
| [08-kontribusi-dan-lisensi.md](08-kontribusi-dan-lisensi.md) | Lisensi, governance, alur kontribusi, code of conduct |

Dokumentasi cara membangun tetap di [`../docs/`](../docs/README.md). Riwayat versi aplikasi di
[`../CHANGELOG.md`](../CHANGELOG.md).

---

## 6. Prompt siap pakai untuk AI agent

Salin ke sesi baru:

```text
Sebelum mengerjakan apa pun, baca prd/README.md, prd/01-produk.md, prd/02-ruang-lingkup.md,
dan bab PRD yang terkait tugas ini. Lalu baca docs/ yang relevan. Sebutkan requirement ID
dan milestone yang kamu kerjakan. Setelah selesai, perbarui PRD (status requirement,
changelog di prd/README.md, dan keputusan bila ada) di PR yang sama, lalu jalankan
npm run typecheck dan npm run build.
```

---

## 7. Changelog PRD

| Tanggal | Versi | Perubahan |
|---|---|---|
| 2026-12-13 | 1.2 | Menambahkan FR-21 browser bridge: extension Chrome lokal membuka Google Flow, Nexa, Muse, dan Gemini Canvas share (pola kerja sama seperti PLANET STORY, implementasi baru milik Bang Story). Backlog BL-036 (spike Flow) & BL-037 (penuh), risiko R-16, pertanyaan Q-11. |
| 2026-12-12 | 1.1 | Repo publik dibuat di `github.com/ardan182/video-motion`. Binary whisper.cpp dikeluarkan dari repo (`npm run fetch:whisper`), lisensi ditunda (Q-01), BL-001 jadi sebagian. |
| 2026-12-12 | 1.0 | PRD pertama: analisa kode v1.0.0, requirement FR-01–FR-20, NFR-01–NFR-10, roadmap M0–M5, risk register, aturan kontribusi & lisensi. |
