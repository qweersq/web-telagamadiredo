import { useMemo, useState } from "react";
import { formatCurrency, formatNumber } from "../../../utils/labelFormatter";
import { bundleToCartItem } from "../publicOrderUtils";

/** Skor "laris": penjualan outlet ini didahulukan, lalu seluruh tenant. */
const bestSellerScore = (item) => item.sold_qty || item.sold_qty_all || 0;

const QtyControl = ({ qty, onAdd, onRemove, disabled }) => {
  if (disabled) {
    return (
      <span className="rounded-full bg-boemi-earth/10 px-2.5 py-1 text-[10px] font-semibold text-boemi-earth/50 font-montserrat">
        Habis
      </span>
    );
  }

  if (!qty) {
    return (
      <button
        type="button"
        onClick={onAdd}
        aria-label="Tambah ke pesanan"
        className="flex h-8 w-8 items-center justify-center rounded-full bg-boemi-forest text-white shadow-sm shadow-boemi-forest/30 transition-all active:scale-90 hover:bg-boemi-earth"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" className="h-3.5 w-3.5" aria-hidden>
          <path d="M12 5v14M5 12h14" />
        </svg>
      </button>
    );
  }

  return (
    <div className="flex items-center gap-1 rounded-full border border-boemi-sage bg-boemi-cream/80 px-1 py-0.5">
      <button
        type="button"
        onClick={onRemove}
        aria-label="Kurangi"
        className="flex h-6 w-6 items-center justify-center rounded-full text-boemi-forest transition-colors hover:bg-boemi-sage"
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
        aria-label="Tambah"
        className="flex h-6 w-6 items-center justify-center rounded-full bg-boemi-forest text-boemi-cream transition-colors hover:bg-boemi-earth"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" className="h-3 w-3" aria-hidden>
          <path d="M12 5v14M5 12h14" />
        </svg>
      </button>
    </div>
  );
};

