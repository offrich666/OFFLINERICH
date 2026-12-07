import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { Faq } from "@/components/Faq";

export const metadata: Metadata = {
  title: "FAQ",
  description:
    "Answers about crypto and bank fraud recovery costs, timelines, documents, IP evidence, and confidentiality.",
};

export default function FaqPage() {
  return (
    <>
      <PageHero
        eyebrow="FAQ"
        title="What clients ask us first."
        description="Straight answers on recovery chances, fees, bank disputes, documents, and how IP evidence helps your file."
        secondaryHref="/case-review"
        secondaryLabel="Request a case review"
      />
      <Faq />
    </>
  );
}
