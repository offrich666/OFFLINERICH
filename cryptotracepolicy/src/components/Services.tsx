const services = [
  {
    n: "01",
    title: "Fake investment and trading platforms",
    body: "Fraudulent brokers, crypto trading dashboards, and managed-account schemes that show fictitious profits and block withdrawals.",
  },
  {
    n: "02",
    title: "Card and bank transfer disputes",
    body: "Chargeback and authorised push payment claims for deposits made by card or bank transfer to fraudulent merchants.",
  },
  {
    n: "03",
    title: "Blockchain tracing reports",
    body: "Forensic analysis of on-chain transactions to identify destinations, receiving exchanges, and freeze opportunities.",
  },
  {
    n: "04",
    title: "IP and infrastructure intel",
    body: "Lookup and correlation of suspect IPs, hosting providers, and geolocation signals that strengthen exchange and law-enforcement reports.",
  },
  {
    n: "05",
    title: "Romance and relationship scams",
    body: "Long-con pig-butchering schemes where trust is built over weeks before victims are steered into fake platforms.",
  },
  {
    n: "06",
    title: "Authority and legal liaison",
    body: "Preparing packs for police and regulators, and working with partner firms when civil action or freezing orders are appropriate.",
  },
];

export function Services() {
  return (
    <section id="services" className="section bg-white/40">
      <div className="section-inner">
        <p className="eyebrow">Services</p>
        <h2 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight text-ink md:text-4xl">
          Specialists in investment fraud, crypto scams, and IP-led evidence.
        </h2>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-mist md:text-lg">
          Every case starts with facts: how you paid, where funds moved, and which
          digital trails can still be acted on.
        </p>

        <div className="mt-12 grid gap-x-10 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => (
            <article key={service.n}>
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-accent">
                {service.n}
              </p>
              <h3 className="mt-3 text-lg font-semibold text-ink">{service.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-mist">{service.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
