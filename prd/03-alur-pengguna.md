# 03 — Alur pengguna & acceptance criteria

Dokumen ini menjelaskan perjalanan pengguna dari membuka aplikasi sampai punya file MP4, beserta kriteria
selesai tiap langkah. Aturan visual/UI mengikuti [`../docs/konvensi.md`](../docs/konvensi.md).

---

## 1. Peta perjalanan

```text
Buka aplikasi
   │
   ├─ Pengaturan: kunci API, model default, Whisper, folder ekspor
   │
   ▼
Home ── tulis ide + durasi + bahasa + format + gaya + suara ──► Proyek baru
   │
   ▼
1. Ide ──► 2. Naskah ──► 3. Storyboard ──► 4. Editor ──► Ekspor MP4
             (edit)        (gambar/video/       (timeline,
                            suara/caption)       caption, musik)
   │
   └─ Proyek tersimpan otomatis; bisa ditutup dan dilanjutkan kapan saja
```

---

## 2. Onboarding & Pengaturan

**Tujuan:** pengguna tahu apa yang harus disiapkan sebelum membuat video.

**Isi minimum:**

- Kunci Higgsfield (wajib untuk gambar/video).
- Kunci penyusun cerita: Gemini, OpenRouter, Groq, atau endpoint custom.
- Kunci suara: Gemini TTS atau ElevenLabs (cukup salah satu).
- Model default untuk proyek baru.
- Pengaturan caption akurat (unduh model Whisper, Windows).
- Folder ekspor.

**Acceptance:**

- [ ] Home menampilkan peringatan yang menyebutkan kunci/model apa yang belum siap dan bagian apa yang terblokir.
- [ ] Pilihan TTS tanpa kunci valid dinonaktifkan dengan alasan yang jelas.
- [ ] Kunci bisa dites, ditampilkan sementara, diganti, dan dihapus.
- [ ] Kunci tidak pernah muncul di log, pesan error, atau file teks.
- [ ] Model yang sudah tidak ada di katalog jatuh ke default tanpa crash.

---

## 3. Langkah 1 — Ide

**Tujuan:** mengubah ide menjadi proyek dengan pengaturan yang tepat.

**Aksi pengguna:**

- Menulis sinopsis/ide.
- Memilih durasi (30 dtk, 1, 3, 5, 10 mnt), bahasa (7 pilihan), format (16:9/9:16).
- Memilih gaya visual (grid thumbnail 1:1, 16 gaya).
- Memilih suara narator dan model gambar/video.
- Menekan **Mulai**.

**Perilaku sistem:**

- Membuat proyek + klip kosong? Tidak — proyek dibuat, naskah dibuat di langkah berikutnya.
- Menyimpan pengaturan sebagai default untuk proyek baru (model, TTS, bahasa).
- Menampilkan estimasi adegan dari durasi (± satu adegan per 5,5 dtk, minimal 3, maksimal 120).

**Acceptance:**

- [ ] Proyek muncul di Home dan bisa dibuka lagi setelah aplikasi ditutup.
- [ ] Ide kosong tidak bisa memulai naskah; pesan menjelaskan bahwa sinopsis harus diisi.
- [ ] Format 9:16 menghasilkan pratinjau dan ekspor vertikal.
- [ ] Pengaturan proyek bisa diubah di langkah Ide tanpa kehilangan naskah/aset.

**Empty state:** "Belum ada proyek. Tulis ide di atas lalu klik Mulai."

---

## 4. Langkah 2 — Naskah

**Tujuan:** menyetujui alur cerita sebelum mengeluarkan biaya gambar.

**Aksi pengguna:**

- Membaca judul, daftar adegan, alur tiap adegan, dan narasi (VO).
- Mengedit teks, menambah, menghapus, mengurutkan ulang adegan.
- Menambahkan tag ekspresi suara (`<short pause>`, `<long pause>`, `<chuckles>`, `<sigh>`, `<gasp>`,
  `<whispers>`).
- Meminta AI menyusun visual dari naskah final (`missing` atau `all`).

**Perilaku sistem:**

- LLM menulis `{ title, scenes: [{ title, story, narration }] }` sesuai bahasa dan durasi.
- Durasi klip diperkirakan dari jumlah kata (sekitar 2,6 kata/detik; tag tidak dihitung).
- Setelah naskah berubah, hanya adegan yang berubah yang perlu visual baru (`needsVisual`).
- Pemeran lama tidak ditimpa; pemeran baru ditambahkan berdasarkan nama.

**Acceptance:**

