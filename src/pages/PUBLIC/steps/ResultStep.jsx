import { useState } from "react";
import { formatCurrency } from "../../../utils/labelFormatter";
import { CASHIER_INFO, CASHIER_TIMEOUT_MINUTES, ORDER_NOT_ARRIVED, ORDER_PROGRESS, PICKUP_INFO } from "../publicOrderConfig";
import { getItemServeLabel, getServeLabel, getServeNote } from "../publicOrderUtils";

const Check = ({ className = "h-2.5 w-2.5" }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={3.5}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden
  >
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

const StatusHero = ({ tone, emoji, title, subtitle }) => {
  const toneClass = {
    success: "from-boemi-forest via-boemi-forest to-boemi-earth",
    waiting: "from-boemi-forest/95 via-boemi-forest to-boemi-earth",
    expired: "from-boemi-earth via-boemi-earth to-black",
    failed: "from-senja-700 via-senja-800 to-boemi-earth",
  }[tone];

  const glowClass = {
    success: "bg-boemi-cream/20",
    waiting: "bg-boemi-cream/15",
    expired: "bg-white/5",
    failed: "bg-senja-200/20",
  }[tone];

  return (
    <div className={`relative overflow-hidden bg-gradient-to-br ${toneClass} px-4 pb-14 pt-6 text-center`}>
      <span
        aria-hidden
        className={`pointer-events-none absolute -left-10 -top-14 h-36 w-36 rounded-full blur-2xl ${glowClass}`}
      />
      <span
        aria-hidden
        className={`pointer-events-none absolute -right-8 bottom-0 h-28 w-28 rounded-full blur-2xl ${glowClass}`}
      />

      <div className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white/15 text-[28px] leading-none shadow-lg shadow-black/10 ring-1 ring-white/25">
        {emoji}
      </div>

      <h2 className="relative mt-3 text-xl font-bold leading-none tracking-wider text-boemi-cream font-bebas">
        {title}
      </h2>
      <p className="relative mx-auto mt-2 max-w-xs text-[11px] leading-relaxed text-boemi-cream/70 font-montserrat">
        {subtitle}
      </p>
    </div>
  );
};

const ProgressTimeline = ({ progressIndex, order }) => {
  const readyNote =
    order?.serve_mode === "takeaway" || !order?.landmark
      ? `Pesanan siap diambil di ${PICKUP_INFO.title}.`
      : "Pesanan siap, sebentar lagi diantar ke lokasi kamu.";

  return (
    <div className="mt-3 rounded-2xl border border-boemi-sage/70 bg-white p-3 shadow-[0_1px_3px_rgba(49,67,42,0.06)]">
      <div className="flex items-center gap-2">
        <span aria-hidden className="h-3.5 w-1 rounded-full bg-boemi-forest" />
        <p className="text-sm font-bold leading-none tracking-wider text-boemi-forest font-bebas">
          Status pesanan
        </p>
        <span aria-hidden className="h-px flex-1 bg-gradient-to-r from-boemi-sage/80 to-transparent" />
      </div>

      <ol className="mt-2.5 space-y-2">
        {ORDER_PROGRESS.map((stage, index) => {
          const done = index < progressIndex;
          const active = index === progressIndex;
          return (
            <li key={stage.id} className="flex items-start gap-2">
              <span
                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] leading-none ${
                  done
                    ? "bg-boemi-forest text-boemi-cream"
                    : active
                      ? "bg-boemi-cream text-boemi-forest ring-2 ring-boemi-forest/25"
                      : "bg-boemi-sage/50 text-boemi-earth/30"
                }`}
              >
                {done ? <Check /> : stage.emoji}
              </span>
              <div className="min-w-0">
                <p
                  className={`text-[11px] font-semibold font-montserrat ${
                    active
                      ? "text-boemi-forest"
                      : done
                        ? "text-boemi-earth/75"
                        : "text-boemi-earth/35"
                  }`}
                >
                  {stage.label}
                </p>
                {active && (
                  <p className="text-[10px] leading-snug text-boemi-earth/50 font-montserrat">
                    {stage.id === "ready" ? readyNote : stage.note}
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
};

const InfoRow = ({ label, value, strong }) => (
  <div className="flex items-center justify-between gap-3">
    <span className={`font-montserrat ${strong ? "text-xs font-bold text-boemi-earth/70" : "text-[11px] text-boemi-earth/50"}`}>
      {label}
    </span>
    <span
      className={`truncate text-right font-montserrat ${
        strong ? "text-base font-bold text-boemi-forest" : "text-[11px] font-semibold text-boemi-earth/80"
      }`}
    >
      {value}
    </span>
  </div>
);

const ResultStep = ({ order, status, countdown, progressIndex = 0, onRestart, onRetry }) => {
  const isPaid = status === "paid";
  const isExpired = status === "expired";
  const isFailed = status === "failed";
  // Pesanan yang masih berjalan tidak boleh ditinggalkan tanpa konfirmasi
  const needsConfirm = status === "waiting_cashier";
  const [confirming, setConfirming] = useState(false);

  const handleRestart = () => {
    if (needsConfirm && !confirming) {
      setConfirming(true);
      return;
    }
    onRestart();
  };

  return (
    <div className="mx-auto max-w-md pb-6">
      {isPaid && (
        <StatusHero
          tone="success"
          emoji="✅"
          title="Pembayaran berhasil"
          subtitle={getServeNote(order)}
        />
      )}
      {status === "waiting_cashier" && (
        <StatusHero
          tone="waiting"
          emoji="🧾"
          title="Menunggu bayar di kasir"
          subtitle={`Tunjukkan kode ini ke kasir. Pesanan dibatalkan otomatis setelah ${CASHIER_TIMEOUT_MINUTES} menit.`}
        />
      )}
      {isExpired && (
        <StatusHero
          tone="expired"
          emoji="⌛"
          title="Pesanan dibatalkan"
          subtitle="Waktu pembayaran habis, jadi pesanan tidak dikirim ke dapur. Silakan pesan ulang."
        />
      )}
      {isFailed && (
        <StatusHero
          tone="failed"
          emoji="⚠️"
          title="Pembayaran gagal"
          subtitle="Pembayaran QRIS tidak berhasil. Pesanan belum masuk ke dapur — silakan coba bayar lagi."
        />
      )}

      {/* z-10 wajib: anak-anak hero berposition relative, tanpa ini kartu tertutup */}
      <div className="relative z-10 -mt-5 px-4">
        {/* Kartu kode pesanan */}
        <div className="rounded-2xl border border-boemi-sage/70 bg-white p-3 shadow-[0_4px_16px_rgba(49,67,42,0.10)]">
          <div className="flex items-center justify-between gap-3">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-boemi-earth/40 font-montserrat">
              Kode pesanan
            </p>
            <p className="rounded-lg bg-boemi-cream px-2 py-0.5 text-lg font-bold tracking-wide text-boemi-forest font-montserrat">
              {order.order_code}
            </p>
          </div>

          {status === "waiting_cashier" && (
            <div className="mt-2 rounded-xl border border-boemi-sage/80 bg-boemi-cream/60 px-3 py-2 text-center">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-boemi-earth/45 font-montserrat">
                Sisa waktu
              </p>
              <p
                className={`text-lg font-bold font-montserrat ${
                  countdown.remaining <= 60 ? "text-senja-700" : "text-boemi-forest"
                }`}
              >
                {countdown.label}
              </p>
            </div>
          )}

          {status === "waiting_cashier" && (
            <div className="mt-2 rounded-xl border border-boemi-sage/80 bg-boemi-sky/25 px-3 py-2">
              <p className="flex items-center gap-1.5 text-[11px] font-bold text-boemi-forest font-montserrat">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-3 w-3"
                  aria-hidden
                >
                  <path d="M12 21s-7-5.6-7-11a7 7 0 1 1 14 0c0 5.4-7 11-7 11Z" />
                  <circle cx="12" cy="10" r="2.4" />
                </svg>
                {CASHIER_INFO.title}
              </p>
              <p className="mt-0.5 text-[11px] leading-snug text-boemi-earth/70 font-montserrat">
                {CASHIER_INFO.location}
              </p>
            </div>
          )}

          <div className="mt-3 space-y-0.5 border-t border-boemi-sage/60 pt-2">
            <InfoRow label="Pemesan" value={order.customer_name} />
            <InfoRow label="Cara bayar" value={order.method === "qris" ? "QRIS" : "Bayar di Kasir"} />
            <InfoRow label="Antar / ambil" value={getServeLabel(order)} />
          </div>

          {/* Item */}
          <ul className="mt-2 space-y-1.5 border-t border-boemi-sage/60 pt-2">
            {order.items.map((item, itemIndex) => (
              <li
                key={item.bundle_id ? `bundle-${item.bundle_id}` : `${item.treatment_id}-${itemIndex}`}
                className="flex items-start justify-between gap-2 font-montserrat"
              >
                <span className="min-w-0 text-[11px] text-boemi-earth/65">
                  <span className="block truncate">
                    <span className="font-bold text-boemi-forest">{item.qty}×</span> {item.name}
                    <span className="text-[10px] text-boemi-earth/35">
                      {" · "}
                      {getItemServeLabel(item.serve_mode)}
                    </span>
                  </span>
                  {item.note && (
                    <span className="mt-0.5 block truncate rounded bg-boemi-cream px-1 text-[10px] text-boemi-earth/70">
                      📝 {item.note}
                    </span>
                  )}
                </span>
                <span className="shrink-0 text-[11px] font-semibold text-boemi-earth/80">
                  {formatCurrency(item.subtotal)}
                </span>
              </li>
            ))}
          </ul>

          {/* Biaya */}
          <div className="mt-2 space-y-0.5 border-t border-boemi-sage/60 pt-2">
            <InfoRow label="Subtotal" value={formatCurrency(order.subtotal)} />
            {order.serviceFee > 0 && (
              <InfoRow label="Biaya layanan QRIS" value={formatCurrency(order.serviceFee)} />
            )}
            <div className="mt-1 rounded-xl bg-boemi-cream/70 px-2.5 py-1.5">
              <InfoRow label="Total" value={formatCurrency(order.total)} strong />
            </div>
          </div>
        </div>

        {isPaid && <ProgressTimeline progressIndex={progressIndex} order={order} />}

        {isPaid && (
          <div className="mt-3 flex gap-2 rounded-2xl border border-boemi-sage/80 bg-boemi-sky/25 p-3">
            <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white text-sm leading-none ring-1 ring-boemi-sage/70">
              🙋
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-bold text-boemi-forest font-montserrat">
                {ORDER_NOT_ARRIVED.title}
              </p>
              <p className="mt-0.5 text-[10px] leading-relaxed text-boemi-earth/60 font-montserrat">
                {ORDER_NOT_ARRIVED.note}
              </p>
            </div>
          </div>
        )}

        {isFailed && (
          <button
            type="button"
            onClick={onRetry}
            className="mt-3 w-full rounded-full bg-boemi-forest px-4 py-3 text-sm font-bold text-boemi-cream font-montserrat shadow-lg shadow-boemi-forest/25 transition-all hover:bg-boemi-earth active:scale-[0.98]"
          >
            Bayar lagi
          </button>
        )}

        {confirming && needsConfirm ? (
          <div className="mt-3 rounded-2xl border border-boemi-sage bg-boemi-cream/70 p-3">
            <p className="text-[11px] font-bold text-boemi-forest font-montserrat">
              Pesananmu masih berjalan
            </p>
            <p className="mt-1 text-[10px] leading-relaxed text-boemi-earth/70 font-montserrat">
              Kode <span className="font-bold text-boemi-forest">{order.order_code}</span> akan hilang
              dari halaman ini. Pesanan tetap diproses kasir.
            </p>
            <div className="mt-2.5 flex gap-2">
              <button
                type="button"
                onClick={() => setConfirming(false)}
                className="flex-1 rounded-full border border-boemi-sage bg-white px-3 py-2.5 text-xs font-bold text-boemi-forest font-montserrat transition-all hover:bg-white/70 active:scale-[0.98]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={onRestart}
                className="flex-1 rounded-full bg-boemi-forest px-3 py-2.5 text-xs font-bold text-boemi-cream font-montserrat shadow-lg shadow-boemi-forest/25 transition-all hover:bg-boemi-earth active:scale-[0.98]"
              >
                Ya, pesan lagi
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={handleRestart}
            className="mt-3 w-full rounded-full border border-boemi-sage bg-white px-4 py-3 text-sm font-bold text-boemi-forest font-montserrat transition-all hover:bg-boemi-cream/60 active:scale-[0.98]"
          >
            {isExpired || isFailed ? "Pesan ulang" : "Pesan lagi"}
          </button>
        )}
      </div>
    </div>
  );
};

export default ResultStep;
