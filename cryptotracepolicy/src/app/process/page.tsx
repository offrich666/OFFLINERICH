import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { Process } from "@/components/Process";

export const metadata: Metadata = {
  title: "How recovery works",
  description:
    "CryptoTracepolicy process: confidential review, tracing and IP evidence, claims, and settlement for crypto and bank losses.",
};

export default function ProcessPage() {
  return (
    <>
      <PageHero
        eyebrow="Process"
        title="A structured path from loss to recovery."
        description="Whether funds left as crypto, card, or bank transfer, CTP runs a clear desk process with evidence at every stage."
        secondaryHref="/case-review"
        secondaryLabel="Start a case review"
      />
      <Process />
    </>
  );
}
