"use client";

import { useT } from "@/lib/i18n/LocaleProvider";

export function Process() {
  const t = useT();
  const steps = [
    { n: "01", title: t("process.1.title"), body: t("process.1.body") },
    { n: "02", title: t("process.2.title"), body: t("process.2.body") },
    { n: "03", title: t("process.3.title"), body: t("process.3.body") },
    { n: "04", title: t("process.4.title"), body: t("process.4.body") },
  ];

  return (
    <section className="section">
      <div className="section-inner">
        <ol className="grid gap-8 md:grid-cols-2">
          {steps.map((step) => (
            <li key={step.n} className="border-t border-line pt-6">
              <p className="font-mono text-sm text-accent">{step.n}</p>
              <h2 className="mt-3 text-xl font-semibold text-ink">{step.title}</h2>
              <p className="mt-3 text-sm leading-relaxed text-mist md:text-base">
                {step.body}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
