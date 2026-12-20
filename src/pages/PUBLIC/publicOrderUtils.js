import { useEffect, useMemo, useState } from "react";
import {
  PICKUP_INFO,
  SERVICE_FEE_PERCENT,
  SERVICE_FEE_FIXED,
  getMenuEmoji,
} from "./publicOrderConfig";

/** Tambah field yang dipakai UI ke satu item menu dari API. */
const adaptMenuItem = (item, categoryById) => {
  const category = categoryById.get(item.category_id);
  const isSoldOut =
    Boolean(item.is_sold_out) || (item.is_tracked && Number(item.stock) <= 0);

  return {
    id: Number(item.treatment_id),
    treatment_id: Number(item.treatment_id),
    name: item.name,
    description: item.description || null,
    price: Number(item.price) || 0,
    category_id: item.category_id,
    category_name: category?.name || "",
    type_item: item.type_item || null,
    type_service: item.type_service || null,
    unit: item.unit || "pcs",
    emoji: getMenuEmoji({
      category_name: category?.name,
      type_service: item.type_service,
      type_item: item.type_item,
    }),
    is_available: !isSoldOut,
    is_featured: false,
    is_tracked: Boolean(item.is_tracked),
    stock: item.stock == null ? null : Number(item.stock),
    stock_note: isSoldOut ? "Habis untuk hari ini" : null,
    sold_today: null,
    // Dipakai untuk urutan tab "paling laris" (0 = belum pernah terjual)
    sold_qty: Number(item.sold_qty) || 0,
    sold_qty_all: Number(item.sold_qty_all) || 0,
    estimate_minutes: null,
  };
};

/** Ubah respons `GET /public-order/menu/:token` jadi bentuk yang dipakai UI. */
export const adaptMenuResponse = (data) => {
  const categories = (data?.categories || []).map((category) => ({
    id: category.id,
    name: category.name,
    type_service: category.type_service || null,
  }));
  const categoryById = new Map(categories.map((category) => [category.id, category]));

  return {
    table: {
      token: data?.table?.token,
      label: data?.table?.label,
      table_number: data?.table?.table_number || null,
      branch: {
        id: data?.branch?.id,
        name: data?.branch?.name,
        order_mode: data?.branch?.order_mode || null,
      },
    },
    categories,
    menu: (data?.menu || []).map((item) => adaptMenuItem(item, categoryById)),
    bundles: (data?.bundles || []).map((bundle) => ({
      id: bundle.id,
      name: bundle.name,
      description: bundle.description,
      emoji: bundle.emoji || "🎁",
      badge: bundle.badge || null,
      bundle_price: Number(bundle.bundle_price) || 0,
      branch_id: bundle.branch_id ?? null,
      is_active: bundle.is_active !== false,
      items: bundle.items || [],
    })),
    serviceFeePercent: Number(data?.service_fee_percent ?? SERVICE_FEE_PERCENT),
    serviceFeeFixed: Number(data?.service_fee_fixed ?? SERVICE_FEE_FIXED),
    qrisTtlMinutes: Number(data?.qris_ttl_minutes ?? 15),
    cashierTtlMinutes: Number(data?.cashier_ttl_minutes ?? 10),
  };
};

const ORDER_STATUS_MAP = {
  pending: "waiting",
  paid: "paid",
  expired: "expired",
  cancelled: "expired",
  failed: "failed",
  refunded: "failed",
};

/** Ubah respons order menjadi bentuk yang dipakai step QRIS / hasil. */
export const adaptOrderResponse = (data) => {
  const items = (data?.items || []).map((item) => ({
    treatment_id: item.treatment_id,
    name: item.name,
    price: Number(item.price) || 0,
    qty: Number(item.quantity) || 0,
    note: item.note || "",
    serve_mode: item.serve_mode || null,
    subtotal:
      Number(item.total) || (Number(item.price) || 0) * (Number(item.quantity) || 0),
  }));

  const subtotal = Number(data?.subtotal) || 0;
  const serviceFee = Number(data?.fee_customer) || 0;
  const total = Number(data?.amount) || subtotal + serviceFee;

  return {
    merchant_ref: data?.merchant_ref,
    order_code: data?.order_code,
    status: data?.status,
    viewStatus: ORDER_STATUS_MAP[data?.status] || "waiting",
    method: String(data?.method || "QRIS").toLowerCase() === "cashier" ? "cashier" : "qris",
    table_number: data?.table?.table_number || null,
    table_label: data?.table?.label || null,
    branch_name: data?.branch?.name || null,
    customer_name: data?.customer_name,
    customer_phone: data?.customer_phone,
    customer_note: data?.customer_note,
    serve_mode: data?.serve_mode,
    landmark: data?.landmark,
    qris: data?.qris || null,
    expires_at: data?.expires_at || null,
    paid_at: data?.paid_at || null,
    // Progres dapur dari server (`progress.stage`), bukan simulasi FE
    progressIndex: Number(data?.progress?.index) || 0,
    items,
    subtotal,
    serviceFee,
    bundleSaving: 0,
    total,
    itemCount: items.reduce((sum, item) => sum + item.qty, 0),
    created_at: data?.created_at || new Date().toISOString(),
  };
};

