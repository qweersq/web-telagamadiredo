import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { formatCurrency } from "../../../utils/labelFormatter";
import { buildDummyQrMatrix, getItemServeLabel, getServeLabel } from "../publicOrderUtils";

// Tripay sandbox mengembalikan `qr_string` berupa penanda ("SANDBOX MODE"),
// bukan payload EMV. Hanya generate QR dari string yang panjangnya wajar.
const isRealQrString = (value) => typeof value === "string" && value.length >= 40;

const QrPreview = ({ order }) => {
  const qrUrl = order.qris?.qr_url;
  const qrString = order.qris?.qr_string;
  const isDummy = Boolean(order.qris?.is_dummy);
  const [generated, setGenerated] = useState(null);

  useEffect(() => {
    if (isDummy || qrUrl || !isRealQrString(qrString)) {
      setGenerated(null);
      return;
    }

    let active = true;
    QRCode.toDataURL(qrString, { margin: 1, width: 320 })
      .then((url) => active && setGenerated(url))
      .catch(() => active && setGenerated(null));

    return () => {
      active = false;
    };
  }, [isDummy, qrUrl, qrString]);

  const imageSrc = isDummy ? null : qrUrl || generated;

  if (imageSrc) {
    return (
      <div className="mx-auto mt-3 w-fit rounded-2xl border border-boemi-sage/80 bg-white p-2.5 shadow-[0_2px_10px_rgba(49,67,42,0.08)]">
        <img
          src={imageSrc}
          alt="Kode QRIS pembayaran"
          className="h-44 w-44 rounded-lg object-contain"
          loading="eager"
        />
      </div>
    );
  }

  // QRIS dummy (Tripay belum dikonfigurasi) — gambar QR tiruan supaya alur tetap terlihat
  const matrix = buildDummyQrMatrix(order.merchant_ref);

  return (
    <>
      <div className="mx-auto mt-3 w-fit rounded-2xl border border-boemi-sage/80 bg-white p-2.5 shadow-[0_2px_10px_rgba(49,67,42,0.08)]">
        <div
          className="grid gap-0 overflow-hidden rounded-lg"
          style={{ gridTemplateColumns: `repeat(${matrix.length}, 6px)` }}
          aria-label="Kode QRIS"
        >
          {matrix.flatMap((row, y) =>
            row.map((on, x) => (
              <span
                key={`${x}-${y}`}
                className={on ? "bg-boemi-forest" : "bg-white"}
                style={{ width: 6, height: 6 }}
              />
            ))
          )}
        </div>
      </div>
      <p className="mx-auto mt-1.5 w-fit rounded-full bg-boemi-cream px-2.5 py-1 text-[10px] font-semibold text-boemi-earth/70 font-montserrat">
        {isDummy
          ? "Mode uji — QRIS belum tersambung ke Tripay"
          : "Kode QR belum tersedia, tunjukkan kode pesanan ini ke kasir"}
      </p>
    </>
  );
};

