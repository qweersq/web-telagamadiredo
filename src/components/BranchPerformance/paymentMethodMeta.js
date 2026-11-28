/**
 * Label & ikon metode pembayaran untuk rincian "Uang Masuk".
 *
 * `method_code` berasal dari `payment_methods.code` di database
 * (cash, qris, bank_transfer/bank, debit, credit, ewallet, ...).
 * Dipakai bersama oleh kartu Top Outlet dan modal detail outlet.
 */
export const PAYMENT_METHOD_ICONS = {
  cash: "💵",
  qris: "📱",
  bank_transfer: "🏦",
  bank: "🏦",
  debit: "💳",
  credit: "💳",
  ewallet: "📲",
  other: "🧾",
};

export const getPaymentMethodIcon = (code) => PAYMENT_METHOD_ICONS[code] || "🧾";
