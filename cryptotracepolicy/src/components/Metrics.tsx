const metrics = [
  { value: "12+", label: "Countries of operation" },
  { value: "2", label: "Core offices: UK & California" },
  { value: "£0", label: "Upfront fees, ever" },
  { value: "0%", label: "Fee if nothing is recovered" },
];

export function Metrics() {
  return (
    <section className="px-5 pb-8 md:px-6">
      <div className="section-inner overflow-hidden rounded-[1.4rem] border border-line bg-white/55">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4">
          {metrics.map((metric, index) => (
            <div
              key={metric.label}
              className={`px-6 py-7 ${
                index < metrics.length - 1
                  ? "border-b border-line sm:border-b-0 sm:[&:nth-child(odd)]:border-r lg:border-r"
                  : ""
              }`}
            >
              <p className="font-mono text-3xl font-medium tracking-tight text-ink">
                {metric.value}
              </p>
              <p className="mt-2 text-sm text-mist">{metric.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
