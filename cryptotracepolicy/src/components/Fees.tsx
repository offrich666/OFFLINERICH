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
    <section className="section pt-0">
      <div className="section-inner">
        <div className="overflow-hidden border border-line bg-white/60">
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
