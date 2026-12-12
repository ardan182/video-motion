# 06 — Kualitas

Tujuan: memastikan perubahan tidak merusak alur produksi, tidak menghilangkan data, dan tidak membocorkan kunci
API. Saat ini proyek belum punya unit test atau CI; itu utang teknis utama yang harus diselesaikan di M0.

---

## 1. Strategi pengujian

```text
        ┌─────────────────────────────┐
        │  Uji manual + dev harness   │  alur UI, drag, keyboard, screenshot
        ├─────────────────────────────┤
        │  Uji integrasi ekspor       │  seed → export → ffprobe/ffmpeg
        ├─────────────────────────────┤
        │  Unit test (Vitest)         │  shared/: caption, timeline, motion, overlays, script
        └─────────────────────────────┘
```

Prioritas:

1. **Unit test** untuk logika murni di `src/shared/` — cepat, deterministik, tidak butuh Electron.
2. **Integrasi** untuk alur utama (seed → export) dengan data sintetis.
3. **Manual/harness** untuk UI yang bergantung pada pointer, keyboard, dan video.

---

## 2. Unit test (target M0)

| Modul | Yang diuji | Contoh |
|---|---|---|
| `captions.ts` | Pemenggalan baris, sorotan kata, ukuran font, kotak rounded | Kata panjang tidak keluar frame |
| `timeline.ts` | `voiceSpan`, `musicSpan`, `splitNarration`, caption per klip | Split di jeda kata terdekat |
| `motion.ts` | `cameraAt`, `cameraCss`, transisi, durasi | Tidak ada lompatan di batas klip |
| `overlays.ts` | Anchor, posisi, visibilitas, gaya teks | Overlay tidak keluar frame |
| `script.ts` | Estimasi durasi, `needsVisual` | Tag ekspresi tidak dihitung |
| `higgsfield.ts` | Body request, durasi, resolusi | Model tanpa audio tidak mengirim `sound` |
| `styles.ts` / `models.ts` | Jumlah dan ID unik | Tidak ada duplikat |

Aturan:

- Test tidak boleh memanggil jaringan, Electron, atau FFmpeg.
- Test harus bisa dijalankan dengan `npm test` (script baru).
- Setiap bug di modul bersama harus disertai test regresi.

---

## 3. Dev harness

Harness hanya aktif di mode pengembangan (`STUDIO_CAPTURE_PLAN`) dan menjalankan aplikasi sungguhan.

```powershell
npm run build
$env:STUDIO_CAPTURE_PLAN = "C:\temp\plan.json"
$env:STUDIO_USER_DATA   = "C:\temp\userdata-uji"
$env:STUDIO_LOG         = "C:\temp\uji.log"
node_modules\electron\dist\electron.exe .
```

Langkah yang tersedia: `seed`, `speech`, `videos`, `overlays`, `key`, `export`, `js`, `drag`, `click`, `key`,
`wait`, `shot`, `quit`.

**Skenario wajib:**

| Skenario | Tujuan |
|---|---|
| `seed` → `export` | Alur dasar tanpa API |
| `seed` → `speech` → sync caption | Narasi + caption |
| `videos` | Pratinjau/ekspor video AI |
| `overlays` | Logo + teks overlay |
| Drag tepi klip/suara/caption | Timeline |
| `S` / `Delete` | Split & hapus |
| Buka/tutup proyek | Autosave & pemulihan |
| Kunci palsu gagal | Penanganan error |

Tips:

- Jangan memanggil `location.reload()` di dalam fungsi `async` yang ditunggu.
- Pakai input Electron sungguhan untuk drag/click/key.
- Periksa isi halaman lewat `console.log`, bukan hanya screenshot.
- Selalu pakai folder data sementara; jangan menyentuh kunci pengguna.

---

## 4. Verifikasi ekspor

```bash
# durasi video dan audio harus sama dengan jumlah durasi klip
ffmpeg -i hasil.mp4 -map 0:v -c copy -f null -
ffmpeg -i hasil.mp4 -map 0:a -c copy -f null -

# cuplikan frame di sambungan klip dan di tengah caption
ffmpeg -ss 3.5 -i hasil.mp4 -frames:v 1 frame.png
```

Yang diperiksa:

