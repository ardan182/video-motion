# 04 — Teknis

Dokumen ini merangkum arsitektur dan batasan teknis yang relevan untuk keputusan produk. Detail implementasi
tetap di [`../docs/`](../docs/README.md); jangan menduplikasi isinya di sini.

---

## 1. Arsitektur

```text
┌──────────────────────── Renderer (React 19 + Tailwind v4 + Zustand) ────────────────────────┐
│ Home · Pengaturan · Ide · Naskah · Storyboard · Editor · Ekspor                             │
│ Tidak punya akses Node. Semua lewat window.api.                                             │
└───────────────────────────────────────┬─────────────────────────────────────────────────────┘
                                        │ window.api (preload, contextBridge)
┌───────────────────────────────────────▼─────────────────────────────────────────────────────┐
│ Preload: call(channel) → ipcRenderer.invoke; listen(event)                                   │
└───────────────────────────────────────┬─────────────────────────────────────────────────────┘
                                        │ IPC
┌───────────────────────────────────────▼─────────────────────────────────────────────────────┐
│ Main (Node)                                                                                 │
│  ipc.ts · repo.ts · db/ · story.ts · generation.ts · narration.ts · whisper.ts              │
│  exporter.ts · editing.ts · jobs.ts · secrets.ts · protocol.ts · devharness.ts              │
│  services/: llm, gemini, elevenlabs, higgsfield, audio, http, json                          │
└───────────────────────────────────────┬─────────────────────────────────────────────────────┘
                                        │
        ┌───────────────────────────────┼────────────────────────────────┐
        ▼                               ▼                                ▼
   SQLite (studio.db)            Folder proyek (aset)              FFmpeg / whisper.cpp
```

**Stack:** Electron 44, React 19, TypeScript strict, Tailwind v4, Zustand, better-sqlite3, ffmpeg-static,
whisper.cpp, `@google/genai`.

**Aturan arsitektur:**

1. Renderer tidak menyentuh disk/jaringan berkunci/FFmpeg secara langsung.
2. Main memiliki database, file, job, dan kunci API.
3. Aturan visual/audio final ditulis sekali di `src/shared/` dan dipakai dua sisi.
4. IPC baru butuh tiga tempat: `handle()` di `main/ipc.ts`, tipe di `shared/api.ts`, dan `call()` di
   `preload/index.ts`.

---

## 2. Modul bersama (preview = export)

| Modul | Isi | Dipakai |
|---|---|---|
| `shared/motion.ts` | Gerak kamera, transisi, durasi transisi | Player + exporter |
| `shared/captions.ts` | Gaya caption, 15 font + metrik, pemenggalan baris, potongan caption | Player + exporter (ASS) |
| `shared/timeline.ts` | `voiceSpan`, `clipCaptionWords`, `musicSpan`, `splitNarration` | Engine, Timeline, exporter, editing |
| `shared/overlays.ts` | Posisi anchor, gaya teks overlay | Player, OverlayPanel, exporter |
| `shared/higgsfield.ts` | Body permintaan model, durasi, resolusi | ModelSection, generation |
| `shared/script.ts` | Estimasi durasi, `needsVisual` | Story, renderer |
| `shared/styles.ts` | 16 gaya visual + prompt | Prompt gambar, picker |
| `shared/models.ts` | Daftar LLM, suara Gemini, bahasa, durasi | UI + main |

Menambah aturan yang memengaruhi hasil akhir **wajib** lewat `shared/`, bukan dihitung ulang di Player atau
exporter.

---

## 3. Data

### 3.1 Tabel SQLite

| Tabel | Isi |
|---|---|
| `projects` | Pengaturan proyek; `editor_json` menyimpan `EditorSettings` |
| `clips` | Adegan berurutan (`sort`) |
| `characters` | Pemeran + lembar karakter |
| `assets` | Semua file (gambar, video, audio, musik, overlay, ekspor) + `local_path` relatif |
| `jobs` | Pekerjaan AI/render, status, progres |
| `settings` | Pengaturan aplikasi (key → JSON) |
| `secrets` | Kunci API terenkripsi + hasil tes terakhir |
| `cache` | Daftar model, estimasi kredit, daftar suara (24 jam) |

