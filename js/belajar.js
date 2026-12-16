// Section edukasi "Ngulik Airgun": tab topik, kamus kilat, kuis.
// Isi ditulis sendiri berdasarkan modul belajar pemilik. Bukan nasihat hukum.
import { SITE } from './catalog.js?v=20261216b';

const TOPICS = [
  {
    id: 'mulai', label: 'Mulai dari sini', title: 'Peta besar: senapan angin itu apa sih?',
    lead: 'Senapan angin mendorong mimis (pellet) pakai tekanan udara, bukan mesiu. Kedengarannya simpel, tapi pilihannya banyak. Biar nggak zonk, ikuti urutan ini, jangan loncat langsung ke merek.',
    blocks: [
      { t: 'steps', title: '7 langkah milih senapan', items: [
        '<b>Tentuin tujuan.</b> Latihan target, santai, atau yang lain? Target butuh akurasi, santai butuh yang gampang dipakai.',
        '<b>Tentuin jarak asli.</b> Kalau cuma nembak dekat, nggak perlu perangkat ala sniper.',
        '<b>Pilih sistem tenaga</b> (lihat tab Tenaga) sesuai alat yang kamu punya dan budget.',
        '<b>Cek ergonomi.</b> Berat, panjang, bentuk popor, rasa pelatuk. Kalau bisa, pegang dulu sebelum beli.',
        '<b>Single shot atau magazine?</b> Single shot simpel dan fokus, magazine lebih cepat. Nggak ada yang mutlak menang.',
        '<b>Cek spare part dan teknisi.</b> Seal, magazine, dan tukang servis gampang dicari atau nggak?',
        '<b>Hitung budget total.</b> Senapan, teleskop, mount, alat isi, mimis, case, target. Jangan habiskan semua di senapannya.'] },
      { t: 'tip', title: 'Rumus anak baru', text: 'Gampang dipakai + gampang dirawat + konsisten + spare part ada + sesuai kebutuhan. Naik spek nanti, setelah kamu paham selera sendiri.' },
      { t: 'cards', title: 'Tenaga besar belum tentu jago', items: [
        { h: 'Angka vs hasil', p: 'Tenaga biasanya diukur pakai fps, m/s, atau joule. Angka gede memang gaya, tapi di target shooting yang dinilai: mimisnya jatuh di titik yang sama berulang-ulang atau nggak.' },
        { h: 'Konsisten > galak', p: 'Senapan tenaga sedang yang konsisten hampir selalu lebih berguna daripada yang bertenaga besar tapi tembakannya melebar. Mimis yang terlalu ngebut juga bisa jadi goyang.' }] },
    ],
  },
  {
    id: 'tenaga', label: 'Tenaga', title: 'Sistem tenaga: dari mana dorongannya?',
    lead: 'Ini keputusan pertama yang bikin beda budget, perawatan, dan rasa nembak. Kenali empat jenisnya.',
    blocks: [
      { t: 'cards', items: [
        { h: 'Pegas (spring piston)', p: 'Pegas ditekan lalu dilepas, jadi nggak perlu alat tambahan. Praktis, tapi hentakannya terasa dan hasilnya agak bergantung teknik kamu.', tag: 'Cocok: latihan santai' },
        { h: 'Pompa (multi-pump / uklik)', p: 'Dipompa dengan tuas di senapan sebelum tiap tembakan. Sederhana dan nggak butuh tabung. Tapi jumlah pompaan yang nggak seragam bikin hasil bisa naik turun.', tag: 'Cocok: pemula yang mau simpel' },
        { h: 'PCP', p: 'Punya tabung berisi udara bertekanan tinggi, satu isian bisa puluhan tembakan. Pelepasan udaranya stabil, jadi konsisten dan recoil kecil. Harga: butuh alat isi, perawatan, dan total biaya lebih besar.', tag: 'Cocok: target serius' },
        { h: 'CO2', p: 'Pakai kapsul gas. Praktis untuk pistol dan senapan ringan, tapi performanya ikut suhu dan kapsulnya jadi biaya yang terus berulang.', tag: 'Cocok: yang mau praktis' }] },
      { t: 'table', title: 'Adu cepat', head: ['Sistem', 'Alat tambahan', 'Konsistensi', 'Biaya awal'],
        rows: [['Pegas', 'Nggak perlu', 'Sedang, tergantung teknik', 'Rendah'],
               ['Pompa', 'Nggak perlu', 'Sedang', 'Rendah'],
               ['PCP', 'Alat isi udara', 'Tinggi', 'Tinggi'],
               ['CO2', 'Kapsul CO2', 'Sedang, ikut suhu', 'Rendah + biaya kapsul']] },
      { t: 'warn', title: 'Khusus PCP, ini nggak boleh main-main', items: [
        'Jangan isi melebihi tekanan kerja maksimum yang tertulis di senapan atau manualnya.',
        'Udara harus bersih (bebas air dan oli), sambungan harus sehat. Tabung bertekanan juga punya jadwal uji berkala.',
        'Ragu sama alat isi atau tabung? Tanya teknisi yang paham. Jangan coba-coba.'] },
    ],
  },
  {
    id: 'scope', label: 'Teleskop', title: 'Teleskop: bukan cuma soal angka gede',
    lead: 'Banyak yang pusing sama istilah teleskop. Padahal kuncinya satu: pahami arti tiap angka, cocokkan sama jarak dan kebutuhanmu.',
    blocks: [
      { t: 'cards', title: 'Baca kode 4-16 x 44', items: [
        { h: '4-16', p: 'Rentang pembesaran. Putar ring zoom antara 4 kali sampai 16 kali.' },
        { h: '44', p: 'Diameter lensa depan (objective) dalam milimeter. Lensa besar menangkap lebih banyak cahaya, tapi teleskopnya jadi lebih besar dan berat.' },
        { h: 'Pembesaran tinggi?', p: 'Bidang pandang menyempit dan goyangan tangan terasa lebih parah. Jadi tinggi bukan otomatis lebih baik.' }] },
      { t: 'table', title: 'Gambaran cepat', head: ['Rentang', 'Cocok untuk'],
        rows: [['3-9 x 40', 'Jarak dekat sampai menengah, ringan, ramah pemula'],
               ['4-16 x 44', 'Serbaguna, kompromi bagus antara bidang pandang dan zoom'],
               ['6-24 x 50', 'Target jauh. Butuh posisi dan sandaran yang stabil']] },
      { t: 'cards', title: 'Istilah yang sering bikin bingung', items: [
        { h: 'FFP vs SFP', p: 'FFP: garis bidik ikut membesar saat zoom, tanda di reticle selalu pas dengan target. SFP: ukuran garis bidik tetap, tanda reticle cuma akurat di satu pembesaran. Buat pemula, SFP sudah cukup dan lebih enak dibaca.' },
        { h: 'Parallax', p: 'Kalau fokus teleskop nggak sesuai jarak target, garis bidik bisa tampak geser saat posisi matamu geser. Hasilnya meleset. Kalau jarak tembakmu sering berubah, cari yang ada penyetel parallax.' },
        { h: 'Eye relief', p: 'Jarak nyaman dari mata ke lensa belakang. Terlalu dekat berisiko kena mata saat recoil, terlalu jauh gambarnya kepotong.' },
        { h: 'MOA vs MRAD', p: 'Dua-duanya satuan sudut untuk koreksi. Di 100 meter, 1 MOA kira-kira 2,9 cm dan 1 MRAD tepat 10 cm. Pakai satuan yang sama antara reticle dan turret, jangan dicampur.' }] },
      { t: 'list', title: 'Soal mount (sering dilupakan)', items: [
        'Diameter tabung teleskop (misalnya 25,4 mm atau 30 mm) harus pas dengan ring mount.',
        'Jenis rail harus cocok: dovetail (sering 11 mm) atau Picatinny/Weaver.',
        'Tinggi mount harus pas supaya pipi nempel enak di popor dan lensa depan nggak nyentuh laras.',
        'Mount kendur bikin titik tembak pindah-pindah. Jangan pelit di bagian ini.',
        'Untuk senapan pegas, pilih teleskop yang memang tahan recoil khas senapan angin.'] },
    ],
  },
  {
    id: 'laras', label: 'Laras', title: 'Laras: tempat akurasi ditentukan',
    lead: 'Sistem tenaga yang ngasih dorongan, tapi laras yang nentuin arah. Banyak penembak menganggap laras komponen paling menentukan akurasi.',
    blocks: [
      { t: 'cards', items: [
        { h: 'Rifling', p: 'Alur spiral halus di dalam laras. Bikin mimis berputar di porosnya, kayak bola yang dilempar dengan putaran. Hasilnya mimis lurus dan stabil, grouping lebih rapat.' },
        { h: 'Full vs partial rifled', p: 'Full rifled: alur sepanjang laras, paling umum dan dikenal akurat. Partial rifled: alur cuma di sebagian laras, lebih jarang dan biasanya untuk keperluan atau mimis tertentu.' },
        { h: 'Choke', p: 'Penyempitan kecil di ujung laras untuk menekan mimis supaya lebih rapat. Non-choke diameternya stabil dari pangkal ke ujung dan sering dipilih untuk kompetisi. Nggak ada yang otomatis lebih baik, tergantung senapan dan mimisnya.' },
        { h: 'Panjang laras', p: 'Pendek: ringan, ringkas, enak digerakkan, tapi biasanya kurang stabil untuk jarak jauh. Panjang: lebih stabil di jarak jauh, tapi lebih berat dan kurang praktis dibawa.' }] },
      { t: 'tip', title: 'Diameter dalam harus cocok sama mimis', text: 'Kalau terlalu longgar, tekanan bocor dan mimis nggak berputar stabil. Kalau terlalu sempit, mimis macet atau tekanan melonjak. Makanya senapan tertentu "doyan" mimis tertentu.' },
      { t: 'list', title: 'Rawat laras biar tetap konsisten', items: [
        'Bersihkan berkala pakai alat khusus laras, bukan benda sembarangan yang bisa menggores.',
        'Jangan biarkan kotoran dan residu menumpuk. Endapan mengganggu jalur mimis dan merusak akurasi.',
        'Ikuti petunjuk produsen soal cairan dan cara bersih. Ragu? Tanya teknisi.',
        'Habis bersihkan atau ganti jenis mimis, tembak beberapa kali dulu sebelum menilai grouping.',
        'Jangan masukkan mimis penyok atau kotor ke laras.'] },
      { t: 'note', text: 'Soal ganti laras: di PCP banyak yang bisa diganti. Merek yang sering disebut penembak antara lain Lothar Walther (dikaitkan dengan akurasi tinggi) dan Greyhound (sering disebut nilai terbaik). Itu reputasi, bukan hasil uji kami, jadi baca ulasan pengguna juga, dan tanya teknisi dulu supaya pemasangannya aman.' },
    ],
  },
  {
    id: 'peluru', label: 'Peluru', title: 'Mimis dan slug: yang paling sering diremehkan',
    lead: 'Mimis yang cocok sering lebih ngaruh ke grouping daripada ganti senapan. Jadi sebelum upgrade mahal, coba dulu ini.',
    blocks: [
      { t: 'cards', title: 'Kenali bentuknya', items: [
        { h: 'Diabolo (domed)', p: 'Kepala bulat, ada pinggang dan rok. Serbaguna dan paling umum.' },
        { h: 'Wadcutter', p: 'Kepala rata. Lubang di kertas target kelihatan bersih, enak dibaca untuk latihan target.' },
        { h: 'Pointed', p: 'Ujung runcing, untuk keperluan tertentu. Runcing nggak otomatis lebih akurat.' },
        { h: 'Slug', p: 'Tanpa pinggang, bentuk seperti peluru. Umumnya untuk PCP tertentu, butuh laras dan setelan yang cocok.' }] },
      { t: 'cards', title: 'Hal teknis yang perlu kamu tahu', items: [
        { h: 'Kaliber', p: 'Harus sama dengan senapan. 4,5 mm (.177) paling umum. Ukuran nggak cocok bisa bikin macet, bocor tekanan, dan hasil jelek.' },
        { h: 'Grain', p: 'Satuan bobot mimis, 1 grain sekitar 0,065 gram. Ringan biasanya lebih cepat, berat lebih lambat. Nggak ada yang pasti terbaik.' },
        { h: 'BC (ballistic coefficient)', p: 'Kemampuan proyektil melawan hambatan udara dan angin. Slug bentuknya ramping, BC-nya tinggi, jadi stabil di jarak menengah sampai jauh.' },
        { h: 'Fly shot', p: 'Satu tembakan yang nyasar jauh dari kelompok lubang lainnya. Biasanya gara-gara mimis nggak seragam, laras kotor, atau teknik.' }] },
      { t: 'tip', title: 'Setiap senapan punya selera', text: 'Dua senapan dengan model sama bisa doyan mimis yang beda. Jangan menyimpulkan satu mimis bagus atau jelek dari satu sesi. Dan daftar "mimis terbaik" di artikel toko itu sifatnya promosi, anggap titik awal lalu uji sendiri.' },
      { t: 'steps', title: 'Uji grouping, caranya', items: [
        'Siapkan senapan dan setelan yang sama, jarak yang sama, sandaran stabil (sandbag atau shooting rest).',
        'Tembak satu seri dengan jumlah sama untuk tiap jenis mimis, misalnya 5 atau 10 tembakan, di target berbeda.',
        'Ukur sebaran lubang terjauh di tiap target. Yang paling rapat adalah kandidat terbaik.',
        'Catat jenis mimis, hasil, dan kondisi. Ulangi untuk memastikan bukan kebetulan.',
        'Kalau sudah cocok, baru beli dalam jumlah banyak.'] },
      { t: 'note', text: 'Simpan mimis di wadah tertutup, kering, dan jangan sampai kebentur. Pisahkan yang penyok, karena bisa merusak grouping dan mengganggu laras.' },
    ],
  },
  {
    id: 'aman', label: 'Keselamatan', title: 'Aman dulu, seru belakangan',
    lead: 'Mimis senapan angin bisa melukai serius, terutama mata, dan bisa memantul dari permukaan keras. Keselamatan itu soal kebiasaan, bukan hafalan sekali.',
    blocks: [
      { t: 'steps', title: '4 aturan inti', items: [
        '<b>Anggap senapan selalu terisi.</b> Sekalipun yakin kosong.',
        '<b>Moncong selalu ke arah aman.</b> Nggak pernah ke orang, hewan, rumah, kendaraan, atau jalan.',
        '<b>Jari di luar pelatuk</b> sampai target jelas dan kamu benar-benar siap menembak.',
        '<b>Kenali target dan apa yang ada di belakangnya.</b> Mimis bisa menembus, memantul, atau lewat.'] },
      { t: 'cards', title: 'Rutinitas', items: [
        { h: 'Sebelum', p: 'Periksa senapan dan alat isi, pakai kacamata, pastikan area aman, dan nggak ada anak atau orang lewat.' },
        { h: 'Saat', p: 'Moncong aman, jari di luar pelatuk, fokus ke target, berhenti kalau ada orang masuk area.' },
        { h: 'Sesudah', p: 'Pastikan senapan aman dan nggak terisi, simpan di tempat yang tak terjangkau anak atau orang tak berwenang, jangan ditinggal tanpa pengawasan.' }] },
      { t: 'list', title: 'Kapan harus berhenti nembak', items: [
        'Area ramai atau ada orang masuk jalur tembak.',
        'Target nggak jelas, atau kamu nggak tahu apa yang ada di belakangnya.',
        'Cahaya buruk, cuaca bahaya, atau alat bermasalah.',
        'Kamu lagi capek, buru-buru, atau terganggu.'] },
      { t: 'warn', title: 'Backstop bukan sembarang tembok', items: [
        'Pakai penahan yang memang dirancang menghentikan mimis. Permukaan keras bisa memantulkan mimis balik ke kamu.',
        'Mengarahkan senapan ke teman "cuma bercanda" tetap kecelakaan yang menunggu terjadi. Fitur safety membantu, tapi nggak menggantikan disiplin.'] },
    ],
  },
  {
    id: 'aturan', label: 'Aturan main', title: 'Aturan main di Indonesia',
    lead: 'Ini bagian yang sering dilewatkan. Dirangkum dari sumber hukum publik, jadi bukan nasihat hukum. Aturan bisa berubah, jadi cek sumber resmi.',
    blocks: [
      { t: 'cards', items: [
        { h: 'Golongannya', p: 'Menurut Peraturan Kapolri No. 8 Tahun 2012, pistol angin, senapan angin, dan airsoft gun termasuk senjata api untuk kepentingan olahraga. Jadi penyalahgunaannya bisa diperlakukan seperti penyalahgunaan senjata api.' },
        { h: 'Impor', p: 'Pemasukan dari luar negeri diberikan kepada importir yang punya surat keterangan atau rekomendasi dari Kapolri.' },
        { h: 'Izin pemilikan', p: 'Pemohon mengajukan izin ke Kapolda lewat Direktur Intelijen Keamanan, tembusan ke Kapolres. Persyaratan yang tercantum antara lain rekomendasi Pengprov Perbakin, fotokopi izin impor, SKCK, surat keterangan sehat dan psikologi dari Polri, serta kartu anggota klub menembak di bawah Perbakin.' },
        { h: 'Tempat pakai', p: 'Senjata api olahraga nggak boleh dipakai di luar lokasi latihan, pertandingan, dan berburu.' }] },
      { t: 'tip', title: 'Jadi, praktisnya?', text: 'Pembeli umumnya perlu jalur izin dan keanggotaan klub. Kalau mau mulai serius, tanya langsung ke Perbakin atau Polres setempat. Itu langkah paling aman, dan sumbernya resmi.' },
    ],
  },
];

