# 02 — Ruang lingkup & requirement

Dokumen ini menjawab: **apa yang harus bisa dilakukan aplikasi, sejauh mana, dan kapan.**

- **Status:** `done` (sudah ada dan terverifikasi), `in-progress` (sebagian), `planned` (belum), `cut` (dibatalkan).
- **Prioritas:** `P0` wajib untuk alur inti, `P1` penting untuk v1.x, `P2` berikutnya, `P3` jangka panjang.
- **Milestone:** merujuk ke [05-roadmap.md](05-roadmap.md).

---

## 1. Scope v1.0 (yang sudah ada)

v1.0 adalah aplikasi desktop Windows yang bisa menyelesaikan alur penuh: ide → naskah → visual → gambar/video →
suara → caption → editor → MP4.

| Area | Isi |
|---|---|
| Platform | Windows 10/11 x64 (installer NSIS); macOS bisa `npm run dev` tetapi tanpa Whisper/installer |
| Proyek | SQLite lokal, autosave, duplikat, hapus, pencarian, filter |
| Naskah | Gemini/OpenRouter/Groq/custom; 7 bahasa; durasi 30 dtk–10 mnt |
| Visual | 16 gaya; rencana visual per adegan; lembar karakter; prompt bisa diedit |
| Gambar/video | 48 model Higgsfield (14 gambar, 34 video); estimasi kredit |
| Suara | Gemini TTS, ElevenLabs; narasi satu take dipotong per adegan |
| Caption | Whisper Small lokal (Windows), 15 font, 5 gaya, edit manual |
| Editor | Timeline, trim, split, hapus, snap, transisi, gerak kamera, musik, overlay |
| Ekspor | MP4 H.264/AAC, 720p/1080p/4K, 30/60 fps, caption bakar, SRT opsional, loudnorm |
| Keamanan | Sandbox Electron, CSP, kunci API terenkripsi |

---

## 2. Requirement fungsional

### 2.1 Tabel utama

| ID | Requirement | Ringkasan acceptance | Status | Prioritas | Milestone |
|---|---|---|---|---|---|
| FR-01 | **Proyek** | Buat, daftar, cari, filter, buka, duplikat, hapus, autosave, pemulihan setelah restart | done | P0 | — |
| FR-02 | **Ide** | Sinopsis, durasi, bahasa, rasio 16:9/9:16, gaya, TTS, model gambar/video tersimpan per proyek | done | P0 | — |
| FR-03 | **Naskah** | LLM menulis judul + adegan + narasi; pengguna bisa edit, tambah, hapus, urut ulang; regenerate selektif | done | P0 | — |
| FR-04 | **Rencana visual** | World, karakter, wardrobe, framing, avoid, kamera, kekuatan, transisi; prompt bisa diedit; mode `missing`/`all` | done | P0 | — |
| FR-05 | **Karakter** | Lembar karakter, referensi per klip, konsistensi antar adegan | done | P0 | — |
| FR-06 | **Gambar** | Generate per klip, batch klip yang belum punya gambar, riwayat versi, estimasi kredit, retry | done | P0 | — |
| FR-07 | **Video AI** | Generate per klip dari gambar, durasi menutup klip, resolusi proyek, audio dimatikan, frame akhir ditahan | done | P0 | — |
| FR-08 | **Narasi** | Mode satu take (default) + potong otomatis; mode per adegan; multi-suara; tag ekspresi; TTS lokal | in-progress | P1 | M2/M3 |
| FR-09 | **Caption** | Whisper DTW, cocokkan kata naskah, edit manual, 5 gaya/15 font, lindungi edit manual, impor/ekspor SRT | in-progress | P0/P1 | M1/M3 |
| FR-10 | **Editor timeline** | Pratinjau, playhead, trim, split, hapus, snap, transisi, gerak kamera, volume, musik, overlay, caption | done | P0 | — |
| FR-11 | **Undo/redo** | Riwayat aksi editor (minimal 50 langkah), termasuk aksi di main (split, setWords) | planned | P1 | M1 |
| FR-12 | **Impor media** | Pakai foto/video/audio sendiri sebagai media klip, bukan hanya aset hasil AI | planned | P1 | M3 |
| FR-13 | **Ekspor** | MP4 720/1080/4K, 30/60 fps, caption bakar, SRT, loudnorm, pilih folder, progres, batal, antrean | in-progress | P1 | M1 |
| FR-14 | **Aset & proyek** | Bersihkan aset lama, arsip/ekspor-impor proyek, backup DB, cek ruang disk | planned | P1 | M1 |
| FR-15 | **BYOK & biaya** | Simpan/tes/tampilkan/hapus kunci, endpoint custom, estimasi wajib, budget guard per proyek | in-progress | P1 | M1/M2 |
| FR-16 | **Abstraksi penyedia** | Lapisan penyedia gambar/video: Higgsfield, lokal (ComfyUI/SDXL), penyedia lain | planned | P1 | M2 |
| FR-17 | **Mode tanpa kunci** | Demo/offline dengan aset contoh, TTS lokal, gambar lokal; alur tetap bisa dicoba | planned | P2 | M2 |
| FR-18 | **Distribusi** | Installer Windows, macOS, Linux AppImage, auto-update, portable, diagnostics bundle | in-progress | P2 | M4 |
| FR-19 | **i18n & a11y** | UI Indonesia + Inggris, navigasi keyboard, kontras, caption bisa dimatikan | planned | P2 | M4 |
| FR-20 | **Publikasi YouTube** | OAuth, unggah, metadata, thumbnail, jadwal | planned | P3 | M5 |
| FR-21 | **Browser bridge (Flow/Nexa/Muse)** | Extension Chrome lokal + WebSocket `127.0.0.1`: buka Google Flow, Nexa, Muse, Gemini Canvas; isi prompt, unggah referensi/lembar karakter, klik Generate, pantau, unduh ke proyek. Opt-in, akun milik pengguna | planned | P2 | M2/M3 |

