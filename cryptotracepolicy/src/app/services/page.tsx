import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/PageHero";
import { Services } from "@/components/Services";

export const metadata: Metadata = {
  title: "Services",
  description:
    "CryptoTracepolicy services: fake platforms, bank disputes, blockchain tracing, romance scams, phishing, and authority liaison.",
};

export default function ServicesPage() {
  return (
    <>
      <PageHero
        eyebrow="Services"
        title="Specialists in investment fraud and crypto scams."
        description="We pursue funds lost to fake exchanges, trading brokers, and investment schemes through tracing, exchange freezes, bank disputes, and structured claims."
        secondaryHref="/bank-recovery"
        secondaryLabel="Bank & card losses"
      />
      <Services />
      <section className="section border-t border-line bg-white/50">
        <div className="section-inner flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <p className="max-w-xl text-mist">
            Paid by card or bank transfer into a scam? CTP also runs bank dispute
            and chargeback pathways.
          </p>
          <Link href="/bank-recovery" className="cta-button">
            View bank recovery
          </Link>
        </div>
      </section>
    </>
  );
}
