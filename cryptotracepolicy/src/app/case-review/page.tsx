"use client";

import { PageHero } from "@/components/PageHero";
import { CaseReviewForm } from "@/components/CaseReviewForm";
import { useT } from "@/lib/i18n/LocaleProvider";

export default function CaseReviewPage() {
  const t = useT();

  return (
    <>
      <PageHero
        eyebrow={t("page.case.eyebrow")}
        title={t("page.case.title")}
        description={t("page.case.body")}
        primaryHref="/fees"
        primaryLabel={t("page.case.secondary")}
      />
      <CaseReviewForm />
    </>
  );
}