- [ ] Naskah bisa diedit dan tersimpan otomatis.
- [ ] Urutan adegan bisa diubah dan ikut memengaruhi timeline.
- [ ] Regenerasi visual `missing` tidak menghapus prompt yang tidak berubah.
- [ ] Naskah kosong atau gagal dari LLM menampilkan pesan yang bisa ditindaklanjuti.
- [ ] Jumlah adegan masuk akal untuk durasi target.

**Empty state:** "Naskah belum dibuat. Tulis ide dulu, lalu minta AI menyusun naskah."

---

## 5. Langkah 3 — Storyboard

**Tujuan:** menghasilkan aset per adegan: gambar, video AI (opsional), suara, dan caption.

**Aksi pengguna:**

- Membaca prompt visual per adegan; mengedit `Setting`, `Action`, `Wardrobe`, `Framing`, `Avoid`.
- Mengatur pemeran dan lembar karakter.
- Membuat gambar per klip atau semua klip yang belum punya gambar.
- Membuat video AI per klip (dari gambar).
- Membuat narasi (satu take, atau nanti per adegan).
- Menyinkronkan caption dengan Whisper.
- Mengganti aset aktif dari riwayat versi.

**Perilaku sistem:**

- Job berjalan di antrean (Higgsfield 3 paralel, TTS 2, Whisper 1) dan mengirim progres.
- Hasil diunduh ke folder proyek, dicatat di `assets`, lalu klip diperbarui lewat `patchClip`.
- Video AI meminta durasi terpendek yang menutup klip; kalau kurang, frame akhir ditahan.
- Audio video AI selalu dimatikan; prompt video berakhir `NO_MUSIC`.
- Narasi satu take dipotong di jeda antar kata/adegan.

**Acceptance:**

- [ ] Setiap klip punya status jelas: belum ada, sedang dibuat, selesai, gagal.
- [ ] Job bisa dibatalkan; hasil setengah jadi tidak dianggap aset aktif.
- [ ] Biaya/estimasi terlihat sebelum generate.
- [ ] Gagal satu klip tidak menggagalkan klip lain.
- [ ] Setelah aplikasi ditutup, job Higgsfield yang sudah terkirim bisa dilanjutkan; job lain ditandai gagal.
- [ ] Narasi yang naskahnya berubah ditandai basi dan bisa direkam ulang.
- [ ] Caption yang diedit manual tidak tertimpa saat sinkron berikutnya.

**Empty state:** "Belum ada gambar. Buat gambar dulu sebelum membuat video."

---

## 6. Langkah 4 — Editor

**Tujuan:** merapikan video final dan memastikan hasilnya sesuai keinginan.

**Aksi pengguna:**

- Memutar pratinjau, menggeser playhead, zoom timeline.
- Menarik tepi klip untuk memanjangkan/memendekkan; tepi kiri video memotong awal video.
- Menyeret suara, caption, musik, dan overlay.
- Memotong klip di playhead (`S` atau `Ctrl+B`).
- Menghapus item terpilih (`Delete`).
- Mengatur transisi di sambungan klip (tombol bulat).
- Mengatur gerak kamera, kekuatan, dan volume per klip.
- Mengatur gaya/posisi/ukuran/font/warna caption; mengedit teks caption.
- Menambah logo/watermark/teks overlay dan menggesernya di pratinjau.
- Memilih musik, volume, ducking, dan potongannya.
- Menyimpan otomatis / `Ctrl+S`.

**Perilaku sistem:**

- Pratinjau memakai aturan yang sama dengan ekspor (`motion`, `captions`, `timeline`, `overlays`).
- Tiga frame klip (sebelum, sekarang, sesudah) selalu terpasang untuk mencegah kilasan di sambungan.
- Audition memutar ulang gerak/transisi tanpa menggeser playhead.
- Perubahan disimpan sebagai snapshot 1,2 dtk setelah perubahan terakhir.

**Acceptance:**

- [ ] Pratinjau dan hasil ekspor menunjukkan gerak, transisi, caption, dan potongan suara yang sama.
- [ ] Split membelah gambar/video, suara, dan naskah di jeda antar kata terdekat.
- [ ] Menghapus klip meminta konfirmasi; menghapus overlay/caption/suara musik jelas dan bisa dibatalkan
      (setelah FR-11 selesai).
- [ ] Timeline tetap rapi di jendela minimal 1180×720.
- [ ] Shortcut tidak aktif saat pengguna sedang mengetik di input/textarea.
- [ ] Semua aksi yang memengaruhi aset memanggil `flush()` sebelum IPC.

**Empty state:** "Tambahkan gambar atau suara dulu di Storyboard."

---

## 7. Ekspor

**Tujuan:** menghasilkan file MP4 (dan opsional SRT) yang siap diunggah.

**Aksi pengguna:**

