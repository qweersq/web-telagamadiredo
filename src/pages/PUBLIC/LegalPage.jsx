import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BUSINESS_INFO, LEGAL_PAGES, waSupportLink } from "./legalContent";

const PAGE_LINKS = [
  { id: "terms", label: "Syarat & Ketentuan", to: "/syarat-ketentuan" },
  { id: "privacy", label: "Kebijakan Privasi", to: "/kebijakan-privasi" },
  { id: "contact", label: "Kontak & Dukungan", to: "/kontak" },
];

const Section = ({ heading, items }) => (
  <section className="border-t border-telaga-100 pt-4 first:border-0 first:pt-0">
    <h2 className="text-sm font-bold text-telaga-950 font-montserrat">{heading}</h2>
    <ul className="mt-2 space-y-1.5">
      {items.map((text) => (
        <li
          key={text}
          className="flex gap-2 text-[12.5px] leading-relaxed text-telaga-900/75 font-montserrat"
        >
          <span aria-hidden className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-telaga-400" />
          <span>{text}</span>
        </li>
      ))}
    </ul>
  </section>
);

const LegalPage = ({ pageId }) => {
  const navigate = useNavigate();
  const page = LEGAL_PAGES[pageId];

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = `${page.title} — ${BUSINESS_INFO.name}`;
  }, [page.title]);

  return (
    <div className="min-h-screen bg-krem font-montserrat text-telaga-950">
      <header className="sticky top-0 z-20 border-b border-telaga-100 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-3">
          <button
            type="button"
            onClick={() => navigate("/")}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-telaga-100 text-telaga-700 transition hover:bg-telaga-50"
            aria-label="Kembali ke beranda"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-4 w-4">
              <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[11px] font-semibold uppercase tracking-[0.16em] text-telaga-600">
              {page.eyebrow}
            </p>
            <p className="truncate text-sm font-bold leading-tight text-telaga-950">{page.title}</p>
          </div>
          <Link
            to={BUSINESS_INFO.orderPath}
            className="shrink-0 rounded-full bg-telaga-900 px-3 py-2 text-[11px] font-bold text-white transition hover:bg-telaga-800"
          >
            Pesan Menu
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 pb-14 pt-5">
        <h1 className="font-bebas text-3xl leading-none tracking-wide text-telaga-950">{page.title}</h1>
        <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-senja-600">
          Diperbarui {BUSINESS_INFO.updatedAt}
        </p>
        <p className="mt-3 text-[12.5px] leading-relaxed text-telaga-900/75">{page.intro}</p>

        {pageId === "contact" ? (
          <>
            <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
              {page.channels.map((channel) => (
                <div
                  key={channel.title}
                  className="rounded-2xl border border-telaga-100 bg-white p-3 shadow-[0_1px_3px_rgba(20,83,45,0.06)]"
                >
                  <div className="flex items-center gap-2">
                    <span className="grid h-8 w-8 place-items-center rounded-xl bg-telaga-50 text-sm leading-none">
                      {channel.emoji}
                    </span>
                    <p className="text-[12px] font-bold text-telaga-950">{channel.title}</p>
                  </div>
                  <p className="mt-2 text-sm font-bold text-telaga-800">{channel.value}</p>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-telaga-900/60">{channel.note}</p>
                  {channel.href && (
                    <a
                      href={channel.href}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-telaga-900 px-3 py-1.5 text-[11px] font-bold text-white transition hover:bg-telaga-800"
                    >
                      {channel.cta}
                    </a>
                  )}
                </div>
              ))}
            </div>

            <div className="mt-4 rounded-2xl border border-telaga-100 bg-white p-3">
              <p className="text-[12px] font-bold text-telaga-950">Identitas usaha</p>
              <dl className="mt-2 space-y-1.5">
                {page.info.map((row) => (
                  <div key={row.label} className="flex gap-3 text-[12px] leading-relaxed">
                    <dt className="w-24 shrink-0 text-telaga-900/55">{row.label}</dt>
                    <dd className="min-w-0 flex-1 font-semibold text-telaga-900/85">{row.value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="mt-4 rounded-2xl border border-telaga-200 bg-telaga-50/70 p-3">
              <p className="text-[12px] font-bold text-telaga-900">{page.helpTitle}</p>
              <ul className="mt-1.5 space-y-1">
                {page.helpItems.map((item) => (
                  <li key={item} className="flex gap-2 text-[11.5px] leading-relaxed text-telaga-900/70">
                    <span aria-hidden className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-telaga-400" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <a
                href={waSupportLink("Halo, saya butuh bantuan terkait pesanan online.")}
                target="_blank"
                rel="noreferrer"
                className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-telaga-900 px-3.5 py-2 text-[11px] font-bold text-white transition hover:bg-telaga-800"
              >
                Hubungi Customer Care
              </a>
            </div>
          </>
        ) : (
          <div className="mt-5 space-y-5 rounded-2xl border border-telaga-100 bg-white p-4 shadow-[0_1px_3px_rgba(20,83,45,0.06)]">
            {page.sections.map((section) => (
              <Section key={section.heading} heading={section.heading} items={section.body} />
            ))}
          </div>
        )}

        <div className="mt-5 flex flex-wrap gap-2">
          {PAGE_LINKS.filter((link) => link.id !== pageId).map((link) => (
            <Link
              key={link.id}
              to={link.to}
              className="rounded-full border border-telaga-200 bg-white px-3 py-1.5 text-[11px] font-semibold text-telaga-800 transition hover:border-telaga-400"
            >
              {link.label}
            </Link>
          ))}
        </div>

        <p className="mt-6 text-[11px] text-telaga-900/45">
          &copy; {new Date().getFullYear()} {BUSINESS_INFO.name} — {BUSINESS_INFO.operator}.
        </p>
      </main>
    </div>
  );
};

export default LegalPage;