Relasi memakai `ON DELETE CASCADE`. Tidak ada foreign key antara klip dan aset; klip menunjuk aset lewat
`image_asset_id`, `video_asset_id`, `audio_asset_id`.

### 3.2 Aturan perubahan data

- Migrasi hanya **ditambah di akhir** `MIGRATIONS` (`src/main/db/index.ts`); jangan mengubah migrasi lama.
- Kolom klip baru harus ditambahkan di semua tempat (tipe `Clip`, migrasi, `toClip`, `saveSnapshot`,
  `duplicateProject`, `insertClipAfter`, `CLIP_COLS`, nilai bawaan `addClip`).
- Properti opsional baru di `EditorSettings` tidak butuh migrasi; beri nilai bawaan saat dibaca.
- Kunci baru di `AppSettings` harus ada di `DEFAULT_SETTINGS`; kunci tak dikenal diabaikan.

### 3.3 Penyimpanan file

```text
%APPDATA%\Bang Story\
  studio.db
  projects\<id>\
    images\  videos\  audio\  music\  overlays\
  models\whisper\ggml-small.bin
  tmp\
```

- Nama folder/file berupa ID acak; judul hanya di database.
- Path aset relatif terhadap folder proyek → proyek bisa disalin utuh.
- Renderer memuat aset lewat protokol `studio://asset/<projectId>/<path>` (mendukung HTTP Range).

---

## 4. Job & antrean

| Antrean | Paralel | Dipakai untuk |
|---|---|---|
| `higgsfield` | 3 | Gambar, lembar karakter, video |
| `tts` | 2 | Narasi, TTS per klip |
| `whisper` | 1 | Sinkron caption |
| `export` | 1 | Ekspor MP4 |

- Setiap job punya `AbortController` dan bisa dibatalkan.
- Progres dikirim ke renderer lewat `event:job`.
- Saat aplikasi dibuka lagi, job Higgsfield yang sudah terkirim dilanjutkan; job lain yang terputus ditandai
  gagal.
- Job harus idempoten: menjalankan ulang tidak boleh menduplikasi aset aktif tanpa alasan.

---

## 5. Keamanan

| Aspek | Aturan |
|---|---|
| Proses | `sandbox: true`, `contextIsolation: true`, `nodeIntegration: false` |
| Kunci API | Hanya di `secrets.ts`; `safeStorage` (DPAPI di Windows); tidak pernah di log/error/URL |
| CSP | Skrip hanya dari aplikasi; media dari `studio:`, `blob:`, `https:`; iframe hanya YouTube |
| Navigasi | `will-navigate` diblok; `window.open` hanya https lewat browser bawaan |
| Tautan | `app:openExternal` hanya menerima `https://` |
| File | Nama file/folder proyek berupa ID acak; path aset relatif |
| Uji | Jangan memakai data/kunci asli; gunakan `STUDIO_USER_DATA` sementara |

---

## 6. Rencana abstraksi penyedia (FR-16)

Saat ini gambar/video terikat pada Higgsfield. Target:

```text
src/shared/providers.ts        # ProviderId, capability, model option, estimasi
src/main/providers/
  registry.ts                  # daftar penyedia + pilih berdasarkan konfigurasi proyek
  higgsfield.ts                # implementasi yang ada (dipindah dari services/)
  comfyui.ts                   # lokal: gambar/video via HTTP ke ComfyUI
  browser-bridge.ts            # lokal: WebSocket 127.0.0.1 ke extension Chrome (Flow/Nexa/Muse, FR-21)
  piper.ts                     # TTS lokal
  openai-compatible.ts         # LLM (sudah ada di services/llm.ts)
```

Prinsip:

