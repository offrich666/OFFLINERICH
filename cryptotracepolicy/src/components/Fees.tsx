const rows = [
  { item: "Case review", value: "Free" },
  { item: "Tracing & evidence file", value: "No upfront charge" },
  { item: "IP Intel enrichment", value: "Included in active cases" },
  { item: "Claims & representation", value: "No upfront charge" },
  { item: "If funds are recovered", value: "Agreed success fee" },
  { item: "If nothing is recovered", value: "Nothing to pay" },
];

export function Fees() {
  return (
    <section id="fees" className="section">
      <div className="section-inner grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-end">
        <div>
          <p className="eyebrow">Fees</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-ink md:text-4xl">
            No upfront fees. Success fee only.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-mist md:text-lg">
            Victims of fraud should not have to pay again to pursue their own
            money. CryptoTracepolicy is paid an agreed percentage of funds
            actually returned to you, and nothing if the case does not succeed.
          </p>
          <a href="#case-review" className="cta-button mt-8">
            Request a case review
          </a>
        </div>

        <div className="overflow-hidden rounded-[1.25rem] border border-line bg-white/60">
          <ul>
            {rows.map((row, index) => (
              <li
                key={row.item}
                className={`flex items-center justify-between gap-4 px-5 py-4 text-sm md:px-6 md:text-base ${
                  index < rows.length - 1 ? "border-b border-line" : ""
                }`}
              >
                <span className="text-mist">{row.item}</span>
                <span className="font-medium text-ink">{row.value}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
