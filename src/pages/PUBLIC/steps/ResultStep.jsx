import { formatCurrency } from "../../../utils/labelFormatter";
import { CASHIER_INFO, CASHIER_TIMEOUT_MINUTES, ORDER_NOT_ARRIVED, ORDER_PROGRESS, PICKUP_INFO } from "../publicOrderConfig";
import { getPackagingLabel, getServeLabel, getServeNote } from "../publicOrderUtils";

const StatusHero = ({ tone, emoji, title, subtitle }) => {
  const toneClass = {
    success: "bg-telaga-700 via-telaga-800 to-telaga-950",
    waiting: "bg-senja-500 via-senja-600 to-senja-800",
    expired: "bg-telaga-900/80 via-telaga-950 to-black",
    failed: "bg-senja-700 via-senja-800 to-telaga-950",
  }[tone];

  return (
    <div className={`bg-gradient-to-br ${toneClass} px-4 py-6 text-center`}>
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white/15 text-3xl ring-1 ring-white/25">
        {emoji}
      </div>
      <h2 className="mt-3 text-lg font-bold text-white font-bebas tracking-wide">{title}</h2>
      <p className="mx-auto mt-1 max-w-xs text-[11px] leading-relaxed text-white/70 font-montserrat">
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
  <div className="mt-3 rounded-2xl border border-telaga-100 bg-white p-3 shadow-sm">
    <p className="text-[10px] uppercase tracking-wide text-telaga-900/40 font-montserrat">
      Status pesanan
    </p>
    <ol className="mt-2 space-y-2">
      {ORDER_PROGRESS.map((stage, index) => {
        const done = index < progressIndex;
        const active = index === progressIndex;
        return (
          <li key={stage.id} className="flex items-start gap-2">
            <span
              className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] ${
                done
                  ? "bg-telaga-700 text-white"
                  : active
                    ? "bg-senja-100 text-senja-700 ring-1 ring-senja-300"
                    : "bg-telaga-50 text-telaga-900/30"
              }`}
            >
              {done ? "✓" : stage.emoji}
            </span>
            <div className="min-w-0">
              <p
                className={`text-[11px] font-semibold font-montserrat ${
                  active ? "text-senja-700" : done ? "text-telaga-900/80" : "text-telaga-900/35"
                }`}
              >
                {stage.label}
              </p>
              {active && (
                <p className="text-[10px] leading-snug text-telaga-900/50 font-montserrat">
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

const ResultStep = ({ order, status, countdown, progressIndex = 0, onRestart, onRetry }) => {
  const isPaid = status === "paid";
  const isExpired = status === "expired";
  const isFailed = status === "failed";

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

      <div className="-mt-4 px-4">
        <div className="rounded-2xl border border-telaga-100 bg-white p-3 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <p className="text-[10px] uppercase tracking-wide text-telaga-900/40 font-montserrat">
              Kode pesanan
            </p>
            <p className="text-lg font-bold text-telaga-900 font-montserrat">{order.order_code}</p>
          </div>

          {status === "waiting_cashier" && (
            <div className="mt-2 rounded-xl bg-senja-50 px-3 py-2 text-center">
              <p className="text-[10px] uppercase tracking-wide text-senja-800/60 font-montserrat">
                Sisa waktu
              </p>
              <p className="text-lg font-bold text-senja-700 font-montserrat">
                {countdown.label}
              </p>
            </div>
          )}

          {status === "waiting_cashier" && (
            <div className="mt-2 rounded-xl border border-senja-200 bg-senja-50/70 px-3 py-2">
              <p className="text-[11px] font-bold text-senja-800 font-montserrat">
                📍 {CASHIER_INFO.title}
              </p>
              <p className="mt-0.5 text-[11px] leading-snug text-senja-800/80 font-montserrat">
                {CASHIER_INFO.location}
              </p>
            </div>
          )}

          <div className="mt-3 border-t border-telaga-100 pt-2">
            <div className="flex items-center justify-between text-[11px] font-montserrat">
              <span className="text-telaga-900/50">Pemesan</span>
              <span className="font-semibold text-telaga-900/80">{order.customer_name}</span>
            </div>
            <div className="mt-0.5 flex items-center justify-between text-[11px] font-montserrat">
              <span className="text-telaga-900/50">Cara bayar</span>
              <span className="font-semibold text-telaga-900/80">
                {order.method === "qris" ? "QRIS" : "Bayar di Kasir"}
              </span>
            </div>
            <div className="mt-0.5 flex items-center justify-between gap-2 text-[11px] font-montserrat">
              <span className="shrink-0 text-telaga-900/50">Penyajian</span>
              <span className="truncate text-right font-semibold text-telaga-900/80">
                {getPackagingLabel(order)}
              </span>
            </div>
            <div className="mt-0.5 flex items-center justify-between gap-2 text-[11px] font-montserrat">
              <span className="shrink-0 text-telaga-900/50">Antar / ambil</span>
              <span className="truncate text-right font-semibold text-telaga-900/80">
                {getServeLabel(order)}
              </span>
            </div>
          </div>

          <ul className="mt-2 space-y-1 border-t border-telaga-100 pt-2">
            {order.items.map((item, itemIndex) => (
              <li
                key={item.bundle_id ? `bundle-${item.bundle_id}` : `${item.treatment_id}-${itemIndex}`}
                className="flex items-start justify-between gap-2 text-[11px] font-montserrat"
              >
                <span className="min-w-0 text-telaga-900/60">
                  <span className="block truncate">
                    {item.qty}× {item.name}
                  </span>
                  {item.note && (
                    <span className="block truncate text-[10px] text-senja-600">
                      📝 {item.note}
                    </span>
                  )}
                </span>
                <span className="shrink-0 font-semibold text-telaga-900/80">
                  {formatCurrency(item.subtotal)}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-2 space-y-1 border-t border-telaga-100 pt-2">
            <div className="flex items-center justify-between text-[11px] font-montserrat">
              <span className="text-telaga-900/50">Subtotal</span>
              <span className="text-telaga-900/80">{formatCurrency(order.subtotal)}</span>
            </div>
            {order.serviceFee > 0 && (
              <div className="flex items-center justify-between text-[11px] font-montserrat">
                <span className="text-telaga-900/50">Biaya layanan QRIS</span>
                <span className="text-telaga-900/80">{formatCurrency(order.serviceFee)}</span>
              </div>
            )}
            <div className="flex items-center justify-between text-sm font-montserrat">
              <span className="font-semibold text-telaga-900/70">Total</span>
              <span className="font-bold text-telaga-900">{formatCurrency(order.total)}</span>
            </div>
          </div>
        </div>

        {isPaid && <ProgressTimeline progressIndex={progressIndex} order={order} />}

        {isPaid && (
          <div className="mt-3 flex gap-2 rounded-2xl border border-senja-200 bg-senja-50 p-3">
            <span className="mt-0.5 text-base leading-none">🙋</span>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-senja-800 font-montserrat">
                {ORDER_NOT_ARRIVED.title}
              </p>
              <p className="mt-0.5 text-[10px] leading-relaxed text-senja-700 font-montserrat">
                {ORDER_NOT_ARRIVED.note}
              </p>
            </div>
          </div>
        )}

        {isFailed && (
          <button
            type="button"
            onClick={onRetry}
            className="mt-3 w-full rounded-xl bg-senja-600 px-4 py-2.5 text-sm font-semibold text-white font-montserrat transition-all active:scale-[0.98] hover:bg-senja-700"
          >
            Bayar lagi
          </button>
        )}

        <button
          type="button"
          onClick={onRestart}
          className="mt-3 w-full rounded-xl border border-telaga-200 bg-white px-4 py-2.5 text-sm font-semibold text-telaga-700 font-montserrat transition-all active:scale-[0.98] hover:bg-telaga-50"
        >
          {isExpired || isFailed ? "Pesan ulang" : "Pesan lagi"}
        </button>
      </div>
    </div>
  );
};

export default ResultStep;
