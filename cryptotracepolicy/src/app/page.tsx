import Link from "next/link";
import { Hero } from "@/components/Hero";
import { Metrics } from "@/components/Metrics";

const pathways = [
  {
    href: "/services",
    label: "01",
    title: "Crypto recovery",
    body: "Fake exchanges, blocked withdrawals, pig-butchering schemes, and on-chain tracing to regulated venues.",
  },
  {
    href: "/bank-recovery",
    label: "02",
    title: "Bank & card losses",
    body: "Chargebacks, authorised push payment claims, and bank liaison when funds left by card or transfer.",
  },
  {
    href: "/ip-intel",
    label: "03",
    title: "IP intelligence",
    body: "Look up suspect IPs, copy a dossier, and attach infrastructure evidence to your case file.",
  },
  {
    href: "/process",
    label: "04",
    title: "How recovery works",
    body: "A structured path from confidential review to claims, freezes, and settlement.",
  },
];

export default function Home() {
  return (
    <>
      <Hero />
      <Metrics />

      <section className="section">
        <div className="section-inner">
          <p className="eyebrow">Start here</p>
          <h2 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight text-ink md:text-4xl">
            Choose the recovery path that matches your loss.
          </h2>
          <div className="mt-12 grid gap-5 md:grid-cols-2">
            {pathways.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group border border-line bg-white/70 p-6 transition hover:border-accent/40 hover:bg-white"
              >
                <p className="font-mono text-xs uppercase tracking-[0.14em] text-accent">
                  {item.label}
                </p>
                <h3 className="mt-3 text-xl font-semibold text-ink group-hover:text-accent">
                  {item.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-mist">{item.body}</p>
                <p className="mt-5 font-mono text-xs uppercase tracking-[0.12em] text-ink/60">
                  Open page →
                </p>
              </Link>
            ))}
          </div>

          <div className="mt-12 flex flex-wrap gap-3 border-t border-line pt-10">
            <Link href="/case-review" className="cta-button">
              Request a case review
            </Link>
            <Link href="/fees" className="ghost-button">
              Fees &amp; safeguards
            </Link>
            <Link href="/faq" className="ghost-button">
              FAQ
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
