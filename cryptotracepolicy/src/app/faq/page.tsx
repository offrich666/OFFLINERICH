"use client";

import { PageHero } from "@/components/PageHero";
import { Faq } from "@/components/Faq";
import { useT } from "@/lib/i18n/LocaleProvider";

export default function FaqPage() {
  const t = useT();

  return (
    <>
      <PageHero
        eyebrow={t("page.faq.eyebrow")}
        title={t("page.faq.title")}
        description={t("page.faq.body")}
        primaryHref="/case-review"
        primaryLabel={t("page.faq.cta")}
      />
      <Faq />
    </>
  );
}
