import { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Banknote, Clock, Loader2, RefreshCw, UtensilsCrossed, X } from 'lucide-react';
import instance from '../../config/api';
import { getActiveShiftId } from '../../utils/userProfileHelper';
import { getPhotoUrl } from '../../utils/photoUrlHelper';

const formatRupiah = (value) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(
    Number(value) || 0
  );

const formatJam = (value) => {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '-';
  return date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
};

const sisaWaktu = (expiresAt) => {
  if (!expiresAt) return null;
  const sisaMs = new Date(expiresAt).getTime() - Date.now();
  if (Number.isNaN(sisaMs)) return null;
  if (sisaMs <= 0) return 'kedaluwarsa';
  const menit = Math.floor(sisaMs / 60000);
  const detik = Math.floor((sisaMs % 60000) / 1000);
  return `${menit}m ${String(detik).padStart(2, '0')}s`;
};

/**
 * Modal "Pesanan Online" untuk kasir: draft pesanan QR (bayar di kasir / QRIS belum lunas).
 * Draft belum masuk tabel orders, jadi tidak muncul di /orders.
 */
const OnlineOrdersModal = ({ isOpen, onClose, onChanged }) => {
  const [drafts, setDrafts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [busyRef, setBusyRef] = useState(null);
  const [error, setError] = useState('');
  const [confirmCancel, setConfirmCancel] = useState(null);
  const [, setTick] = useState(0);

  const fetchDrafts = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setLoading(true);
    try {
      const response = await instance.get('/online-orders');
      if (response.data?.success) {
        setDrafts(Array.isArray(response.data.data) ? response.data.data : []);
        setError('');
      } else {
        setError(response.data?.message || 'Gagal memuat pesanan online');
      }
    } catch (err) {
      console.error('❌ OnlineOrdersModal - gagal memuat draft:', err);
      setError(err?.response?.data?.message || 'Gagal memuat pesanan online');
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isOpen) return undefined;
    fetchDrafts();
    const poll = setInterval(() => fetchDrafts({ silent: true }), 20000);
    const countdown = setInterval(() => setTick((t) => t + 1), 1000);
    return () => {
      clearInterval(poll);
      clearInterval(countdown);
    };
  }, [isOpen, fetchDrafts]);

  const handlePay = async (draft) => {
    setBusyRef(draft.merchant_ref);
    setError('');
    try {
      // Kirim shift aktif supaya uang tunai masuk ke Ringkasan Shift kasir.
      const shiftId = await getActiveShiftId().catch(() => null);
      await instance.post(`/online-orders/${draft.merchant_ref}/pay`, {
        paid_amount: draft.amount,
        ...(shiftId ? { shift_id: shiftId } : {}),
      });
      await fetchDrafts({ silent: true });
      onChanged?.();
    } catch (err) {
      setError(err?.response?.data?.message || 'Gagal menandai lunas');
    } finally {
      setBusyRef(null);
    }
  };

  const handleCancel = async (draft) => {
    setBusyRef(draft.merchant_ref);
    setError('');
    try {
      await instance.post(`/online-orders/${draft.merchant_ref}/cancel`);
      setConfirmCancel(null);
      await fetchDrafts({ silent: true });
      onChanged?.();
    } catch (err) {
      setError(err?.response?.data?.message || 'Gagal membatalkan pesanan');
    } finally {
      setBusyRef(null);
    }
  };

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center bg-telaga-950/60 p-0 sm:p-4">
      <div className="bg-white w-full sm:max-w-2xl max-h-[92dvh] rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden">
        <div className="px-5 py-4 border-b border-telaga-100 flex items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-telaga-950 font-montserrat">Pesanan Online</h3>
            <p className="text-xs text-telaga-900/60 font-montserrat">
              Pesanan QR yang belum dibayar. Tandai lunas supaya masuk ke dapur.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => fetchDrafts()}
              disabled={loading}
              className="p-2 rounded-lg hover:bg-telaga-100 text-telaga-900/70 disabled:opacity-50"
              aria-label="Muat ulang"
            >
              <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button onClick={onClose} className="p-2 rounded-lg hover:bg-telaga-100" aria-label="Tutup">
              <X className="w-5 h-5 text-telaga-900/60" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3 bg-telaga-50/30">
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 font-montserrat">
              {error}
            </div>
          )}

          {loading && drafts.length === 0 && (
            <div className="flex flex-col items-center justify-center py-12 text-telaga-900/50">
              <Loader2 className="w-6 h-6 animate-spin mb-2" />
              <span className="text-xs font-montserrat">Memuat pesanan…</span>
            </div>
          )}

          {!loading && drafts.length === 0 && !error && (
            <div className="flex flex-col items-center justify-center py-12 text-telaga-900/50">
              <UtensilsCrossed className="w-8 h-8 mb-2" />
              <span className="text-sm font-montserrat">Belum ada pesanan online</span>
            </div>
          )}

          {drafts.map((draft) => {
            const isBusy = busyRef === draft.merchant_ref;
            const sisa = sisaWaktu(draft.expires_at);
            const hampirHabis = sisa && sisa !== 'kedaluwarsa' && !sisa.startsWith('0m');
            return (
              <div
                key={draft.merchant_ref}
                className="rounded-2xl border border-telaga-100 bg-white p-4 shadow-sm"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-sm font-semibold text-telaga-950">{draft.order_code}</span>
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                          draft.method === 'CASHIER'
                            ? 'bg-senja-100 text-senja-800'
                            : 'bg-telaga-100 text-telaga-800'
                        }`}
                      >
                        {draft.method === 'CASHIER' ? 'Bayar di Kasir' : 'QRIS'}
                      </span>
                    </div>
                    <div className="mt-1 text-xs text-telaga-900/70 font-montserrat">
                      {draft.customer_name || 'Tanpa nama'}
                      {draft.customer_phone ? ` · ${draft.customer_phone}` : ''}
                    </div>
                    <div className="text-xs text-telaga-900/60 font-montserrat">
                      {draft.serve_mode === 'takeaway' ? 'Diambil' : 'Diantar'}
                      {draft.landmark ? ` · ${draft.landmark}` : ''}
                      {draft.table_number ? ` · Meja ${draft.table_number}` : ''}
                    </div>
                    {draft.landmark_photo && (
                      <a
                        href={getPhotoUrl(draft.landmark_photo)}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-2 inline-flex items-center gap-2 rounded-xl border border-telaga-100 bg-telaga-50/60 p-1.5 pr-3 hover:bg-telaga-100/60"
                        title="Buka foto lokasi antar"
                      >
                        <img
                          src={getPhotoUrl(draft.landmark_photo)}
                          alt="Foto lokasi antar"
                          className="h-14 w-14 rounded-lg object-cover border border-telaga-100"
                        />
                        <span className="text-[11px] font-semibold text-telaga-900/70 font-montserrat">
                          Foto lokasi antar
                          <span className="block text-[10px] font-normal text-telaga-900/50">
                            Tap untuk memperbesar
                          </span>
                        </span>
                      </a>
                    )}
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-sm font-bold text-telaga-950 font-montserrat">
                      {formatRupiah(draft.amount)}
                    </div>
                    <div className="text-[10px] text-telaga-900/50 font-montserrat">
                      {formatJam(draft.created_at)}
                    </div>
                  </div>
                </div>

                <div className="mt-3 rounded-xl bg-telaga-50/60 px-3 py-2 space-y-1">
                  {(draft.lines || []).map((line, index) => (
                    <div
                      key={`${draft.merchant_ref}-${line.treatment_id}-${index}`}
                      className="flex items-start justify-between gap-2 text-xs font-montserrat text-telaga-900"
                    >
                      <span className="truncate">
                        {line.quantity}× {line.name}
                        <span className="ml-1 text-telaga-900/40">
                          · {line.serve_mode === 'takeaway' ? 'Bawa pulang' : 'Makan di tempat'}
                        </span>
                        {line.note && (
                          <span className="ml-1 text-telaga-900/50">· {line.note}</span>
                        )}
                      </span>
                      <span className="shrink-0 text-telaga-900/70">
                        {formatRupiah(line.subtotal || line.price * line.quantity)}
                      </span>
                    </div>
                  ))}
                  {Number(draft.fee_customer) > 0 && (
                    <div className="flex items-center justify-between gap-2 text-xs font-montserrat text-telaga-900/70">
                      <span>Biaya layanan</span>
                      <span>{formatRupiah(draft.fee_customer)}</span>
                    </div>
                  )}
                </div>

                {draft.customer_note && (
                  <p className="mt-2 text-xs text-telaga-900/70 font-montserrat italic">
                    “{draft.customer_note}”
                  </p>
                )}

                <div className="mt-3 flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1 text-[11px] font-montserrat ${
                      hampirHabis ? 'text-senja-700' : 'text-telaga-900/50'
                    }`}
                  >
                    <Clock className="w-3 h-3" />
                    {sisa ? `Sisa ${sisa}` : 'Tanpa batas waktu'}
                  </span>

                  {confirmCancel === draft.merchant_ref ? (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setConfirmCancel(null)}
                        className="px-3 py-1.5 text-xs rounded-lg border border-telaga-200 text-telaga-900 font-montserrat"
                      >
                        Kembali
                      </button>
                      <button
                        onClick={() => handleCancel(draft)}
                        disabled={isBusy}
                        className="px-3 py-1.5 text-xs rounded-lg bg-red-600 text-white font-semibold font-montserrat disabled:opacity-50"
                      >
                        Yakin batal
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setConfirmCancel(draft.merchant_ref)}
                        disabled={isBusy}
                        className="px-3 py-1.5 text-xs rounded-lg border border-telaga-200 text-telaga-900 font-montserrat disabled:opacity-50"
                      >
                        Batal
                      </button>
                      <button
                        onClick={() => handlePay(draft)}
                        disabled={isBusy}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-lg bg-telaga-500 text-white font-semibold font-montserrat disabled:opacity-50"
                      >
                        {isBusy ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Banknote className="w-3.5 h-3.5" />
                        )}
                        Lunas
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>,
    document.body
  );
};

export default OnlineOrdersModal;
