const steps = [
  {
    n: "01",
    title: "Confidential case review",
    body: "You tell us what happened. A case officer reviews your account, transaction records, and correspondence, and tells you plainly whether there is a realistic route to recovery.",
  },
  {
    n: "02",
    title: "Tracing and evidence",
    body: "We follow the flow of funds across wallets, exchanges, and payment processors, and assemble a structured evidence file that banks, exchanges, and authorities can act on.",
  },
  {
    n: "03",
    title: "Claims and representation",
    body: "Acting as your intermediary, we file disputes and refund claims, engage the exchanges and payment providers involved, and coordinate with legal partners and law enforcement where required.",
  },
  {
    n: "04",
    title: "Resolution and settlement",
    body: "Recovered funds are returned to an account in your own name. Our success fee, agreed in writing at the start, is only due once you have received funds.",
  },
];

export function Process() {
  return (
    <section className="section">
      <div className="section-inner">
        <ol className="grid gap-8 md:grid-cols-2">
          {steps.map((step) => (
            <li key={step.n} className="border-t border-line pt-6">
              <p className="font-mono text-sm text-accent">{step.n}</p>
              <h2 className="mt-3 text-xl font-semibold text-ink">{step.title}</h2>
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