### 2.2 Detail requirement yang perlu diperjelas

#### FR-08 — Narasi

Saat ini narasi dibuat **satu take utuh** lalu dipotong per adegan. Ini disengaja agar intonasi konsisten.
Namun kebutuhan "TTS dipisah per adegan" tetap valid untuk kontrol dan multi-suara. Keputusan produk:

- **Mode A — Satu take (default):** konsisten, murah, cocok untuk satu narator.
- **Mode B — Per adegan (opsional):** tiap klip punya rekaman sendiri; berguna untuk dialog, reaksi, atau
  regenerasi satu adegan.
- **Multi-suara:** satu klip bisa menunjuk suara berbeda (misalnya narator + karakter).
- **TTS lokal:** target tanpa kunci API (Piper/Coqui/ekstensi lain), kualitas boleh lebih rendah.

Acceptance:
- Pengguna bisa memilih mode saat membuat narasi; mode tersimpan di proyek.
- Mengganti mode tidak menghapus audio lama tanpa konfirmasi.
- Caption tetap memakai kata naskah, waktunya dari suara yang dipakai.

#### FR-09 — Caption

Acceptance:
- Sinkron Whisper **melewati** klip dengan `meta.editedWords` (atau meminta konfirmasi).
- Klip yang narasinya berubah ditandai basi dan bisa disinkronkan ulang.
- SRT bisa diimpor/diekspor; waktu dan teks bisa diedit di inspector.
- Tanpa model Whisper, caption memakai perkiraan dan statusnya jelas ("perkiraan").

#### FR-13 — Ekspor

Acceptance:
- Durasi video = jumlah durasi klip; durasi audio sama dengan video.
- Caption bakar sama dengan pratinjau (font, ukuran, baris, warna sorotan).
- Ekspor bisa dibatalkan; hasil setengah jadi dihapus.
- Antrean ekspor berjalan berurutan; pengguna boleh menutup dialog.
- Nama file bentrok diberi akhiran `-2`, `-3`.

#### FR-16 — Abstraksi penyedia

Target arsitektur:

```text
shared/providers.ts        # tipe capability: image, video, tts, llm
main/providers/
  higgsfield.ts            # implementasi sekarang
  comfyui.ts               # lokal (gambar/video)
  piper.ts                 # TTS lokal
  registry.ts              # pilih penyedia per proyek
```

