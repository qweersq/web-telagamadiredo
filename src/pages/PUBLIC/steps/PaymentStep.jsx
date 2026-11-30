import { formatCurrency } from "../../../utils/labelFormatter";
import {
  CASHIER_INFO,
  CASHIER_TIMEOUT_MINUTES,
  QRIS_TIMEOUT_MINUTES,
  SERVICE_FEE_FIXED,
  SERVICE_FEE_PERCENT,
} from "../publicOrderConfig";

const MethodCard = ({ active, emoji, title, subtitle, badge, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className={`w-full rounded-2xl border p-3 text-left transition-all active:scale-[0.99] ${
      active
        ? "border-telaga-500 bg-telaga-50 ring-2 ring-telaga-500/25"
        : "border-telaga-100 bg-white hover:border-telaga-300"
    }`}
  >
    <div className="flex items-start gap-3">
      <span className="text-xl leading-none">{emoji}</span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="text-sm font-bold text-telaga-950 font-montserrat">{title}</p>
          {badge && (
            <span className="rounded-full bg-senja-100 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-senja-700 font-montserrat">
              {badge}
            </span>
          )}
        </div>
        <p className="mt-0.5 text-[11px] text-telaga-900/50 font-montserrat">{subtitle}</p>
      </div>
      <span
        className={`mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 ${
          active ? "border-telaga-600" : "border-telaga-200"
        }`}
      >
        {active && <span className="h-2 w-2 rounded-full bg-telaga-600" />}
      </span>
    </div>
  </button>
);

const PaymentStep = ({ method, onSelect, subtotal, serviceFee, total, bundleSaving = 0, error = null }) => (
  <div className="mx-auto max-w-md space-y-4 px-4 pb-4 pt-4">
    <div>
      <h2 className="text-sm font-bold text-telaga-950 font-montserrat">Pilih cara bayar</h2>
      <div className="mt-2 space-y-2">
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
        <div className="mt-2 rounded-xl border border-senja-200 bg-senja-50 px-3 py-2">
          <p className="text-[11px] font-bold text-senja-800 font-montserrat">
            📍 {CASHIER_INFO.title}
          </p>
          <p className="mt-0.5 text-[11px] leading-snug text-senja-800/80 font-montserrat">
            {CASHIER_INFO.location}
          </p>
          <p className="mt-1 text-[10px] leading-snug text-senja-800/60 font-montserrat">
            {CASHIER_INFO.note}
          </p>
        </div>
      )}
      {error && (
        <p className="mt-2 rounded-xl bg-senja-50 px-3 py-2 text-[11px] font-semibold text-senja-700 font-montserrat">
          {error}
        </p>
      )}
    </div>

    <div className="space-y-1.5 rounded-2xl border border-telaga-100 bg-white p-3">
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs text-telaga-900/60 font-montserrat">Subtotal</span>
        <span className="text-xs font-semibold text-telaga-900/80 font-montserrat">
          {formatCurrency(subtotal)}
        </span>
      </div>
      {bundleSaving > 0 && (
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs text-telaga-900/60 font-montserrat">Hemat paket</span>
          <span className="text-xs font-semibold text-senja-700 font-montserrat">
            −{formatCurrency(bundleSaving)}
          </span>
        </div>
      )}
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs text-telaga-900/60 font-montserrat">
          Biaya layanan QRIS
          {method === "qris" && (
            <span className="ml-1 text-[10px] text-telaga-900/35">
              ({SERVICE_FEE_PERCENT}% + {formatCurrency(SERVICE_FEE_FIXED)})
            </span>
          )}
        </span>
        <span className="text-xs font-semibold text-telaga-900/80 font-montserrat">
          {serviceFee > 0 ? formatCurrency(serviceFee) : "—"}
        </span>
      </div>
      <div className="flex items-center justify-between gap-3 border-t border-telaga-100 pt-1.5">
        <span className="text-xs font-semibold text-telaga-900/70 font-montserrat">Total bayar</span>
        <span className="text-base font-bold text-telaga-900 font-montserrat">
          {formatCurrency(total)}
        </span>
      </div>
      {method === "qris" && (
        <p className="text-[10px] text-telaga-900/35 font-montserrat">
          Biaya layanan sudah termasuk di total — tidak ada biaya tambahan lagi.
        </p>
      )}
      {method === "cashier" && (
        <p className="text-[10px] text-telaga-900/35 font-montserrat">
          Tanpa biaya layanan. Pesanan baru dikirim ke dapur setelah kasir menandai lunas.
        </p>
      )}
    </div>
  </div>
);

export default PaymentStep;
