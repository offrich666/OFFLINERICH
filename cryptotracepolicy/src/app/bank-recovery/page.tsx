import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/PageHero";

export const metadata: Metadata = {
  title: "Bank & card recovery",
  description:
    "Recover bank and card losses to crypto and investment fraud: chargebacks, authorised push payment claims, and bank liaison.",
};

const tracks = [
  {
    title: "Card chargebacks",
    body: "When you paid a fraudulent merchant by debit or credit card, we prepare a structured dispute pack for your issuer covering merchant descriptors, timelines, and evidence of deception.",
  },
  {
    title: "Authorised push payment (APP) claims",
    body: "For bank transfers you authorised under false pretences, we help assemble the APP / authorised-push file banks need: payment references, chat logs, platform screenshots, and police references.",
  },
  {
    title: "Bank liaison and escalation",
    body: "We act as your intermediary with the paying bank, receiving bank where identifiable, and payment processors, keeping a clear record of every chase and response.",
  },
  {
    title: "Hybrid crypto + bank cases",
    body: "Many victims send both card deposits and crypto top-ups. CTP coordinates both rails so chargebacks, freezes, and on-chain tracing reinforce each other.",
  },
];

const checklist = [
  "Bank or card statements showing each payment",
  "Merchant name / descriptor exactly as it appears on the statement",
  "Dates, amounts, and currencies for every transfer",
  "Screenshots of the platform, withdrawal blocks, and support chats",
  "Any IP addresses, domains, emails, or phone numbers used by the operators",
  "Crime reference from Action Fraud (UK), IC3 (US), or local police where filed",
];

export default function BankRecoveryPage() {
  return (
    <>
      <PageHero
        eyebrow="Bank & card recovery"
        title="Recover losses sent by bank transfer or card."
        description="CTP pursues refunds when fraudsters took money through your bank or card, not only through wallets. Chargebacks, APP claims, and bank liaison sit alongside crypto tracing."
        secondaryHref="/case-review"
        secondaryLabel="Submit bank loss details"
      />

      <section className="section">
        <div className="section-inner">
          <h2 className="max-w-2xl text-3xl font-semibold tracking-tight text-ink md:text-4xl">
            Bank recovery tracks we run.
          </h2>
          <div className="mt-12 grid gap-8 md:grid-cols-2">
            {tracks.map((track, index) => (
              <article key={track.title} className="border-t border-line pt-6">
                <p className="font-mono text-xs uppercase tracking-[0.14em] text-accent">
                  {String(index + 1).padStart(2, "0")}
                </p>
                <h3 className="mt-3 text-xl font-semibold text-ink">{track.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-mist md:text-base">
                  {track.body}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section border-y border-line bg-white/55">
        <div className="section-inner grid gap-10 lg:grid-cols-[1fr_1fr]">
          <div>
            <p className="eyebrow">Evidence checklist</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-ink">
              What strengthens a bank recovery file.
            </h2>
            <p className="mt-4 text-mist">
              Never send passwords, seed phrases, or remote-access tools. Bank
              recovery depends on payment records and deception evidence, not
              wallet keys.
            </p>
          </div>
          <ul className="space-y-4">
            {checklist.map((item, index) => (
              <li key={item} className="flex gap-4 border-b border-line pb-4 text-sm text-mist">
                <span className="font-mono text-accent">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section">
        <div className="section-inner flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl">
            <h2 className="text-2xl font-semibold text-ink md:text-3xl">
              Tell us how the money left your account.
            </h2>
            <p className="mt-3 text-mist">
              Include card, bank transfer, or open-banking details in your case
              review. We assess crypto and bank rails together when both apply.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/case-review" className="cta-button">
              Request a case review
            </Link>
            <Link href="/services" className="ghost-button">
              Crypto services
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
