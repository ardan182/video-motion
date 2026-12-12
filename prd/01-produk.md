# 01 — Produk

## 1. Visi

Membuat video bercerita yang layak tayang di YouTube **tanpa harus berlangganan lima alat berbeda**, tanpa
kehilangan aset di cloud, dan tanpa mengunci pipeline pada satu penyedia AI.

Bang Story harus bisa dipakai oleh kreator solo yang tidak punya editor video, lalu berkembang menjadi alat
produksi yang juga nyaman untuk editor dan agensi kecil.

## 2. Misi

1. Menyatukan naskah, visual, suara, caption, dan editing dalam satu aplikasi desktop.
2. Menjaga konsistensi karakter dan latar antar adegan.
3. Membuat caption akurat otomatis, bukan pekerjaan manual.
4. Menjaga data dan kunci API tetap milik pengguna.
5. Membuka kode agar siapa pun bisa memperbaiki, menambah penyedia, dan menjual layanan di atasnya.

## 3. Masalah yang diselesaikan

| # | Masalah | Akibat bagi kreator |
|---|---|---|
| 1 | Produksi video faceless tersebar di 4–6 tools (LLM, generator gambar, TTS, caption, editor) | Waktu habis untuk memindahkan file dan menyalin teks |
| 2 | Karakter dan latar berubah-ubah antar adegan | Video terasa tidak profesional |
| 3 | Caption harus disinkronkan manual | Revisi lambat dan membosankan |
| 4 | Tools SaaS mahal, per-menit, dan menutup pipeline | Margin kecil; tidak bisa dikustomisasi |
| 5 | Aset dan kunci API tersebar di banyak layanan | Privasi dan keamanan sulit dijaga |

## 4. Solusi

Satu aplikasi desktop dengan empat langkah:

1. **Ide** — tulis sinopsis, pilih durasi, bahasa, format, gaya visual, suara, dan model.
2. **Naskah** — LLM menulis adegan dan narasi; pengguna mengedit alur sebelum mengeluarkan biaya gambar.
3. **Storyboard** — rencana visual per adegan, lembar karakter, gambar, video AI, suara, dan caption.
4. **Editor** — timeline dengan gerak kamera, transisi, caption karaoke, musik, overlay, lalu ekspor MP4.

Semua aturan yang memengaruhi hasil akhir ditulis sekali di `src/shared/`, sehingga pratinjau dan ekspor sama.

## 5. Diferensiasi

| Diferensiasi | Bukti di produk |
|---|---|
| Satu pipeline, satu database lokal | `studio.db` + folder proyek di `%APPDATA%\Bang Story` |
| BYOK, tanpa markup | Kunci API dienkripsi `safeStorage`; biaya AI dibayar langsung ke penyedia |
| Pratinjau = ekspor | `motion.ts`, `captions.ts`, `timeline.ts`, `overlays.ts` dipakai dua sisi |
| Konsistensi karakter | Lembar karakter + referensi per klip |
| Caption akurat | Whisper DTW + pencocokan kata naskah |
| Open source & komersial | Lisensi disarankan Apache-2.0; lihat dokumen 08 |

## 6. Persona

### 6.1 Kreator solo faceless (persona utama)

- **Konteks:** membuat 1–3 video per minggu untuk channel sejarah, misteri, sains, atau cerita anak.
- **Kemampuan:** paham YouTube, tidak paham editing profesional.
- **Kebutuhan:** cepat, murah, hasil rapi, caption otomatis.
- **Frustrasi:** tools mahal, karakter tidak konsisten, caption meleset.
- **Ukuran sukses:** video 3 menit selesai dengan < 30 menit kerja manual.

### 6.2 Pendidik / storyteller

- **Konteks:** guru, pembuat konten edukasi, pendongeng.
- **Kebutuhan:** akurasi fakta, gaya visual yang cocok, mudah merevisi satu adegan.
- **Frustrasi:** mengganti satu kalimat memaksa regenerate semua gambar.
- **Ukuran sukses:** regenerasi visual hanya untuk adegan yang berubah.

### 6.3 Editor / agensi kecil

- **Konteks:** mengerjakan beberapa channel sekaligus.
- **Kebutuhan:** template, branding, batch, ekspor konsisten, kontrol biaya.
- **Frustrasi:** mengulang pengaturan yang sama tiap proyek.
- **Ukuran sukses:** waktu produksi turun ≥ 50%.

### 6.4 Kontributor open source

