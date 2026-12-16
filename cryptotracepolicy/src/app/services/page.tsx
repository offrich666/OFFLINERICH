"use client";

import Link from "next/link";
import { PageHero } from "@/components/PageHero";
import { Services } from "@/components/Services";
import { useT } from "@/lib/i18n/LocaleProvider";

export default function ServicesPage() {
  const t = useT();

  return (
    <>
      <PageHero
        eyebrow={t("page.services.eyebrow")}
        title={t("page.services.title")}
        description={t("page.services.body")}
        primaryLabel={t("nav.cta")}
        secondaryHref="/bank-recovery"
        secondaryLabel={t("page.services.secondary")}
      />
      <Services />
      <section className="section border-t border-line bg-white/50">
        <div className="section-inner flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <p className="max-w-xl text-mist">{t("page.services.note")}</p>
          <Link href="/bank-recovery" className="cta-button">
            {t("page.services.bankCta")}
          </Link>
        </div>
      </section>
    </>
  );
}
