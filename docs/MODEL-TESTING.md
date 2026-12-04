# Panduan Uji Model Terem

Rute prototipe ini memuat `public/models/terem-v1-pbr.glb` dari URL lokal `/models/terem-v1-pbr.glb`. Scene memakai pencahayaan Three.js, fog atmosferik, halo lembut pada emitter biru, cahaya merah jarak dekat, salju bergerak, bayangan, dan bloom. Kamera memberi parallax mouse halus dengan respons simetris yang berpusat pada titik tengah saat kontrol kamera manual nonaktif. Posisi terakhir dipertahankan saat pointer keluar dari kanvas atau jendela browser; efek dimatikan jika `prefers-reduced-motion` aktif. Kontrol orbit, pan, dan zoom nonaktif secara default dan hanya aktif jika sakelar di komponen halaman diubah. Aset `TEREM` dibuat oleh uvnik dan berlisensi CC BY 4.0; halaman menampilkan atribusi ke pembuat dan sumbernya.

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
2. **Parallax mouse:** saat kontrol kamera manual nonaktif, gerakkan pointer menjauhi dan mendekati tengah scene; pergeseran harus halus dan simetris, tidak berlebihan. Pindahkan pointer keluar kanvas lalu keluar jendela browser; kamera harus menahan posisi terakhir, bukan kembali ke tengah. Efek ini tidak aktif jika `prefers-reduced-motion` diaktifkan.
3. **Kontrol kamera:** fitur ini nonaktif secara default. Untuk mengaktifkannya, ubah `CAMERA_CONTROLS_ENABLED` menjadi `true` di `src/components/model-test/ModelTestExperience.tsx`. Setelah aktif, klik kiri dan seret untuk mengorbit; `Ctrl` + klik kiri dan seret untuk menggeser kamera beserta targetnya; klik kanan dan seret untuk mengubah arah pandang tanpa memindahkan posisi kamera.
4. **Maju/mundur dan zoom:** hanya saat kontrol kamera aktif, roda mouse menggerakkan kamera beserta target pandang maju atau mundur searah pandangan dengan jarak linear. Pinch dua jari memakai zoom dolly bawaan.
5. **Catat sudut pilihan:** saat kontrol aktif, atur sudut dan zoom lalu tekan **Catat posisi**. Pilih folder `docs` di proyek; catatan ditambahkan ke `docs/MODEL-CAMERA-POSITIONS.md`. Browser tanpa File System Access API akan menyalin entri ke clipboard untuk ditempel manual.
6. **Perangkat dan layout:** ubah lebar browser ke ukuran mobile/tablet, lalu coba perangkat sentuh jika tersedia. Pastikan model dan tombol tidak tertutup dan tidak ada scroll horizontal.
7. **Kegagalan WebGL/aset:** buka DevTools → Console dan Network. Jika WebGL 2 tidak tersedia akan muncul pesan fallback, dan jika scene gagal dirender akan muncul tombol muat ulang.

## Jika hasil perlu disetel

- **Kontrol kamera:** ubah `CAMERA_CONTROLS_ENABLED` di `src/components/model-test/ModelTestExperience.tsx` menjadi `true` untuk mengaktifkan orbit, pan, arah pandang bebas, dan zoom. Nilai `false` mengunci kamera pada sudut awal.
- **Batas dolly:** saat kontrol aktif, `minDistance` dan `maxDistance` pada `OrbitControls` berlaku untuk pinch dan drag tombol tengah. Gerak roda mouse tidak dibatasi jarak dari target; kecepatan linearnya diatur oleh `WHEEL_TRAVEL_PER_PIXEL`.
- **Karakter cahaya:** ubah parameter pencahayaan, kabut, material, dan bloom di `src/components/model-test/sceneLighting.ts` (lihat panduan lengkap bergaya Blender di [MODEL-LIGHTING-GUIDE.md](./MODEL-LIGHTING-GUIDE.md)). Mulai dengan perubahan kecil agar material tidak kehilangan detail.
- **Respons kontrol:** `WHEEL_TRAVEL_PER_PIXEL` di `ModelCanvas.tsx` mengatur jarak gerak roda mouse; `rotateSpeed`, `zoomSpeed`, dan `dampingFactor` pada `OrbitControls` mengatur orbit dan pinch; sensitivitas klik-kanan diatur pada handler arah pandang.
- **Posisi tersimpan:** gunakan nilai kamera dan target dari `docs/MODEL-CAMERA-POSITIONS.md` untuk menerapkan ulang sudut yang dipilih.
- **Performa dan gerak:** renderer berjalan kontinu untuk menganimasikan salju; jumlah partikel dibatasi di `SNOW_PARTICLE_COUNT`. Mode `prefers-reduced-motion` menghentikan animasi dan mengembalikan renderer ke `frameloop="demand"`.

Untuk menghentikan server, kembali ke terminal tempat `npm run dev` berjalan lalu tekan `Ctrl+C`.