const MenuStep = ({ menu, categories, bundles = [], cart, onAdd, onRemove, onAddBundle }) => {
  const [activeCategory, setActiveCategory] = useState("all");
  const [keyword, setKeyword] = useState("");

  // qty digabung per menu (baris dengan catatan berbeda tetap dihitung satu)
  const qtyById = useMemo(() => {
    const map = {};
    cart.forEach((row) => {
      map[row.menu.id] = (map[row.menu.id] || 0) + row.qty;
    });
    return map;
  }, [cart]);

  const featured = menu.filter((item) => item.is_featured && item.is_available);

  // Tab hanya untuk kategori yang benar-benar ada menunya di outlet ini
  const tabCategories = useMemo(() => {
    const withItems = new Set(menu.map((item) => item.category_id));
    return categories.filter((category) => withItems.has(category.id));
  }, [categories, menu]);

  // Jumlah menu per kategori (untuk badge di tab)
  const menuCountByCategory = useMemo(() => {
    const map = new Map();
    menu.forEach((item) => {
      const key = String(item.category_id);
      map.set(key, (map.get(key) || 0) + 1);
    });
    return map;
  }, [menu]);

  const activeBundles = bundles.filter((bundle) => bundle.is_active);

  // Catatan yang sudah dipilih per menu, ditampilkan sebagai chip kecil
  const notesById = useMemo(() => {
    const map = {};
    cart.forEach((row) => {
      if (!row.note) return;
      map[row.menu.id] = [...(map[row.menu.id] || []), row.note];
    });
    return map;
  }, [cart]);

  // Urutkan dari yang paling laris (outlet ini dulu, lalu seluruh tenant),
  // sisanya urut nama supaya stabil.
  const filtered = useMemo(
    () =>
      menu
        .filter((item) => {
          const matchCategory =
            activeCategory === "all" || item.category_id === Number(activeCategory);
          const matchKeyword =
            !keyword.trim() || item.name.toLowerCase().includes(keyword.trim().toLowerCase());
          return matchCategory && matchKeyword;
        })
        .sort((a, b) => {
          const diff = bestSellerScore(b) - bestSellerScore(a);
          return diff !== 0 ? diff : a.name.localeCompare(b.name);
        }),
    [menu, activeCategory, keyword]
  );

  const grouped = tabCategories
    .map((category) => ({
      ...category,
      items: filtered.filter((item) => item.category_id === category.id),
    }))
    .filter((category) => category.items.length > 0);

  return (
    <div className="mx-auto max-w-md px-4 pb-4 pt-3">
      {/* Banner paket hemat */}
      {activeBundles.length > 0 && (
        <section className="mt-3">
          <div className="-mx-4 flex gap-2.5 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {activeBundles.map((bundle) => {
              const cartItem = bundleToCartItem(bundle, menu);
              const qty = qtyById[cartItem.id] || 0;
              return (
                <div
                  key={bundle.id}
                  className="relative flex w-56 shrink-0 flex-col overflow-hidden rounded-2xl bg-gradient-to-br from-senja-500 via-senja-600 to-senja-800 p-3 text-white"
                >
                  <span className="pointer-events-none absolute -right-6 -top-6 text-6xl opacity-15">
                    {bundle.emoji}
                  </span>
                  {bundle.badge && (
                    <span className="w-fit rounded-full bg-white/20 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide">
                      {bundle.badge}
                    </span>
                  )}
                  <p className="mt-1.5 text-xs font-bold leading-tight font-bebas tracking-wide">
                    {bundle.name}
                  </p>
                  <p className="mt-0.5 line-clamp-2 text-[10px] leading-snug text-white/70 font-montserrat">
                    {bundle.description}
                  </p>
                  <div className="mt-auto flex items-end justify-between gap-2 pt-2">
                    <div>
                      <p className="text-sm font-bold leading-none font-montserrat">
                        {formatCurrency(bundle.bundle_price)}
                      </p>
                      {cartItem.saving > 0 && (
                        <p className="mt-0.5 text-[10px] text-white/70 font-montserrat">
                          <span className="line-through">
                            {formatCurrency(cartItem.normal_price)}
                          </span>{" "}
                          · hemat {formatCurrency(cartItem.saving)}
                        </p>
                      )}
                    </div>
                    {qty ? (
                      <div className="flex items-center gap-1.5 rounded-lg bg-white/20 px-1 py-0.5">
                        <button
                          type="button"
                          onClick={() => onRemove(cartItem)}
                          className="h-6 w-6 rounded-md text-sm font-bold text-white hover:bg-white/20"
                        >
                          −
                        </button>
                        <span className="min-w-[14px] text-center text-xs font-bold font-montserrat">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => onAddBundle(bundle)}
                          className="h-6 w-6 rounded-md text-sm font-bold text-white hover:bg-white/20"
                        >
                          +
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onAddBundle(bundle)}
                        className="rounded-lg bg-white px-2.5 py-1.5 text-[11px] font-bold text-senja-700 font-montserrat transition-all active:scale-90"
                      >
                        + Ambil
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Pencarian */}
      <div className="relative">
        <span className="pointer-events-none absolute left-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-boemi-forest text-boemi-cream shadow-sm shadow-boemi-forest/30">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.2}
            strokeLinecap="round"
            className="h-4 w-4"
            aria-hidden
          >
            <circle cx="11" cy="11" r="6.5" />
            <path d="M15.8 15.8 20 20" />
          </svg>
        </span>
        <input
          value={keyword}
          onChange={(event) => setKeyword(event.target.value)}
          placeholder="Cari menu favoritmu…"
          className="w-full rounded-full border border-boemi-sage bg-boemi-cream/70 py-2.5 pl-11 pr-10 text-sm font-medium text-boemi-earth outline-none transition-all placeholder:text-boemi-earth/40 focus:border-boemi-forest focus:bg-boemi-cream focus:ring-2 focus:ring-boemi-sky/70 font-montserrat"
        />
        {keyword && (
          <button
            type="button"
            onClick={() => setKeyword("")}
            aria-label="Hapus pencarian"
            className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-boemi-sage text-boemi-forest transition-colors active:scale-95 hover:bg-boemi-sky"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.4}
              strokeLinecap="round"
              className="h-3.5 w-3.5"
              aria-hidden
            >
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        )}
      </div>

      {/* Filter kategori */}
      <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {[{ id: "all", name: "Semua" }, ...tabCategories].map((category) => {
          const isActive = String(activeCategory) === String(category.id);
          const itemCount =
            category.id === "all"
              ? menu.length
              : menuCountByCategory.get(String(category.id)) || 0;

          return (
            <button
              key={category.id}
              type="button"
              onClick={() => setActiveCategory(category.id)}
              className={`group relative shrink-0 overflow-hidden rounded-2xl border px-3.5 py-1.5 text-left font-montserrat transition-all active:scale-95 ${
                isActive
                  ? "border-boemi-forest bg-boemi-forest text-boemi-cream shadow-md shadow-boemi-forest/25"
                  : "border-boemi-sage/80 bg-boemi-cream/60 text-boemi-earth hover:border-boemi-sage hover:bg-boemi-cream"
              }`}
            >
              <span className="flex items-center gap-1.5">
                <span className="text-xs font-bold leading-none">{category.name}</span>
                {itemCount > 0 && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold leading-none ${
                      isActive
                        ? "bg-boemi-cream/20 text-boemi-cream"
                        : "bg-boemi-sage/70 text-boemi-forest"
                    }`}
                  >
                    {formatNumber(itemCount)}
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>

      {/* Favorit */}
      {activeCategory === "all" && !keyword && featured.length > 0 && (
        <section className="mt-4">
          <div className="mb-2.5 flex items-center gap-2">
            <span aria-hidden className="h-4 w-1 rounded-full bg-boemi-forest" />
            <h2 className="text-base font-bold leading-none tracking-wider text-boemi-forest font-bebas">
              Paling dicari
            </h2>
            <span aria-hidden className="h-px flex-1 bg-gradient-to-r from-boemi-sage/80 to-transparent" />
          </div>
          <div className="-mx-4 flex gap-2.5 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {featured.map((item) => (
              <div
                key={item.id}
                className="flex w-40 shrink-0 flex-col rounded-2xl border border-boemi-sage/70 bg-white p-3 shadow-[0_1px_3px_rgba(49,67,42,0.06)]"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-boemi-cream text-xl ring-1 ring-boemi-sage/60">
                    {item.emoji}
                  </span>
                  <span className="rounded-full bg-boemi-sky/55 px-1.5 py-0.5 text-[9px] font-bold text-boemi-forest/80 font-montserrat">
                    🔥 laris
                  </span>
                </div>
                <p className="mt-2 line-clamp-2 text-xs font-bold text-boemi-earth font-montserrat">
                  {item.name}
                </p>
                <p className="mt-0.5 text-[10px] text-boemi-earth/45 font-montserrat">
                  {formatNumber(item.sold_today)} terjual hari ini
                </p>
                <div className="mt-2 flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-boemi-forest font-montserrat">
                    {formatCurrency(item.price)}
                  </span>
                  <QtyControl
                    qty={qtyById[item.id]}
                    disabled={!item.is_available}
                    onAdd={() => onAdd(item)}
                    onRemove={() => onRemove(item)}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Daftar menu per kategori */}
      {grouped.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-boemi-sage bg-boemi-cream/40 px-4 py-10 text-center">
          <p className="text-sm font-semibold text-boemi-earth/60 font-montserrat">
            Menu tidak ditemukan
          </p>
          <p className="mt-1 text-[11px] text-boemi-earth/40 font-montserrat">
            Coba kata kunci lain atau pilih kategori berbeda
          </p>
        </div>
      ) : (
        grouped.map((category) => (
          <section key={category.id} className="mt-5">
            {/* Judul kategori */}
            <div className="mb-2.5 flex items-center gap-2">
              <span aria-hidden className="h-4 w-1 rounded-full bg-boemi-forest" />
              <h2 className="text-base font-bold leading-none tracking-wider text-boemi-forest font-bebas">
                {category.name}
              </h2>
              <span className="rounded-full bg-boemi-sage/60 px-1.5 py-0.5 text-[9px] font-bold text-boemi-forest/70 font-montserrat">
                {formatNumber(category.items.length)}
              </span>
              <span aria-hidden className="h-px flex-1 bg-gradient-to-r from-boemi-sage/80 to-transparent" />
            </div>

            <div className="space-y-2">
              {category.items.map((item) => (
                <div
                  key={item.id}
                  className={`flex items-center gap-3 rounded-2xl border p-2.5 transition-shadow ${
                    item.is_available
                      ? "border-boemi-sage/70 bg-white shadow-[0_1px_3px_rgba(49,67,42,0.06)]"
                      : "border-boemi-sage/40 bg-boemi-cream/40"
                  }`}
                >
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-2xl ${
                      item.is_available
                        ? "bg-boemi-cream ring-1 ring-boemi-sage/60"
                        : "bg-boemi-sage/30 opacity-60"
                    }`}
                  >
                    {item.emoji}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p
                      className={`truncate text-sm font-bold font-montserrat ${
                        item.is_available ? "text-boemi-earth" : "text-boemi-earth/50"
                      }`}
                    >
                      {item.name}
                    </p>
                    <p className="line-clamp-1 text-[11px] leading-relaxed text-boemi-earth/45 font-montserrat">
                      {item.is_available ? item.description : item.stock_note}
                    </p>
                    <div className="mt-1 flex items-center gap-2">
                      <span className="text-xs font-bold text-boemi-forest font-montserrat">
                        {formatCurrency(item.price)}
                      </span>
                      {!item.is_available && (
                        <span className="rounded-full bg-boemi-earth/10 px-1.5 py-0.5 text-[9px] font-semibold text-boemi-earth/50 font-montserrat">
                          Habis
                        </span>
                      )}
                    </div>
                    {notesById[item.id]?.length > 0 && (
                      <div className="mt-1 flex flex-wrap gap-1">
                        {notesById[item.id].map((note) => (
                          <span
                            key={note}
                            className="rounded-full bg-boemi-sky/50 px-1.5 py-0.5 text-[9px] font-semibold text-boemi-earth/70 font-montserrat"
                          >
                            📝 {note}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <QtyControl
                    qty={qtyById[item.id]}
                    disabled={!item.is_available}
                    onAdd={() => onAdd(item)}
                    onRemove={() => onRemove(item)}
                  />
                </div>
              ))}
            </div>
          </section>
        ))
      )}
    </div>
  );
};

export default MenuStep;
