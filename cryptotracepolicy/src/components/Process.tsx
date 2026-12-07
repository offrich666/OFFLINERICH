const steps = [
  {
    n: "01",
    title: "Confidential case review",
    body: "Share what happened. A case officer reviews statements, wallets, chats, and payment rails, then tells you plainly whether recovery is realistic.",
  },
  {
    n: "02",
    title: "Tracing and IP evidence",
    body: "We map fund flows across wallets, exchanges, and processors, and enrich the file with IP intelligence from platforms, emails, and login trails.",
  },
  {
    n: "03",
    title: "Claims and representation",
    body: "Acting as your intermediary, we pursue disputes, exchange freezes, and refund claims, coordinating with banks, legal partners, and authorities when required.",
  },
  {
    n: "04",
    title: "Resolution and settlement",
    body: "Recovered funds return to an account in your name. Our success fee, agreed in writing at intake, is only due after you receive funds.",
  },
];

export function Process() {
  return (
    <section id="process" className="section">
      <div className="section-inner">
        <p className="eyebrow">Process</p>
        <h2 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight text-ink md:text-4xl">
          A structured path from loss to recovery.
        </h2>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-mist md:text-lg">
          Recovering funds from crypto fraud is technical work. CryptoTracepolicy
          runs it like a transaction desk: methodical evidence, clear records, and
          updates at every stage.
        </p>

        <ol className="mt-12 grid gap-8 md:grid-cols-2">
          {steps.map((step) => (
            <li key={step.n} className="border-t border-line pt-6">
              <p className="font-mono text-sm text-accent">{step.n}</p>
              <h3 className="mt-3 text-xl font-semibold text-ink">{step.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-mist md:text-base">
                {step.body}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
