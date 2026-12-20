import axios from "axios";
import { API_URL } from "../../config/api";
import { resizeImageFile } from "../ORDER/components/OrderDetail/ImageResizeUtil";

/**
 * Client khusus endpoint publik self-order (tanpa login, tanpa interceptor auth).
 * Sengaja tidak memakai instance di `config/api.js` supaya customer yang belum
 * punya token tidak ikut ter-redirect ke /login saat ada error.
 */
const client = axios.create({ baseURL: API_URL, timeout: 20000 });

const unwrap = (response) => {
  const body = response?.data;
  if (!body || body.success === false) {
    throw new Error(body?.error?.message || body?.message || "Permintaan gagal");
  }
  return body.data;
};

const toError = (error) => {
  if (error?.response?.data) {
    const body = error.response.data;
    const message =
      body?.error?.message || body?.message || `Gagal (${error.response.status})`;
    return new Error(message);
  }
  if (error?.code === "ECONNABORTED") return new Error("Koneksi lambat, coba lagi ya");
  return new Error(error?.message || "Tidak bisa menghubungi server");
};

const request = async (config) => {
  try {
    return unwrap(await client.request(config));
  } catch (error) {
    throw toError(error);
  }
};

/** Menu + konteks meja. Tanpa token = QR bersama (`/public-order/menu`). */
export const fetchPublicMenu = (token) =>
  request({
    url: token ? `/public-order/menu/${encodeURIComponent(token)}` : "/public-order/menu",
    method: "get",
  });

/**
 * Buat draft pesanan. Order sungguhan baru dibuat setelah pembayaran lunas.
 * @param {{token:string, customer:{name:string, phone?:string}, items:Array<{treatment_id:number, quantity:number, note?:string, serve_mode?:'dine-in'|'takeaway'}>, serve_mode:string, landmark?:string, note?:string, method:'QRIS'|'CASHIER'}} payload
 */
export const createPublicOrder = (payload) =>
  request({ url: "/public-order/orders", method: "post", data: payload });

/** Status pesanan untuk polling pembayaran. */
export const fetchPublicOrderStatus = (merchantRef) =>
  request({
    url: `/public-order/orders/${encodeURIComponent(merchantRef)}`,
    method: "get",
  });

/** Ubah metode ke bayar di kasir (sebelum kedaluwarsa). */
export const switchPublicOrderToCashier = (merchantRef) =>
  request({
    url: `/public-order/orders/${encodeURIComponent(merchantRef)}/cashier`,
    method: "post",
  });

/** Simulasi lunas — hanya berhasil saat backend memakai QRIS dummy. */
export const simulatePublicOrderPaid = (merchantRef) =>
  request({
    url: `/public-order/orders/${encodeURIComponent(merchantRef)}/dev-pay`,
    method: "post",
  });

/**
 * Rekonsiliasi ke Tripay: dipakai tombol "Cek status pembayaran".
 * Berguna saat callback Tripay tidak sampai ke server lokal (tanpa ngrok).
 */
export const syncPublicOrderPayment = (merchantRef) =>
  request({
    url: `/public-order/orders/${encodeURIComponent(merchantRef)}/sync`,
    method: "post",
  });

/**
 * Upload foto lokasi antar (opsional) dari HP customer.
 * Endpoint publik tanpa login; hasilnya path relatif `public/images/locations/...`.
 * @param {File} file
 * @returns {Promise<string>} path foto relatif
 */
export const uploadLocationPhoto = async (file) => {
  if (!file) throw new Error("Foto belum dipilih");
  if (!String(file.type || "").startsWith("image/")) {
    throw new Error("File harus berupa gambar");
  }
  if (file.size > 10 * 1024 * 1024) throw new Error("Ukuran foto maksimal 10MB");

  // Resize dulu supaya upload dari HP tetap cepat (hasil resize selalu JPEG,
  // sesuai validasi backend yang hanya menerima JPG/PNG).
  const resizedBlob = await resizeImageFile(file, { maxWidth: 1280, maxHeight: 1280, quality: 0.75 });
  const formData = new FormData();
  formData.append("photo", resizedBlob, "lokasi.jpg");

  const data = await request({
    url: "/public-order/upload-location",
    method: "post",
    data: formData,
    timeout: 60000,
  });

  if (!data?.url_photo) throw new Error("Upload gagal: response tidak valid");
  return data.url_photo;
};

/** URL lengkap untuk foto hasil upload publik (path relatif dari server). */
export const publicPhotoUrl = (path) => {
  if (!path) return "";
  if (/^https?:\/\//i.test(path)) return path;
  return `${API_URL}/${String(path).replace(/^\/+/, "")}`;
};
