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
    desc: 'Senapan angin pompa dan PCP dari beberapa merek, dari Sharp Innova sampai Benjamin Marauder.' },
  { id: 'Peluru', name: 'Peluru', visual: 'pellet',
    tagline: 'Satu kaleng → banyak tembakan latihan',
    desc: 'Berbagai merek peluru (pellet) dalam kaleng, dari harga ringan sampai yang premium.' },
  { id: 'Teleskop', name: 'Teleskop', visual: 'scope',
    tagline: 'Sasaran jauh → bidikan lebih jelas',
    desc: 'Teleskop bidik untuk senapan angin dalam beberapa pilihan merek.' },
];

// price: rupiah (angka) atau null = "Tanya harga". sharp: true = varian Sharp Innova.
export const CATALOG = [
  { id: 'canon-long-super-737l', img: 'img/cut/14.webp', name: 'Canon Long Super 737-L', category: 'Senapan', detail: 'Kaliber 4.5 mm', price: 1400000 },
  { id: 'canon-long-bold-747l', img: 'img/cut/21.webp', name: 'Canon Long Bold 747-L', category: 'Senapan', detail: 'Kaliber 4.5 mm', price: 1435000 },
  { id: 'canon-lightning-802', img: 'img/cut/20.webp', name: "Canon Lightning 802 Precizion P'1000 Silencer / L802 HPLR", category: 'Senapan', detail: 'Kaliber 4.5 mm', price: 1450000 },
  { id: 'sharp-innova-truglo', img: 'img/cut/10.webp', name: 'Sharp Innova Truglo', category: 'Senapan', detail: 'Senapan pompa', price: 950000, sharp: true },
  { id: 'sharp-innova-tiger', img: 'img/cut/12.webp', name: 'Sharp Innova Tiger', category: 'Senapan', detail: 'Senapan pompa', price: 685000, sharp: true },
  { id: 'sharp-innova-short-kayu', img: 'img/cut/sharp-innova-short-kayu.webp', name: 'Sharp Innova Short Kayu', category: 'Senapan', detail: 'Senapan pompa, popor kayu', price: 685000, sharp: true },
  { id: 'sharp-innova-tiger-truglo', img: 'img/cut/sharp-innova-tiger-truglo.webp', name: 'Sharp Innova Tiger Truglo', category: 'Senapan', detail: 'Senapan pompa', price: 1000000, sharp: true },
  { id: 'sharp-innova-tiger-r8-truglo', img: 'img/cut/sharp-tiger-r8.webp', name: 'Sharp Innova Tiger Long Barrel R8 Truglo', category: 'Senapan', detail: 'Senapan pompa, laras panjang', price: 1000000, sharp: true },
  { id: 'cd-predator-tactical', img: 'img/cut/cd-predator-tactical.webp', name: 'CD Predator Tactical', category: 'Senapan', detail: 'Senapan PCP', price: 2400000 },
  { id: 'fx-crown', img: 'img/cut/fx-crown.webp', name: 'FX Crown', category: 'Senapan', detail: 'Kaliber 4.5 mm', price: null },
  { id: 'benjamin-marauder', img: 'img/cut/benjamin-marauder.webp', img2: 'img/cut/13.webp', name: 'Benjamin Marauder', category: 'Senapan', detail: '', price: 1650000 },

  { id: 'jawara-pasopati', img: 'img/cut/jawara-pasopati.webp', name: 'Jawara Pasopati', category: 'Peluru', detail: '', price: 8000 },
  { id: 'jawara-gatotkaca', img: 'img/cut/jawara-gatotkaca.webp', name: 'Jawara Gatotkaca', category: 'Peluru', detail: '', price: 7000 },
  { id: 'jawara-arjuna', img: 'img/cut/jawara-arjuna.webp', name: 'Jawara Arjuna', category: 'Peluru', detail: '', price: 8000 },
  { id: 'jawara-gr12', img: 'img/cut/jawara-gr12.webp', name: 'Jawara GR12', category: 'Peluru', detail: '', price: 85000 },
  { id: 'sd-field-line', img: 'img/cut/sd-field-line.webp', name: 'SD Field Line', category: 'Peluru', detail: '', price: 7000 },
  { id: 'rocket', img: 'img/cut/rocket.webp', name: 'Rocket', category: 'Peluru', detail: '', price: 90000 },
  { id: 'canon-hercules', img: 'img/cut/canon-hercules.webp', name: 'Canon Hercules', category: 'Peluru', detail: '', price: 92000 },
  { id: 'canon-dome', img: 'img/cut/canon-dome.webp', name: 'Canon Dome', category: 'Peluru', detail: '', price: 92000 },
  { id: 'sumo', img: 'img/cut/sumo.webp', name: 'Sumo', category: 'Peluru', detail: '', price: 89000 },
  { id: 'greyhound', img: 'img/cut/greyhound.webp', name: 'Greyhound', category: 'Peluru', detail: '', price: 96000 },

  { id: 'spike', img: 'img/cut/spike.webp', name: 'Spike', category: 'Teleskop', detail: '', price: 400000 },
  { id: 'marcool', img: 'img/cut/marcool.webp', name: 'Marcool', category: 'Teleskop', detail: '', price: 650000 },
  { id: 'retarget', img: 'img/cut/retarget.webp', name: 'Retarget', category: 'Teleskop', detail: '', price: 420000 },
  { id: 'bsa-black-powder', img: 'img/cut/bsa-black-powder.webp', name: 'BSA Black Powder', category: 'Teleskop', detail: '', price: 325000 },
];