const GLOSSARY = [
  ['Backstop', 'Penahan di belakang target yang menghentikan mimis.'],
  ['BC', 'Ballistic coefficient. Kemampuan proyektil melawan hambatan udara dan angin.'],
  ['Choke', 'Penyempitan kecil di ujung laras.'],
  ['Diabolo', 'Bentuk mimis klasik dengan pinggang dan rok.'],
  ['Eye relief', 'Jarak nyaman mata ke lensa belakang teleskop.'],
  ['FFP', 'First Focal Plane. Reticle ikut membesar saat zoom.'],
  ['Fly shot', 'Tembakan yang menyimpang jauh dari kelompok lubang lainnya.'],
  ['fps', 'Feet per second, ukuran kecepatan mimis.'],
  ['Grain', 'Satuan bobot mimis, sekitar 0,065 gram.'],
  ['Grouping', 'Sebaran lubang tembak di target. Makin rapat makin bagus.'],
  ['Joule', 'Satuan energi mimis.'],
  ['Magazine', 'Penampung beberapa mimis.'],
  ['MOA', 'Minute of Angle, satuan sudut untuk koreksi bidikan.'],
  ['MRAD', 'Milliradian, satuan sudut metrik. 1 MRAD = 10 cm di 100 m.'],
  ['Mount', 'Dudukan teleskop pada rail.'],
  ['Multi-pump', 'Senapan yang dipompa beberapa kali di badannya (uklik).'],
  ['Objective', 'Lensa depan teleskop.'],
  ['Parallax', 'Garis bidik tampak geser terhadap target karena posisi mata.'],
  ['PCP', 'Pre-Charged Pneumatic. Senapan dengan tabung udara bertekanan.'],
  ['Pellet / mimis', 'Proyektil senapan angin.'],
  ['Plinking', 'Nembak santai ke sasaran sederhana.'],
  ['Recoil', 'Hentakan balik saat menembak.'],
  ['Reticle', 'Garis bidik di dalam teleskop.'],
  ['Rifling', 'Alur spiral di dalam laras yang bikin mimis berputar dan stabil.'],
  ['SFP', 'Second Focal Plane. Reticle ukuran tetap saat zoom.'],
  ['Single shot', 'Satu mimis dimasukkan manual tiap tembakan.'],
  ['Slug', 'Proyektil tanpa pinggang dengan BC tinggi.'],
  ['Spring piston', 'Senapan bertenaga pegas dan piston.'],
  ['Turret', 'Kenop penyetel di teleskop.'],
  ['Wadcutter', 'Mimis kepala rata.'],
  ['Zeroing', 'Menyetel teleskop supaya titik bidik sama dengan titik tembak di jarak tertentu.'],
];

