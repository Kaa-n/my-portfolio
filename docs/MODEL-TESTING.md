# Panduan Uji Model Terem

Rute prototipe ini memuat `public/models/terem-v1-pbr.glb` dari URL lokal `/models/terem-v1-pbr.glb`. Scene memakai pencahayaan Three.js, bayangan, bloom, dan kontrol kamera orbit, pan, serta arah pandang bebas. Aset `TEREM` dibuat oleh uvnik dan berlisensi CC BY 4.0; halaman menampilkan atribusi ke pembuat dan sumbernya.

## Langkah menjalankan

1. Pastikan terminal berada di direktori root proyek, yaitu folder yang berisi `package.json`.
2. Pastikan file `public/models/terem-v1-pbr.glb` tersedia. File di folder `public` disajikan langsung oleh Next.js dengan URL `/models/terem-v1-pbr.glb`.
3. Jalankan server pengembangan:

   ```powershell
   npm run dev
   ```

4. Tunggu sampai terminal menampilkan alamat server lokal. Buka `http://localhost:3000/model-test` di browser.
5. Beri waktu beberapa saat untuk memuat Three.js, efek postprocessing, dan model. Browser perlu mendukung WebGL 2. File GLB beserta teksturnya dilayani lokal; model ini tidak memerlukan decoder Draco eksternal.

## Urutan pengujian

1. **Pemuatan aset:** pastikan model tampil utuh dan material terbaca. Permintaan `/models/terem-v1-pbr.glb` harus berstatus `200` atau `304`.
2. **Putar atau geser kamera:** klik kiri dan seret untuk mengorbit target saat ini. Tahan `Ctrl` sambil klik kiri dan seret untuk menggeser kamera beserta targetnya. Klik kanan dan seret untuk memutar arah pandang tanpa memindahkan posisi kamera atau mengorbit target; pada layar sentuh, satu jari tetap mengorbit.
3. **Maju/mundur dan zoom:** roda mouse menggerakkan kamera beserta target pandang maju atau mundur searah pandangan dengan jarak linear, sehingga kecepatannya tidak melambat ketika mendekati pusat model. Gerakan roda tidak dibatasi jarak dari target; pinch dua jari tetap memakai zoom dolly bawaan.
4. **Catat sudut pilihan:** atur sudut dan zoom, lalu tekan **Catat posisi**. Saat diminta, pilih folder `docs` di proyek. Catatan akan ditambahkan ke `docs/MODEL-CAMERA-POSITIONS.md` dengan posisi kamera, target pandang, jarak, azimuth, polar, dan waktu pencatatan. Browser tanpa File System Access API akan menyalin entri ke clipboard untuk ditempel manual.
5. **Perangkat dan layout:** ubah lebar browser ke ukuran mobile/tablet, lalu coba perangkat sentuh jika tersedia. Pastikan model dan tombol tidak tertutup dan tidak ada scroll horizontal.
6. **Kegagalan WebGL/aset:** buka DevTools → Console dan Network. Jika WebGL 2 tidak tersedia akan muncul pesan fallback, dan jika scene gagal dirender akan muncul tombol muat ulang.

## Jika hasil perlu disetel

- **Batas dolly:** `minDistance` dan `maxDistance` pada `OrbitControls` berlaku untuk pinch dan drag tombol tengah. Gerak roda mouse tidak dibatasi jarak dari target; kecepatan linearnya diatur oleh `WHEEL_TRAVEL_PER_PIXEL`.
- **Karakter cahaya:** ubah exposure, intensitas, warna, dan posisi sumber cahaya di komponen `Canvas`; mulai dengan perubahan kecil agar material tidak kehilangan detail.
- **Respons kontrol:** `WHEEL_TRAVEL_PER_PIXEL` di `ModelCanvas.tsx` mengatur jarak gerak roda mouse; `rotateSpeed`, `zoomSpeed`, dan `dampingFactor` pada `OrbitControls` mengatur orbit dan pinch; sensitivitas klik-kanan diatur pada handler arah pandang.
- **Posisi tersimpan:** gunakan nilai kamera dan target dari `docs/MODEL-CAMERA-POSITIONS.md` untuk menerapkan ulang sudut yang dipilih.
- **Performa:** renderer menggunakan `frameloop="demand"` dan memperbarui frame saat kontrol kamera berubah.

Untuk menghentikan server, kembali ke terminal tempat `npm run dev` berjalan lalu tekan `Ctrl+C`.