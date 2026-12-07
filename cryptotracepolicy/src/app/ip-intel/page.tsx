import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { IpIntel } from "@/components/IpIntel";

export const metadata: Metadata = {
  title: "IP Intel",
  description:
    "CryptoTracepolicy IP intelligence tool: look up suspect IPs, copy reports, and attach findings to your case review.",
};

export default function IpIntelPage() {
  return (
    <>
      <PageHero
        eyebrow="IP Intel"
        title="Check suspect IPs before you send your case."
        description="Run a lookup on scam-site hosts, phishing domains, or chat infrastructure. Copy the dossier or attach it to your confidential case review."
        secondaryHref="/case-review"
        secondaryLabel="Open case review"
      />
      <IpIntel />
    </>
  );
}
