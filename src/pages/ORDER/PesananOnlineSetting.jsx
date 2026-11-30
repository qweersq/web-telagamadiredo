import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Loader2, MapPin, Save } from 'lucide-react';
import HeaderBerandaOwner from '../../components/Com Header/HeaderBerandaOwner';
import instance from '../../config/api';

const PesananOnlineSetting = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [branches, setBranches] = useState([]);
  const [branchId, setBranchId] = useState('');
  const [savedBranch, setSavedBranch] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    let cancelled = false;

    const fetchSetting = async () => {
      try {
        const response = await instance.get('/online-order-settings');
        if (cancelled) return;
        const data = response.data?.data || {};
        setBranches(data.branches || []);
        setBranchId(data.branch_id ? String(data.branch_id) : '');
        setSavedBranch(data.branch || null);
      } catch (err) {
        if (!cancelled) setError(err?.response?.data?.message || 'Gagal memuat pengaturan');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchSetting();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSave = async () => {
    setError('');
    setSuccess('');
    if (!branchId) {
      setError('Pilih outlet yang menerima pesanan online dulu');
      return;
    }

    setSaving(true);
    try {
      const response = await instance.put('/online-order-settings', {
        branch_id: Number(branchId),
        is_active: true,
      });
      const data = response.data?.data || {};
      setBranches(data.branches || branches);
      setBranchId(data.branch_id ? String(data.branch_id) : '');
      setSavedBranch(data.branch || null);
      setSuccess('Outlet pesanan online berhasil disimpan');
    } catch (err) {
      setError(err?.response?.data?.message || 'Gagal menyimpan pengaturan');
    } finally {
      setSaving(false);
    }
  };

  const isDirty = String(savedBranch?.id || '') !== String(branchId || '');

  return (
    <div className="h-[100dvh] flex flex-col overflow-hidden font-montserrat bg-gray-50">
      <HeaderBerandaOwner
        title="Pesanan Online"
        description="Atur outlet penerima pesanan online"
        showBackButton
        backPath="/berandaowner"
        currentTime={new Date().toLocaleTimeString()}
      />

      {/* pt-24 memberi ruang untuk header fixed (~76px) */}
      <div className="flex-1 overflow-y-auto px-4 pb-5 pt-24">
        <div className="mx-auto w-full max-w-xl space-y-4">
          <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5">
            <div className="mb-1 flex items-center gap-2">
              <MapPin className="h-4 w-4 text-telaga-700" />
              <h2 className="text-sm font-bold text-telaga-900">Outlet Pesanan Online</h2>
            </div>
            <p className="mb-4 text-xs leading-relaxed text-telaga-900/50">
              Satu tenant hanya menerima pesanan online di <b>satu outlet</b>. Semua QR yang dipindai
              customer akan masuk ke outlet di bawah ini.
            </p>

            {loading ? (
              <div className="flex items-center gap-2 py-6 text-xs text-telaga-900/50">
                <Loader2 className="h-4 w-4 animate-spin" />
                Memuat outlet…
              </div>
            ) : (
              <>
                <label className="mb-1.5 block text-[11px] font-semibold text-telaga-900/60">
                  Pilih outlet
                </label>
                <select
                  value={branchId}
                  onChange={(event) => {
                    setBranchId(event.target.value);
                    setSuccess('');
                  }}
                  className="w-full rounded-xl border border-telaga-200 bg-white px-3 py-2.5 text-sm text-telaga-900 outline-none transition focus:border-telaga-500 focus:ring-2 focus:ring-telaga-500/20"
                >
                  <option value="">— Belum dipilih —</option>
                  {branches.map((branch) => (
                    <option key={branch.id} value={branch.id}>
                      {branch.name}
                    </option>
                  ))}
                </select>

                {branches.length === 0 && (
                  <p className="mt-2 text-[11px] text-senja-700">
                    Belum ada outlet aktif. Tambahkan outlet dulu di menu Outlet.
                  </p>
                )}

                <button
                  type="button"
                  onClick={handleSave}
                  disabled={saving || !branchId || !isDirty}
                  className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-telaga-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-telaga-800 disabled:cursor-not-allowed disabled:bg-telaga-700/40"
                >
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                  {saving ? 'Menyimpan…' : 'Simpan'}
                </button>

                {error && (
                  <div className="mt-3 flex items-start gap-2 rounded-xl bg-red-50 px-3 py-2 text-[11px] text-red-700">
                    <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}
                {success && (
                  <div className="mt-3 flex items-start gap-2 rounded-xl bg-telaga-50 px-3 py-2 text-[11px] text-telaga-800">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>{success}</span>
                  </div>
                )}
              </>
            )}
          </div>

          <div className="rounded-2xl bg-telaga-50/60 p-4 ring-1 ring-telaga-100">
            <p className="text-[11px] leading-relaxed text-telaga-900/60">
              Outlet yang dipilih hanya berlaku untuk <b>pesanan online</b> (scan QR). Pesanan yang
              dibuat kasir tetap mengikuti outlet kasir yang sedang dipakai.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PesananOnlineSetting;
