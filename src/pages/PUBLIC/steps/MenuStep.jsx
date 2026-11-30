import { useMemo, useState } from "react";
import { formatCurrency, formatNumber } from "../../../utils/labelFormatter";
import { bundleToCartItem } from "../publicOrderUtils";

/** Skor "laris": penjualan outlet ini didahulukan, lalu seluruh tenant. */
const bestSellerScore = (item) => item.sold_qty || item.sold_qty_all || 0;

const QtyControl = ({ qty, onAdd, onRemove, disabled }) => {
  if (disabled) {
    return (
      <span className="rounded-lg bg-telaga-50 px-2 py-1 text-[10px] font-semibold text-telaga-900/40 font-montserrat">
        Habis
      </span>
    );
  }

  if (!qty) {
    return (
      <button
        type="button"
        onClick={onAdd}
        className="rounded-lg bg-telaga-700 px-3 py-1.5 text-xs font-bold text-white font-montserrat transition-all active:scale-90"
      >
        +
      </button>
    );
  }

  return (
    <div className="flex items-center gap-2 rounded-lg border border-telaga-200 bg-white px-1 py-0.5">
      <button
        type="button"
        onClick={onRemove}
        className="h-6 w-6 rounded-md text-sm font-bold text-telaga-700 transition-colors hover:bg-telaga-50"
      >
        −
      </button>
      <span className="min-w-[16px] text-center text-xs font-bold text-telaga-900 font-montserrat">
        {qty}
      </span>
      <button
        type="button"
        onClick={onAdd}
        className="h-6 w-6 rounded-md text-sm font-bold text-telaga-700 transition-colors hover:bg-telaga-50"
      >
        +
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
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-telaga-400">
          🔍
        </span>
        <input
          value={keyword}
          onChange={(event) => setKeyword(event.target.value)}
          placeholder="Cari menu…"
          className="w-full rounded-xl border border-telaga-100 bg-white py-2.5 pl-9 pr-3 text-sm text-telaga-900 outline-none transition-colors placeholder:text-telaga-900/30 focus:border-telaga-400 font-montserrat"
        />
      </div>

      {/* Filter kategori */}
      <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {[{ id: "all", name: "Semua" }, ...tabCategories].map((category) => {
          const isActive = String(activeCategory) === String(category.id);
          return (
            <button
              key={category.id}
              type="button"
              onClick={() => setActiveCategory(category.id)}
              className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold font-montserrat transition-all active:scale-95 ${
                isActive
                  ? "bg-telaga-700 text-white shadow-sm shadow-telaga-700/25"
                  : "border border-telaga-100 bg-white text-telaga-700 hover:bg-telaga-50"
              }`}
            >
              {category.name}
            </button>
          );
        })}
      </div>

      {/* Favorit */}
      {activeCategory === "all" && !keyword && featured.length > 0 && (
        <section className="mt-4">
          <h2 className="mb-2 text-sm font-bold text-telaga-950 font-montserrat">
            Paling dicari
          </h2>
          <div className="-mx-4 flex gap-2.5 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {featured.map((item) => (
              <div
                key={item.id}
                className="flex w-40 shrink-0 flex-col rounded-2xl border border-telaga-100 bg-white p-3"
              >
                <span className="text-2xl leading-none">{item.emoji}</span>
                <p className="mt-2 line-clamp-2 text-xs font-bold text-telaga-950 font-montserrat">
                  {item.name}
                </p>
                <p className="mt-0.5 text-[11px] text-telaga-900/45 font-montserrat">
                  {formatNumber(item.sold_today)} terjual hari ini
                </p>
                <div className="mt-2 flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-telaga-800 font-montserrat">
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
        <div className="mt-8 rounded-2xl border border-dashed border-telaga-200 bg-white px-4 py-10 text-center">
          <p className="text-sm text-telaga-900/55 font-montserrat">
            Menu tidak ditemukan
          </p>
        </div>
      ) : (
        grouped.map((category) => (
          <section key={category.id} className="mt-4">
            <h2 className="mb-2 text-sm font-bold text-telaga-950 font-montserrat">
              {category.name}
            </h2>
            <div className="space-y-2">
              {category.items.map((item) => (
                <div
                  key={item.id}
                  className={`flex items-center gap-3 rounded-2xl border p-3 ${
                    item.is_available
                      ? "border-telaga-100 bg-white"
                      : "border-telaga-100/70 bg-telaga-50/40"
                  }`}
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-krem text-2xl">
                    {item.emoji}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-telaga-950 font-montserrat">
                      {item.name}
                    </p>
                    <p className="line-clamp-1 text-[11px] text-telaga-900/45 font-montserrat">
                      {item.is_available ? item.description : item.stock_note}
                    </p>
                    <div className="mt-1 flex items-center gap-2">
                      <span className="text-xs font-bold text-telaga-800 font-montserrat">
                        {formatCurrency(item.price)}
                      </span>
                      {item.is_available && (
                        <span className="text-[10px] text-telaga-900/35 font-montserrat">
                          ±{item.estimate_minutes} menit
                        </span>
                      )}
                    </div>
                    {notesById[item.id]?.length > 0 && (
                      <div className="mt-1 flex flex-wrap gap-1">
                        {notesById[item.id].map((note) => (
                          <span
                            key={note}
                            className="rounded-full bg-senja-100 px-1.5 py-0.5 text-[9px] font-semibold text-senja-700 font-montserrat"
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
