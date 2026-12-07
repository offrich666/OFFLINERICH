import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { Fees } from "@/components/Fees";
import { Safeguards } from "@/components/Safeguards";

export const metadata: Metadata = {
  title: "Fees & safeguards",
  description:
    "CryptoTracepolicy success-fee pricing and anti-recovery-scam safeguards. No upfront fees.",
};

export default function FeesPage() {
  return (
    <>
      <PageHero
        eyebrow="Fees & safeguards"
        title="No upfront fees. Success fee only."
        description="Victims of fraud should not pay again to pursue their own money. CTP is paid an agreed percentage of funds actually returned to you."
        secondaryHref="/case-review"
        secondaryLabel="Request a case review"
      />
      <Fees />
      <Safeguards />
    </>
  );
}