- [ ] Durasi video = jumlah `durationMs` klip (toleransi 1 frame).
- [ ] Durasi audio = durasi video.
- [ ] Tidak ada frame hitam/putih di sambungan.
- [ ] Caption muncul di waktu yang sama dengan pratinjau.
- [ ] Gerak kamera tidak bergetar di hasil ekspor.
- [ ] Musik turun saat narasi (jika ducking aktif).
- [ ] Loudnorm menghasilkan level sekitar −14 LUFS (jika aktif).
- [ ] SRT (jika dipilih) cocok dengan caption di video.

`graph.txt` di `tmp/export-<id>/` bisa dipakai untuk debugging filter FFmpeg.

---

## 5. CI (target M0)

Pipeline minimum:

```yaml
# .github/workflows/ci.yml (rencana)
- npm ci
- npm run typecheck
- npm run build
- npm test
```

Tambahan:

- Cache `node_modules`/npm.
- Matriks OS: Windows wajib; macOS/Linux opsional setelah M4.
- Cek tidak ada file rahasia (`.env`, `studio.db`, kunci) yang ikut ter-commit.
- Artifact build (opsional) untuk installer.

CI tidak menjalankan Electron/FFmpeg penuh pada awalnya; uji ekspor tetap manual/harness sampai ada runner yang
mendukung.

---

## 6. Kualitas kode

| Pemeriksaan | Alat | Wajib |
|---|---|---|
| Tipe | `tsc --noEmit` (node + web) | Ya |
| Build | `electron-vite build` | Ya |
| Format | Prettier/Biome | Disarankan |
| Lint | ESLint/Biome | Disarankan |
| Test | Vitest | Ya setelah M0 |
| Dead code | `noUnusedLocals`/`noUnusedParameters` | Ya |

Gaya kode mengikuti [`../docs/konvensi.md`](../docs/konvensi.md): 2 spasi, tanpa titik koma, kutip tunggal,
komentar bahasa Inggris yang menjelaskan _kenapa_.

---

## 7. Uji performa

Dilakukan saat ada perubahan besar pada pratinjau, ekspor, atau database.

| Skenario | Metrik | Target |
|---|---|---|
| Buka aplikasi | Waktu sampai Home | < 3 dtk |
| Buka proyek 20 klip | Waktu sampai editor | < 2 dtk |
| Putar pratinjau 1080p | Frame drop | < 1% |
| Ekspor 3 menit 1080p | Waktu render | < 8 menit (CPU mid-range) |
| Autosave | Waktu tulis snapshot | < 100 ms |
| Memori editor | RSS | < 1,5 GB |

Catat hasil sebelum/sesudah di PR bila ada perubahan signifikan.

---

## 8. Uji keamanan

- Cari kunci di log, error, `studio.db` (kolom `secrets` harus terenkripsi), dan file ekspor.
- Pastikan `window.api` tidak mengekspos `ipcRenderer` mentah.
- Pastikan CSP tidak dilonggarkan tanpa alasan.
- Pastikan tautan luar hanya `https://`.
- Uji dengan `STUDIO_USER_DATA` sementara dan kunci palsu.
- Jangan pernah mengunggah `studio.db` asli ke issue.

---

## 9. Triase bug

| Tingkat | Contoh | Target |
|---|---|---|
| **Kritis** | Data hilang, kunci bocor, ekspor selalu gagal | Perbaiki segera, rilis patch |
| **Tinggi** | Caption meleset jauh, crash saat generate | Milestone terdekat |
| **Sedang** | UI berantakan, progres tidak akurat | Backlog P1 |
| **Rendah** | Teks tidak konsisten, kosmetik | Backlog P2 |

Setiap bug harus punya: langkah reproduksi, versi, OS, log (tanpa kunci), dan screenshot bila perlu.

---

## 10. Observability

Target M1:

- Log lokal yang bisa dibuka dari Pengaturan.
- Diagnostics bundle: versi app, OS, status kunci (tanpa nilai), status Whisper, 50 baris log terakhir, daftar
  job terakhir.
- Tidak ada telemetry default. Jika ditambahkan, harus opt-in dan dijelaskan di PRD.
- Pesan error pengguna: apa yang terjadi + apa yang bisa dilakukan.

---

## 11. Rilis

Checklist ada di [05-roadmap.md](05-roadmap.md#6-checklist-rilis). Tambahan:

- Uji installer di mesin/folder data bersih.
- Pastikan `resources/licenses` lengkap.
- Pastikan versi di About benar (`app.getVersion()`).
- Simpan artifact dan catatan rilis.
- Untuk patch keamanan, jangan menunda sampai milestone berikutnya.
