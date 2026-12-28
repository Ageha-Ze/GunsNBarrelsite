// Data situs. Katalog dari pemilik.
// `img` = cut-out transparan (img/cut/NN.webp). Isi `img` (mis. 'img/sharp-innova-tiger.webp') bila foto sudah ada; kosong = gambar siluet SVG.
export const SITE = {
  brand: "Guns N' Barrel",
  sub: 'Airgun Seeker',
  tagline: 'Senapan angin, peluru, dan teleskop — daftar lengkap dengan harga.',
  whatsapp: 'https://wa.me/628993071991',
  instagram: 'https://instagram.com/gunsnbarrel',
  email: 'yougotthethunder@gmail.com',
  whatsappLabel: '0899-3071-991',
  instagramLabel: '@gunsnbarrel',
  sharpGallery: ['img/cut/10.webp', 'img/cut/24.webp'],
  etalase: ['img/studio/16.webp', 'img/studio/17.webp'],
};

// Satu section layar penuh per kategori di tur gulir.
export const CATEGORIES = [
  { id: 'Senapan', name: 'Senapan', visual: 'rifle',
    tagline: 'Pilih laras → tentukan gaya bidik',
    desc: 'Senapan angin dari merek Canon dan Sharp Innova.' },
  { id: 'Peluru', name: 'Peluru', visual: 'pellet',
    tagline: 'Satu kaleng → banyak tembakan latihan',
    desc: 'Berbagai merek peluru (pellet) dalam kaleng, dari harga ringan sampai yang premium.' },
  { id: 'Teleskop', name: 'Teleskop', visual: 'scope',
    tagline: 'Sasaran jauh → bidikan lebih jelas',
    desc: 'Teleskop bidik untuk senapan angin dalam beberapa pilihan merek.' },
];

