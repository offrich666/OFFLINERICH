"use client";

import { PageHero } from "@/components/PageHero";
import { Fees } from "@/components/Fees";
import { Safeguards } from "@/components/Safeguards";
import { useT } from "@/lib/i18n/LocaleProvider";

export default function FeesPage() {
  const t = useT();

  return (
    <>
      <PageHero
        eyebrow={t("page.fees.eyebrow")}
        title={t("page.fees.title")}
        description={t("page.fees.body")}
        primaryHref="/case-review"
        primaryLabel={t("page.fees.cta")}
      />
      <Fees />
      <Safeguards />
    </>
  );
}
