/**
 * Layar status halaman publik: memvalidasi token meja atau menampilkan QR tidak valid.
 * Dipakai sebelum alur pemesanan boleh dimulai.
 */
const PublicStateScreen = ({ tone = "loading", title, message, actionLabel, onAction }) => {
  const isInvalid = tone === "invalid";

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-krem px-6 text-center">
      <div
        className={`flex h-16 w-16 items-center justify-center rounded-full text-3xl ${
          isInvalid ? "bg-senja-100" : "bg-telaga-100"
        }`}
      >
        {isInvalid ? "⚠️" : "⏳"}
      </div>
      <h1 className="mt-4 text-lg font-bold text-telaga-950 font-bebas tracking-wide">
        {title}
      </h1>
      <p className="mt-1.5 max-w-xs text-[11px] leading-relaxed text-telaga-900/50 font-montserrat">
        {message}
      </p>
      {isInvalid && actionLabel && (
        <button
          type="button"
          onClick={onAction}
          className="mt-4 rounded-xl bg-telaga-700 px-5 py-2.5 text-xs font-semibold text-white font-montserrat transition-all active:scale-95 hover:bg-telaga-800"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};

export default PublicStateScreen;
