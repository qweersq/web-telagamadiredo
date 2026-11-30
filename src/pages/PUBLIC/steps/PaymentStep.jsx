import { formatCurrency } from "../../../utils/labelFormatter";
import {
  CASHIER_INFO,
  CASHIER_TIMEOUT_MINUTES,
  QRIS_TIMEOUT_MINUTES,
  SERVICE_FEE_FIXED,
  SERVICE_FEE_PERCENT,
} from "../publicOrderConfig";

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

const MethodCard = ({ active, emoji, title, subtitle, badge, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className={`w-full rounded-2xl border p-3 text-left transition-all active:scale-[0.99] ${
      active
        ? "border-boemi-forest bg-boemi-sage/40 ring-2 ring-boemi-forest/20"
        : "border-boemi-sage/70 bg-white hover:border-boemi-sage hover:bg-boemi-cream/40"
    }`}
  >
    <div className="flex items-start gap-2.5">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-boemi-cream text-lg leading-none ring-1 ring-boemi-sage/60">
        {emoji}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <p className="text-sm font-bold text-boemi-earth font-montserrat">{title}</p>
          {badge && (
            <span className="shrink-0 rounded-full bg-boemi-sky/60 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-boemi-forest font-montserrat">
              {badge}
            </span>
          )}
        </div>
        <p className="mt-0.5 text-[11px] leading-snug text-boemi-earth/55 font-montserrat">
          {subtitle}
        </p>
      </div>
      <span
        className={`mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 ${
          active ? "border-boemi-forest bg-boemi-forest text-boemi-cream" : "border-boemi-sage"
        }`}
      >
        {active && <Check />}
      </span>
    </div>
  </button>
);

const Row = ({ label, value, strong, muted, extra }) => (
  <div className="flex items-center justify-between gap-3">
    <span
      className={`font-montserrat ${
        strong
          ? "text-xs font-bold text-boemi-earth/70"
          : muted
            ? "text-[11px] text-boemi-earth/45"
            : "text-xs text-boemi-earth/60"
      }`}
    >
      {label}
      {extra}
    </span>
    <span
      className={`font-montserrat ${
        strong ? "text-base font-bold text-boemi-forest" : "text-xs font-semibold text-boemi-earth/80"
      }`}
    >
      {value}
    </span>
  </div>
);

const PaymentStep = ({ method, onSelect, subtotal, serviceFee, total, bundleSaving = 0, error = null }) => (
  <div className="mx-auto max-w-md space-y-4 px-4 pb-4 pt-4">
    {/* 1. Pilih metode */}
    <section>
      <div className="mb-2 flex items-center gap-2">
        <span aria-hidden className="h-4 w-1 rounded-full bg-boemi-forest" />
        <h2 className="text-base font-bold leading-none tracking-wider text-boemi-forest font-bebas">
          Pilih cara bayar
        </h2>
        <span aria-hidden className="h-px flex-1 bg-gradient-to-r from-boemi-sage/80 to-transparent" />
      </div>

      <div className="space-y-2">
        <MethodCard
          active={method === "qris"}
          emoji="📱"
          title="QRIS"
          badge="Langsung masuk"
          subtitle={`Bayar sekarang, otomatis masuk dapur. Batas ${QRIS_TIMEOUT_MINUTES} menit.`}
          onClick={() => onSelect("qris")}
        />
        <MethodCard
          active={method === "cashier"}
          emoji="🧾"
          title="Bayar di Kasir"
          subtitle={`Bayar tunai di kasir. Dibatalkan otomatis setelah ${CASHIER_TIMEOUT_MINUTES} menit.`}
          onClick={() => onSelect("cashier")}
        />
      </div>

      {method === "cashier" && (
        <div className="mt-2 rounded-xl border border-boemi-sage/80 bg-boemi-cream/60 px-3 py-2">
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
          <p className="mt-1 text-[10px] leading-snug text-boemi-earth/45 font-montserrat">
            {CASHIER_INFO.note}
          </p>
        </div>
      )}

      {error && (
        <p className="mt-2 rounded-xl border border-senja-200 bg-senja-50 px-3 py-2 text-[11px] font-semibold text-senja-700 font-montserrat">
          {error}
        </p>
      )}
    </section>

    {/* 2. Rincian biaya */}
    <div className="space-y-1.5 rounded-2xl border border-boemi-sage/70 bg-boemi-cream/60 p-3">
      <Row label="Subtotal" value={formatCurrency(subtotal)} />
      {bundleSaving > 0 && (
        <div className="flex items-center justify-between gap-3">
          <span className="text-[11px] text-boemi-earth/45 font-montserrat">Hemat paket</span>
          <span className="text-xs font-bold text-senja-700 font-montserrat">
            −{formatCurrency(bundleSaving)}
          </span>
        </div>
      )}
      <Row
        label="Biaya layanan QRIS"
        value={serviceFee > 0 ? formatCurrency(serviceFee) : "—"}
        extra={
          method === "qris" ? (
            <span className="ml-1 text-[10px] text-boemi-earth/35">
              ({SERVICE_FEE_PERCENT}% + {formatCurrency(SERVICE_FEE_FIXED)})
            </span>
          ) : null
        }
      />
      <div className="border-t border-boemi-sage/80 pt-2">
        <Row label="Total bayar" value={formatCurrency(total)} strong />
      </div>
      {method === "qris" && (
        <p className="text-[10px] leading-snug text-boemi-earth/40 font-montserrat">
          Biaya layanan sudah termasuk di total — tidak ada biaya tambahan lagi.
        </p>
      )}
      {method === "cashier" && (
        <p className="text-[10px] leading-snug text-boemi-earth/40 font-montserrat">
          Tanpa biaya layanan. Pesanan baru dikirim ke dapur setelah kasir menandai lunas.
        </p>
      )}
    </div>
  </div>
);

export default PaymentStep;
