import Link from "next/link";
import { Hero } from "@/components/Hero";
import { Metrics } from "@/components/Metrics";
import { Process } from "@/components/Process";
import { Services } from "@/components/Services";
import { Fees } from "@/components/Fees";
import { Safeguards } from "@/components/Safeguards";
import { Offices } from "@/components/Offices";
import { Faq } from "@/components/Faq";

export default function Home() {
  return (
    <>
      <Hero />
      <Metrics />

      <section className="section pb-0">
        <div className="section-inner">
          <p className="eyebrow">Process</p>
          <h2 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight text-ink md:text-4xl">
            A structured path from loss to recovery.
          </h2>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-mist md:text-lg">
            Recovering funds from fraud is slow, technical work. We handle it
            methodically, with a clear record at every stage, and with you
            informed throughout.
          </p>
        </div>
      </section>
      <Process />

      <section className="section pb-0">
        <div className="section-inner">
          <p className="eyebrow">Services</p>
          <h2 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight text-ink md:text-4xl">
            Specialists in investment fraud and crypto scams.
          </h2>
        </div>
      </section>
      <Services />

      <section className="section pb-0">
        <div className="section-inner">
          <p className="eyebrow">Fees</p>
          <h2 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight text-ink md:text-4xl">
            No upfront fees. Success fee only.
          </h2>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-mist md:text-lg">
            Victims of fraud should not have to pay again to pursue their own
            money. We are paid an agreed percentage of funds actually returned
            to you.
          </p>
        </div>
      </section>
      <Fees />

      <Safeguards />

      <section className="section pb-0">
        <div className="section-inner">
          <p className="eyebrow">Offices</p>
          <h2 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight text-ink md:text-4xl">
            Founded in the United Kingdom. Working across 12 countries.
          </h2>
        </div>
      </section>
      <Offices />

      <section className="section pb-0">
        <div className="section-inner">
          <p className="eyebrow">FAQ</p>
          <h2 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight text-ink md:text-4xl">
            What clients ask us first.
          </h2>
        </div>
      </section>
      <Faq />

      <section className="section">
        <div className="section-inner flex flex-col gap-6 border-t border-line pt-12 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl">
            <h2 className="text-2xl font-semibold tracking-tight text-ink md:text-3xl">
              Request a confidential case review.
            </h2>
            <p className="mt-3 text-mist">
              Tell us what happened. A case officer will review the details and
              contact you with an honest assessment. No charge and no obligation.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/case-review" className="cta-button">
              Request a case review
            </Link>
            <Link href="/fees" className="ghost-button">
              Fees &amp; safeguards
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