const QUIZ = [
  { q: 'Teleskop 4-16 x 44. Angka 44 itu artinya apa?', o: ['Pembesaran maksimum 44 kali', 'Diameter lensa depan 44 mm', 'Jarak ideal 44 meter', 'Berat teleskop 44 gram'], a: 1,
    e: 'Angka setelah "x" adalah diameter objective dalam milimeter. Pembesarannya 4 sampai 16 kali.' },
  { q: 'Apa fungsi rifling di dalam laras?', o: ['Mengurangi suara', 'Bikin mimis berputar sehingga lebih stabil', 'Menambah tekanan udara', 'Mencegah karat'], a: 1,
    e: 'Alur spiral membuat mimis berputar di porosnya, jadi lurus dan stabil, grouping lebih rapat.' },
  { q: 'Garis bidik tampak geser saat posisi mata berubah. Biasanya itu gejala apa?', o: ['Eye relief kurang', 'Parallax belum disetel', 'Mimis terlalu berat', 'Laras bengkok'], a: 1,
    e: 'Kalau fokus teleskop nggak sesuai jarak target, terjadi parallax. Penyetel parallax membantu di jarak yang bervariasi.' },
  { q: 'Kamu mau tahu mimis mana yang paling cocok di senapanmu. Cara paling benar?', o: ['Ikut daftar mimis terbaik di artikel toko', 'Tembak sekali tiap jenis, pilih yang kena tengah', 'Uji grouping: seri sama, jarak sama, sandaran stabil, bandingkan sebarannya', 'Pilih yang paling mahal'], a: 2,
    e: 'Tiap senapan punya selera. Uji terkontrol dengan jumlah tembakan sama, lalu pilih yang sebarannya paling rapat.' },
  { q: 'Mana yang BUKAN satu dari 4 aturan inti keselamatan?', o: ['Anggap senapan selalu terisi', 'Jari di luar pelatuk sampai siap menembak', 'Moncong selalu ke arah yang aman', 'Selalu isi tabung sampai penuh maksimal'], a: 3,
    e: 'Justru jangan pernah mengisi melebihi tekanan kerja maksimum yang tertulis di senapan atau manualnya.' },
];