- **Konteks:** developer yang ingin menambah penyedia AI, memperbaiki bug, atau memakai kode untuk produk lain.
- **Kebutuhan:** lisensi jelas, kode bertipe, test, issue terarah, dokumentasi.
- **Ukuran sukses:** PR pertama bisa merge < 1 minggu.

## 7. Jobs to be done

| Saat... | Saya ingin... | Supaya... |
|---|---|---|
| Punya ide cerita | menulis sinopsis singkat dan langsung melihat naskah | tidak menulis naskah dari nol |
| Naskah sudah oke | membuat visual per adegan dengan karakter yang sama | video terasa satu dunia |
| Visual sudah jadi | membuat suara narator yang konsisten | tidak perlu rekam ulang per adegan |
| Suara sudah jadi | caption muncul tepat waktu | penonton bisa menonton tanpa suara |
| Ada bagian yang kurang pas | memotong, menggeser, dan mengganti bagian itu saja | tidak mengulang seluruh produksi |
| Video sudah selesai | mengekspor MP4 dan subtitle | bisa langsung diunggah ke YouTube |

## 8. Prinsip produk

1. **Local-first & privacy-by-default.** Data, aset, dan kunci tetap di komputer pengguna. Tidak ada backend
   Bang Story.
2. **BYOK & transparansi biaya.** Estimasi sebelum generate; peringatan sebelum melewati budget.
3. **Preview = export.** Aturan visual dan audio final hanya di `src/shared/`.
4. **Sedikit klik.** AI mengisi default; pengguna merapikan, bukan mengisi formulir panjang.
5. **Bisa dipakai tanpa API berbayar.** Target jangka menengah: LLM lokal, TTS lokal, gambar lokal.
6. **Open & extensible.** Penyedia AI adalah lapisan yang bisa ditambah, bukan bagian yang dikunci.
7. **Jangan merusak pekerjaan pengguna.** Autosave, undo, konfirmasi hapus, dan backup.
8. **Bahasa manusia.** Pesan error menjelaskan apa yang terjadi dan apa yang bisa dilakukan.

## 9. Metrik keberhasilan

| Metrik | Baseline v1.0 | Target 6 bulan |
|---|---|---|
| Proyek baru yang mencapai ekspor pertama | Belum diukur | ≥ 60% |
| Waktu kerja manual video 3 menit | Belum diukur | ≤ 30 menit (di luar tunggu AI) |
| Tingkat keberhasilan ekspor | Belum diukur | ≥ 95% |
| Crash-free session | Belum diukur | ≥ 99,5% |
| Generate dengan estimasi biaya | Sebagian | 100% |
| Kontributor eksternal | 0 | ≥ 5 |
| Issue selesai | — | ≥ 50 |
| Dokumentasi basi | Beberapa angka tidak sinkron | < 1 sprint |

Metrik diukur secara lokal/opt-in. Jangan menambahkan telemetry default tanpa keputusan di dokumen 07.

## 10. Non-goals

Hal-hal berikut **bukan** target v1.x, kecuali dipindahkan ke roadmap lewat keputusan baru:

- Render cloud atau farm GPU.
- Kolaborasi real-time multi-pengguna.
- Marketplace stock footage/musik.
- Aplikasi mobile.
- Voice cloning tanpa persetujuan pemilik suara.
- Distribusi model AI berlisensi ketat di dalam installer.
- Menjadi editor video umum (bukan fokus pada video bercerita).

## 11. Positioning statement

> Untuk kreator video bercerita yang ingin cepat dan hemat, **Bang Story** adalah aplikasi desktop open source
> yang mengubah ide menjadi video siap ekspor dalam satu alur. Berbeda dari SaaS mahal yang mengunci aset di
> cloud, Bang Story menyimpan semuanya di komputer pengguna, memakai kunci API sendiri, dan menjaga pratinjau
> serta hasil ekspor tetap sama.

## 12. Glosarium

| Istilah | Arti |
|---|---|
| **Klip / adegan** | Satu baris di timeline: gambar/video + narasi + gerak + transisi |
| **Rencana visual** | Prompt gambar berlabel (`Setting`, `Action`, `Wardrobe`, `Framing`, `Avoid`) per adegan |
| **Lembar karakter** | Gambar referensi karakter untuk menjaga konsistensi |
| **Narasi satu take** | Suara direkam utuh untuk banyak adegan lalu dipotong per adegan |
| **Whisper DTW** | Metode whisper.cpp untuk mendapatkan waktu per kata |
| **BYOK** | Bring Your Own Key — pengguna memakai kunci API sendiri |
| **Pratinjau = ekspor** | Aturan visual/audio yang sama dipakai editor dan FFmpeg |
