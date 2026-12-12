# whisper.cpp binaries

Folder ini tempat `whisper-cli.exe` dan DLL-nya. Binary **tidak** disimpan di repo karena 10 MB dan hanya
untuk Windows.

Ambil dengan:

```bash
npm run fetch:whisper
```

`START - WIN.bat` menjalankan perintah itu otomatis saat pertama kali membuka aplikasi. Skripnya mengunduh
`whisper-bin-x64.zip` dari rilis whisper.cpp `b5130` (versi 1.9.4), memeriksa SHA-256, lalu menyalin
`whisper-cli.exe`, `whisper.dll`, `ggml*.dll`, dan `ggml-cpu-*.dll` ke folder ini.

Model Whisper Small (`ggml-small.bin`, 488 MB) tidak ikut di sini: aplikasi mengunduhnya ke folder data
pengguna saat tombol unduh di **Pengaturan › Caption akurat** ditekan.

Kalau muncul error "Whisper gagal", pastikan `resources/whisper/whisper-cli.exe` ada dan model sudah diunduh.

Lisensi whisper.cpp: MIT, lihat [`../licenses/whisper.cpp-LICENSE.txt`](../licenses/whisper.cpp-LICENSE.txt).
