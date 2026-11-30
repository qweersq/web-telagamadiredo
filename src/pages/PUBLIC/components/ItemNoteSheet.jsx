import { useEffect, useRef, useState } from "react";
import { DEFAULT_ITEM_SERVE_MODE, ITEM_NOTE, ITEM_SERVE_MODES } from "../publicOrderConfig";

/**
 * Bottom sheet catatan per item. Muncul setiap kali customer menekan `+`
 * supaya dapur tahu permintaan khusus (pedas level, tanpa es, dll).
 */
const ItemNoteSheet = ({
  item,
  note = "",
  serveMode = DEFAULT_ITEM_SERVE_MODE,
  mode = "add",
  onClose,
  onSubmit,
}) => {
  const [value, setValue] = useState(note);
  const [serve, setServe] = useState(serveMode || DEFAULT_ITEM_SERVE_MODE);
  const inputRef = useRef(null);

  useEffect(() => {
    setValue(note || "");
    setServe(serveMode || DEFAULT_ITEM_SERVE_MODE);
  }, [note, serveMode, item?.id]);

  useEffect(() => {
    const timer = setTimeout(() => inputRef.current?.focus(), 220);
    return () => clearTimeout(timer);
  }, [item?.id]);

  if (!item) return null;

  const clean = value.trim().slice(0, ITEM_NOTE.maxLength);

  const submit = () => onSubmit?.(clean, serve);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-boemi-earth/55 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-3xl border-t-4 border-boemi-forest bg-white p-4 pb-5 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-boemi-sage" />

        <div className="flex items-start gap-2.5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-boemi-cream text-xl ring-1 ring-boemi-sage/70">
            {item.emoji || "🍽️"}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-boemi-earth font-montserrat">
              {item.name}
            </p>
            <p className="text-[11px] text-boemi-earth/45 font-montserrat">
              {ITEM_NOTE.title}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-boemi-sage/50 text-boemi-forest transition-colors hover:bg-boemi-sage"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" className="h-3.5 w-3.5" aria-hidden>
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>

        <div className="mt-4">
          <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-boemi-forest/60 font-montserrat">
            <span aria-hidden className="h-3 w-0.5 rounded-full bg-boemi-forest" />
            Penyajian
          </p>
          <div className="mt-1.5 grid grid-cols-2 gap-2">
            {ITEM_SERVE_MODES.map((option) => {
              const active = serve === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setServe(option.id)}
                  className={`relative flex items-center justify-center gap-1.5 rounded-xl border px-2 py-2.5 transition-all active:scale-95 ${
                    active
                      ? "border-boemi-forest bg-boemi-forest text-boemi-cream shadow-sm shadow-boemi-forest/25"
                      : "border-boemi-sage bg-boemi-cream/50 text-boemi-earth/70 hover:bg-boemi-cream"
                  }`}
                >
                  <span className="text-sm leading-none">{option.emoji}</span>
                  <span className="text-[11px] font-bold font-montserrat">{option.label}</span>
                  {active && (
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={3}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="absolute right-1.5 top-1.5 h-3 w-3"
                      aria-hidden
                    >
                      <path d="M20 6 9 17l-5-5" />
                    </svg>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {item.description && (
          <div className="mt-3 rounded-2xl border border-boemi-sage bg-gradient-to-br from-boemi-cream/80 to-boemi-sky/25 p-3 shadow-sm">
            <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-boemi-forest font-montserrat">
              <span className="text-xs leading-none">📋</span>
              Deskripsi produk
            </p>
            <p className="mt-1 border-l-2 border-boemi-forest/40 pl-2 text-xs font-medium leading-relaxed text-boemi-earth/80 font-montserrat">
              {item.description}
            </p>
          </div>
        )}

        <div className="mt-4">
          <p className="mb-1.5 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-boemi-forest/60 font-montserrat">
            <span aria-hidden className="h-3 w-0.5 rounded-full bg-boemi-forest" />
            Catatan
          </p>
          <div className="relative">
            <textarea
              ref={inputRef}
              value={value}
              onChange={(event) => setValue(event.target.value.slice(0, ITEM_NOTE.maxLength))}
              placeholder={ITEM_NOTE.hint}
              rows={4}
              className="w-full resize-none rounded-xl border border-boemi-sage bg-boemi-cream/40 px-3 py-2.5 pb-6 text-sm leading-relaxed text-boemi-earth outline-none transition-all placeholder:text-boemi-earth/35 focus:border-boemi-forest focus:bg-white focus:ring-2 focus:ring-boemi-sky/60 font-montserrat"
            />
            <span
              className={`pointer-events-none absolute bottom-2 right-3 text-[10px] font-semibold font-montserrat ${
                value.length >= ITEM_NOTE.maxLength ? "text-senja-600" : "text-boemi-earth/30"
              }`}
            >
              {value.length}/{ITEM_NOTE.maxLength}
            </span>
          </div>
        </div>

        <div className="mt-3 flex gap-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-xl border border-boemi-sage px-3 py-2.5 text-xs font-bold text-boemi-earth/70 font-montserrat transition-all active:scale-95 hover:bg-boemi-cream/60"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={submit}
            className="flex-[1.6] rounded-xl bg-boemi-forest px-3 py-2.5 text-xs font-bold text-boemi-cream font-montserrat shadow-sm shadow-boemi-forest/25 transition-all active:scale-95 hover:bg-boemi-earth"
          >
            {mode === "edit"
              ? "Simpan catatan"
              : clean
                ? "Tambah ke keranjang"
                : "Tambah tanpa catatan"}
          </button>
        </div>

        {mode === "edit" && clean && (
          <button
            type="button"
            onClick={() => onSubmit?.("", serve)}
            className="mt-2 w-full rounded-xl px-3 py-2 text-[11px] font-semibold text-senja-600 font-montserrat transition-colors hover:bg-senja-50"
          >
            Hapus catatan
          </button>
        )}
      </div>
    </div>
  );
};

export default ItemNoteSheet;
