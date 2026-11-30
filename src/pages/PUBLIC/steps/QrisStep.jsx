import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { formatCurrency } from "../../../utils/labelFormatter";
import { buildDummyQrMatrix, getPackagingLabel, getServeLabel } from "../publicOrderUtils";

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
      <div className="mx-auto mt-3 w-fit rounded-xl border border-telaga-100 bg-white p-2">
        <img
          src={imageSrc}
          alt="Kode QRIS pembayaran"
          className="h-44 w-44 object-contain"
          loading="eager"
        />
      </div>
    );
  }

  // QRIS dummy (Tripay belum dikonfigurasi) — gambar QR tiruan supaya alur tetap terlihat
  const matrix = buildDummyQrMatrix(order.merchant_ref);

  return (
    <>
      <div className="mx-auto mt-3 w-fit rounded-xl border border-telaga-100 bg-white p-2">
        <div
          className="grid gap-0"
          style={{ gridTemplateColumns: `repeat(${matrix.length}, 6px)` }}
          aria-label="Kode QRIS"
        >
          {matrix.flatMap((row, y) =>
            row.map((on, x) => (
              <span
                key={`${x}-${y}`}
                className={on ? "bg-telaga-950" : "bg-white"}
                style={{ width: 6, height: 6 }}
              />
            ))
          )}
        </div>
      </div>
      <p className="mt-1.5 rounded-lg bg-senja-50 px-2 py-1 text-[10px] font-semibold text-senja-700 font-montserrat">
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

  return (
    <div className="mx-auto max-w-md space-y-4 px-4 pb-4 pt-4">
      <div className="rounded-2xl border border-telaga-100 bg-white p-4 text-center">
        <p className="text-[10px] uppercase tracking-wide text-telaga-900/40 font-montserrat">
          Total bayar
        </p>
        <p className="mt-0.5 text-2xl font-bold text-telaga-900 font-montserrat">
          {formatCurrency(order.total)}
        </p>
        <p className="mt-1 text-[10px] text-telaga-900/40 font-montserrat">
          Termasuk biaya layanan {formatCurrency(order.serviceFee)}
        </p>

        <QrPreview order={order} />

        <p className="mt-2 text-[10px] text-telaga-900/40 font-montserrat">
          {isSandboxQr
            ? "Mode sandbox Tripay — QR ini placeholder. Bayar lewat Simulator Tripay."
            : "Scan dengan aplikasi bank / e-wallet apa pun"}
        </p>
        {order.qris?.checkout_url && (
          <a
            href={order.qris.checkout_url}
            target="_blank"
            rel="noreferrer"
            className="mt-1 inline-block text-[10px] font-semibold text-telaga-700 underline font-montserrat"
          >
            Buka halaman pembayaran Tripay
          </a>
        )}
        <p className="mt-1 text-[10px] font-semibold text-telaga-900/60 font-montserrat">
          {order.merchant_ref}
        </p>

        <div
          className={`mt-3 rounded-xl px-3 py-2 ${
            countdown.remaining <= 60 ? "bg-senja-50" : "bg-telaga-50"
          }`}
        >
          <p className="text-[10px] uppercase tracking-wide text-telaga-900/40 font-montserrat">
            Sisa waktu bayar
          </p>
          <p
            className={`text-lg font-bold font-montserrat ${
              countdown.remaining <= 60 ? "text-senja-700" : "text-telaga-800"
            }`}
          >
            {countdown.label}
          </p>
        </div>

        <p className="mt-2 flex items-center justify-center gap-1.5 text-[10px] font-semibold text-telaga-700 font-montserrat">
          <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-telaga-600" />
          Menunggu pembayaran terverifikasi…
        </p>
      </div>

      <div className="rounded-2xl border border-telaga-100 bg-white p-3">
        <p className="text-[11px] font-semibold text-telaga-900/60 font-montserrat">
          Ringkasan pesanan
        </p>
        <ul className="mt-1.5 space-y-1">
          {order.items.map((item) => (
            <li
              key={item.bundle_id ? `bundle-${item.bundle_id}` : item.treatment_id}
              className="flex items-center justify-between gap-2 text-[11px] font-montserrat"
            >
              <span className="truncate text-telaga-900/60">
                {item.qty}× {item.name}
              </span>
              <span className="shrink-0 font-semibold text-telaga-900/80">
                {formatCurrency(item.subtotal)}
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-1.5 space-y-1 border-t border-telaga-100 pt-1.5 text-[11px] font-montserrat">
          <div className="flex items-center justify-between gap-2">
            <span className="text-telaga-900/50">Penyajian</span>
            <span className="truncate font-semibold text-telaga-900/80">
              {getPackagingLabel(order)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-telaga-900/50">Antar / ambil</span>
            <span className="truncate font-semibold text-telaga-900/80">
              {getServeLabel(order)}
            </span>
          </div>
        </div>
      </div>

      {error && (
        <p className="rounded-xl bg-senja-50 px-3 py-2 text-[11px] font-semibold text-senja-700 font-montserrat">
          {error}
        </p>
      )}

      <div className="space-y-2">
        {isDummy && onSimulatePaid && (
          <button
            type="button"
            onClick={onSimulatePaid}
            className="w-full rounded-xl bg-telaga-700 px-4 py-2.5 text-sm font-semibold text-white font-montserrat transition-all active:scale-[0.98] hover:bg-telaga-800"
          >
            Simulasi: pembayaran berhasil
          </button>
        )}
        {!isDummy && onCheckPayment && (
          <button
            type="button"
            onClick={onCheckPayment}
            disabled={checking}
            className="w-full rounded-xl bg-telaga-700 px-4 py-2.5 text-sm font-semibold text-white font-montserrat transition-all active:scale-[0.98] hover:bg-telaga-800 disabled:opacity-50"
          >
            {checking ? "Mengecek ke Tripay…" : "Saya sudah bayar, cek status"}
          </button>
        )}
        <button
          type="button"
          onClick={onSwitchToCashier}
          disabled={switching}
          className="w-full rounded-xl border border-telaga-200 bg-white px-4 py-2.5 text-xs font-semibold text-telaga-700 font-montserrat transition-all active:scale-[0.98] hover:bg-telaga-50 disabled:opacity-50"
        >
          {switching ? "Mengalihkan…" : "Bayar di kasir saja"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="w-full px-4 py-1.5 text-[11px] font-medium text-telaga-900/40 font-montserrat hover:text-senja-700"
        >
          Batalkan pesanan
        </button>
      </div>

      <p className="pb-2 text-center text-[10px] leading-relaxed text-telaga-900/35 font-montserrat">
        Pesanan baru masuk ke dapur &amp; kasir setelah pembayaran terverifikasi.
        Kalau waktu habis, pesanan otomatis dibatalkan.
      </p>
    </div>
  );
};

export default QrisStep;
