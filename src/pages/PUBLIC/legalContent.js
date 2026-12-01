/**
 * Konten halaman statis untuk kebutuhan verifikasi payment gateway (Tripay):
 * Syarat & Ketentuan, Kebijakan Privasi, dan Kontak Support.
 * Isi disesuaikan dengan alur pesan mandiri Cafe Hasil Boemi (QRIS + bayar kasir).
 */

export const BUSINESS_INFO = {
  name: "Agrowisata Telaga Madiredo",
  unit: "Cafe Hasil Boemi",
  operator: "BUMDes Madani Desa Madiredo",
  address: "Dusun Lebo, Desa Madiredo, Kec. Pujon, Kabupaten Malang, Jawa Timur 65391",
  whatsapp: "6285810009211",
  whatsappDisplay: "0858-1000-9211",
  email: "telagamadiredo@gmail.com",
  hours: "Setiap hari, 08.00 – 17.00 WIB",
  site: "https://www.telagamadiredo.id",
  orderPath: "/cafe-hasil-boemi",
  updatedAt: "1 Desember 2025",
};

export const waSupportLink = (message = "Halo, saya butuh bantuan terkait pesanan online Telaga Madiredo.") =>
  `https://wa.me/${BUSINESS_INFO.whatsapp}?text=${encodeURIComponent(message)}`;

export const TERMS_PAGE = {
  slug: "syarat-ketentuan",
  eyebrow: "Legal",
  title: "Syarat & Ketentuan",
  intro:
    "Syarat dan ketentuan ini mengatur penggunaan layanan pesan mandiri (self-order) Cafe Hasil Boemi di Agrowisata Telaga Madiredo, termasuk pembayaran QRIS dan pembayaran di kasir.",
  sections: [
    {
      heading: "1. Tentang layanan",
      body: [
        "Layanan pesan mandiri disediakan oleh Agrowisata Telaga Madiredo yang dikelola BUMDes Madani Desa Madiredo. Pengunjung memindai kode QR di meja atau membuka www.telagamadiredo.id/cafe-hasil-boemi untuk melihat menu, memesan, dan membayar tanpa perlu mengantre di kasir.",
        "Layanan ini hanya untuk pemesanan makanan dan minuman di area Cafe Hasil Boemi serta pesanan yang diantar ke titik yang tersedia di dalam kawasan wisata.",
      ],
    },
    {
      heading: "2. Alur pemesanan",
      body: [
        "Pilih menu, jumlah, dan catatan penyajian (dine-in atau bawa pulang).",
        "Isi nama pemesan. Nomor HP bersifat opsional namun disarankan agar pesanan mudah dipanggil atau dihubungi.",
        "Tentukan pesanan diantar ke patokan di dalam kawasan, atau diambil sendiri di kasir cafe atas lantai 1.",
        "Pilih metode pembayaran: QRIS (online) atau bayar di kasir.",
      ],
    },
    {
      heading: "3. Pembayaran QRIS",
      body: [
        "Pembayaran QRIS diproses oleh Tripay sebagai penyedia payment gateway resmi. Nominal yang ditagihkan adalah subtotal pesanan ditambah biaya layanan QRIS yang ditampilkan pada halaman pembayaran sebelum Anda menekan tombol bayar.",
        "Kode QR berlaku 15 menit sejak dibuat. Setelah kedaluwarsa, pesanan otomatis dibatalkan dan Anda dapat membuat pesanan baru. Pastikan nominal dan nama merchant pada aplikasi pembayaran Anda sesuai sebelum menyelesaikan pembayaran.",
        "Pesanan dianggap sah setelah pembayaran berhasil dikonfirmasi oleh sistem pembayaran. Halaman pesanan akan menampilkan status \"Pembayaran berhasil\" beserta kode pesanan.",
      ],
    },
    {
      heading: "4. Pembayaran di kasir",
      body: [
        "Jika memilih bayar di kasir, pesanan dicatat lebih dulu dan wajib dibayar di kasir Cafe Hasil Boemi (cafe atas lantai 1) dalam 10 menit. Tunjukkan kode pesanan kepada kasir.",
        "Pesanan yang tidak dibayar dalam batas waktu tersebut otomatis dibatalkan oleh sistem dan tidak diproses ke dapur.",
      ],
    },
    {
      heading: "5. Pembatalan dan pengembalian dana",
      body: [
        "Pembatalan oleh pelanggan hanya dapat dilakukan sebelum pembayaran berhasil. Setelah pembayaran berhasil, pesanan langsung diteruskan ke dapur sehingga tidak dapat dibatalkan.",
        "Pengembalian dana diberikan apabila terjadi pembayaran ganda, nominal terpotong namun pesanan tidak tercatat, atau pesanan tidak dapat kami penuhi. Ajukan melalui WhatsApp " +
          BUSINESS_INFO.whatsappDisplay +
          " dengan menyertakan kode pesanan, bukti pembayaran, dan tanggal transaksi.",
        "Pengembalian dana diproses maksimal 7 hari kerja melalui jalur pembayaran asal (QRIS) setelah diverifikasi. Waktu dana masuk kembali bergantung pada bank atau penyedia dompet digital penerbit.",
      ],
    },
    {
      heading: "6. Harga, ketersediaan, dan mutu",
      body: [
        "Seluruh harga tercantum dalam Rupiah dan sudah termasuk pajak sesuai ketentuan yang berlaku. Harga dapat berubah sewaktu-waktu tanpa pemberitahuan sebelumnya; harga yang dipakai adalah harga pada saat pesanan dibuat.",
        "Menu yang habis atau tidak tersedia tidak dapat dipesan. Bila item tertentu habis setelah pembayaran berhasil, kami akan menghubungi Anda untuk penggantian atau pengembalian dana sebagian.",
      ],
    },
    {
      heading: "7. Kewajiban pengguna",
      body: [
        "Memberikan data pemesan yang benar dan dapat dihubungi.",
        "Tidak menggunakan layanan untuk pemesanan palsu, penyalahgunaan kode QR, atau tindakan yang merugikan pihak lain.",
        "Menyimpan kode pesanan sampai pesanan diterima, karena kode tersebut dipakai untuk mengecek status dan menanyakan pesanan.",
      ],
    },
    {
      heading: "8. Batasan tanggung jawab",
      body: [
        "Kami berupaya menyajikan pesanan sesuai estimasi waktu, namun antrean pada saat ramai, cuaca, atau kendala teknis jaringan dapat memperlambat penyajian.",
        "Kami tidak bertanggung jawab atas kegagalan pembayaran yang disebabkan oleh gangguan jaringan, aplikasi pembayaran, atau penyedia jasa pembayaran di luar kendali kami.",
      ],
    },
    {
      heading: "9. Perubahan ketentuan",
      body: [
        "Ketentuan ini dapat diperbarui sewaktu-waktu. Versi terbaru selalu ditampilkan pada halaman ini beserta tanggal pembaruan.",
      ],
    },
    {
      heading: "10. Hukum yang berlaku",
      body: [
        "Syarat dan ketentuan ini tunduk pada hukum yang berlaku di Republik Indonesia. Sengketa diselesaikan secara musyawarah terlebih dahulu.",
      ],
    },
  ],
};

