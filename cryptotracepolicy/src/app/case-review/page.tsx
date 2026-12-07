import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { CaseReviewForm } from "@/components/CaseReviewForm";

export const metadata: Metadata = {
  title: "Request a case review",
  description:
    "Submit a confidential CryptoTracepolicy case review for crypto fraud or bank and card losses. No fee and no obligation.",
};

export default function CaseReviewPage() {
  return (
    <>
      <PageHero
        eyebrow="Case review"
        title="Request a confidential case review."
        description="Tell us whether funds left as crypto, card, bank transfer, or a mix. Include wallets, TX IDs, suspect IPs, and bank statement details. Never send passwords or seed phrases."
        secondaryHref="/ip-intel"
        secondaryLabel="Run IP Intel first"
      />
      <CaseReviewForm />
    </>
  );
}
