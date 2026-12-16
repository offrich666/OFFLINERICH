"use client";

import { PageHero } from "@/components/PageHero";
import { Offices } from "@/components/Offices";
import { useT } from "@/lib/i18n/LocaleProvider";

export default function AboutPage() {
  const t = useT();

  return (
    <>
      <PageHero
        eyebrow={t("page.about.eyebrow")}
        title={t("page.about.title")}
        description={t("page.about.body")}
        primaryLabel={t("page.about.cta")}
      />
      <Offices />
    </>
  );
}
