import { useRef } from "react";
import { formatCurrency } from "../../../utils/labelFormatter";
import { LANDMARK_OPTIONS, PICKUP_INFO, SERVE_MODES } from "../publicOrderConfig";
import { getPhoneState } from "../publicOrderUtils";

const inputBase =
  "w-full rounded-xl border bg-boemi-cream/50 px-3 py-2 text-sm text-boemi-earth outline-none transition-colors placeholder:text-boemi-earth/30 font-montserrat";
const inputIdle =
  "border-boemi-sage/90 focus:border-boemi-forest/50 focus:bg-white focus:ring-2 focus:ring-boemi-sky/60";
const inputError =
  "border-senja-400 bg-senja-50/60 focus:border-senja-500 focus:ring-2 focus:ring-senja-200";

const Section = ({ title, children }) => (
  <section>
    <div className="mb-2 flex items-center gap-2">
      <span aria-hidden className="h-4 w-1 rounded-full bg-boemi-forest" />
      <h2 className="text-base font-bold leading-none tracking-wider text-boemi-forest font-bebas">
        {title}
      </h2>
      <span aria-hidden className="h-px flex-1 bg-gradient-to-r from-boemi-sage/80 to-transparent" />
    </div>
    <div className="rounded-2xl border border-boemi-sage/70 bg-white p-3 shadow-[0_1px_3px_rgba(49,67,42,0.06)]">
      {children}
    </div>
  </section>
);

const SummaryRow = ({ label, value, strong, muted }) => (
  <div className="flex items-center justify-between gap-3">
    <span
      className={`font-montserrat ${muted ? "text-[11px] text-boemi-earth/45" : "text-xs text-boemi-earth/60"}`}
    >
      {label}
    </span>
    <span
      className={`font-montserrat ${
        strong ? "text-base font-bold text-boemi-forest" : "text-xs font-semibold text-boemi-earth/80"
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
        ? "border-boemi-forest bg-boemi-sage/40 ring-2 ring-boemi-forest/20"
        : "border-boemi-sage/70 bg-boemi-cream/40 hover:border-boemi-sage hover:bg-boemi-cream/70"
    }`}
  >
    <div className="flex items-start gap-2">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white text-sm leading-none ring-1 ring-boemi-sage/70">
        {emoji}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-bold text-boemi-earth font-montserrat">{title}</p>
        <p className="mt-0.5 text-[10px] leading-snug text-boemi-earth/55 font-montserrat">
          {subtitle}
        </p>
      </div>
      <span
        className={`mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 ${
          active ? "border-boemi-forest bg-boemi-forest" : "border-boemi-sage"
        }`}
      >
        {active && (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" className="h-2.5 w-2.5 text-boemi-cream" aria-hidden>
            <path d="M20 6 9 17l-5-5" />
          </svg>
        )}
      </span>
    </div>
  </button>
);

