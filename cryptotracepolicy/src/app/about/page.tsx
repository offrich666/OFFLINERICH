import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { Offices } from "@/components/Offices";

export const metadata: Metadata = {
  title: "About",
  description:
    "CryptoTracepolicy offices in the United Kingdom and California, working across 12 countries on crypto and bank recovery.",
};

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About CTP"
        title="Founded for serious recovery work across crypto and banking rails."
        description="CryptoTracepolicy operates from the United Kingdom with a California branch, coordinating claims across exchanges, banks, and authorities."
        secondaryHref="/case-review"
        secondaryLabel="Request a case review"
      />
      <Offices />
    </>
  );
}
