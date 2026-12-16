"use client";

import { locales } from "@/lib/i18n/dictionaries";
import { useLocale } from "@/lib/i18n/LocaleProvider";

type LanguageSwitcherProps = {
  className?: string;
};

export function LanguageSwitcher({ className = "" }: LanguageSwitcherProps) {
  const { locale, setLocale, t } = useLocale();

  return (
    <div
      className={`inline-flex items-center border border-line bg-white/70 ${className}`}
      role="group"
      aria-label={t("nav.lang")}
    >
      {locales.map((item) => {
        const active = locale === item.code;
        return (
          <button
            key={item.code}
            type="button"
            className={`px-2.5 py-1.5 font-mono text-[0.68rem] uppercase tracking-[0.12em] transition-colors ${
              active
                ? "bg-accent text-ink-deep"
                : "text-mist hover:bg-accent/10 hover:text-ink"
            }`}
            aria-pressed={active}
            title={item.label}
            onClick={() => setLocale(item.code)}
          >
            {item.native}
          </button>
        );
      })}
    </div>
  );
}