- Proyek menyimpan penyedia per kemampuan (`imageProvider`, `videoProvider`, `ttsProvider`) lewat migrasi baru.
- Renderer hanya melihat `ProviderOption`; tidak ada `if (provider === 'higgsfield')`.
- Estimasi biaya adalah bagian dari kontrak penyedia; penyedia lokal mengembalikan `{ credits: 0, usd: 0 }`.
- Kegagalan satu penyedia tidak boleh merusak data proyek; tampilkan error yang bisa ditindaklanjuti.
- Katalog model tetap berversi; perubahan katalog dicatat di `docs/layanan-ai.md`.

---

## 7. Performa

| Area | Target | Catatan |
|---|---|---|
| Startup | < 3 dtk | Jangan memblokir startup dengan pekerjaan jaringan |
| Pratinjau | 1080p lancar, tanpa jitter | Tiga frame klip terpasang; video overlay hardware dimatikan |
| Autosave | ≤ 1,5 dtk setelah perubahan | Snapshot proyek + klip + pemeran |
| Ekspor | 3 menit video < 8 menit di CPU mid-range | Render per klip 2 paralel + satu pass FFmpeg |
| Memori | < 1,5 GB saat editing 1080p | Hindari memuat semua aset ke memori |
| Disk | Peringatan saat ruang < 5 GB | Cek sebelum ekspor/generate |

Pengukuran dilakukan di mesin nyata; catat hasilnya di `06-kualitas.md` bila ada perubahan besar.

---

## 8. Kompatibilitas

| Platform | Status | Catatan |
|---|---|---|
| Windows 10/11 x64 | Wajib | Installer NSIS; Whisper berjalan |
| macOS 12+ (arm64/x64) | Sebagian | `npm run dev` jalan; Whisper & installer belum |
| Linux x64 | Belum | Target AppImage di M4 |

Fitur yang bergantung pada platform harus disembunyikan atau diberi pesan jelas, bukan error mentah.

---

## 9. Dependensi & lisensi

| Komponen | Lisensi | Kewajiban |
|---|---|---|
| Electron, React, Tailwind, Zustand | MIT | Sertakan lisensi |
| better-sqlite3 | MIT | Sertakan lisensi |
| FFmpeg (`ffmpeg-static`) | GPL | Distribusikan lisensi + penawaran source; pertimbangkan build LGPL |
| whisper.cpp | MIT | Sertakan lisensi |
| Model Whisper Small | MIT | Diunduh terpisah |
| Font caption | OFL / Apache 2.0 | Sertakan lisensi |
| Logo penyedia | Merek pemiliknya | Jangan mengklaim kepemilikan |

Catatan: ini bukan nasihat hukum. Keputusan lisensi aplikasi ada di
[08-kontribusi-dan-lisensi.md](08-kontribusi-dan-lisensi.md).

---

## 10. Batasan yang harus dijaga

1. Pratinjau dan ekspor memakai aturan yang sama.
2. Kunci API tidak pernah keluar dari `secrets.ts`.
3. Migrasi hanya ditambah di akhir.
4. Kolom klip baru ditambahkan di semua tempat.
5. IPC baru butuh tiga tempat.
6. Jangan mengulang bug yang sudah diperbaiki (lihat `docs/keputusan-teknis.md`).
7. Jangan menambah telemetry default tanpa keputusan produk.
8. Jangan menambah ketergantungan berbayar yang wajib untuk alur inti.

---

## 11. Rujukan

- [`docs/arsitektur.md`](../docs/arsitektur.md) — proses, IPC, event, job, penyimpanan.
- [`docs/data-model.md`](../docs/data-model.md) — skema, migrasi, cara menambah kolom.
- [`docs/alur-produksi.md`](../docs/alur-produksi.md) — prompt dan urutan produksi.
- [`docs/editor-dan-ekspor.md`](../docs/editor-dan-ekspor.md) — timeline, pratinjau, FFmpeg.
- [`docs/layanan-ai.md`](../docs/layanan-ai.md) — LLM, TTS, Higgsfield, Whisper.
- [`docs/keputusan-teknis.md`](../docs/keputusan-teknis.md) — kenapa sesuatu dibuat begitu.