const QrisStep = ({
  order,
  countdown,
  switching = false,
  checking = false,
  error = null,
  onSimulatePaid,
  onCheckPayment,
  onSwitchToCashier,
  onCancel,
}) => {
  const isDummy = Boolean(order.qris?.is_dummy);
  // Sandbox Tripay mengirim gambar QR placeholder (qr_string bukan payload EMV)
  const isSandboxQr = !isDummy && !isRealQrString(order.qris?.qr_string);
  const urgent = countdown.remaining <= 60;

  return (
    <div className="mx-auto max-w-md space-y-4 px-4 pb-4 pt-4">
      {/* Kartu pembayaran */}
      <div className="overflow-hidden rounded-2xl border border-boemi-sage/70 bg-white shadow-[0_2px_10px_rgba(49,67,42,0.07)]">
        {/* Header total */}
        <div className="relative overflow-hidden bg-gradient-to-br from-boemi-forest to-boemi-earth px-4 py-4 text-center">
          <span
            aria-hidden
            className="pointer-events-none absolute -right-6 -top-10 h-24 w-24 rounded-full bg-boemi-cream/15 blur-2xl"
          />
          <p className="relative text-[10px] font-bold uppercase tracking-[0.18em] text-boemi-cream/60 font-montserrat">
            Total bayar
          </p>
          <p className="relative mt-1 text-2xl font-bold leading-none text-boemi-cream font-montserrat">
            {formatCurrency(order.total)}
          </p>
          <p className="relative mt-1.5 text-[10px] text-boemi-cream/60 font-montserrat">
            Termasuk biaya layanan {formatCurrency(order.serviceFee)}
          </p>
        </div>

        <div className="px-4 pb-4 pt-3 text-center">
          <QrPreview order={order} />

          <p className="mt-2 text-[10px] leading-snug text-boemi-earth/50 font-montserrat">
            {isSandboxQr
              ? "Mode sandbox Tripay — QR ini placeholder. Bayar lewat Simulator Tripay."
              : "Scan dengan aplikasi bank / e-wallet apa pun"}
          </p>
          {order.qris?.checkout_url && (
            <a
              href={order.qris.checkout_url}
              target="_blank"
              rel="noreferrer"
              className="mt-1 inline-block text-[10px] font-bold text-boemi-forest underline underline-offset-2 font-montserrat hover:text-boemi-earth"
            >
              Buka halaman pembayaran Tripay
            </a>
          )}
          <p className="mt-1 text-[10px] font-bold tracking-wide text-boemi-earth/60 font-montserrat">
            {order.merchant_ref}
          </p>

          {/* Sisa waktu */}
          <div
            className={`mt-3 rounded-xl border px-3 py-2 ${
              urgent
                ? "border-senja-200 bg-senja-50"
                : "border-boemi-sage/80 bg-boemi-cream/60"
            }`}
          >
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-boemi-earth/45 font-montserrat">
              Sisa waktu bayar
            </p>
            <p
              className={`text-lg font-bold font-montserrat ${
                urgent ? "text-senja-700" : "text-boemi-forest"
              }`}
            >
              {countdown.label}
            </p>
          </div>

          <p className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-boemi-sage/40 px-2.5 py-1 text-[10px] font-bold text-boemi-forest font-montserrat">
            <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-boemi-forest" />
            Menunggu pembayaran terverifikasi…
          </p>
        </div>
      </div>

      {/* Ringkasan pesanan */}
      <div className="rounded-2xl border border-boemi-sage/70 bg-white p-3 shadow-[0_1px_3px_rgba(49,67,42,0.06)]">
        <div className="flex items-center gap-2">
          <span aria-hidden className="h-3.5 w-1 rounded-full bg-boemi-forest" />
          <p className="text-sm font-bold leading-none tracking-wider text-boemi-forest font-bebas">
            Ringkasan pesanan
          </p>
          <span aria-hidden className="h-px flex-1 bg-gradient-to-r from-boemi-sage/80 to-transparent" />
        </div>

        <ul className="mt-2 space-y-1.5">
          {order.items.map((item) => (
            <li
              key={item.bundle_id ? `bundle-${item.bundle_id}` : item.treatment_id}
              className="flex items-center justify-between gap-2 text-[11px] font-montserrat"
            >
              <span className="min-w-0 truncate text-boemi-earth/65">
                <span className="font-bold text-boemi-forest">{item.qty}×</span> {item.name}
                <span className="text-[10px] text-boemi-earth/35">
                  {" · "}
                  {getItemServeLabel(item.serve_mode)}
                </span>
              </span>
              <span className="shrink-0 font-semibold text-boemi-earth/80">
                {formatCurrency(item.subtotal)}
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-2 border-t border-boemi-sage/60 pt-2">
          <div className="flex items-center justify-between gap-2 text-[11px] font-montserrat">
            <span className="text-boemi-earth/50">Antar / ambil</span>
            <span className="truncate font-semibold text-boemi-earth/80">{getServeLabel(order)}</span>
          </div>
        </div>
      </div>

      {error && (
        <p className="rounded-xl border border-senja-200 bg-senja-50 px-3 py-2 text-[11px] font-semibold text-senja-700 font-montserrat">
          {error}
        </p>
      )}

      <div className="space-y-2">
        {isDummy && onSimulatePaid && (
          <button
            type="button"
            onClick={onSimulatePaid}
            className="w-full rounded-full bg-boemi-forest px-4 py-3 text-sm font-bold text-boemi-cream font-montserrat shadow-lg shadow-boemi-forest/25 transition-all hover:bg-boemi-earth active:scale-[0.98]"
          >
            Simulasi: pembayaran berhasil
          </button>
        )}
        {!isDummy && onCheckPayment && (
          <button
            type="button"
            onClick={onCheckPayment}
            disabled={checking}
            className="w-full rounded-full bg-boemi-forest px-4 py-3 text-sm font-bold text-boemi-cream font-montserrat shadow-lg shadow-boemi-forest/25 transition-all hover:bg-boemi-earth active:scale-[0.98] disabled:opacity-50"
          >
            {checking ? "Mengecek ke Tripay…" : "Saya sudah bayar, cek status"}
          </button>
        )}
        <button
          type="button"
          onClick={onSwitchToCashier}
          disabled={switching}
          className="w-full rounded-full border border-boemi-sage bg-white px-4 py-2.5 text-xs font-bold text-boemi-forest font-montserrat transition-all hover:bg-boemi-cream/60 active:scale-[0.98] disabled:opacity-50"
        >
          {switching ? "Mengalihkan…" : "Bayar di kasir saja"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="w-full px-4 py-1.5 text-[11px] font-medium text-boemi-earth/40 font-montserrat transition-colors hover:text-senja-700"
        >
          Batalkan pesanan
        </button>
      </div>

      <p className="pb-2 text-center text-[10px] leading-relaxed text-boemi-earth/35 font-montserrat">
        Pesanan baru masuk ke dapur &amp; kasir setelah pembayaran terverifikasi.
        Kalau waktu habis, pesanan otomatis dibatalkan.
      </p>
    </div>
  );
};

export default QrisStep;
