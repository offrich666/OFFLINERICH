"use client";

import { PageHero } from "@/components/PageHero";
import { Process } from "@/components/Process";
import { useT } from "@/lib/i18n/LocaleProvider";

export default function ProcessPage() {
  const t = useT();

  return (
    <>
      <PageHero
        eyebrow={t("page.process.eyebrow")}
        title={t("page.process.title")}
        description={t("page.process.body")}
        primaryHref="/case-review"
        primaryLabel={t("page.process.cta")}
      />
      <Process />
    </>
  );
}