Acceptance:
- Proyek menyimpan `imageProvider`, `videoProvider`, `ttsProvider` (migrasi baru).
- UI hanya menampilkan penyedia yang dikonfigurasi dan tersedia.
- Estimasi biaya tetap ada; penyedia lokal menampilkan "0 kredit".
- Tidak ada penambahan cabang `if (provider === 'higgsfield')` di renderer.

#### FR-21 — Browser bridge: Flow, Nexa, Muse

Pola kerja yang dicatat dari PLANET STORY (versi komersial pendahulu yang dikembangkan lebih dulu; kesepakatan kerja sama sudah ada): aplikasi desktop menjalankan server WebSocket lokal, extension Chrome di browser pengguna membuka/mengendalikan tab penyedia web, lalu hasilnya diunduh kembali ke proyek. Kemungkinan cara kerja Bang Story ke depan sama — dengan extension, nama, kode, dan aset **baru milik Bang Story** (clean-room: pola & alur boleh sama, kode/teks/logo PLANET STORY tidak disalin).

Penyedia web yang dibuka lewat bridge:

- **Google Flow** (`flow.google.com` / `labs.google/fx`) — video; tab harus terbuka dan sudah login di Chrome pengguna sendiri (profil terpisah milik aplikasi pernah ditolak Flow sebagai "unusual activity").
- **Gemini Canvas share** (`gemini.google.com/share/...`) — gambar & naskah lewat mini-app Canvas milik Bang Story yang mengekspos fungsi gambar/teks; extension mencari frame tersebut.
- **Nexa** (`nexabot.id`) — video dan suara narasi, bila diizinkan pengguna.
- **Muse** (`muse.ai`) — video, bila diizinkan pengguna.

Mekanika bridge (pola, bukan salinan): server hanya di `127.0.0.1` dengan token sesi; DOM adapter mengisi prompt, slider durasi, dan file input unggahan; klik yang diabaikan situs untuk klik sintetis dikirim sebagai klik tepercaya (CDP/`chrome.debugger`); hasil diunduh lewat mekanisme download browser ke folder proyek.

Acceptance:
- Fitur opt-in dengan peringatan jelas soal otomasi UI, risiko perubahan halaman penyedia, dan risiko akun ditandai penyedia.
- Aplikasi tidak menyimpan kredensial/sesi Google, Nexa, atau Muse milik pengguna; sesi tetap di Chrome pengguna.
- Bridge hanya menerima perintah dari proses lokal dengan token sesi; tidak terbuka ke jaringan.
- Tab tertutup atau elemen halaman tidak ditemukan menghasilkan pesan yang bisa ditindaklanjuti, bukan hang diam-diam.
- Hasil (video/gambar/audio) masuk sebagai aset proyek lewat jalur `repo.ts`/event yang sudah ada; UI Storyboard tidak bercabang per penyedia.
- Higgsfield API tetap menjadi jalur default; bridge adalah penyedia tambahan di bawah FR-16.
- Mulai dengan spike 1 klip di Flow sebelum menjanjikan Nexa/Muse/Gemini Canvas (lihat BL-036/BL-037).

---

## 3. Requirement non-fungsional

| ID | Requirement | Target | Status | Milestone |
|---|---|---|---|---|
| NFR-01 | **Privasi** | Tidak ada data keluar kecuali ke penyedia yang dipilih pengguna; tidak ada telemetry default | in-progress | M1 |
| NFR-02 | **Keamanan** | `sandbox`, `contextIsolation`, CSP ketat, kunci tidak pernah di log/error/file, tautan hanya https | done | — |
| NFR-03 | **Keandalan data** | Autosave ≤ 1,5 dtk; job bisa resume/cancel; tulis file atomik; backup DB | in-progress | M1 |
| NFR-04 | **Performa** | Startup < 3 dtk; pratinjau 1080p lancar; ekspor 3 menit < 8 menit di CPU mid-range | in-progress | M1 |
| NFR-05 | **Kompatibilitas** | Windows 10/11 x64 wajib; macOS 12+; Linux AppImage opsional | in-progress | M4 |
| NFR-06 | **Maintainability** | Typecheck + build hijau; test untuk `src/shared/`; CI wajib | planned | M0 |
| NFR-07 | **Aksesibilitas** | Navigasi keyboard, fokus terlihat, kontras, caption bisa dimatikan | planned | M4 |
| NFR-08 | **Transparansi biaya** | Semua generate punya estimasi; peringatan sebelum melewati budget | in-progress | M2 |
| NFR-09 | **Penyimpanan** | Peringatan ruang disk; pembersihan aset; arsip proyek | planned | M1 |
| NFR-10 | **Observability** | Log lokal + diagnostics bundle tanpa kunci API | planned | M1 |

