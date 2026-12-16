"use client";

import Link from "next/link";
import { PageHero } from "@/components/PageHero";
import { useT } from "@/lib/i18n/LocaleProvider";

export default function BankRecoveryPage() {
  const t = useT();
  const tracks = [
    { title: t("page.bank.1.title"), body: t("page.bank.1.body") },
    { title: t("page.bank.2.title"), body: t("page.bank.2.body") },
    { title: t("page.bank.3.title"), body: t("page.bank.3.body") },
    { title: t("page.bank.4.title"), body: t("page.bank.4.body") },
  ];
  const checklist = [
    t("page.bank.c1"),
    t("page.bank.c2"),
    t("page.bank.c3"),
    t("page.bank.c4"),
    t("page.bank.c5"),
  ];

  return (
    <>
      <PageHero
        eyebrow={t("page.bank.eyebrow")}
        title={t("page.bank.title")}
        description={t("page.bank.body")}
        primaryHref="/case-review"
        primaryLabel={t("page.bank.secondary")}
      />

      <section className="section">
        <div className="section-inner">
          <h2 className="max-w-2xl text-3xl font-semibold tracking-tight text-ink md:text-4xl">
            {t("page.bank.tracksTitle")}
          </h2>
          <div className="mt-12 grid gap-8 md:grid-cols-2">
            {tracks.map((track, index) => (
              <article key={track.title} className="border-t border-line pt-6">
                <p className="font-mono text-xs uppercase tracking-[0.14em] text-accent">
                  {String(index + 1).padStart(2, "0")}
                </p>
                <h3 className="mt-3 text-xl font-semibold text-ink">{track.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-mist md:text-base">
                  {track.body}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section border-y border-line bg-white/55">
        <div className="section-inner grid gap-10 lg:grid-cols-[1fr_1fr]">
          <div>
            <p className="eyebrow">{t("page.bank.checkEyebrow")}</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-ink">
              {t("page.bank.checkTitle")}
            </h2>
            <p className="mt-4 text-mist">{t("page.bank.checkBody")}</p>
          </div>
          <ul className="space-y-4">
            {checklist.map((item, index) => (
              <li
                key={item}
                className="flex gap-4 border-b border-line pb-4 text-sm text-mist"
              >
                <span className="font-mono text-accent">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section">
        <div className="section-inner flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl">
            <h2 className="text-2xl font-semibold text-ink md:text-3xl">
              {t("page.bank.ctaTitle")}
            </h2>
            <p className="mt-3 text-mist">{t("page.bank.ctaBody")}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/case-review" className="cta-button">
              {t("nav.cta")}
            </Link>
            <Link href="/services" className="ghost-button">
              {t("page.bank.ctaServices")}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
