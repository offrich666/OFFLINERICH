"use client";

import { useT } from "@/lib/i18n/LocaleProvider";

export function Metrics() {
  const t = useT();
  const metrics = [
    { value: "12+", label: t("metrics.countries") },
    { value: "3", label: t("metrics.offices") },
    { value: "£0", label: t("metrics.upfront") },
    { value: "0%", label: t("metrics.ifNone") },
  ];

  return (
    <section className="px-5 pb-8 md:px-6">
      <div className="section-inner overflow-hidden border border-line bg-white/55">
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
