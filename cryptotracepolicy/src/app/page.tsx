"use client";

import Link from "next/link";
import { Hero } from "@/components/Hero";
import { Metrics } from "@/components/Metrics";
import { Process } from "@/components/Process";
import { Services } from "@/components/Services";
import { Fees } from "@/components/Fees";
import { Safeguards } from "@/components/Safeguards";
import { Offices } from "@/components/Offices";
import { Faq } from "@/components/Faq";
import { useT } from "@/lib/i18n/LocaleProvider";

export default function Home() {
  const t = useT();

  return (
    <>
      <Hero />
      <Metrics />

      <section className="section pb-0">
        <div className="section-inner">
          <p className="eyebrow">{t("home.processEyebrow")}</p>
          <h2 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight text-ink md:text-4xl">
            {t("home.processTitle")}
          </h2>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-mist md:text-lg">
            {t("home.processBody")}
          </p>
        </div>
      </section>
      <Process />

      <section className="section pb-0">
        <div className="section-inner">
          <p className="eyebrow">{t("home.servicesEyebrow")}</p>
          <h2 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight text-ink md:text-4xl">
            {t("home.servicesTitle")}
          </h2>
        </div>
      </section>
      <Services />

      <section className="section pb-0">
        <div className="section-inner">
          <p className="eyebrow">{t("home.feesEyebrow")}</p>
          <h2 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight text-ink md:text-4xl">
            {t("home.feesTitle")}
          </h2>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-mist md:text-lg">
            {t("home.feesBody")}
          </p>
        </div>
      </section>
      <Fees />

      <Safeguards />

      <section className="section pb-0">
        <div className="section-inner">
          <p className="eyebrow">{t("home.officesEyebrow")}</p>
          <h2 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight text-ink md:text-4xl">
            {t("home.officesTitle")}
          </h2>
        </div>
      </section>
      <Offices />

      <section className="section pb-0">
        <div className="section-inner">
          <p className="eyebrow">{t("home.faqEyebrow")}</p>
          <h2 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight text-ink md:text-4xl">
            {t("home.faqTitle")}
          </h2>
        </div>
      </section>
      <Faq />

      <section className="section">
        <div className="section-inner flex flex-col gap-6 border-t border-line pt-12 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl">
            <h2 className="text-2xl font-semibold tracking-tight text-ink md:text-3xl">
              {t("home.ctaTitle")}
            </h2>
            <p className="mt-3 text-mist">{t("home.ctaBody")}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/case-review" className="cta-button">
              {t("nav.cta")}
            </Link>
            <Link href="/fees" className="ghost-button">
              {t("home.ctaFees")}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
