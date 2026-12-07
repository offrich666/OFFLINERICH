import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Client policy",
  description:
    "CryptoTracepolicy client policy covering confidentiality, evidence handling, fees, and engagement standards.",
};

const sections = [
  {
    title: "Who we are",
    body: "CryptoTracepolicy (CTP) provides crypto and bank fraud recovery support, including case review, blockchain tracing, card chargebacks, authorised push payment claims, IP intelligence enrichment, exchange and bank liaison, and structured claims assistance. We are not a law firm unless a specific engagement with a licensed partner firm is confirmed in writing.",
  },
  {
    title: "Confidentiality",
    body: "Case materials are treated as confidential. We share details only with parties needed to pursue a claim, such as banks, payment providers, exchanges, legal partners, or authorities, and only with your agreement or where required by law.",
  },
  {
    title: "Evidence you should provide",
    body: "Useful materials include bank or card statements, merchant descriptors, wallet addresses, transaction IDs, payment references, suspect IP addresses, screenshots, emails, and chat logs. Never send seed phrases, private keys, wallet passwords, or remote-access credentials.",
  },
  {
    title: "Fees",
    body: "The initial case review is free. Active recovery work is typically success-fee based. Any fee percentage is agreed in writing before work begins. If no funds are recovered, you pay nothing under a pure success-fee engagement.",
  },
  {
    title: "No guarantees",
    body: "Recovery is not guaranteed. Outcomes depend on payment method, timing, destination of funds, cooperation from third parties, and jurisdictional factors. Anyone promising a certain full recovery is not following CTP standards.",
  },
  {
    title: "IP Intel tool",
    body: "The public IP Intel tool is provided to help clients gather preliminary infrastructure context. Lookup results may come from third-party data sources and should be verified before formal submission to banks or authorities. Attaching an IP to a case review does not by itself open a paid engagement.",
  },
  {
    title: "Communications",
    body: "Engagement begins when you contact us. CTP does not cold-call victims about alleged losses. Be cautious of impersonators requesting upfront payment or private keys.",
  },
  {
    title: "Data retention",
    body: "Case submissions are accepted through the secure intake API and are not written to downloadable website files. Production deployments should route intake to secured case systems with retention limits aligned to the case lifecycle and legal requirements.",
  },
];

export default function ClientPolicyPage() {
  return (
    <div className="section">
      <div className="section-inner max-w-3xl">
        <p className="eyebrow">Client policy</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-ink md:text-5xl">
          How CryptoTracepolicy works with clients.
        </h1>
        <p className="mt-5 text-lg leading-relaxed text-mist">
          This page summarises the standards that govern case reviews, evidence
          handling, fees, and communications. Request a case review only after
          reading these points.
        </p>

        <div className="mt-12 space-y-10">
          {sections.map((section, index) => (
            <section key={section.title} className="border-t border-line pt-6">
              <p className="font-mono text-xs text-accent">
                {String(index + 1).padStart(2, "0")}
              </p>
              <h2 className="mt-2 text-2xl font-semibold text-ink">
                {section.title}
              </h2>
              <p className="mt-3 text-base leading-relaxed text-mist">
                {section.body}
              </p>
            </section>
          ))}
        </div>

        <div className="mt-12 flex flex-wrap gap-3">
          <Link href="/case-review" className="cta-button">
            Request a case review
          </Link>
          <Link href="/" className="ghost-button">
            Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}
