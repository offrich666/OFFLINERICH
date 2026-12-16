"use client";

import { useT } from "@/lib/i18n/LocaleProvider";

export function Offices() {
  const t = useT();
  const offices = [
    { title: t("offices.uk.title"), body: t("offices.uk.body") },
    { title: t("offices.us.title"), body: t("offices.us.body") },
    { title: t("offices.se.title"), body: t("offices.se.body") },
    { title: t("offices.active.title"), body: t("offices.active.body") },
  ];

  return (
    <section className="section pt-0">
      <div className="section-inner">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {offices.map((office) => (
            <article key={office.title} className="border-t border-line pt-5">
              <h2 className="text-xl font-semibold text-ink">{office.title}</h2>
              <p className="mt-3 text-sm leading-relaxed text-mist">
                {office.body}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
