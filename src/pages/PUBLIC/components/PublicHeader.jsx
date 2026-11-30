import { formatNumber } from "../../../utils/labelFormatter";
import logoHasilBoemi from "../../../assets/images/hasil-boemi-logo.png";

/**
 * Header halaman publik (tanpa login).
 * Dasar warna mengikuti brand Cafe Hasil Boemi (#32432A) dengan logo di tengah.
 */
const PublicHeader = () => (
  <header className="sticky top-0 z-20 bg-[#32432A] shadow-[0_10px_26px_-14px_rgba(0,0,0,0.75)]">
    <div className="relative overflow-hidden">
      {/* Cahaya lembut di belakang logo */}
      <span
        aria-hidden
        className="pointer-events-none absolute -top-20 left-1/2 h-44 w-80 -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(223,220,185,0.22),transparent)]"
      />
      {/* Aksen garis krem di bawah header */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#DFDCB9]/40 to-transparent"
      />

      <div className="relative mx-auto flex max-w-md flex-col items-center gap-1 px-4 pb-2.5 pt-3">
        <img
          src={logoHasilBoemi}
          alt="Cafe Hasil Boemi"
          draggable={false}
          className="h-14 w-auto select-none drop-shadow-[0_2px_8px_rgba(0,0,0,0.4)] sm:h-16"
        />
        <p className="font-montserrat text-[8px] font-medium uppercase tracking-[0.2em] text-[#DFDCB9]/60">
          Nature Resto &amp; Cafe
        </p>
      </div>
    </div>
  </header>
);

/** Bar bawah lengket: ringkasan keranjang + tombol lanjut. */
export const StickyCartBar = ({ itemCount, total, label, onClick, disabled, hint }) => (
  <div className="sticky bottom-0 z-20 border-t border-boemi-sage/80 bg-boemi-cream/95 px-4 pb-3 pt-2.5 backdrop-blur">
    <div className="mx-auto flex max-w-md items-center gap-3">
      {/* Ringkasan */}
      {hint ? (
        <p className="min-w-0 flex-1 text-[11px] leading-snug text-boemi-earth/50 font-montserrat">
          {hint}
        </p>
      ) : (
        <div className="min-w-0 flex-1">
          <span className="inline-flex items-center gap-1 rounded-full bg-boemi-forest/10 px-2 py-0.5 text-[10px] font-bold text-boemi-forest font-montserrat">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" className="h-3 w-3" aria-hidden>
              <circle cx="9" cy="20" r="1.4" />
              <circle cx="18" cy="20" r="1.4" />
              <path d="M2 3h2.2l2.4 11.2a2 2 0 0 0 2 1.6h8.1a2 2 0 0 0 2-1.6L20.5 7H5.2" />
            </svg>
            {formatNumber(itemCount)} item dipilih
          </span>
          <p className="mt-0.5 text-lg font-bold leading-tight text-boemi-earth font-montserrat">
            {total}
          </p>
        </div>
      )}

      {/* Aksi */}
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        className={`flex shrink-0 items-center gap-1.5 rounded-full px-5 py-3 text-sm font-bold font-montserrat transition-all ${
          disabled
            ? "cursor-not-allowed bg-boemi-sage text-boemi-forest/40"
            : "bg-boemi-forest text-boemi-cream shadow-lg shadow-boemi-forest/30 active:scale-95 hover:bg-boemi-earth"
        }`}
      >
        {label}
        {!disabled && (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5" aria-hidden>
            <path d="M5 12h13M13 6l6 6-6 6" />
          </svg>
        )}
      </button>
    </div>
  </div>
);

export default PublicHeader;
