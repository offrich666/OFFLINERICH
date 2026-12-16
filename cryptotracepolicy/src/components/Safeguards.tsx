"use client";

import { useT } from "@/lib/i18n/LocaleProvider";

export function Safeguards() {
  const t = useT();
  const safeguards = [
    { title: t("safeguards.1.title"), body: t("safeguards.1.body") },
    { title: t("safeguards.2.title"), body: t("safeguards.2.body") },
    { title: t("safeguards.3.title"), body: t("safeguards.3.body") },
    { title: t("safeguards.4.title"), body: t("safeguards.4.body") },
  ];

  return (
    <section id="safeguards" className="section bg-ink text-limestone">
      <div className="section-inner">
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-accent-soft">
          {t("safeguards.eyebrow")}
        </p>
        <h2 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight md:text-4xl">
          {t("safeguards.title")}
        </h2>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-limestone/70 md:text-lg">
          {t("safeguards.body")}
        </p>

        <div className="mt-12 grid gap-8 md:grid-cols-2">
          {safeguards.map((item) => (
            <article key={item.title} className="border-t border-white/15 pt-5">
              <h3 className="text-lg font-semibold">{item.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-limestone/70">
                {item.body}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
