const FIXES: Array<{ q: string; why: string; do: string[] }> = [
  {
    q: 'Terlalu pahit atau kering di lidah',
    why: 'Kopi terlalu banyak larut (over-extracted). Robusta medium-dark paling gampang begini.',
    do: [
      'Giling 1 langkah lebih kasar.',
      'Turunkan suhu air 2°C.',
      'Kurangi Robusta 10 sampai 20 persen, ganti Gayo.',
      'Coba metode Satu tuang, jangan diaduk.',
    ],
  },
  {
    q: 'Asam tajam, tipis, kurang manis',
    why: 'Kopi kurang larut (under-extracted). Air terlalu cepat lewat.',
    do: [
      'Giling 1 langkah lebih halus.',
      'Naikkan suhu air 2°C.',
      'Tuang lebih pelan atau pakai Tuang berkala.',
      'Kurangi porsi Gayo.',
    ],
  },
  {
    q: 'Encer (watery)',
    why: 'Kopinya kurang banyak dibanding air, atau es mencair terlalu banyak.',
    do: [
      'Turunkan rasio 0,5 sampai 1 (misal 1:15 jadi 1:14).',
      'Untuk menu es, pakai es batu padat dan besar, bukan es serut.',
      'Tambah porsi es di server dan kurangi air panas, jangan sebaliknya.',
    ],
  },
  {
    q: 'Terlalu pekat atau berat',
    why: 'Rasio terlalu rapat untuk menu ini.',
    do: ['Naikkan rasio 0,5 sampai 1.', 'Tambah es di gelas, bukan air di seduhan.'],
  },
  {
    q: 'Rasa kopi tenggelam oleh susu',
    why: 'Seduhan tidak cukup pekat untuk takaran susu.',
    do: [
      'Pakai Robusta lebih banyak.',
      'Turunkan rasio menjadi 1:9 atau 1:9,5 dan jangan ubah porsi susu.',
      'Kurangi susu sekitar 10 persen.',
    ],
  },
  {
    q: 'Terlalu manis atau eneg',
    why: 'Sirup atau kental manis menutup rasa kopi.',
    do: ['Pilih Kurang manis di menu Racik.', 'Kurangi sirup 5 g dulu, bandingkan.'],
  },
  {
    q: 'Air lama sekali menetes, seduhan lewat 4 menit',
    why: 'Gilingan terlalu halus atau filter tersumbat bubuk halus.',
    do: ['Giling 1 langkah lebih kasar.', 'Jangan menuang langsung ke dinding kertas filter.', 'Basahi filter dulu dan buang airnya.'],
  },
];

export function Rasa() {
  return (
    <div class="rasa">
      <h2 class="page">Rasa kurang pas?</h2>
      <p class="lead">Ubah satu hal saja per seduhan, lalu bandingkan. Kalau dua diubah sekaligus, Anda tidak tahu mana yang bekerja.</p>
      <div class="fixes">
        {FIXES.map((f) => (
          <details key={f.q}>
            <summary>{f.q}</summary>
            <p class="why">{f.why}</p>
            <ul>{f.do.map((d) => <li key={d}>{d}</li>)}</ul>
          </details>
        ))}
      </div>

      <h2 class="page">Kalibrasi gilingan</h2>
      <p class="lead">
        Grinder One Two Cups SY-002 tidak punya angka resmi, jadi aplikasi ini memakai "langkah" dari titik medium.
        Titik medium Anda dibuat sekali saja:
      </p>
      <ol class="calib">
        <li>Siapkan sedikit bubuk medium dari kemasan giling sedang (Second Step atau Sakha).</li>
        <li>Giling segenggam biji dengan grinder, bandingkan tekstur dengan bubuk itu di atas kertas putih.</li>
        <li>Putar penyetel sampai ukurannya sama. Tandai posisinya dengan spidol atau stiker kecil. Itu titik 0.</li>
        <li>Satu langkah adalah satu klik penyetel. Kalau tidak berklik, anggap seperdelapan putaran. Lebih kasar berarti memberi jarak antar burr lebih lebar.</li>
      </ol>
      <p class="lead">
        Penampung grinder hanya 19 g. Untuk dosis lebih besar, aplikasi akan membagi penggilingan. Burr keramik
        sebaiknya tidak diputar rapat tanpa biji karena bisa saling beradu dan gompal.
      </p>
    </div>
  );
}
