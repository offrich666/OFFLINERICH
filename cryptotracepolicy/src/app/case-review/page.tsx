import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { CaseReviewForm } from "@/components/CaseReviewForm";

export const metadata: Metadata = {
  title: "Request a case review",
  description:
    "Submit a confidential CryptoTracepolicy case review. No fee and no obligation.",
};

export default function CaseReviewPage() {
  return (
    <>
      <PageHero
        eyebrow="Case review"
        title="Request a confidential case review."
        description="Tell us what happened. A case officer will review the details and contact you with an honest assessment of your options. There is no charge and no obligation."
        secondaryHref="/fees"
        secondaryLabel="Fees & safeguards"
      />
      <CaseReviewForm />
    </>
  );
}
