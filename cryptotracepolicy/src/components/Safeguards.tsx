const safeguards = [
  {
    title: "We never charge upfront",
    body: "No registration, release, tax, or unlocking fees. If anyone asks for payment before funds are returned, it is not CryptoTracepolicy.",
  },
  {
    title: "We never ask for private keys",
    body: "We will never request your seed phrase, wallet password, or remote access to your device.",
  },
  {
    title: "We never guarantee results",
    body: "Every case is different. Anyone promising a guaranteed full recovery is misleading you.",
  },
  {
    title: "We do not cold-call victims",
    body: "We do not contact people unprompted about their losses. Engagement always starts with you.",
  },
];

export function Safeguards() {
  return (
    <section id="safeguards" className="section bg-ink text-limestone">
      <div className="section-inner">
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-accent-soft">
          Safeguards
        </p>
        <h2 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight md:text-4xl">
          Beware of recovery scams.
        </h2>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-limestone/70 md:text-lg">
          Fraud victims are often targeted a second time by fake recovery
          services. These are the standards we hold ourselves to. Use them to
          judge anyone who offers to get your money back.
        </p>

        <div className="mt-12 grid gap-8 md:grid-cols-2">
          {safeguards.map((item) => (
            <article key={item.title} className="border-t border-white/15 pt-5">
              <h3 className="text-lg font-semibold">{item.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-limestone/70">
                {item.body}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
