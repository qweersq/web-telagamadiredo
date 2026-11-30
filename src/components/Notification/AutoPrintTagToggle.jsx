import { Bluetooth, Loader2, Printer, PrinterCheck } from "lucide-react";

/**
 * Tombol status auto print tag dapur.
 *
 * Klik = nyalakan/matikan auto print. Kalau auto print nyala tapi printer
 * belum terhubung, klik berikutnya membuka pemilihan printer (butuh gesture).
 */
const AutoPrintTagToggle = ({
  enabled,
  ready,
  connecting,
  busy,
  pending = 0,
  onToggle,
  onConnect,
  className = "",
}) => {
  const needsPairing = enabled && !ready;
  const printing = connecting || busy;

  const label = !enabled
    ? "Auto print tag mati"
    : connecting
      ? "Menyambungkan printer..."
      : !ready
        ? "Printer belum terhubung - klik untuk pairing"
        : pending > 0
          ? `Mencetak ${pending} tiket...`
          : "Auto print tag aktif";

  const tone = !enabled
    ? "bg-gray-50 text-gray-500 border-gray-200 hover:bg-gray-100"
    : needsPairing
      ? "bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100"
      : "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100";

  const Icon = printing ? Loader2 : !enabled ? Printer : ready ? PrinterCheck : Bluetooth;

  return (
    <button
      type="button"
      onClick={() => {
        if (!enabled) {
          onToggle();
          return;
        }
        if (!ready) {
          onConnect();
          return;
        }
        onToggle();
      }}
      title={label}
      aria-pressed={enabled && ready}
      aria-label={label}
      className={`relative inline-flex items-center justify-center rounded-full border p-1.5 transition-colors ${tone} ${className}`}
    >
      <Icon className={`w-3.5 h-3.5 ${printing ? "animate-spin" : ""}`} />
      <span
        className={`absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full ring-2 ring-white ${
          enabled && ready ? "bg-emerald-500" : enabled ? "bg-amber-500" : "bg-gray-300"
        }`}
      />
    </button>
  );
};

export default AutoPrintTagToggle;