const SESSION_KEY = "telaga.publicOrder.v1";

/** Simpan keranjang & data pemesan supaya tidak hilang saat refresh/back. */
export const saveOrderSession = (state) => {
  try {
    window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(state));
  } catch {
    // storage penuh / mode private — abaikan, cukup kehilangan draft
  }
};

export const loadOrderSession = () => {
  try {
    const raw = window.sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.cart)) return null;
    return parsed;
  } catch {
    return null;
  }
};

export const clearOrderSession = () => {
  try {
    window.sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // abaikan
  }
};

const ORDER_REF_PARAM = "ref";

/**
 * Simpan referensi order aktif di URL (`?ref=`).
 *
 * URL dipakai (bukan sessionStorage) karena sekaligus:
 * - tahan reload / tab ditutup-buka di HP customer,
 * - bisa dibagikan atau dibuka di HP lain,
 * - tidak nyangkut saat customer scan QR meja lagi (URL baru tanpa `ref` = mulai dari menu).
 * Status pesanan tetap diambil dari server, jadi tidak ada data yang bisa dimanipulasi.
 */
export const rememberOrderRef = (merchantRef) => {
  if (!merchantRef) return;

  try {
    const url = new URL(window.location.href);
    if (url.searchParams.get(ORDER_REF_PARAM) !== merchantRef) {
      url.searchParams.set(ORDER_REF_PARAM, merchantRef);
      window.history.replaceState(window.history.state, "", url);
    }
  } catch {
    // browser menolak ubah URL — status hanya hilang setelah reload
  }
};

/** Referensi order dari URL, mis. `/cafe-hasil-boemi/TOKEN?ref=REF`. */
export const getRememberedOrderRef = () => {
  try {
    return new URL(window.location.href).searchParams.get(ORDER_REF_PARAM);
  } catch {
    return null;
  }
};

export const forgetOrderRef = () => {
  try {
    const url = new URL(window.location.href);
    if (url.searchParams.has(ORDER_REF_PARAM)) {
      url.searchParams.delete(ORDER_REF_PARAM);
      window.history.replaceState(window.history.state, "", url);
    }
  } catch {
    // abaikan
  }
};

/** Label penyajian untuk ditampilkan di ringkasan/struk. */
export const getServeLabel = ({ serve_mode, landmark }) =>
  serve_mode === "takeaway" || !landmark
    ? `Ambil di ${PICKUP_INFO.title}`
    : `Diantar · ${landmark}`;

/** Label penyajian per produk (order_details.serve_mode). */
export const getItemServeLabel = (serveMode) =>
  serveMode === "takeaway" ? "Bawa pulang" : "Makan di tempat";

/** Ringkasan singkat cara pesanan disajikan, dipakai di hero halaman hasil. */
export const getServeNote = ({ serve_mode, landmark }) =>
  serve_mode === "takeaway" || !landmark
    ? `Silakan ambil pesananmu di ${PICKUP_INFO.title} setelah status siap disajikan.`
    : `Pesanan akan diantar ke ${landmark}. Silakan duduk menunggu.`;

/**
 * Biaya layanan QRIS, dibebankan ke customer dan sudah include di total bayar.
 * Fee gateway dihitung dari total bayar, jadi fee ini ikut menutup persen dari
 * fee-nya sendiri supaya cafe tidak menanggung selisih.
 */
export const getServiceFee = (subtotal, fixedFee = SERVICE_FEE_FIXED) => {
  if (!subtotal || subtotal <= 0) return 0;
  const percentOf = (value) => Math.ceil((value * SERVICE_FEE_PERCENT) / 100);
  const fixed = Number(fixedFee) || 0;
  let fee = percentOf(subtotal) + fixed;
  for (let i = 0; i < 5; i += 1) {
    const gatewayFee = percentOf(subtotal + fee) + fixed;
    if (gatewayFee <= fee) break;
    fee = gatewayFee;
  }
  return fee;
};

/**
 * Hitung ringkasan keranjang.
 * @param {Array} cart baris [{ menu, qty }]
 * @param {'qris'|'cashier'} method
 * @param {number} fixedFee biaya tetap gateway dari config API
 */
export const buildSummary = (cart, method, fixedFee = SERVICE_FEE_FIXED) => {
  const subtotal = cart.reduce((sum, row) => sum + row.menu.price * row.qty, 0);
  const serviceFee = method === "qris" ? getServiceFee(subtotal, fixedFee) : 0;
  const bundleSaving = cart.reduce(
    (sum, row) =>
      sum +
      (row.menu.is_bundle
        ? Math.max(row.menu.normal_price - row.menu.price, 0) * row.qty
        : 0),
    0
  );
  return {
    subtotal,
    serviceFee,
    bundleSaving,
    total: subtotal + serviceFee,
    itemCount: cart.reduce((sum, row) => sum + row.qty, 0),
  };
};

