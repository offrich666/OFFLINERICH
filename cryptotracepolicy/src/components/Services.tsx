const services = [
  {
    n: "01",
    title: "Fake investment and trading platforms",
    body: "Fraudulent brokers, crypto trading dashboards, and managed-account schemes that show fictitious profits and block withdrawals.",
  },
  {
    n: "02",
    title: "Card and bank transfer disputes",
    body: "Chargeback and authorised push payment claims for deposits made by card or bank transfer to fraudulent merchants and intermediaries.",
  },
  {
    n: "03",
    title: "Blockchain tracing reports",
    body: "Forensic analysis of on-chain transactions to identify where funds went, which exchanges received them, and whether they can be frozen.",
  },
  {
    n: "04",
    title: "Romance and relationship scams",
    body: "Long-con pig-butchering schemes in which a contact builds trust over weeks before steering the victim into a fake platform.",
  },
  {
    n: "05",
    title: "Impersonation and phishing",
    body: "Losses from fake exchange support desks, cloned wallets, and impersonated financial institutions or public officials.",
  },
  {
    n: "06",
    title: "Authority and legal liaison",
    body: "Preparing reports for police and regulators, and working with partner law firms when civil action or asset freezing orders are appropriate.",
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
