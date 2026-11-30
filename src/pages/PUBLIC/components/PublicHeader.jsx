import { formatNumber } from "../../../utils/labelFormatter";

/** Branding cafe yang tampil di header. */
const CAFE_NAME = "Cafe Hasil Boemi";

/**
 * Header halaman publik (tanpa login). Hanya menampilkan branding cafe.
 */
const PublicHeader = () => (
  <header className="sticky top-0 z-20 bg-gradient-to-br from-telaga-700 via-telaga-800 to-telaga-950">
    <div className="mx-auto max-w-md px-4 py-3">
      <h1 className="truncate text-lg font-bold text-white font-bebas tracking-wide">
        {CAFE_NAME}
      </h1>
    </div>
  </header>
);

/** Bar bawah lengket: ringkasan keranjang + tombol lanjut. */
export const StickyCartBar = ({ itemCount, total, label, onClick, disabled, hint }) => (
  <div className="sticky bottom-0 z-20 border-t border-telaga-100 bg-white/95 px-4 py-3 backdrop-blur">
    <div className="mx-auto flex max-w-md items-center gap-3">
      <div className="min-w-0 flex-1">
        {hint ? (
          <p className="text-[11px] text-telaga-900/50 font-montserrat">{hint}</p>
        ) : (
          <>
            <p className="text-[11px] text-telaga-900/50 font-montserrat">
              {formatNumber(itemCount)} item dipilih
            </p>
            <p className="text-base font-bold leading-tight text-telaga-900 font-montserrat">
              {total}
            </p>
          </>
        )}
      </div>
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        className={`rounded-xl px-5 py-2.5 text-sm font-semibold text-white font-montserrat transition-all active:scale-95 ${
          disabled
            ? "cursor-not-allowed bg-telaga-300"
            : "bg-senja-500 shadow-lg shadow-senja-500/25 hover:bg-senja-600"
        }`}
      >
        {label}
      </button>
    </div>
  </div>
);

export default PublicHeader;
