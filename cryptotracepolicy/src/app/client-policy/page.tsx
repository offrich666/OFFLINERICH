"use client";

import Link from "next/link";
import { useT } from "@/lib/i18n/LocaleProvider";

export default function ClientPolicyPage() {
  const t = useT();
  const sections = [
    { title: t("page.policy.1.title"), body: t("page.policy.1.body") },
    { title: t("page.policy.2.title"), body: t("page.policy.2.body") },
    { title: t("page.policy.3.title"), body: t("page.policy.3.body") },
    { title: t("page.policy.4.title"), body: t("page.policy.4.body") },
    { title: t("page.policy.5.title"), body: t("page.policy.5.body") },
    { title: t("page.policy.6.title"), body: t("page.policy.6.body") },
    { title: t("page.policy.7.title"), body: t("page.policy.7.body") },
  ];

  return (
    <div className="section">
      <div className="section-inner max-w-3xl">
        <p className="eyebrow">{t("page.policy.eyebrow")}</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-ink md:text-5xl">
          {t("page.policy.title")}
        </h1>
        <p className="mt-5 text-lg leading-relaxed text-mist">
          {t("page.policy.intro")}
        </p>

        <div className="mt-12 space-y-10">
          {sections.map((section, index) => (
            <section key={section.title} className="border-t border-line pt-6">
              <p className="font-mono text-xs text-accent">
                {String(index + 1).padStart(2, "0")}
              </p>
              <h2 className="mt-2 text-2xl font-semibold text-ink">
                {section.title}
              </h2>
              <p className="mt-3 text-base leading-relaxed text-mist">
                {section.body}
              </p>
            </section>
          ))}
        </div>

        <div className="mt-12 flex flex-wrap gap-3">
          <Link href="/case-review" className="cta-button">
            {t("nav.cta")}
          </Link>
          <Link href="/" className="ghost-button">
            {t("page.policy.home")}
          </Link>
        </div>
      </div>
    </div>
  );
}