export const PRIVACY_PAGE = {
  slug: "kebijakan-privasi",
  eyebrow: "Legal",
  title: "Kebijakan Privasi",
  intro:
    "Kebijakan ini menjelaskan data pribadi apa yang kami kumpulkan saat Anda memesan melalui layanan pesan mandiri Telaga Madiredo, bagaimana data tersebut digunakan, dan hak Anda atas data tersebut.",
  sections: [
    {
      heading: "1. Data yang kami kumpulkan",
      body: [
        "Data pemesan: nama, nomor HP (opsional), dan catatan pesanan yang Anda tuliskan.",
        "Data pesanan: item, jumlah, harga, mode penyajian (dine-in/bawa pulang), titik pengantaran atau pengambilan, waktu pesanan, dan status pesanan.",
        "Data pembayaran: metode pembayaran, nominal, kode referensi transaksi, serta status pembayaran. Kami tidak menyimpan nomor kartu, PIN, OTP, atau kredensial aplikasi pembayaran Anda; data tersebut diproses sepenuhnya oleh penyedia pembayaran.",
        "Data teknis terbatas: alamat IP, jenis perangkat, dan waktu akses untuk keperluan keamanan dan pemecahan masalah.",
      ],
    },
    {
      heading: "2. Dasar dan tujuan penggunaan data",
      body: [
        "Memproses dan menyajikan pesanan Anda, termasuk memanggil nama pemesan dan mengantar pesanan ke lokasi yang dipilih.",
        "Memverifikasi pembayaran melalui penyedia payment gateway (Tripay) dan mitra QRIS.",
        "Menangani pertanyaan, keluhan, pembatalan, dan pengembalian dana.",
        "Menyusun laporan penjualan internal dalam bentuk agregat (tanpa identitas pribadi).",
        "Memenuhi kewajiban hukum, pembukuan, dan perpajakan.",
      ],
    },
    {
      heading: "3. Pembagian data dengan pihak ketiga",
      body: [
        "Penyedia pembayaran (Tripay) dan jaringan QRIS, sebatas data yang diperlukan untuk memproses transaksi.",
        "Penyedia layanan teknis (penyedia server dan basis data) yang membantu menjalankan sistem pesanan dengan kewajiban menjaga kerahasiaan.",
        "Aparat penegak hukum atau instansi berwenang, hanya bila diwajibkan oleh peraturan perundang-undangan.",
        "Kami tidak menjual atau menyewakan data pribadi Anda kepada pihak lain untuk kepentingan pemasaran.",
      ],
    },
    {
      heading: "4. Penyimpanan dan keamanan",
      body: [
        "Data pesanan disimpan pada server kami di Indonesia dan diakses hanya oleh petugas yang berwenang (kasir, dapur, dan pengelola).",
        "Kami memakai koneksi terenkripsi (HTTPS) dan verifikasi tanda tangan pada setiap notifikasi pembayaran untuk mencegah pemalsuan status transaksi.",
        "Data transaksi disimpan sesuai kebutuhan operasional, pembukuan, dan kewajiban perpajakan, kemudian dihapus atau dianonimkan setelah tidak diperlukan.",
      ],
    },
    {
      heading: "5. Hak Anda",
      body: [
        "Meminta salinan data pesanan yang tercatat atas nama Anda.",
        "Meminta perbaikan data yang tidak akurat, seperti kesalahan penulisan nama atau nomor HP.",
        "Meminta penghapusan data pribadi setelah pesanan selesai, sepanjang tidak bertentangan dengan kewajiban pembukuan dan hukum yang berlaku.",
        "Mengajukan keberatan atas penggunaan data tertentu.",
        "Permintaan dapat disampaikan melalui WhatsApp " + BUSINESS_INFO.whatsappDisplay + " dan akan kami tanggapi maksimal 7 hari kerja.",
      ],
    },
    {
      heading: "6. Anak-anak",
      body: [
        "Layanan ini ditujukan untuk pemesan berusia 18 tahun ke atas. Pemesan di bawah umur sebaiknya didampingi orang tua atau wali.",
      ],
    },
    {
      heading: "7. Cookie dan penyimpanan lokal",
      body: [
        "Kami tidak memakai cookie iklan. Browser hanya menyimpan data teknis seperlunya dan kode referensi pesanan pada alamat halaman agar status pesanan tetap tampil saat halaman dimuat ulang.",
      ],
    },
    {
      heading: "8. Perubahan kebijakan",
      body: [
        "Kebijakan ini dapat diperbarui seiring perubahan layanan atau peraturan. Versi terbaru selalu ditampilkan pada halaman ini beserta tanggal pembaruan.",
      ],
    },
  ],
};