- Membuka dialog Ekspor.
- Memilih nama file, resolusi (720p/1080p/4K), fps (30/60).
- Menyalakan/mematikan caption bakar, SRT, normalisasi audio, ducking musik.
- Memilih folder.
- Memulai, membatalkan, atau mengekspor lagi.

**Perilaku sistem:**

- Menolak ekspor kalau ada klip tanpa gambar (kecuali video AI aktif).
- Memberi peringatan kalau ada klip tanpa suara (tetap boleh ekspor).
- Merender per klip, menggabungkan dengan `xfade`, menambahkan caption/overlay lewat libass, mencampur audio.
- Menulis `graph.txt` untuk debugging.
- Memberi akhiran `-2`, `-3` kalau nama file sudah ada.

**Acceptance:**

- [ ] Durasi video = jumlah durasi klip; durasi audio = durasi video.
- [ ] Caption di MP4 sama dengan pratinjau.
- [ ] Ekspor bisa dibatalkan dan tidak meninggalkan file setengah jadi.
- [ ] Progres terlihat; dialog boleh ditutup tanpa menghentikan ekspor.
- [ ] File hasil bisa dibuka dari dialog.
- [ ] Ekspor kedua setelah edit memakai data terbaru (bukan snapshot lama).

---

## 8. Edge case lintas langkah

| Situasi | Perilaku yang diharapkan |
|---|---|
| Tidak ada kunci API | Home menampilkan panduan; tombol yang terblokir dinonaktifkan dengan alasan |
| Kunci salah/kedaluwarsa | Pesan jelas dari penyedia, bukan stack trace; pengguna bisa tes ulang |
| Kredit habis | Pesan menyarankan isi ulang; job gagal dengan status jelas |
| Koneksi putus saat generate | Job gagal dengan opsi coba lagi; aset lama tetap aman |
| Aplikasi ditutup saat job berjalan | Job Higgsfield yang sudah terkirim dilanjutkan; job lain ditandai gagal saat dibuka |
| Disk penuh | Ekspor/generate berhenti dengan pesan; tidak merusak database |
| Proyek dihapus | Folder proyek ikut dihapus setelah konfirmasi |
| Nama file ekspor sudah ada | Diberi akhiran angka, tidak menimpa |
| Caption diedit manual lalu sinkron ulang | Edit manual dipertahankan atau pengguna diminta konfirmasi |
| Model Higgsfield hilang dari katalog | Proyek kembali ke model default tanpa crash |
| Pengguna mengganti bahasa setelah naskah ada | Naskah lama tidak diterjemahkan otomatis; pengguna diberi tahu |

---

## 9. Pintasan keyboard

| Tombol | Aksi | Konteks |
|---|---|---|
| `Space` | Putar/jeda | Editor (bukan saat mengetik) |
| `S` | Potong klip di playhead | Editor |
| `Ctrl+B` / `Cmd+B` | Potong klip di playhead | Editor |
| `Delete` / `Backspace` | Hapus item terpilih | Editor |
| `Ctrl+S` / `Cmd+S` | Simpan sekarang | Halaman proyek |
| `Esc` | Tutup dialog/popover | Global |
| `Enter` | Aktifkan item timeline yang fokus | Timeline |

Pintasan baru harus ditambahkan di sini dan di UI yang relevan.

---

## 10. Peta layar

| Layar | File utama | Isi |
|---|---|---|
| Home | `pages/Home.tsx` | Form ide, daftar proyek, filter, pencarian |
| Pengaturan | `pages/Settings.tsx` | Kunci API, model, TTS, Whisper, folder ekspor |
| Tentang | `pages/AboutSection.tsx` | Versi, tautan, video tutorial |
| Ide | `pages/project/IdeaStep.tsx` | Pengaturan proyek + model |
| Naskah | `pages/project/ScriptStep.tsx` | Editor adegan + narasi |
| Storyboard | `pages/project/StoryboardStep.tsx` | Kartu adegan, aset, job |
| Editor | `pages/project/EditorStep.tsx` | Player, Timeline, Inspector |
| Ekspor | `pages/project/ExportDialog.tsx` | Opsi dan progres ekspor |

---

## 11. Acceptance criteria rilis

Sebuah rilis dianggap layak kalau:

- [ ] Alur penuh berhasil dengan proyek demo (`seed` → `export`) tanpa error.
- [ ] Ekspor demo lolos pemeriksaan durasi video/audio dan cuplikan frame.
- [ ] Tidak ada kunci API di log atau file hasil uji.
- [ ] `npm run typecheck` dan `npm run build` hijau.
- [ ] Perubahan perilaku sudah tercatat di PRD dan `CHANGELOG.md`.
- [ ] Tidak ada regresi pada bug yang sudah diperbaiki (lihat `docs/keputusan-teknis.md`).
