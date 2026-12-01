import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import PublicHeader, { StickyCartBar } from "./components/PublicHeader";
import PublicStateScreen from "./components/PublicStateScreen";
import ItemNoteSheet from "./components/ItemNoteSheet";
import MenuStep from "./steps/MenuStep";
import ReviewStep from "./steps/ReviewStep";
import PaymentStep from "./steps/PaymentStep";
import QrisStep from "./steps/QrisStep";
import ResultStep from "./steps/ResultStep";
import {
  CASHIER_TIMEOUT_MINUTES,
  DEFAULT_ITEM_SERVE_MODE,
  QRIS_TIMEOUT_MINUTES,
  STATUS_POLL_INTERVAL,
} from "./publicOrderConfig";
import {
  adaptMenuResponse,
  adaptOrderResponse,
  buildOrderPayload,
  buildSummary,
  bundleToCartItem,
  clearOrderSession,
  forgetOrderRef,
  getPhoneState,
  getRememberedOrderRef,
  loadOrderSession,
  rememberOrderRef,
  saveOrderSession,
  useCountdown,
} from "./publicOrderUtils";
import {
  createPublicOrder,
  fetchPublicMenu,
  fetchPublicOrderStatus,
  simulatePublicOrderPaid,
  switchPublicOrderToCashier,
  syncPublicOrderPayment,
} from "./publicOrderApi";
import { formatCurrency } from "../../utils/labelFormatter";

/**
 * Alur pesan mandiri customer lewat scan QR meja.
 *
 * Step: validasi token → menu → review → payment → (qris) → result
 *
 * Aturan utama yang sudah dicerminkan di UI:
 * - Token QR wajib valid; tanpa/invalid tidak boleh mulai memesan.
 * - Draft keranjang disimpan di sessionStorage supaya tahan refresh.
 * - Order BARU masuk sistem setelah dibayar. QRIS menunggu callback Tripay,
 *   bayar di kasir menunggu kasir menandai lunas.
 * - Bayar di kasir dibatalkan otomatis setelah CASHIER_TIMEOUT_MINUTES.
 * - Biaya layanan QRIS dibebankan ke customer dan sudah include di total bayar.
 */
const STEPS = {
  MENU: "menu",
  REVIEW: "review",
  PAYMENT: "payment",
  QRIS: "qris",
  RESULT: "result",
};

const STEP_ORDER = [STEPS.MENU, STEPS.REVIEW, STEPS.PAYMENT];

/** Step yang aman dipulihkan setelah refresh (order belum terkirim). */
const RESUMABLE_STEPS = STEP_ORDER;

const BACK_TARGET = {
  [STEPS.REVIEW]: STEPS.MENU,
  [STEPS.PAYMENT]: STEPS.REVIEW,
};

const STEP_LABEL = {
  [STEPS.MENU]: "Pilih menu",
  [STEPS.REVIEW]: "Data pemesan",
  [STEPS.PAYMENT]: "Cara bayar",
};

const EMPTY_CUSTOMER = {
  name: "",
  phone: "",
  phone_skipped: false,
  note: "",
  serve_mode: "",
  landmark: "",
};

