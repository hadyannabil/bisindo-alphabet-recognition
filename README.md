# Signara · Pengenalan Alfabet BISINDO

[**Coba demo**](https://signara-bisindo.vercel.app/#deteksi) · [Panduan A–Z](https://signara-bisindo.vercel.app/#alfabet) · [Kode web](web/) · [Model desktop](https://github.com/hadyannabil/bisindo-alphabet-recognition/releases/tag/rf-umn-baseline-v1)

Signara mengenali 26 pose alfabet Bahasa Isyarat Indonesia (BISINDO) dari satu atau dua tangan. Pengguna bisa mengonfirmasi huruf, menyusunnya menjadi teks, dan memilih saran untuk melengkapi kata dalam bahasa Indonesia.

**Coba tanpa kamera.** Buka [Deteksi](https://signara-bisindo.vercel.app/#deteksi), pilih sampel **A**, lalu tekan **Konfirmasi huruf**. Teks awal `SAY` akan berubah menjadi `SAYA`. Pilih **Bersihkan** dan coba susun `TALI` dengan mengonfirmasi setiap huruf secara bergantian.

## Dua cara menggunakan Signara

| | Web | Desktop |
| --- | --- | --- |
| Antarmuka | React, TypeScript, Vite | Python, Tkinter |
| Masukan | Kamera berwarna atau enam sampel tanpa kamera | Webcam |
| Model | Random Forest dalam format biner yang dijalankan di browser | Random Forest scikit-learn dari GitHub Releases |
| Fitur | Panduan ilustrasi A–Z, latihan huruf, penyusunan teks, saran kata | Visualisasi titik tangan, penyusunan teks, hingga empat saran kata |

Pada versi web, pemrosesan kamera berlangsung di perangkat pengguna. Gambar kamera tetap di browser. Sampel demo memakai koordinat tangan yang telah diekstrak sehingga pengguna bisa mencoba klasifikasi tanpa memberikan izin kamera.

## Dari gerakan tangan ke teks

1. **Deteksi tangan.** MediaPipe mencari 21 titik pada tiap tangan. Sisi terpanjang gambar dibatasi hingga 640 piksel dengan rasio gambar tetap terjaga.
2. **Ekstraksi fitur.** Posisi pergelangan menentukan urutan tangan. Dua set berisi 63 koordinat dan dua penanda keberadaan tangan menghasilkan 128 fitur geometris (`BISINDO-GEOM128-v1.0`).
3. **Klasifikasi.** Sebanyak 300 pohon Random Forest memberi suara untuk huruf A–Z. Persentase suara menunjukkan seberapa banyak pohon yang menyepakati satu huruf.
4. **Stabilisasi dan konfirmasi.** Mode kamera web memerlukan sedikitnya 6 prediksi yang cocok dengan huruf terbaru dalam jendela 9 frame. Tekan **Enter** untuk mengonfirmasi atau aktifkan konfirmasi otomatis. Untuk mengulang huruf yang sama secara otomatis, keluarkan tangan dari bingkai selama setidaknya 0,5 detik lalu peragakan kembali.
5. **Penyusunan teks.** Saran kata mengikuti awalan kata terakhir. Pengguna dapat memilih saran atau terus mengeja, menghapus huruf, menambah spasi, dan membersihkan teks.

## Hasil validasi model Python

Dari 3.011 gambar latih, ekstraksi berhasil pada 2.419 gambar. Tabel berikut menggunakan 1.001 gambar validasi dari [hasil evaluasi Python](models/metrics.json).

| Tahap | Hasil | Persentase |
| --- | ---: | ---: |
| Tangan terdeteksi | 797 dari 1.001 | 79,62% |
| Huruf benar pada gambar dengan tangan terdeteksi | 602 dari 797 | 75,53% |
| Huruf benar pada seluruh gambar validasi | 602 dari 1.001 | **60,14%** |

Pada 204 gambar, detektor gagal menemukan tangan. Pada 195 gambar lainnya, klasifikasi huruf keliru. Pemisahan ini membantu mengukur dampak perbaikan detektor dan pengklasifikasi secara terpisah.

**Batasan.** Akurasi kamera langsung di browser belum diukur. Pencahayaan, posisi tangan, variasi isyarat, dan tangan yang saling menutupi dapat memengaruhi hasil. Signara berfokus pada pose alfabet statis. Penerjemahan percakapan BISINDO dan gerakan berurutan berada di luar cakupan proyek.

## Menjalankan proyek

```sh
git clone https://github.com/hadyannabil/bisindo-alphabet-recognition.git
cd bisindo-alphabet-recognition
```

### Web

Gunakan Node.js 24 dan npm. Aset untuk demo dan kamera sudah disertakan di [web/public](web/public).

```sh
cd web
npm ci
npm test
npm run dev
```

Buka alamat localhost yang ditampilkan Vite. Kamera membutuhkan localhost atau HTTPS. Untuk membuat dan memeriksa hasil produksi, jalankan `npm run build` lalu `npm run preview`. Jika menggunakan Vercel, pilih direktori `web`, preset Vite dan keluaran `dist`. [Dokumentasi teknis web](web/README.md) menjelaskan format model serta pengujian.

### Desktop Windows

Dari direktori utama repositori, gunakan PowerShell dan Python 3.12. Unduh [random_forest.joblib](https://github.com/hadyannabil/bisindo-alphabet-recognition/releases/download/rf-umn-baseline-v1/random_forest.joblib) dan simpan sebagai `models/random_forest.joblib`. Dataset asli tidak diperlukan untuk menjalankan aplikasi.

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\run_windows.bat
```

Untuk webcam kedua, coba `.\run_windows.bat --camera 1`. Aktifkan kamera dan tahan pose hingga stabil. Konfirmasi otomatis menunggu 0,7 detik. Klik salah satu saran untuk melengkapi kata terakhir.

<details>
<summary>Pengujian desktop di PowerShell</summary>

```powershell
$env:PYTHONPATH = "src"
.\.venv\Scripts\python.exe -m pytest -q tests
.\.venv\Scripts\python.exe -m bisindo_app.smoke
```

</details>

## Struktur kode

| Lokasi | Isi |
| --- | --- |
| [web/src](web/src) | Antarmuka web, kamera, ekstraksi fitur, dan inferensi di browser |
| [web/tests](web/tests) | Pengujian prediksi, sampel, ilustrasi, dan warna kamera |
| [src/bisindo_app](src/bisindo_app) | Aplikasi desktop, stabilisasi, dan [prediksi kata](src/bisindo_app/word_prediction.py) |
| [src/bisindo_preproc](src/bisindo_preproc) | Prapemrosesan dan ekstraksi fitur Python |
| [training](training) | Pelatihan Random Forest |
| [models](models) | Detektor tangan dan metrik model Python |

## Dataset dan kontributor

Signara dikembangkan dari proyek tim Computer Vision di Universitas Brawijaya. Hadyan Nabil Sri Kaloko berkontribusi pada prapemrosesan, rekayasa fitur, pelatihan, evaluasi, dan pengembangan aplikasi. Laporan proyek awal ditulis bersama Ammara Faheema Ghania.

Dataset yang digunakan adalah [BISINDO Indonesian Sign Language: Alphabet Image Data](https://doi.org/10.17632/ywnjpbcz8m.1) oleh S. A. Sanjaya (2024). Foto asli dataset tidak disertakan. Gambar contoh A merupakan ilustrasi. Panduan alfabet belum ditinjau oleh penutur BISINDO dan bentuk isyarat dapat berbeda antardaerah.
