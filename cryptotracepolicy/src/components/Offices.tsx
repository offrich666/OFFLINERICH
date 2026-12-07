export function Offices() {
  return (
    <section id="offices" className="section">
      <div className="section-inner">
        <p className="eyebrow">Offices</p>
        <h2 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight text-ink md:text-4xl">
          Founded for cross-border recovery. Active where the money moves.
        </h2>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-mist md:text-lg">
          CryptoTracepolicy coordinates case strategy from the United Kingdom and
          California, working with exchanges, banks, and agencies across 12
          countries.
        </p>

        <div className="mt-12 grid gap-8 md:grid-cols-3">
          <article className="border-t border-line pt-5 md:col-span-1">
            <h3 className="text-xl font-semibold text-ink">United Kingdom</h3>
            <p className="mt-3 text-sm leading-relaxed text-mist">
              Case strategy, compliance, and client relations for the UK and
              Europe.
            </p>
          </article>
          <article className="border-t border-line pt-5 md:col-span-1">
            <h3 className="text-xl font-semibold text-ink">California, United States</h3>
            <p className="mt-3 text-sm leading-relaxed text-mist">
              Client support across North America and liaison with US exchanges
              and agencies.
            </p>
          </article>
          <article className="border-t border-line pt-5 md:col-span-1">
            <h3 className="text-xl font-semibold text-ink">12 countries active</h3>
            <p className="mt-3 text-sm leading-relaxed text-mist">
              Including the United Kingdom and United States, plus 10 further
              jurisdictions worldwide.
            </p>
          </article>
        </div>
      </div>
    </section>
  );
}
