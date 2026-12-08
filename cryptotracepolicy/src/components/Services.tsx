"use client";

import { useT } from "@/lib/i18n/LocaleProvider";

export function Services() {
  const t = useT();
  const services = [
    { n: "01", title: t("services.1.title"), body: t("services.1.body") },
    { n: "02", title: t("services.2.title"), body: t("services.2.body") },
    { n: "03", title: t("services.3.title"), body: t("services.3.body") },
    { n: "04", title: t("services.4.title"), body: t("services.4.body") },
    { n: "05", title: t("services.5.title"), body: t("services.5.body") },
    { n: "06", title: t("services.6.title"), body: t("services.6.body") },
  ];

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