const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function blockHTML(b) {
  const title = b.title ? `<h4 class="ng-h4">${b.title}</h4>` : '';
  switch (b.t) {
    case 'cards':
      return `<div class="ng-block">${title}<div class="ng-cards">${b.items.map((c) => `<article class="ng-card"><h5>${c.h}</h5><p>${c.p}</p>${c.tag ? `<span class="ng-tag">${c.tag}</span>` : ''}</article>`).join('')}</div></div>`;
    case 'steps':
      return `<div class="ng-block">${title}<ol class="ng-steps">${b.items.map((i) => `<li>${i}</li>`).join('')}</ol></div>`;
    case 'list':
      return `<div class="ng-block">${title}<ul class="ng-list">${b.items.map((i) => `<li>${i}</li>`).join('')}</ul></div>`;
    case 'table':
      return `<div class="ng-block">${title}<div class="ng-tablewrap"><table class="ng-table"><thead><tr>${b.head.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${b.rows.map((r) => `<tr>${r.map((c, i) => (i === 0 ? `<th scope="row">${c}</th>` : `<td>${c}</td>`)).join('')}</tr>`).join('')}</tbody></table></div></div>`;
    case 'tip':
      return `<aside class="ng-callout ng-tip"><b>${b.title}</b><p>${b.text}</p></aside>`;
    case 'warn':
      return `<aside class="ng-callout ng-warn"><b>${b.title}</b><ul>${b.items.map((i) => `<li>${i}</li>`).join('')}</ul></aside>`;
    case 'note':
      return `<p class="ng-note">${b.text}</p>`;
    default:
      return '';
  }
}

