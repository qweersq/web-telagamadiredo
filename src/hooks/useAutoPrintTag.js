import { useCallback, useEffect, useRef, useState } from "react";
import instance from "../config/api";
import { thermalPrinterService } from "../services/thermalPrinterService";

const ENABLED_KEY = "kitchenAutoPrintTag";
const PRINTED_KEY = "kitchenAutoPrintTag.printed";
const PRINTED_TTL_MS = 12 * 60 * 60 * 1000;
const RECONNECT_INTERVAL_MS = 20000;

const readEnabled = () => {
  try {
    return localStorage.getItem(ENABLED_KEY) === "1";
  } catch {
    return false;
  }
};

const readPrinted = () => {
  try {
    const raw = JSON.parse(sessionStorage.getItem(PRINTED_KEY) || "[]");
    if (!Array.isArray(raw)) return [];
    const now = Date.now();
    return raw.filter((row) => row && now - row.at < PRINTED_TTL_MS);
  } catch {
    return [];
  }
};

const persistPrinted = (rows) => {
  try {
    sessionStorage.setItem(PRINTED_KEY, JSON.stringify(rows.slice(-200)));
  } catch {
    // storage penuh / diblokir: abaikan
  }
};

/**
 * Auto print tiket dapur saat ada pesanan baru masuk (bell di layar dapur).
 *
 * Printer di-pairing SEKALI oleh user lewat tombol "Hubungkan printer"
 * (Web Bluetooth butuh gesture). Setelah itu koneksi dijaga otomatis dan
 * halaman tidak perlu di-reload.
 */
export default function useAutoPrintTag({ branchId } = {}) {
  const [enabled, setEnabledState] = useState(readEnabled);
  const [ready, setReady] = useState(() => thermalPrinterService.isConnected());
  const [connecting, setConnecting] = useState(false);
  const [busy, setBusy] = useState(false);
  const [pending, setPending] = useState(0);
  const [lastError, setLastError] = useState(null);
  const [lastPrintAt, setLastPrintAt] = useState(null);
  const [printedCount, setPrintedCount] = useState(0);

  const enabledRef = useRef(enabled);
  const printedRef = useRef(readPrinted().map((row) => row.id));
  const queueRef = useRef([]);
  const pumpingRef = useRef(false);
  const branchIdRef = useRef(branchId);

  useEffect(() => {
    branchIdRef.current = branchId;
  }, [branchId]);

  const markPrinted = useCallback((orderId) => {
    if (!orderId || printedRef.current.includes(orderId)) return;
    printedRef.current = [...printedRef.current, orderId];
    const rows = readPrinted();
    rows.push({ id: orderId, at: Date.now() });
    persistPrinted(rows);
    setPrintedCount(printedRef.current.length);
  }, []);

  const isPrinted = useCallback((orderId) => printedRef.current.includes(orderId), []);

  const setEnabled = useCallback((next) => {
    setEnabledState(next);
    enabledRef.current = next;
    try {
      localStorage.setItem(ENABLED_KEY, next ? "1" : "0");
    } catch {
      // abaikan
    }
    if (!next) setLastError(null);
  }, []);

  /** Reconnect senyap: tanpa chooser, tanpa gesture. */
  const ensureReady = useCallback(async () => {
    if (thermalPrinterService.isConnected()) {
      setReady(true);
      return true;
    }
    try {
      const device = await thermalPrinterService.reconnectSilently();
      const ok = Boolean(device);
      setReady(ok);
      if (ok) setLastError(null);
      return ok;
    } catch (error) {
      setReady(false);
      setLastError(error?.message || "Printer tidak merespons");
      return false;
    }
  }, []);

  /** Pairing manual (butuh klik user) - dipakai tombol "Hubungkan printer". */
  const connect = useCallback(async () => {
    if (!thermalPrinterService.isBluetoothSupported()) {
      setLastError("Browser ini tidak mendukung Web Bluetooth. Pakai Chrome / Edge.");
      return false;
    }
    setConnecting(true);
    try {
      await thermalPrinterService.connectToPrinter({ silent: false, forcePrompt: true });
      setReady(thermalPrinterService.isConnected());
      setLastError(null);
      return true;
    } catch (error) {
      setReady(false);
      setLastError(error?.message || "Gagal menghubungkan printer");
      return false;
    } finally {
      setConnecting(false);
    }
  }, []);

  const printOrder = useCallback(async (orderId) => {
    const activeBranchId = branchIdRef.current;
    const res = await instance.get(`/orders/${orderId}/kitchen-tickets`, {
      params: activeBranchId ? { branch_id: activeBranchId } : {},
    });
    const tickets = res?.data?.data?.tickets || [];
    if (!tickets.length) return "empty";
    await thermalPrinterService.printKitchenTickets(tickets);
    return "printed";
  }, []);

  const pump = useCallback(async () => {
    if (pumpingRef.current) return;
    pumpingRef.current = true;
    setBusy(true);
    try {
      while (queueRef.current.length > 0) {
        const orderId = queueRef.current.shift();
        setPending(queueRef.current.length);
        if (!enabledRef.current || isPrinted(orderId)) continue;
        try {
          const ok = await ensureReady();
          if (!ok) throw new Error("Printer belum terhubung");
          const result = await printOrder(orderId);
          markPrinted(orderId);
          setLastError(null);
          if (result === "printed") setLastPrintAt(Date.now());
        } catch (error) {
          setReady(thermalPrinterService.isConnected());
          setLastError(error?.message || "Gagal mencetak tiket");
        }
      }
    } finally {
      pumpingRef.current = false;
      setBusy(false);
      setPending(0);
    }
  }, [ensureReady, isPrinted, markPrinted, printOrder]);

  /** Dipanggil dari bell/SSE saat ada pesanan baru. */
  const queueOrder = useCallback(
    (orderId) => {
      if (!orderId || !enabledRef.current || isPrinted(orderId)) return;
      if (queueRef.current.includes(orderId)) return;
      queueRef.current.push(orderId);
      setPending(queueRef.current.length);
      pump();
    },
    [isPrinted, pump],
  );

  // Pairing tersimpan → coba sambung diam-diam saat layar dapur dibuka
  // dan saat tab kembali aktif (mis. printer baru dinyalakan).
  useEffect(() => {
    let cancelled = false;
    const tick = async () => {
      if (cancelled || !enabledRef.current) return;
      if (thermalPrinterService.isConnected()) {
        if (!ready) setReady(true);
        return;
      }
      await ensureReady();
      if (cancelled) return;
      if (queueRef.current.length > 0) pump();
    };
    tick();
    const timer = setInterval(tick, RECONNECT_INTERVAL_MS);
    const onVisible = () => {
      if (document.visibilityState === "visible") tick();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      cancelled = true;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, ensureReady, pump]);

  return {
    enabled,
    setEnabled,
    ready,
    connecting,
    busy,
    pending,
    lastError,
    lastPrintAt,
    printedCount,
    queueOrder,
    connect,
    isPrinted,
  };
}