const PublicMenuFlow = () => {
  const { token } = useParams();

  const [tokenState, setTokenState] = useState({ status: "checking" });
  const [step, setStep] = useState(STEPS.MENU);
  const [cart, setCart] = useState([]);
  const [customer, setCustomer] = useState(EMPTY_CUSTOMER);
  const [method, setMethod] = useState("qris");
  const [order, setOrder] = useState(null);
  const [resultStatus, setResultStatus] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [switching, setSwitching] = useState(false);
  const [checking, setChecking] = useState(false);
  // Catatan per item: `+` membuka sheet dulu, baru masuk keranjang.
  const [noteSheet, setNoteSheet] = useState(null);
  const hydratedRef = useRef(false);
  // Order yang dipulihkan dari `?ref=` di URL (tahan reload / tab ditutup)
  const [resumingOrder, setResumingOrder] = useState(() => Boolean(getRememberedOrderRef()));
  const resumingOrderRef = useRef(resumingOrder);

  const menu = tokenState.menu || [];
  const bundles = tokenState.bundles || [];
  const progressIndex = order?.progressIndex || 0;
  const summary = useMemo(
    () => buildSummary(cart, method, tokenState.serviceFeeFixed),
    [cart, method, tokenState.serviceFeeFixed]
  );

  // 1. Ambil menu berdasarkan token QR
  useEffect(() => {
    let cancelled = false;
    setTokenState({ status: "checking" });

    fetchPublicMenu(token)
      .then((data) => {
        if (cancelled) return;
        setTokenState({ status: "valid", ...adaptMenuResponse(data) });
      })
      .catch((error) => {
        if (cancelled) return;
        setTokenState({ status: "invalid", message: error.message });
      });

    return () => {
      cancelled = true;
    };
  }, [token]);

  // 1b. Pulihkan order yang masih berjalan (reload / link dibuka ulang).
  // Sumber kebenaran tetap server: cukup `merchant_ref` dari URL, lalu tanya status.
  useEffect(() => {
    const merchantRef = getRememberedOrderRef();
    if (!merchantRef) {
      resumingOrderRef.current = false;
      setResumingOrder(false);
      return;
    }

    let cancelled = false;

    fetchPublicOrderStatus(merchantRef)
      .then((data) => {
        if (cancelled) return;
        const restored = adaptOrderResponse(data);

        setOrder(restored);
        setMethod(restored.method);
        if (restored.customer_name) {
          setCustomer((prev) => ({ ...prev, name: restored.customer_name || prev.name }));
        }
        clearOrderSession();

        if (restored.viewStatus === "paid") {
          setResultStatus("paid");
          setStep(STEPS.RESULT);
        } else if (restored.viewStatus === "expired") {
          setResultStatus("expired");
          setStep(STEPS.RESULT);
        } else if (restored.viewStatus === "failed") {
          setResultStatus("failed");
          setStep(STEPS.RESULT);
        } else if (restored.method === "cashier") {
          setResultStatus("waiting_cashier");
          setStep(STEPS.RESULT);
        } else {
          setStep(STEPS.QRIS);
        }
      })
      .catch(() => {
        // Ref tidak dikenal — mulai bersih dari menu
        if (cancelled) return;
        forgetOrderRef();
      })
      .finally(() => {
        if (cancelled) return;
        resumingOrderRef.current = false;
        setResumingOrder(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // 2. Pulihkan draft keranjang (sekali, setelah token valid)
  useEffect(() => {
    if (tokenState.status !== "valid" || hydratedRef.current) return;
    hydratedRef.current = true;

    const saved = loadOrderSession();
    if (!saved || saved.cart.length === 0) return;

    // Buang baris yang menunya sudah tidak ada / habis di cabang ini
    const restoredCart = saved.cart.filter((row) => {
      const current = menu.find((item) => item.id === row.menu?.id);
      return Boolean(current) && current.is_available;
    });

    setCart(restoredCart);
    setCustomer({ ...EMPTY_CUSTOMER, ...(saved.customer || {}) });
    if (saved.method) setMethod(saved.method);
    // Order yang sedang dipulihkan menentukan step-nya sendiri
    if (!resumingOrderRef.current && restoredCart.length && RESUMABLE_STEPS.includes(saved.step)) {
      setStep(saved.step);
    }
  }, [tokenState.status, menu]);

  // 3. Simpan draft — jangan simpan saat sudah masuk pembayaran/hasil
  useEffect(() => {
    if (!hydratedRef.current) return;
    if (step === STEPS.QRIS || step === STEPS.RESULT) return;
    saveOrderSession({ cart, customer, method, step });
  }, [cart, customer, method, step]);

  // 4. Keranjang kosong tidak boleh berada di step lanjutan (mis. setelah refresh).
  // Order yang dipulihkan tidak butuh cart, jadi jangan dipaksa kembali ke menu.
  useEffect(() => {
    if (order) return;
    if (step !== STEPS.MENU && cart.length === 0) setStep(STEPS.MENU);
  }, [step, cart.length, order]);

  const qrisSeconds = useMemo(() => {
    if (!order?.expires_at) return QRIS_TIMEOUT_MINUTES * 60;
    const diff = Math.round((new Date(order.expires_at).getTime() - Date.now()) / 1000);
    return diff > 0 ? diff : 0;
  }, [order?.expires_at, order?.merchant_ref]);

  // Sisa waktu bayar di kasir juga dihitung dari `expires_at` server,
  // supaya hitungannya tetap benar setelah reload.
  const cashierSeconds = useMemo(() => {
    if (!order?.expires_at) return CASHIER_TIMEOUT_MINUTES * 60;
    const diff = Math.round((new Date(order.expires_at).getTime() - Date.now()) / 1000);
    return diff > 0 ? diff : 0;
  }, [order?.expires_at, order?.merchant_ref]);

  const qrisCountdown = useCountdown(qrisSeconds, step === STEPS.QRIS, order?.merchant_ref);
  const cashierCountdown = useCountdown(
    cashierSeconds,
    step === STEPS.RESULT && resultStatus === "waiting_cashier",
    order?.merchant_ref
  );

  // 5. Polling status pembayaran (QRIS menunggu callback, kasir menunggu kasir)
  const isPolling =
    step === STEPS.QRIS ||
    (step === STEPS.RESULT && (resultStatus === "waiting_cashier" || resultStatus === "paid"));

  useEffect(() => {
    if (!isPolling || !order?.merchant_ref) return undefined;
    let cancelled = false;

    const tick = async () => {
      try {
        const data = await fetchPublicOrderStatus(order.merchant_ref);
        if (cancelled) return;
        const mapped = adaptOrderResponse(data);

        if (mapped.viewStatus === "paid") {
          setOrder(mapped);
          setResultStatus("paid");
          setStep(STEPS.RESULT);
          return;
        }
        if (mapped.viewStatus === "expired") {
          setOrder(mapped);
          setResultStatus("expired");
          setStep(STEPS.RESULT);
          return;
        }
        if (mapped.viewStatus === "failed") {
          setOrder(mapped);
          setResultStatus("failed");
          setStep(STEPS.RESULT);
          return;
        }
        setOrder((prev) => ({ ...prev, ...mapped, viewStatus: mapped.viewStatus }));
      } catch {
        // jaringan putus sesaat — biarkan polling berikutnya mencoba lagi
      }
    };

    const timer = setInterval(tick, STATUS_POLL_INTERVAL);
    tick();
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [isPolling, order?.merchant_ref]);

  // Waktu habis → order dianggap batal
  useEffect(() => {
    if (step === STEPS.QRIS && qrisCountdown.isExpired && resultStatus !== "expired") {
      setResultStatus("expired");
      setStep(STEPS.RESULT);
    }
  }, [step, qrisCountdown.isExpired, resultStatus]);

  useEffect(() => {
    if (
      step === STEPS.RESULT &&
      resultStatus === "waiting_cashier" &&
      cashierCountdown.isExpired
    ) {
      setResultStatus("expired");
    }
  }, [step, resultStatus, cashierCountdown.isExpired]);

  // Order sudah final → draft tidak perlu dipulihkan lagi
  useEffect(() => {
    if (resultStatus === "paid" || resultStatus === "expired") clearOrderSession();
  }, [resultStatus]);

  // Catatan per item: `+` membuka sheet dulu, baru masuk keranjang.
  // Penyajian per baris keranjang: 'dine-in' (makan di tempat) | 'takeaway' (dibungkus)
  const applyAddItem = (item, note = "", serveMode = DEFAULT_ITEM_SERVE_MODE) => {
    const cleanNote = String(note || "").trim();
    const cleanServe = serveMode === "takeaway" ? "takeaway" : "dine-in";
    setCart((prev) => {
      const found = prev.find(
        (row) =>
          row.menu.id === item.id &&
          (row.note || "") === cleanNote &&
          (row.serve_mode || DEFAULT_ITEM_SERVE_MODE) === cleanServe
      );
      if (found) {
        return prev.map((row) =>
          row === found ? { ...row, qty: row.qty + 1 } : row
        );
      }
      return [...prev, { menu: item, qty: 1, note: cleanNote, serve_mode: cleanServe }];
    });
  };

  const addItem = (item) =>
    setNoteSheet({ item, note: "", serve_mode: DEFAULT_ITEM_SERVE_MODE, mode: "add" });

  const removeItem = (item) => {
    setCart((prev) => {
      // kurangi baris terakhir dari menu ini (catatan terbaru)
      let index = -1;
      prev.forEach((row, i) => {
        if (row.menu.id === item.id) index = i;
      });
      if (index < 0) return prev;
      return prev
        .map((row, i) => (i === index ? { ...row, qty: row.qty - 1 } : row))
        .filter((row) => row.qty > 0);
    });
  };

  const editItemNote = (row) =>
    setNoteSheet({
      item: row.menu,
      note: row.note || "",
      serve_mode: row.serve_mode || DEFAULT_ITEM_SERVE_MODE,
      mode: "edit",
      row,
    });

  const incrementRow = (row) =>
    setCart((prev) => prev.map((entry) => (entry === row ? { ...entry, qty: entry.qty + 1 } : entry)));

  const decrementRow = (row) =>
    setCart((prev) =>
      prev
        .map((entry) => (entry === row ? { ...entry, qty: entry.qty - 1 } : entry))
        .filter((entry) => entry.qty > 0)
    );

  const updateRowNote = (row, note, serveMode) => {
    const cleanNote = String(note || "").trim();
    const cleanServe = serveMode === "takeaway" ? "takeaway" : "dine-in";
    setCart((prev) => {
      // gabung ke baris yang catatan & penyajiannya sama supaya tidak dobel
      const twin = prev.find(
        (entry) =>
          entry !== row &&
          entry.menu.id === row.menu.id &&
          (entry.note || "") === cleanNote &&
          (entry.serve_mode || DEFAULT_ITEM_SERVE_MODE) === cleanServe
      );
      if (twin) {
        return prev
          .filter((entry) => entry !== row)
          .map((entry) => (entry === twin ? { ...entry, qty: entry.qty + row.qty } : entry));
      }
      return prev.map((entry) =>
        entry === row ? { ...entry, note: cleanNote, serve_mode: cleanServe } : entry
      );
    });
  };

  const submitNoteSheet = (note, serveMode) => {
    if (!noteSheet) return;
    const { item, mode, row } = noteSheet;
    setNoteSheet(null);
    if (mode === "edit") {
      updateRowNote(row, note, serveMode);
      return;
    }
    applyAddItem(item, note, serveMode);
  };

  // Bundle masuk keranjang sebagai SATU baris paket (harga paket, bukan harga normal)
  const addBundle = (bundle) => addItem(bundleToCartItem(bundle, menu));

  const resetFlow = () => {
    clearOrderSession();
    forgetOrderRef();
    setCart([]);
    setCustomer(EMPTY_CUSTOMER);
    setMethod("qris");
    setOrder(null);
    setResultStatus(null);
    setSubmitError(null);
    setStep(STEPS.MENU);
  };

  const phoneState = getPhoneState(customer.phone);
  const phonePending = phoneState === "empty" && !customer.phone_skipped;

  const isReviewReady =
    Boolean(customer.name.trim()) &&
    Boolean(customer.serve_mode) &&
    (customer.serve_mode !== "dine-in" || Boolean(customer.landmark)) &&
    phoneState !== "invalid" &&
    !phonePending;

  const reviewHint = !customer.name.trim()
    ? "Isi nama dulu"
    : !customer.serve_mode
      ? "Pilih cara penyajian"
      : customer.serve_mode === "dine-in" && !customer.landmark
        ? "Pilih patokan antar"
        : phoneState === "invalid"
          ? "Periksa no. HP"
          : phonePending
            ? "Konfirmasi no. HP kosong"
            : undefined;

  const goToPayment = () => {
    if (!isReviewReady) return;
    setStep(STEPS.PAYMENT);
  };

  const sendOrder = async (nextMethod = method) => {
    if (submitting) return;
    setSubmitting(true);
    setSubmitError(null);

    try {
      const data = await createPublicOrder(
        buildOrderPayload({ token, cart, method: nextMethod, customer })
      );
      const created = adaptOrderResponse(data);
      setOrder(created);
      rememberOrderRef(created.merchant_ref);

      if (created.method === "qris") {
        setStep(STEPS.QRIS);
      } else {
        setResultStatus("waiting_cashier");
        setStep(STEPS.RESULT);
      }
    } catch (error) {
      setSubmitError(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  const retryQris = () => {
    setMethod("qris");
    setResultStatus(null);
    return sendOrder("qris");
  };

  // Hanya berhasil saat backend memakai QRIS dummy (Tripay belum dikonfigurasi)
  const simulatePaid = async () => {
    if (!order?.merchant_ref) return;
    setSubmitError(null);
    try {
      await simulatePublicOrderPaid(order.merchant_ref);
      const data = await fetchPublicOrderStatus(order.merchant_ref);
      setOrder(adaptOrderResponse(data));
      setResultStatus("paid");
      setStep(STEPS.RESULT);
    } catch (error) {
      setSubmitError(error.message);
    }
  };

  // Rekonsiliasi ke Tripay (dipakai saat callback tidak sampai ke server lokal)
  const checkPayment = async () => {
    if (checking || !order?.merchant_ref) return;
    setChecking(true);
    setSubmitError(null);
    try {
      const data = await syncPublicOrderPayment(order.merchant_ref);
      const mapped = adaptOrderResponse(data);
      setOrder(mapped);

      if (mapped.viewStatus === "paid") {
        setResultStatus("paid");
        setStep(STEPS.RESULT);
      } else if (mapped.viewStatus === "expired" || mapped.viewStatus === "failed") {
        setResultStatus(mapped.viewStatus);
        setStep(STEPS.RESULT);
      } else {
        setSubmitError("Pembayaran belum masuk. Selesaikan pembayaran lalu cek lagi.");
      }
    } catch (error) {
      setSubmitError(error.message);
    } finally {
      setChecking(false);
    }
  };

  const switchToCashier = async () => {
    if (switching || !order?.merchant_ref) return;
    setSwitching(true);
    setSubmitError(null);
    try {
      const data = await switchPublicOrderToCashier(order.merchant_ref);
      setMethod("cashier");
      setOrder(adaptOrderResponse(data));
      rememberOrderRef(order.merchant_ref);
      setResultStatus("waiting_cashier");
      setStep(STEPS.RESULT);
    } catch (error) {
      setSubmitError(error.message);
    } finally {
      setSwitching(false);
    }
  };

  if (tokenState.status === "checking" || resumingOrder) {
    return (
      <PublicStateScreen
        tone="loading"
        title={resumingOrder ? "Memuat status pesanan…" : "Menyiapkan menu…"}
        message="Sebentar ya, kami sedang memuat pesanan kamu."
      />
    );
  }

  if (tokenState.status === "invalid") {
    return (
      <PublicStateScreen
        tone="invalid"
        title="QR meja tidak dikenali"
        message={
          tokenState.message ||
          "Kode QR yang kamu scan sudah tidak berlaku atau bukan QR meja kami. Silakan scan ulang QR yang ada di meja, atau minta bantuan petugas."
        }
        actionLabel="Scan ulang"
        onAction={() => window.location.reload()}
      />
    );
  }

  const stepIndex = STEP_ORDER.indexOf(step);

  return (
    <div className="flex min-h-screen flex-col bg-krem">
      <PublicHeader />

      {/* Indikator langkah */}
      {stepIndex >= 0 && (
        <div className="mx-auto w-full max-w-md px-4 pt-3">
          <div className="flex items-center gap-1.5">
            {STEP_ORDER.map((item, index) => (
              <span
                key={item}
                className={`h-1 flex-1 rounded-full ${
                  index <= stepIndex ? "bg-telaga-600" : "bg-telaga-100"
                }`}
              />
            ))}
          </div>
          <div className="mt-2 flex items-center gap-2">
            {BACK_TARGET[step] && (
              <button
                type="button"
                onClick={() => setStep(BACK_TARGET[step])}
                aria-label="Kembali ke langkah sebelumnya"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-telaga-200 bg-white text-telaga-700 transition-all active:scale-95 hover:border-telaga-400 hover:bg-telaga-50"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-4 w-4"
                >
                  <path d="M19 12H5" />
                  <path d="M12 19l-7-7 7-7" />
                </svg>
              </button>
            )}
            <p className="text-[10px] uppercase tracking-wide text-telaga-900/40 font-montserrat">
              {STEP_LABEL[step]}
            </p>
          </div>
        </div>
      )}

      <main className="flex-1">
        {step === STEPS.MENU && (
          <MenuStep
            menu={menu}
            categories={tokenState.categories}
            bundles={bundles}
            cart={cart}
            onAdd={addItem}
            onRemove={removeItem}
            onAddBundle={addBundle}
          />
        )}

        {step === STEPS.REVIEW && (
          <ReviewStep
            cart={cart}
            summary={summary}
            customer={customer}
            onCustomerChange={(patch) => setCustomer((prev) => ({ ...prev, ...patch }))}
            onAdd={incrementRow}
            onRemove={decrementRow}
            onEditNote={editItemNote}
          />
        )}

        {step === STEPS.PAYMENT && (
          <PaymentStep
            method={method}
            onSelect={setMethod}
            subtotal={summary.subtotal}
            serviceFee={summary.serviceFee}
            total={summary.total}
            bundleSaving={summary.bundleSaving}
            error={submitError}
          />
        )}

        {step === STEPS.QRIS && order && (
          <QrisStep
            order={order}
            countdown={qrisCountdown}
            switching={switching}
            checking={checking}
            error={submitError}
            onSimulatePaid={simulatePaid}
            onCheckPayment={checkPayment}
            onSwitchToCashier={switchToCashier}
            onCancel={resetFlow}
          />
        )}

        {step === STEPS.RESULT && order && resultStatus && (
          <ResultStep
            order={order}
            status={resultStatus}
            countdown={cashierCountdown}
            progressIndex={progressIndex}
            onRestart={resetFlow}
            onRetry={retryQris}
          />
        )}
      </main>

      {step === STEPS.MENU && (
        <StickyCartBar
          itemCount={summary.itemCount}
          total={formatCurrency(summary.subtotal)}
          label="Lanjut"
          disabled={summary.itemCount === 0}
          onClick={() => setStep(STEPS.REVIEW)}
          hint={summary.itemCount === 0 ? "Pilih menu dulu ya" : undefined}
        />
      )}

      {step === STEPS.REVIEW && (
        <StickyCartBar
          itemCount={summary.itemCount}
          total={formatCurrency(summary.subtotal)}
          label="Cara Bayar"
          disabled={!isReviewReady || summary.itemCount === 0}
          onClick={goToPayment}
          hint={reviewHint}
        />
      )}

      {step === STEPS.PAYMENT && (
        <StickyCartBar
          itemCount={summary.itemCount}
          total={formatCurrency(summary.total)}
          label={
            submitting
              ? "Memproses…"
              : method === "qris"
                ? "Bayar Sekarang"
                : "Buat Pesanan"
          }
          disabled={summary.itemCount === 0 || submitting}
          onClick={() => sendOrder()}
          hint={
            submitError
              ? submitError
              : method === "qris"
                ? `Termasuk biaya layanan ${formatCurrency(summary.serviceFee)}`
                : `Bayar di kasir dalam ${CASHIER_TIMEOUT_MINUTES} menit`
          }
        />
      )}

      <ItemNoteSheet
        item={noteSheet?.item}
        note={noteSheet?.note || ""}
        serveMode={noteSheet?.serve_mode || DEFAULT_ITEM_SERVE_MODE}
        mode={noteSheet?.mode || "add"}
        onClose={() => setNoteSheet(null)}
        onSubmit={submitNoteSheet}
      />

      <footer className="mx-auto mt-6 max-w-md px-4 pb-28 text-center">
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[10px] font-semibold text-boemi-earth/50">
          <Link to="/syarat-ketentuan" className="transition hover:text-boemi-forest">
            Syarat &amp; Ketentuan
          </Link>
          <span aria-hidden className="text-boemi-sage">|</span>
          <Link to="/kebijakan-privasi" className="transition hover:text-boemi-forest">
            Kebijakan Privasi
          </Link>
          <span aria-hidden className="text-boemi-sage">|</span>
          <Link to="/kontak" className="transition hover:text-boemi-forest">
            Kontak Support
          </Link>
        </div>
        <p className="mt-1.5 text-[10px] text-boemi-earth/40">
          Agrowisata Telaga Madiredo &middot; Cafe Hasil Boemi
        </p>
      </footer>
    </div>
  );
};

export default PublicMenuFlow;
