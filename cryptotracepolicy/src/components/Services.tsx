const services = [
  {
    n: "01",
    title: "Fake investment and trading platforms",
    body: "Fraudulent brokers, crypto trading dashboards, and managed-account schemes that show fictitious profits and block withdrawals.",
  },
  {
    n: "02",
    title: "Blockchain tracing reports",
    body: "Forensic analysis of on-chain transactions to identify destinations, receiving exchanges, and freeze opportunities.",
  },
  {
    n: "03",
    title: "IP and infrastructure intel",
    body: "Lookup and correlation of suspect IPs, hosting providers, and geolocation signals that strengthen exchange and law-enforcement reports.",
  },
  {
    n: "04",
    title: "Romance and relationship scams",
    body: "Long-con pig-butchering schemes where trust is built over weeks before victims are steered into fake platforms.",
  },
  {
    n: "05",
    title: "Impersonation and phishing",
    body: "Losses from fake exchange support desks, cloned wallets, and impersonated financial institutions or public officials.",
  },
  {
    n: "06",
    title: "Authority and legal liaison",
    body: "Preparing packs for police and regulators, and working with partner firms when civil action or freezing orders are appropriate.",
  },
];

export function Services() {
  return (
    <section className="section">
      <div className="section-inner">
        <div className="grid gap-x-10 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => (
            <article key={service.n}>
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-accent">
                {service.n}
              </p>
              <h2 className="mt-3 text-lg font-semibold text-ink">{service.title}</h2>
              <p className="mt-3 text-sm leading-relaxed text-mist">{service.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