---

## 4. Definisi MVP v1.1

v1.1 difokuskan pada **kepercayaan**: pengguna tidak kehilangan pekerjaan dan bisa memperbaiki kesalahan.

**Masuk v1.1:**

- FR-11 undo/redo.
- FR-09 lindungi caption manual + status caption jelas.
- FR-14 backup/arsip proyek + pembersih aset.
- FR-13 antrean ekspor + verifikasi hasil.
- NFR-03, NFR-06, NFR-10.
- Lisensi, CONTRIBUTING, CI.

**Tidak masuk v1.1 (pindah ke M2/M3):**

- TTS lokal, provider abstraction, mode tanpa kunci.
- Impor media sendiri.
- macOS/Linux installer.
- YouTube upload.

---

## 5. Out of scope v1.x

- Render cloud.
- Kolaborasi real-time.
- Marketplace aset.
- Mobile.
- Voice cloning tanpa persetujuan.
- Editor video umum di luar kebutuhan video bercerita.

---

## 6. Cara memprioritaskan

Gunakan urutan berikut:

1. **Kehilangan data / keamanan / kunci API** → selalu P0.
2. **Alur inti putus** (tidak bisa ekspor) → P0.
3. **Kualitas hasil** (caption meleset, karakter tidak konsisten) → P1.
4. **Biaya & akses** (tanpa kunci berbayar) → P1/P2.
5. **Kenyamanan** (template, batch, i18n) → P2.
6. **Pertumbuhan** (YouTube, analytics) → P3.

Untuk fitur baru, tulis dulu di [05-roadmap.md](05-roadmap.md) sebagai `BL-xxx`, lalu naikkan menjadi `FR-xx`
kalau disetujui.

---

## 7. Siklus hidup requirement

```text
ide (BL-xxx) → diskusi & keputusan (07) → requirement (FR-xx / NFR-xx)
            → implementasi → verifikasi → done
            → perubahan scope → keputusan baru + status diperbarui
```

Aturan:

- ID tidak boleh dipakai ulang.
- Requirement yang dibatalkan ditandai `cut` beserta alasannya di dokumen 07.
- Perubahan acceptance criteria harus dicatat di changelog PRD.
- Requirement tanpa acceptance criteria tidak boleh masuk `in-progress`.

---

## 8. Traceability

| Requirement | Dokumen implementasi | Verifikasi |
|---|---|---|
| FR-01, FR-02 | `docs/data-model.md`, `docs/arsitektur.md` | Dev harness: buat/buka/duplikat proyek |
| FR-03, FR-04 | `docs/alur-produksi.md` | Seed + cek naskah/visual di UI |
| FR-05–FR-07 | `docs/layanan-ai.md`, `docs/alur-produksi.md` | Mock Higgsfield (`STUDIO_HF_BASE`) |
| FR-08, FR-09 | `docs/alur-produksi.md`, `docs/keputusan-teknis.md` | Seed + speech + sync caption |
| FR-10, FR-13 | `docs/editor-dan-ekspor.md` | Ekspor demo + ffprobe/ffmpeg |
| FR-11, FR-12, FR-14–FR-17 | Belum ada | Akan ditambah di milestone terkait |
| FR-18, FR-19 | `docs/pengembangan.md` | Build installer, uji UI |
| NFR-02 | `docs/arsitektur.md` | Audit CSP, cek log tidak berisi kunci |