export const CONTACT_PAGE = {
  slug: "kontak",
  eyebrow: "Bantuan",
  title: "Kontak & Dukungan",
  intro:
    "Ada kendala pesanan, pembayaran, atau ingin menanyakan pengembalian dana? Hubungi kami melalui kanal resmi berikut.",
  channels: [
    {
      emoji: "💬",
      title: "WhatsApp Customer Care",
      value: BUSINESS_INFO.whatsappDisplay,
      note: "Respons tercepat, setiap hari 08.00 – 17.00 WIB.",
      href: waSupportLink(),
      cta: "Chat WhatsApp",
    },
    {
      emoji: "✉️",
      title: "Email",
      value: BUSINESS_INFO.email,
      note: "Untuk keluhan tertulis, bukti pembayaran, atau permintaan data pribadi.",
      href: `mailto:${BUSINESS_INFO.email}`,
      cta: "Kirim Email",
    },
    {
      emoji: "🏪",
      title: "Kasir Cafe Hasil Boemi",
      value: "Cafe Atas Lantai 1",
      note: "Datang langsung untuk konfirmasi pembayaran atau pesanan yang belum datang.",
    },
  ],
  info: [
    { label: "Nama usaha", value: `${BUSINESS_INFO.name} — ${BUSINESS_INFO.unit}` },
    { label: "Pengelola", value: BUSINESS_INFO.operator },
    { label: "Alamat", value: BUSINESS_INFO.address },
    { label: "Jam operasional", value: BUSINESS_INFO.hours },
    { label: "Situs", value: BUSINESS_INFO.site },
  ],
  helpTitle: "Sertakan informasi ini saat menghubungi kami",
  helpItems: [
    "Kode pesanan (contoh: INV-20251201-0001).",
    "Tanggal dan jam transaksi.",
    "Nominal yang dibayarkan dan metode pembayaran.",
    "Tangkapan layar bukti pembayaran atau pesan galat.",
  ],
};

export const LEGAL_PAGES = {
  terms: TERMS_PAGE,
  privacy: PRIVACY_PAGE,
  contact: CONTACT_PAGE,
};
