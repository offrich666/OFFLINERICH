"use client";

import Link from "next/link";
import { useT } from "@/lib/i18n/LocaleProvider";

export function Hero() {
  const t = useT();

  return (
    <section className="relative overflow-hidden px-5 pb-16 pt-14 md:px-6 md:pb-24 md:pt-20">
      <div className="section-inner grid items-end gap-12 lg:grid-cols-[1.15fr_0.85fr]">
        <div>
          <div className="rise mb-8 inline-flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/ctp-mark.svg"
              alt=""
              width={56}
              height={56}
              className="rounded-[14px] shadow-[0_16px_40px_rgba(16,24,32,0.16)]"
            />
            <div>
              <p className="text-3xl font-semibold tracking-tight text-ink md:text-4xl">
                CryptoTracepolicy
              </p>
              <p className="mt-1 font-mono text-xs uppercase tracking-[0.18em] text-accent">
                {t("hero.tag")}
              </p>
            </div>
          </div>

          <h1 className="rise rise-delay-1 max-w-3xl text-4xl font-semibold leading-[1.08] tracking-tight text-ink md:text-6xl">
            {t("hero.title")}
          </h1>

          <p className="rise rise-delay-2 mt-6 max-w-xl text-lg leading-relaxed text-mist md:text-xl">
            {t("hero.body")}
          </p>

          <div className="rise rise-delay-3 mt-9 flex flex-wrap items-center gap-3">
            <Link href="/case-review" className="cta-button">
              {t("hero.ctaPrimary")}
            </Link>
            <Link href="/process" className="ghost-button">
              {t("hero.ctaSecondary")}
            </Link>
          </div>

          <p className="rise rise-delay-4 mt-6 text-sm text-mist">
            {t("hero.noFees")}
          </p>
        </div>

        <div className="rise rise-delay-4 relative min-h-[300px] overflow-hidden border border-line bg-ink text-limestone md:min-h-[380px]">
          <div
            className="absolute inset-0 opacity-95"
            style={{
              background:
                "radial-gradient(circle at 28% 18%, rgba(201,162,39,0.28), transparent 48%), radial-gradient(circle at 82% 72%, rgba(246,247,249,0.08), transparent 42%), linear-gradient(160deg, #101820, #162030 55%, #101820)",
            }}
          />
          <div className="relative z-10 flex h-full flex-col justify-between p-6 md:p-8">
            <div>
              <p className="font-mono text-[0.72rem] uppercase tracking-[0.16em] text-accent-soft">
                {t("hero.desk")}
              </p>
              <p className="mt-3 max-w-sm text-2xl font-medium leading-snug">
                {t("hero.deskLine")}
              </p>
            </div>
            <ol className="grid gap-3 font-mono text-xs text-limestone/85 sm:grid-cols-2">
              <li className="border border-white/10 bg-white/5 px-3 py-3">
                <p className="text-limestone/50">{t("hero.step1k")}</p>
                <p className="mt-1 text-sm text-limestone">{t("hero.step1v")}</p>
              </li>
              <li className="border border-white/10 bg-white/5 px-3 py-3">
                <p className="text-limestone/50">{t("hero.step2k")}</p>
                <p className="mt-1 text-sm text-limestone">{t("hero.step2v")}</p>
              </li>
              <li className="border border-white/10 bg-white/5 px-3 py-3">
                <p className="text-limestone/50">{t("hero.step3k")}</p>
                <p className="mt-1 text-sm text-limestone">{t("hero.step3v")}</p>
              </li>
              <li className="border border-white/10 bg-white/5 px-3 py-3">
                <p className="text-limestone/50">{t("hero.step4k")}</p>
                <p className="mt-1 text-sm text-limestone">{t("hero.step4v")}</p>
              </li>
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