function panelHTML(t) {
  return `<h3 class="ng-title">${t.title}</h3><p class="ng-lead">${t.lead}</p>${t.blocks.map(blockHTML).join('')}`;
}

function setupTabs(root) {
  const tabs = $('#ng-tabs', root), panel = $('#ng-panel', root);
  tabs.innerHTML = TOPICS.map((t, i) => `<button type="button" role="tab" id="ngt-${t.id}" aria-controls="ng-panel" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-i="${i}">${t.label}</button>`).join('');
  const btns = [...tabs.querySelectorAll('button')];
  const show = (i, focus) => {
    btns.forEach((b, k) => { b.setAttribute('aria-selected', String(k === i)); b.tabIndex = k === i ? 0 : -1; });
    panel.setAttribute('aria-labelledby', btns[i].id);
    panel.innerHTML = panelHTML(TOPICS[i]);
    if (focus) btns[i].focus();
    btns[i].scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  };
  tabs.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) show(+b.dataset.i, false); });
  tabs.addEventListener('keydown', (e) => {
    const cur = btns.findIndex((b) => b.getAttribute('aria-selected') === 'true');
    let n = -1;
    if (e.key === 'ArrowRight') n = (cur + 1) % btns.length;
    else if (e.key === 'ArrowLeft') n = (cur - 1 + btns.length) % btns.length;
    else if (e.key === 'Home') n = 0;
    else if (e.key === 'End') n = btns.length - 1;
    if (n >= 0) { e.preventDefault(); show(n, true); }
  });
  show(0, false);
}

