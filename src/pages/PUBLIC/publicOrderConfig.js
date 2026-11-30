/**
 * Konstanta & opsi statis alur pesan mandiri (scan QR meja).
 * Data menu/pesanan diambil dari API `/public-order/*`.
 */

/**
 * Status progres pesanan setelah lunas.
 * Nanti nilai ini datang dari `GET /public-order/orders/:ref`.
 */
export const ORDER_PROGRESS = [
  {
    id: "queued",
    label: "Pesanan diterima",
    emoji: "📥",
    note: "Pesanan sudah masuk ke dapur, menunggu antrean.",
  },
  {
    id: "processing",
    label: "Sedang dimasak",
    emoji: "👨‍🍳",
    note: "Pesanan kamu sedang disiapkan. Mohon tunggu sebentar.",
  },
  {
    id: "ready",
    label: "Siap disajikan",
    emoji: "🍽️",
    note: "Pesanan siap, sebentar lagi diantar ke lokasi kamu.",
  },
  {
    id: "completed",
    label: "Selesai",
    emoji: "✅",
    note: "Pesanan sudah disajikan. Selamat menikmati!",
  },
];

/** Lokasi pengambilan pesanan (self pickup). */
export const PICKUP_INFO = {
  title: "Cafe Atas Lantai 1",
  note: "Lantai 1, dekat tulisan Telaga Madiredo",
};

/**
 * Info lokasi kasir — muncul saat customer pilih "Bayar di Kasir".
 * Satu kasir saja, jadi arahkan ke cafe atas dekat tulisan Telaga Madiredo.
 */
export const CASHIER_INFO = {
  title: "Bayar di kasir cafe atas",
  location: `Di ${PICKUP_INFO.title}, dekat tulisan Telaga Madiredo.`,
  note: "Tunjukkan kode pesanan ke kasir. Pesanan dibatalkan otomatis kalau tidak dibayar dalam 10 menit.",
};

/** Notice kalau pesanan tidak kunjung datang setelah 30 menit. */
export const ORDER_NOT_ARRIVED = {
  minutes: 30,
  title: "Pesanan belum datang?",
  note: `Kalau lebih dari 30 menit pesanan belum diantar, langsung temui petugas di ${PICKUP_INFO.title} (dekat tulisan Telaga Madiredo) untuk konfirmasi pesananmu.`,
};

/**
 * Cara pesanan diterima: diantar ke patokan atau diambil di cafe.
 * `id` memakai nilai yang sudah dipakai backend: 'dine-in' | 'takeaway'.
 * Untuk pilihan dibungkus / tidak, lihat PACKAGING_MODES.
 */
export const SERVE_MODES = [
  {
    id: "dine-in",
    emoji: "🛵",
    label: "Diantar ke lokasi",
    description: "Kami antar ke patokan yang kamu pilih.",
  },
  {
    id: "takeaway",
    emoji: "🏪",
    label: `Ambil di ${PICKUP_INFO.title}`,
    description: PICKUP_INFO.note,
  },
];

/**
 * Pilihan penyajian: dibungkus atau dimakan di tempat.
 * Beda dengan SERVE_MODES yang mengatur cara pesanan diterima.
 */
export const PACKAGING_MODES = [
  {
    id: "makan-di-tempat",
    emoji: "🍽️",
    label: "Makan di tempat",
    description: "Disajikan tanpa bungkus, siap disantap di Telaga.",
  },
  {
    id: "dibungkus",
    emoji: "🛍️",
    label: "Dibungkus",
    description: "Dikemas rapi supaya mudah dibawa jalan-jalan.",
  },
];

/** Patokan antar — hanya muncul kalau penyajian = diantar. */
export const LANDMARK_OPTIONS = [
  { id: "cafe-atas-lantai-1", name: "Cafe Atas Lantai 1", emoji: "🏠" },
  { id: "cafe-atas-lantai-2", name: "Cafe Atas Lantai 2", emoji: "🏠" },
  { id: "kolam-dewasa", name: "Kolam Dewasa", emoji: "🏊" },
  { id: "kolam-anak-seluncuran", name: "Kolam Anak Seluncuran", emoji: "🛝" },
  { id: "kolam-terapi-ikan", name: "Kolam Terapi Ikan", emoji: "🐟" },
  { id: "cafe-bawah", name: "Cafe Bawah", emoji: "🏕️" },
  { id: "meja-payung", name: "Meja Payung", emoji: "⛱️" },
  { id: "gunung-cilik", name: "Gunung Cilik", emoji: "⛰️" },
  { id: "mushola", name: "Mushola", emoji: "🕌" },
];

/** Catatan per item (misal "pedas level 3") yang dikirim ke dapur. */
export const ITEM_NOTE = {
  maxLength: 120,
  title: "Catatan untuk item ini",
  hint: "Contoh: pedas level 3, tanpa gula, tanpa es.",
};

/** Biaya layanan QRIS yang dibebankan ke customer (persen dari subtotal). */
export const SERVICE_FEE_PERCENT = 0.7;

/**
 * Biaya tetap per transaksi QRIS dari payment gateway (Tripay).
 * Harus ikut ditagihkan supaya tidak jadi beban cafe.
 */
export const SERVICE_FEE_FIXED = 750;

/** Batas waktu bayar di kasir (menit). QRIS ikut expiry dari Tripay. */
export const CASHIER_TIMEOUT_MINUTES = 10;

/** QRIS dummy: Tripay umumnya memberi 15 menit. */
export const QRIS_TIMEOUT_MINUTES = 15;

/** Interval polling status pembayaran (ms). */
export const STATUS_POLL_INTERVAL = 3000;

/** Emoji per nama kategori (backend tidak menyimpan emoji menu). */
const CATEGORY_EMOJI = [
  [/coffee|kopi/i, "☕"],
  [/non-?coffee|teh|jus|minum/i, "🥤"],
  [/snack|cemilan/i, "🍲"],
  [/makan|food|berat|nasi|mie/i, "🍜"],
  [/tiket|wahana/i, "🎟️"],
];

/** Emoji default untuk sebuah item menu. */
export const getMenuEmoji = (item) => {
  const haystack = `${item?.category_name || ""} ${item?.type_service || ""} ${item?.type_item || ""}`;
  const found = CATEGORY_EMOJI.find(([pattern]) => pattern.test(haystack));
  return found ? found[1] : "🍽️";
};