const QtyBox = ({ qty, onAdd, onRemove }) => (
  <div className="flex shrink-0 items-center gap-0.5 rounded-full border border-boemi-sage/90 bg-boemi-cream/70 p-0.5">
    <button
      type="button"
      onClick={onRemove}
      aria-label="Kurangi jumlah"
      className="flex h-6 w-6 items-center justify-center rounded-full text-boemi-forest transition-colors hover:bg-boemi-sage/60 active:scale-90"
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" className="h-3 w-3" aria-hidden>
        <path d="M5 12h14" />
      </svg>
    </button>
    <span className="min-w-[14px] text-center text-xs font-bold text-boemi-earth font-montserrat">
      {qty}
    </span>
    <button
      type="button"
      onClick={onAdd}
      aria-label="Tambah jumlah"
      className="flex h-6 w-6 items-center justify-center rounded-full bg-boemi-forest text-boemi-cream transition-colors hover:bg-boemi-earth active:scale-90"
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" className="h-3 w-3" aria-hidden>
        <path d="M12 5v14M5 12h14" />
      </svg>
    </button>
  </div>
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
      {/* 1. Ringkasan pesanan */}
      <Section title="Pesananmu">
        <div className="space-y-2">
          {cart.map((row, rowIndex) => (
            <div
              key={`${row.menu.id}-${rowIndex}-${row.note || ""}`}
              className="flex items-start gap-2.5 rounded-xl border border-boemi-sage/60 bg-boemi-cream/25 p-2.5"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-boemi-cream text-xl ring-1 ring-boemi-sage/60">
                {row.menu.emoji}
              </span>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <p className="truncate text-sm font-bold text-boemi-earth font-montserrat">
                    {row.menu.name}
                  </p>
                  {row.menu.is_bundle && (
                    <span className="shrink-0 rounded-full bg-boemi-sky/60 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-boemi-forest font-montserrat">
                      Paket
                    </span>
                  )}
                </div>

                <p className="text-[11px] font-semibold text-boemi-forest font-montserrat">
                  {formatCurrency(row.menu.price)} × {row.qty}
                  {row.menu.is_bundle && row.menu.normal_price > row.menu.price && (
                    <span className="ml-1 font-normal text-boemi-earth/35 line-through">
                      {formatCurrency(row.menu.normal_price)}
                    </span>
                  )}
                </p>

                {row.menu.is_bundle && (
                  <p className="text-[10px] text-boemi-earth/45 font-montserrat">
                    {row.menu.lines.map((line) => `${line.qty}× ${line.name}`).join(" · ")}
                  </p>
                )}

                <div className="mt-1.5 flex flex-wrap items-center gap-1">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-bold font-montserrat ${
                      row.serve_mode === "takeaway"
                        ? "bg-boemi-sky/55 text-boemi-forest"
                        : "bg-boemi-sage/70 text-boemi-forest"
                    }`}
                  >
                    {row.serve_mode === "takeaway" ? "🛍️ Bawa pulang" : "🍽️ Makan di tempat"}
                  </span>

                  {!row.menu.is_bundle && (
                    <button
                      type="button"
                      onClick={() => onEditNote?.(row)}
                      className={`inline-flex max-w-full items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-semibold font-montserrat transition-colors ${
                        row.note
                          ? "bg-boemi-cream text-boemi-earth/75 ring-1 ring-boemi-sage/80 hover:bg-boemi-cream/70"
                          : "border border-dashed border-boemi-sage text-boemi-earth/45 hover:bg-boemi-cream/60"
                      }`}
                    >
                      {row.note ? `📝 ${row.note}` : "+ Tambah catatan"}
                    </button>
                  )}
                </div>
              </div>

              <QtyBox
                qty={row.qty}
                onAdd={() => onAdd(row.menu)}
                onRemove={() => onRemove(row.menu)}
              />
            </div>
          ))}
        </div>
      </Section>

      {/* 2. Data pemesan */}
      <Section title="Data pemesan">
        <div className="space-y-2.5">
          <div>
            <label className="mb-1 block text-[11px] font-bold text-boemi-earth/60 font-montserrat">
              Nama <span className="text-senja-600">*</span>
            </label>
            <input
              value={customer.name}
              onChange={(event) => onCustomerChange({ name: event.target.value })}
              placeholder="Nama pemesan"
              className={`${inputBase} ${inputIdle}`}
            />
            {nameMissing && (
              <p className="mt-1 text-[10px] font-medium text-senja-700 font-montserrat">
                Nama wajib diisi supaya pesanan bisa dipanggil.
              </p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-bold text-boemi-earth/60 font-montserrat">
              No. HP <span className="font-medium text-boemi-earth/35">(disarankan)</span>
            </label>
            <input
              ref={phoneRef}
              value={customer.phone}
              onChange={(event) =>
                onCustomerChange({ phone: event.target.value, phone_skipped: false })
              }
              inputMode="numeric"
              placeholder="08xxxxxxxxxx"
              className={`${inputBase} ${phoneState === "invalid" ? inputError : inputIdle}`}
            />

            {phoneState === "invalid" && (
              <p className="mt-1 text-[10px] font-semibold text-senja-700 font-montserrat">
                Nomor HP belum valid — minimal 9 digit dan diawali 08.
              </p>
            )}

            {phonePending && (
              <div className="mt-1.5 rounded-xl border border-boemi-sage/80 bg-boemi-cream/50 px-2.5 py-2">
                <p className="text-[10px] leading-snug text-boemi-earth/60 font-montserrat">
                  No. HP masih kosong. Tanpa nomor HP kami tidak bisa menghubungi kamu
                  kalau ada kendala, mis. pesanan habis atau posisi antar sulit ditemukan.
                </p>
                <div className="mt-1.5 flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => onCustomerChange({ phone_skipped: true })}
                    className="rounded-full bg-boemi-forest px-2.5 py-1 text-[10px] font-bold text-boemi-cream font-montserrat transition-colors hover:bg-boemi-earth active:scale-95"
                  >
                    Ya, lanjut tanpa no. HP
                  </button>
                  <button
                    type="button"
                    onClick={() => phoneRef.current?.focus()}
                    className="rounded-full border border-boemi-sage bg-white px-2.5 py-1 text-[10px] font-bold text-boemi-forest font-montserrat transition-colors hover:bg-boemi-cream active:scale-95"
                  >
                    Isi nomor
                  </button>
                </div>
              </div>
            )}

            {phoneState === "empty" && phoneSkipped && (
              <p className="mt-1 text-[10px] text-boemi-earth/45 font-montserrat">
                Tanpa no. HP — kami hanya bisa memanggil lewat nama ·{" "}
                <button
                  type="button"
                  onClick={() => {
                    onCustomerChange({ phone_skipped: false });
                    phoneRef.current?.focus();
                  }}
                  className="font-bold text-boemi-forest underline underline-offset-2 hover:text-boemi-earth"
                >
                  isi nomor
                </button>
              </p>
            )}

            {phoneState === "valid" && (
              <p className="mt-1 flex items-center gap-1 text-[10px] font-semibold text-boemi-forest font-montserrat">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" className="h-2.5 w-2.5" aria-hidden>
                  <path d="M20 6 9 17l-5-5" />
                </svg>
                Nomor HP tersimpan — kami hubungi kalau ada kendala.
              </p>
            )}

            {phoneState === "empty" && !phoneSkipped && (
              <p className="mt-1 text-[10px] text-boemi-earth/45 font-montserrat">
                Biar kami bisa hubungi kalau pesanan ada kendala.
              </p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-bold text-boemi-earth/60 font-montserrat">
              Catatan <span className="font-medium text-boemi-earth/35">(opsional)</span>
            </label>
            <textarea
              value={customer.note}
              onChange={(event) => onCustomerChange({ note: event.target.value })}
              rows={2}
              placeholder="Mis. tanpa sambal, es sedikit…"
              className={`${inputBase} ${inputIdle} resize-none`}
            />
          </div>
        </div>
      </Section>

      {/* 3. Cara penyajian + patokan antar */}
      <Section title="Pesanan diantar atau diambil?">
        <div className="space-y-2">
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

          {!customer.serve_mode && (
            <p className="text-[10px] font-medium text-senja-700 font-montserrat">
              Pilih salah satu dulu ya.
            </p>
          )}

          {isDelivery ? (
            <div className="rounded-xl border border-boemi-sage/70 bg-boemi-cream/40 px-2.5 py-2">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-bold text-boemi-earth/60 font-montserrat">
                  Patokan antar <span className="text-senja-600">*</span>
                </p>
                {customer.landmark && (
                  <button
                    type="button"
                    onClick={() => onCustomerChange({ landmark: "" })}
                    className="text-[10px] font-bold text-boemi-forest font-montserrat hover:text-boemi-earth"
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
                          ? "bg-boemi-forest text-boemi-cream shadow-sm shadow-boemi-forest/25"
                          : "border border-boemi-sage/80 bg-white text-boemi-earth/80 hover:border-boemi-sage hover:bg-boemi-cream/60"
                      }`}
                    >
                      <span className="text-xs leading-none">{landmark.emoji}</span>
                      <span className="truncate">{landmark.name}</span>
                    </button>
                  );
                })}
              </div>

              {landmarkMissing ? (
                <p className="mt-1.5 text-[10px] font-medium text-senja-700 font-montserrat">
                  Pilih patokan dulu supaya pesanan tidak nyasar.
                </p>
              ) : (
                <p className="mt-1.5 flex items-center gap-1 text-[10px] font-semibold text-boemi-forest font-montserrat">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" className="h-2.5 w-2.5" aria-hidden>
                    <path d="M12 21s-7-5.6-7-11a7 7 0 1 1 14 0c0 5.4-7 11-7 11Z" />
                    <circle cx="12" cy="10" r="2.4" />
                  </svg>
                  Pesanan diantar ke {customer.landmark}.
                </p>
              )}
            </div>
          ) : (
            <div className="rounded-xl border border-boemi-sage/70 bg-boemi-sky/25 px-2.5 py-2">
              <p className="text-[11px] font-bold text-boemi-forest font-montserrat">
                Ambil di {PICKUP_INFO.title}
              </p>
              <p className="mt-0.5 text-[10px] leading-snug text-boemi-earth/50 font-montserrat">
                {PICKUP_INFO.note}. Kami panggil nama kamu kalau pesanan siap.
              </p>
            </div>
          )}
        </div>
      </Section>

      {/* 4. Ringkasan biaya */}
      <div className="space-y-1.5 rounded-2xl border border-boemi-sage/70 bg-boemi-cream/60 p-3">
        <SummaryRow label="Subtotal" value={formatCurrency(summary.subtotal)} />
        {summary.bundleSaving > 0 && (
          <div className="flex items-center justify-between gap-3">
            <span className="text-[11px] text-boemi-earth/45 font-montserrat">Hemat paket</span>
            <span className="text-xs font-bold text-senja-700 font-montserrat">
              −{formatCurrency(summary.bundleSaving)}
            </span>
          </div>
        )}
        <SummaryRow
          label="Biaya layanan QRIS (jika bayar QRIS)"
          value="dihitung di langkah bayar"
          muted
        />
        <div className="border-t border-boemi-sage/80 pt-2">
          <SummaryRow label="Total sementara" value={formatCurrency(summary.subtotal)} strong />
        </div>
      </div>
    </div>
  );
};

export default ReviewStep;
