export function Offices() {
  return (
    <section className="section pt-0">
      <div className="section-inner">
        <div className="grid gap-8 md:grid-cols-3">
          <article className="border-t border-line pt-5">
            <h2 className="text-xl font-semibold text-ink">United Kingdom</h2>
            <p className="mt-3 text-sm leading-relaxed text-mist">
              Case strategy, compliance, and client relations for the UK and
              Europe across crypto and bank recovery files.
            </p>
          </article>
          <article className="border-t border-line pt-5">
            <h2 className="text-xl font-semibold text-ink">California, United States</h2>
            <p className="mt-3 text-sm leading-relaxed text-mist">
              Client support across North America and liaison with US exchanges,
              card networks, and agencies.
            </p>
          </article>
          <article className="border-t border-line pt-5">
            <h2 className="text-xl font-semibold text-ink">12 countries active</h2>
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
