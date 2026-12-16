"use client";

import { useT } from "@/lib/i18n/LocaleProvider";

export function Fees() {
  const t = useT();
  const rows = [
    { item: t("fees.review"), value: t("fees.reviewValue") },
    { item: t("fees.tracing"), value: t("fees.tracingValue") },
    { item: t("fees.claims"), value: t("fees.claimsValue") },
    { item: t("fees.recovered"), value: t("fees.recoveredValue") },
    { item: t("fees.none"), value: t("fees.noneValue") },
  ];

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
