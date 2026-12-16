# Catatan remake

## Yang berubah
- Katalog: daftar tipis diganti kartu produk berfoto besar, plus kolom cari dan urutan harga (termurah / tertinggi).
- Tombol WhatsApp: di navigasi (desktop), di footer sebagai tombol utama, dan tombol "Chat" melayang di HP
  (disembunyikan di HP saat animasi bongkar-pasang agar tidak menutupi kontrolnya).
- Hero: zoom senapan dikurangi dan posisinya digeser supaya tidak menabrak logo dan teks.
- Teks sedikit lebih besar dan kontras abu-abu dinaikkan.
- Font Inter Tight dan Pirata One dihosting sendiri (folder `fonts/`, `css/fonts.css`), tidak lagi bergantung ke Google Fonts.
- Meta Open Graph dan data terstruktur produk (JSON-LD, dibuat otomatis dari `js/catalog.js`).
- Dihapus dari katalog beserta fotonya: FX Crown, Benjamin Marauder, CD Predator Tactical.

## Yang tidak berubah
- Data dan kontak di `js/catalog.js`, model 3D, animasi bongkar-pasang, urutan tur gulir.

## Setelah domain jadi
- Tambahkan di `<head>` index.html: `<meta property="og:image" content="https://DOMAINMU/img/logo-512.webp">`
  dan `<meta property="og:url" content="https://DOMAINMU/">` (pratinjau link WhatsApp/medsos butuh alamat lengkap).
- Foto etalase (`img/studio/16.webp`, `17.webp`) memperlihatkan rak senapan. Cek apakah ada barang yang sudah tidak dijual.
- Riwayat git masih menyimpan foto barang yang dihapus. Jika ingin benar-benar hilang dari repo, bersihkan riwayatnya.
