import { useRef } from "react";
import { formatCurrency } from "../../../utils/labelFormatter";
import { LANDMARK_OPTIONS, PACKAGING_MODES, PICKUP_INFO, SERVE_MODES } from "../publicOrderConfig";
import { getPhoneState } from "../publicOrderUtils";

const SummaryRow = ({ label, value, strong, muted }) => (
  <div className="flex items-center justify-between gap-3">
    <span
      className={`font-montserrat ${muted ? "text-[11px] text-telaga-900/45" : "text-xs text-telaga-900/60"}`}
    >
      {label}
    </span>
    <span
      className={`font-montserrat ${
        strong ? "text-base font-bold text-telaga-900" : "text-xs font-semibold text-telaga-900/80"
      }`}
    >
      {value}
    </span>
  </div>
);

const ServeCard = ({ active, emoji, title, subtitle, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className={`w-full rounded-xl border p-2.5 text-left transition-all active:scale-[0.99] ${
      active
        ? "border-telaga-500 bg-telaga-50 ring-2 ring-telaga-500/25"
        : "border-telaga-100 bg-krem hover:border-telaga-300"
    }`}
  >
    <div className="flex items-start gap-2">
      <span className="text-lg leading-none">{emoji}</span>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-bold text-telaga-950 font-montserrat">{title}</p>
        <p className="mt-0.5 text-[10px] leading-snug text-telaga-900/50 font-montserrat">
          {subtitle}
        </p>
      </div>
      <span
        className={`mt-0.5 flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border-2 ${
          active ? "border-telaga-600" : "border-telaga-200"
        }`}
      >
        {active && <span className="h-1.5 w-1.5 rounded-full bg-telaga-600" />}
      </span>
    </div>
  </button>
);

const ReviewStep = ({ cart, summary, customer, onCustomerChange, onAdd, onRemove, onEditNote }) => {
  const phoneRef = useRef(null);
  const nameMissing = !customer.name.trim();
  const isDelivery = customer.serve_mode === "dine-in";
  const landmarkMissing = isDelivery && !customer.landmark;
  const phoneState = getPhoneState(customer.phone);
  const phoneSkipped = Boolean(customer.phone_skipped);
  const phonePending = phoneState === "empty" && !phoneSkipped;

  return (
    <div className="mx-auto max-w-md space-y-4 px-4 pb-4 pt-4">
      <div>
        <h2 className="text-sm font-bold text-telaga-950 font-montserrat">Pesananmu</h2>
        <div className="mt-2 space-y-2">
          {cart.map((row, rowIndex) => (
            <div
              key={`${row.menu.id}-${rowIndex}-${row.note || ""}`}
              className="flex items-center gap-3 rounded-2xl border border-telaga-100 bg-white p-3"
            >
              <span className="text-xl">{row.menu.emoji}</span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <p className="truncate text-sm font-semibold text-telaga-950 font-montserrat">
                    {row.menu.name}
                  </p>
                  {row.menu.is_bundle && (
                    <span className="shrink-0 rounded-full bg-senja-100 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-senja-700 font-montserrat">
                      Paket
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-telaga-900/45 font-montserrat">
                  {formatCurrency(row.menu.price)} × {row.qty}
                  {row.menu.is_bundle && row.menu.normal_price > row.menu.price && (
                    <span className="ml-1 text-telaga-900/30 line-through">
                      {formatCurrency(row.menu.normal_price)}
                    </span>
                  )}
                </p>
                {row.menu.is_bundle && (
                  <p className="text-[10px] text-telaga-900/35 font-montserrat">
                    {row.menu.lines
                      .map((line) => `${line.qty}× ${line.name}`)
                      .join(" · ")}
                  </p>
                )}
                {!row.menu.is_bundle && (
                  <button
                    type="button"
                    onClick={() => onEditNote?.(row)}
                    className={`mt-1 inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-semibold font-montserrat transition-colors ${
                      row.note
                        ? "bg-senja-100 text-senja-700 hover:bg-senja-200"
                        : "border border-dashed border-telaga-200 text-telaga-900/40 hover:bg-telaga-50"
                    }`}
                  >
                    {row.note ? `📝 ${row.note}` : "+ Tambah catatan"}
                  </button>
                )}
              </div>
              <div className="flex items-center gap-2 rounded-lg border border-telaga-200 bg-white px-1 py-0.5">
                <button
                  type="button"
                  onClick={() => onRemove(row.menu)}
                  className="h-6 w-6 rounded-md text-sm font-bold text-telaga-700 hover:bg-telaga-50"
                >
                  −
                </button>
                <span className="min-w-[16px] text-center text-xs font-bold text-telaga-900 font-montserrat">
                  {row.qty}
                </span>
                <button
                  type="button"
                  onClick={() => onAdd(row.menu)}
                  className="h-6 w-6 rounded-md text-sm font-bold text-telaga-700 hover:bg-telaga-50"
                >
                  +
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h2 className="text-sm font-bold text-telaga-950 font-montserrat">Data pemesan</h2>
        <div className="mt-2 space-y-2 rounded-2xl border border-telaga-100 bg-white p-3">
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-telaga-900/60 font-montserrat">
              Nama <span className="text-senja-600">*</span>
            </label>
            <input
              value={customer.name}
              onChange={(event) => onCustomerChange({ name: event.target.value })}
              placeholder="Nama pemesan"
              className="w-full rounded-xl border border-telaga-100 bg-krem px-3 py-2 text-sm text-telaga-900 outline-none transition-colors placeholder:text-telaga-900/30 focus:border-telaga-400 font-montserrat"
            />
            {nameMissing && (
              <p className="mt-1 text-[10px] text-senja-700 font-montserrat">
                Nama wajib diisi supaya pesanan bisa dipanggil.
              </p>
            )}
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-telaga-900/60 font-montserrat">
              No. HP <span className="text-telaga-900/35">(disarankan)</span>
            </label>
            <input
              ref={phoneRef}
              value={customer.phone}
              onChange={(event) =>
                onCustomerChange({ phone: event.target.value, phone_skipped: false })
              }
              inputMode="numeric"
              placeholder="08xxxxxxxxxx"
              className={`w-full rounded-xl border bg-krem px-3 py-2 text-sm text-telaga-900 outline-none transition-colors placeholder:text-telaga-900/30 font-montserrat ${
                phoneState === "invalid"
                  ? "border-senja-400 focus:border-senja-500"
                  : "border-telaga-100 focus:border-telaga-400"
              }`}
            />

            {phoneState === "invalid" && (
              <p className="mt-1 text-[10px] font-semibold text-senja-700 font-montserrat">
                Nomor HP belum valid — minimal 9 digit dan diawali 08.
              </p>
            )}

            {phonePending && (
              <div className="mt-1.5 rounded-xl border border-senja-200 bg-senja-50 px-2.5 py-2">
                <p className="text-[10px] leading-snug text-senja-700 font-montserrat">
                  No. HP masih kosong. Tanpa nomor HP kami tidak bisa menghubungi kamu
                  kalau ada kendala, mis. pesanan habis atau posisi antar sulit ditemukan.
                </p>
                <div className="mt-1.5 flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => onCustomerChange({ phone_skipped: true })}
                    className="rounded-lg bg-senja-600 px-2 py-1 text-[10px] font-bold text-white font-montserrat active:scale-95"
                  >
                    Ya, lanjut tanpa no. HP
                  </button>
                  <button
                    type="button"
                    onClick={() => phoneRef.current?.focus()}
                    className="rounded-lg border border-senja-300 bg-white px-2 py-1 text-[10px] font-bold text-senja-700 font-montserrat active:scale-95"
                  >
                    Isi nomor
                  </button>
                </div>
              </div>
            )}

            {phoneState === "empty" && phoneSkipped && (
              <p className="mt-1 text-[10px] text-telaga-900/35 font-montserrat">
                Tanpa no. HP — kami hanya bisa memanggil lewat nama ·{" "}
                <button
                  type="button"
                  onClick={() => {
                    onCustomerChange({ phone_skipped: false });
                    phoneRef.current?.focus();
                  }}
                  className="font-semibold text-telaga-700 underline hover:text-telaga-800"
                >
                  isi nomor
                </button>
              </p>
            )}

            {phoneState === "valid" && (
              <p className="mt-1 text-[10px] font-semibold text-telaga-700 font-montserrat">
                Nomor HP tersimpan — kami hubungi kalau ada kendala dengan pesanan.
              </p>
            )}

            {phoneState === "empty" && !phoneSkipped && (
              <p className="mt-1 text-[10px] text-telaga-900/35 font-montserrat">
                Biar kami bisa hubungi kalau pesanan ada kendala.
              </p>
            )}
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-telaga-900/60 font-montserrat">
              Catatan <span className="text-telaga-900/35">(opsional)</span>
            </label>
            <textarea
              value={customer.note}
              onChange={(event) => onCustomerChange({ note: event.target.value })}
              rows={2}
              placeholder="Mis. tanpa sambal, es sedikit…"
              className="w-full resize-none rounded-xl border border-telaga-100 bg-krem px-3 py-2 text-sm text-telaga-900 outline-none transition-colors placeholder:text-telaga-900/30 focus:border-telaga-400 font-montserrat"
            />
          </div>
        </div>
      </div>

      <div>
        <h2 className="text-sm font-bold text-telaga-950 font-montserrat">Pesanan diantar atau diambil?</h2>
        <div className="mt-2 space-y-2 rounded-2xl border border-telaga-100 bg-white p-3">
          {SERVE_MODES.map((mode) => (
            <ServeCard
              key={mode.id}
              active={customer.serve_mode === mode.id}
              emoji={mode.emoji}
              title={mode.label}
              subtitle={mode.description}
              onClick={() =>
                onCustomerChange({
                  serve_mode: mode.id,
                  landmark: mode.id === "takeaway" ? "" : customer.landmark,
                })
              }
            />
          ))}

          {isDelivery ? (
            <div className="rounded-xl bg-krem px-2.5 py-2">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-semibold text-telaga-900/60 font-montserrat">
                  Patokan antar <span className="text-senja-600">*</span>
                </p>
                {customer.landmark && (
                  <button
                    type="button"
                    onClick={() => onCustomerChange({ landmark: "" })}
                    className="text-[10px] font-semibold text-telaga-700 font-montserrat hover:text-telaga-800"
                  >
                    Ubah
                  </button>
                )}
              </div>
              <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                {LANDMARK_OPTIONS.map((landmark) => {
                  const active = customer.landmark === landmark.name;
                  return (
                    <button
                      key={landmark.id}
                      type="button"
                      onClick={() => onCustomerChange({ landmark: landmark.name })}
                      className={`flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-left text-[11px] font-semibold font-montserrat transition-all active:scale-95 ${
                        active
                          ? "bg-telaga-700 text-white"
                          : "border border-telaga-100 bg-white text-telaga-800 hover:border-telaga-300"
                      }`}
                    >
                      <span className="text-xs leading-none">{landmark.emoji}</span>
                      <span className="truncate">{landmark.name}</span>
                    </button>
                  );
                })}
              </div>
              {landmarkMissing ? (
                <p className="mt-1.5 text-[10px] text-senja-700 font-montserrat">
                  Pilih patokan dulu supaya pesanan tidak nyasar.
                </p>
              ) : (
                <p className="mt-1.5 text-[10px] text-telaga-900/35 font-montserrat">
                  Pesanan diantar ke {customer.landmark}.
                </p>
              )}
            </div>
          ) : (
            <div className="rounded-xl bg-krem px-2.5 py-2">
              <p className="text-[11px] font-semibold text-telaga-900/60 font-montserrat">
                Ambil di {PICKUP_INFO.title}
              </p>
              <p className="mt-0.5 text-[10px] text-telaga-900/35 font-montserrat">
                {PICKUP_INFO.note}. Kami panggil nama kamu kalau pesanan siap.
              </p>
            </div>
          )}

          {!customer.serve_mode && (
            <p className="text-[10px] text-senja-700 font-montserrat">
              Pilih salah satu dulu ya.
            </p>
          )}
        </div>
      </div>

      <div>
        <h2 className="text-sm font-bold text-telaga-950 font-montserrat">
          Penyajiannya dibungkus?
        </h2>
        <div className="mt-2 space-y-2 rounded-2xl border border-telaga-100 bg-white p-3">
          {PACKAGING_MODES.map((mode) => (
            <ServeCard
              key={mode.id}
              active={customer.packaging === mode.id}
              emoji={mode.emoji}
              title={mode.label}
              subtitle={mode.description}
              onClick={() => onCustomerChange({ packaging: mode.id })}
            />
          ))}
        </div>
      </div>

      <div className="space-y-1.5 rounded-2xl border border-telaga-100 bg-white p-3">
        <SummaryRow label="Subtotal" value={formatCurrency(summary.subtotal)} />
        {summary.bundleSaving > 0 && (
          <div className="flex items-center justify-between gap-3">
            <span className="text-[11px] text-telaga-900/45 font-montserrat">Hemat paket</span>
            <span className="text-xs font-semibold text-senja-700 font-montserrat">
              −{formatCurrency(summary.bundleSaving)}
            </span>
          </div>
        )}
        <SummaryRow
          label="Biaya layanan QRIS (jika bayar QRIS)"
          value="dihitung di langkah bayar"
          muted
        />
        <div className="border-t border-telaga-100 pt-1.5">
          <SummaryRow label="Total sementara" value={formatCurrency(summary.subtotal)} strong />
        </div>
      </div>
    </div>
  );
};

export default ReviewStep;