function setupGlossary(root) {
  const list = $('#ng-gloss', root), q = $('#ng-gq', root), cnt = $('#ng-gcount', root);
  const render = () => {
    const v = q.value.trim().toLowerCase();
    const rows = GLOSSARY.filter(([a, b]) => !v || a.toLowerCase().includes(v) || b.toLowerCase().includes(v));
    list.innerHTML = rows.length ? rows.map(([a, b]) => `<div class="ng-term"><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('') : '<p class="ng-empty">Istilah nggak ketemu. Coba kata lain.</p>';
    cnt.textContent = rows.length + ' istilah';
  };
  q.addEventListener('input', render);
  render();
}

function setupQuiz(root) {
  const box = $('#ng-quiz', root);
  let i = 0, score = 0, done = false;
  const draw = () => {
    if (i >= QUIZ.length) {
      const msg = score === QUIZ.length ? 'Mantap, kamu siap ngobrol sama penjual manapun.' : score >= 3 ? 'Lumayan! Ulangi tab yang masih ragu.' : 'Tenang, namanya juga belajar. Baca ulang tab-nya, lalu coba lagi.';
      box.innerHTML = `<div class="ng-result"><p class="ng-score">${score}<span>/${QUIZ.length}</span></p><p>${msg}</p><button type="button" class="btn btn-primary" id="ng-again">Ulangi kuis</button></div>`;
      $('#ng-again', box).addEventListener('click', () => { i = 0; score = 0; draw(); });
      return;
    }
    done = false;
    const Q = QUIZ[i];
    box.innerHTML = `<p class="ng-qn">Soal ${i + 1} dari ${QUIZ.length}</p><p class="ng-q" id="ng-qtext">${Q.q}</p>
      <div class="ng-opts" role="group" aria-labelledby="ng-qtext">${Q.o.map((o, k) => `<button type="button" class="ng-opt" data-k="${k}">${o}</button>`).join('')}</div>
      <div class="ng-fb" id="ng-fb" role="status" aria-live="polite"></div>`;
    box.querySelector('.ng-opts').addEventListener('click', (e) => {
      const b = e.target.closest('.ng-opt'); if (!b || done) return;
      done = true;
      const k = +b.dataset.k, ok = k === Q.a;
      if (ok) score++;
      box.querySelectorAll('.ng-opt').forEach((x, n) => { x.disabled = true; if (n === Q.a) x.classList.add('right'); else if (n === k) x.classList.add('wrong'); });
      $('#ng-fb', box).innerHTML = `<p><b>${ok ? 'Betul!' : 'Belum pas.'}</b> ${Q.e}</p><button type="button" class="btn" id="ng-next">${i + 1 < QUIZ.length ? 'Soal berikutnya' : 'Lihat skor'}</button>`;
      const nx = $('#ng-next', box); nx.focus();
      nx.addEventListener('click', () => { i++; draw(); });
    });
  };
  draw();
}

export function setupBelajar() {
  const root = document.getElementById('ngulik');
  if (!root) return;
  setupTabs(root);
  setupGlossary(root);
  setupQuiz(root);
  const wa = $('#ng-wa', root);
  if (wa) wa.href = SITE.whatsapp + '?text=' + encodeURIComponent("Halo Guns N' Barrel, saya habis baca bagian Ngulik Airgun dan mau tanya soal senapan angin.");
}
