import { useEffect, useRef, useState } from "react";
import { ITEM_NOTE } from "../publicOrderConfig";

/**
 * Bottom sheet catatan per item. Muncul setiap kali customer menekan `+`
 * supaya dapur tahu permintaan khusus (pedas level, tanpa es, dll).
 */
const ItemNoteSheet = ({ item, note = "", mode = "add", onClose, onSubmit }) => {
  const [value, setValue] = useState(note);
  const inputRef = useRef(null);

  useEffect(() => {
    setValue(note || "");
  }, [note, item?.id]);

  useEffect(() => {
    const timer = setTimeout(() => inputRef.current?.focus(), 220);
    return () => clearTimeout(timer);
  }, [item?.id]);

  if (!item) return null;

  const clean = value.trim().slice(0, ITEM_NOTE.maxLength);

  const submit = () => onSubmit?.(clean);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-telaga-950/50"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-t-3xl bg-white p-4 pb-5 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-telaga-200" />

        <div className="flex items-start gap-2">
          <span className="text-2xl leading-none">{item.emoji || "🍽️"}</span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-telaga-950 font-montserrat">
              {item.name}
            </p>
            <p className="text-[11px] text-telaga-900/45 font-montserrat">
              {ITEM_NOTE.title}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-2 py-1 text-sm font-bold text-telaga-900/40 hover:bg-telaga-50"
          >
            ✕
          </button>
        </div>

        {item.description && (
          <div className="mt-3 rounded-xl bg-telaga-50/70 px-3 py-2">
            <p className="text-[10px] uppercase tracking-wide text-telaga-900/40 font-montserrat">
              Deskripsi produk
            </p>
            <p className="mt-0.5 text-[11px] leading-relaxed text-telaga-900/70 font-montserrat">
              {item.description}
            </p>
          </div>
        )}

        <div className="relative mt-3">
          <textarea
            ref={inputRef}
            value={value}
            onChange={(event) => setValue(event.target.value.slice(0, ITEM_NOTE.maxLength))}
            placeholder={ITEM_NOTE.hint}
            rows={4}
            className="w-full resize-none rounded-xl border border-telaga-100 bg-white px-3 py-2.5 pb-6 text-sm leading-relaxed text-telaga-900 outline-none transition-colors placeholder:text-telaga-900/30 focus:border-telaga-400 font-montserrat"
          />
          <span className="pointer-events-none absolute bottom-2 right-3 text-[10px] text-telaga-900/30 font-montserrat">
            {value.length}/{ITEM_NOTE.maxLength}
          </span>
        </div>

        <div className="mt-3 flex gap-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-xl border border-telaga-200 px-3 py-2.5 text-xs font-bold text-telaga-700 font-montserrat transition-all active:scale-95"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={submit}
            className="flex-[1.6] rounded-xl bg-telaga-700 px-3 py-2.5 text-xs font-bold text-white font-montserrat transition-all active:scale-95"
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
            onClick={() => onSubmit?.("")}
            className="mt-2 w-full rounded-xl px-3 py-2 text-[11px] font-semibold text-senja-600 font-montserrat hover:bg-senja-50"
          >
            Hapus catatan
          </button>
        )}
      </div>
    </div>
  );
};

export default ItemNoteSheet;