// price: rupiah (angka) atau null = "Tanya harga". sharp: true = varian Sharp Innova.
export const CATALOG = [
  { id: 'canon-long-super-737l', img: 'img/cut/canon-long-super-737-l.webp', iw: 1000, ih: 251, name: 'Canon Long Super 737-L', category: 'Senapan', detail: 'Kaliber 4.5 mm', price: 1400000 },
  { id: 'canon-long-bold-747l', img: 'img/cut/21.webp', iw: 1200, ih: 1054, name: 'Canon Long Bold 747-L', category: 'Senapan', detail: 'Kaliber 4.5 mm', price: 1435000 },
  { id: 'canon-lightning-802', img: 'img/cut/20.webp', iw: 1200, ih: 264, name: "Canon Lightning 802 Precizion P'1000 Silencer / L802 HPLR", category: 'Senapan', detail: 'Kaliber 4.5 mm', price: 1450000 },
  { id: 'sharp-innova-truglo', img: 'img/cut/10.webp', iw: 1200, ih: 275, name: 'Sharp Innova Truglo', category: 'Senapan', detail: 'Senapan pompa', price: 950000, sharp: true },
  { id: 'sharp-innova-short-kayu', img: 'img/cut/sharp-innova-short-kayu.webp', iw: 1000, ih: 286, name: 'Sharp Innova Short Kayu', category: 'Senapan', detail: 'Senapan pompa, popor kayu', price: 685000, sharp: true },
  { id: 'sharp-innova-tiger-truglo', img: 'img/cut/sharp-innova-tiger-truglo.webp', iw: 1000, ih: 656, name: 'Sharp Tiger Long Popor Ukir Truglo', category: 'Senapan', detail: 'Senapan pompa, popor ukir', price: 1000000 },
  { id: 'sharp-innova-tiger-r8-truglo', img: 'img/cut/sharp-tiger-r8.webp', iw: 1200, ih: 339, name: 'Sharp Tiger Long Barrel R8 Truglo', category: 'Senapan', detail: 'Senapan pompa, laras panjang', price: 1000000 },

  { id: 'jawara-pasopati', img: 'img/cut/jawara-pasopati.webp', iw: 866, ih: 473, name: 'Jawara Pasopati', category: 'Peluru', detail: '', price: 8000 },
  { id: 'jawara-gatotkaca', img: 'img/cut/jawara-gatotkaca.webp', iw: 1000, ih: 797, name: 'Jawara Gatotkaca', category: 'Peluru', detail: '', price: 7000 },
  { id: 'jawara-arjuna', img: 'img/cut/jawara-arjuna.webp', iw: 774, ih: 670, name: 'Jawara Arjuna', category: 'Peluru', detail: '', price: 8000 },
  { id: 'jawara-gr12', img: 'img/cut/jawara-gr12.webp', iw: 715, ih: 1000, name: 'Jawara GR12', category: 'Peluru', detail: '', price: 85000 },
  { id: 'sd-field-line', img: 'img/cut/sd-field-line-pak.webp', iw: 475, ih: 664, name: 'SD Field Line', category: 'Peluru', detail: 'Kotak kecil, 1 pak isi 10 Rp 65.000', price: 7000 },
  { id: 'rocket', img: 'img/cut/rocket.webp', iw: 576, ih: 572, name: 'Rocket', category: 'Peluru', detail: '', price: 89500 },
  { id: 'canon-hercules', img: 'img/cut/canon-hercules.webp', iw: 788, ih: 1000, name: 'Canon Hercules', category: 'Peluru', detail: '', price: 92000 },
  { id: 'canon-dome', img: 'img/cut/canon-dome.webp', iw: 1000, ih: 785, name: 'Canon Dome', category: 'Peluru', detail: '', price: 92000 },
  { id: 'sumo', img: 'img/cut/sumo.webp', iw: 1000, ih: 676, name: 'Sumo', category: 'Peluru', detail: '', price: 87500 },
  { id: 'greyhound', img: 'img/cut/greyhound.webp', iw: 712, ih: 735, name: 'Greyhound', category: 'Peluru', detail: 'Kaleng isi 500', price: 95000 },
  { id: 'sky-slug-135', img: 'img/cut/sky-slug-135.webp', iw: 480, ih: 532, name: 'SKY Slug 13.5 grain', category: 'Peluru', detail: 'Slug 4.5 mm', price: 120000 },
  { id: 'sky-slug-141', img: 'img/cut/sky-slug-141.webp', iw: 480, ih: 421, name: 'SKY Slug 14.1 grain', category: 'Peluru', detail: 'Slug 4.5 mm', price: 120000 },
  { id: 'sky-slug-15', img: 'img/cut/sky-slug-15.webp', iw: 480, ih: 479, name: 'SKY Slug 15 grain', category: 'Peluru', detail: 'Slug 4.5 mm', price: 120000 },
  { id: 'sky-slug-16', img: 'img/cut/sky-slug-16.webp', iw: 480, ih: 407, name: 'SKY Slug 16 grain', category: 'Peluru', detail: 'Slug 4.5 mm', price: 120000 },
  { id: 'jsb-exact-monster', img: 'img/cut/jsb-exact-monster.webp', iw: 480, ih: 480, name: 'JSB Exact Monster Diabolo', category: 'Peluru', detail: 'Kaleng isi 400', price: 185000 },
  { id: 'rws-superdome', img: 'img/cut/rws-superdome.webp', iw: 480, ih: 429, name: 'RWS Superdome Field Line', category: 'Peluru', detail: 'Kaleng isi 500, ecer 50 butir Rp 20.000', price: 190000 },
  { id: 'samyang', img: 'img/cut/samyang.webp', iw: 480, ih: 430, name: 'Samyang', category: 'Peluru', detail: 'Kaleng isi 180', price: 155000 },
  { id: 'sharp-diabolo', img: 'img/cut/sharp-diabolo.webp', iw: 440, ih: 450, name: 'Sharp Diabolo', category: 'Peluru', detail: 'Kotak kecil', price: 5000 },
  { id: 'rws-md', img: 'img/cut/rws-md.webp', iw: 440, ih: 450, name: 'RWS MD', category: 'Peluru', detail: 'Kotak kecil', price: 7000 },

  { id: 'spike', img: 'img/cut/spike.webp', iw: 798, ih: 829, name: 'Spike', category: 'Teleskop', detail: '', price: 400000 },
  { id: 'marcool', img: 'img/cut/marcool.webp', iw: 1200, ih: 556, name: 'Marcool', category: 'Teleskop', detail: '', price: 650000 },
  { id: 'retarget', img: 'img/cut/retarget.webp', iw: 804, ih: 182, name: 'Retarget', category: 'Teleskop', detail: '', price: 420000 },
  { id: 'bsa-black-powder', img: 'img/cut/bsa-black-powder.webp', iw: 901, ih: 639, name: 'BSA Black Powder', category: 'Teleskop', detail: '', price: 325000 },
];