/**
 * Hitung mundur. Mengembalikan sisa detik + status.
 * @param {number} totalSeconds
 * @param {boolean} active mulai/hentikan timer
 * @param {string|number} resetKey kunci reset (mis. merchant_ref order aktif)
 */
export const useCountdown = (totalSeconds, active = true, resetKey = "") => {
  const [remaining, setRemaining] = useState(totalSeconds);

  useEffect(() => {
    setRemaining(totalSeconds);
  }, [totalSeconds, resetKey]);

  useEffect(() => {
    if (!active) return undefined;
    const timer = setInterval(() => {
      setRemaining((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [active]);

  const label = useMemo(() => {
    const minutes = Math.floor(remaining / 60);
    const seconds = remaining % 60;
    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }, [remaining]);

  return { remaining, label, isExpired: remaining === 0 };
};

/** Nomor HP opsional: hanya digit, boleh diawali +62/62/0, panjang 9–15 digit. */
export const normalizePhone = (value) =>
  String(value || "").replace(/[^\d+]/g, "").replace(/^\+?62/, "0");

export const isValidPhone = (value) => {
  const digits = String(value || "").replace(/\D/g, "");
  if (!digits) return false;
  if (!/^(0|62)/.test(digits)) return false;
  return digits.length >= 9 && digits.length <= 15;
};

/** Status field No. HP: `empty` (belum diisi), `invalid`, atau `valid`. */
export const getPhoneState = (value) => {
  const trimmed = String(value || "").trim();
  if (!trimmed) return "empty";
  return isValidPhone(trimmed) ? "valid" : "invalid";
};

/** Baris keranjang dipisah per item + catatan (catatan beda = baris baru). */
export const cartRowKey = (menuId, note = "") => `${menuId}#${String(note || "").trim()}`;

/** Total qty sebuah menu di keranjang (gabungan semua catatan). */
export const cartQtyOf = (cart, menuId) =>
  cart.reduce((total, row) => (row.menu.id === menuId ? total + row.qty : total), 0);

/** Body `POST /public-order/orders` dari keranjang + data pemesan. */
export const buildOrderPayload = ({ token, cart, method, customer }) => ({
  token,
  customer: {
    name: String(customer.name || "").trim(),
    phone: normalizePhone(customer.phone).trim() || undefined,
  },
  items: cart.map((row) => ({
    treatment_id: row.menu.treatment_id || row.menu.id,
    quantity: row.qty,
    note: String(row.note || "").trim() || undefined,
    // penyajian per produk → order_details.serve_mode
    serve_mode: row.serve_mode === "takeaway" ? "takeaway" : "dine-in",
  })),
  serve_mode: customer.serve_mode === "takeaway" ? "takeaway" : "dine-in",
  landmark: customer.serve_mode === "takeaway" ? undefined : customer.landmark || undefined,
  landmark_photo: customer.serve_mode === "takeaway" ? undefined : customer.landmark_photo || undefined,
  note: String(customer.note || "").trim() || undefined,
  method: method === "cashier" ? "CASHIER" : "QRIS",
});

/** Ubah bundle jadi 1 baris keranjang (satu baris "Paket", bukan per item). */
export const bundleToCartItem = (bundle, menu) => {
  const lines = bundle.items.map((item) => {
    const product = menu.find((row) => row.id === item.treatment_id);
    return {
      treatment_id: item.treatment_id,
      name: product?.name || "Item",
      price: product?.price || 0,
      emoji: product?.emoji || "🍽️",
      qty: item.qty,
    };
  });
  const normalPrice = lines.reduce((sum, line) => sum + line.price * line.qty, 0);

  return {
    id: `bundle-${bundle.id}`,
    bundle_id: bundle.id,
    is_bundle: true,
    name: bundle.name,
    emoji: bundle.emoji,
    price: bundle.bundle_price,
    normal_price: normalPrice,
    saving: Math.max(normalPrice - bundle.bundle_price, 0),
    qty_included: lines.reduce((sum, line) => sum + line.qty, 0),
    lines,
  };
};

/** Matriks QR cadangan bila `qr_url`/`qr_string` belum tersedia. */
export const buildDummyQrMatrix = (seed = "", size = 21) => {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 2147483647;
  }
  const matrix = [];
  for (let y = 0; y < size; y += 1) {
    const row = [];
    for (let x = 0; x < size; x += 1) {
      const inFinder =
        (x < 7 && y < 7) || (x >= size - 7 && y < 7) || (x < 7 && y >= size - 7);
      if (inFinder) {
        const localX = x < 7 ? x : x - (size - 7);
        const localY = y < 7 ? y : y - (size - 7);
        const isBorder = localX === 0 || localX === 6 || localY === 0 || localY === 6;
        const isCore = localX >= 2 && localX <= 4 && localY >= 2 && localY <= 4;
        row.push(isBorder || isCore);
      } else {
        hash = (hash * 1103515245 + 12345) % 2147483647;
        row.push(hash % 100 < 45);
      }
    }
    matrix.push(row);
  }
  return matrix;
};
