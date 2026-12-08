"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { Logo } from "@/components/Logo";
import { useT } from "@/lib/i18n/LocaleProvider";

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const t = useT();

  const links = [
    { href: "/process", label: t("nav.process") },
    { href: "/services", label: t("nav.services") },
    { href: "/bank-recovery", label: t("nav.bank") },
    { href: "/fees", label: t("nav.fees") },
    { href: "/faq", label: t("nav.faq") },
    { href: "/about", label: t("nav.about") },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-limestone/90 backdrop-blur-md">
      <div className="section-inner flex items-center justify-between gap-3 px-5 py-3.5 md:gap-4 md:px-6">
        <Link
          href="/"
          aria-label={t("nav.homeAria")}
          className="min-w-0"
          onClick={() => setOpen(false)}
        >
          <Logo compact />
        </Link>

        <nav className="hidden items-center gap-5 text-sm text-mist xl:flex">
          {links.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`transition-colors hover:text-ink ${active ? "text-ink" : ""}`}
              >
                {link.label}
              </Link>
            );
          })}
          <Link
            href="/client-policy"
            className={`transition-colors hover:text-ink ${pathname === "/client-policy" ? "text-ink" : ""}`}
          >
            {t("nav.policy")}
          </Link>
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <LanguageSwitcher className="hidden sm:inline-flex" />
          <Link href="/case-review" className="cta-button text-sm">
            <span className="sm:hidden">{t("nav.ctaShort")}</span>
            <span className="hidden sm:inline">{t("nav.cta")}</span>
          </Link>
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center border border-line bg-white/70 text-ink xl:hidden"
            aria-expanded={open}
            aria-label={open ? t("nav.close") : t("nav.menu")}
            onClick={() => setOpen((value) => !value)}
          >
            <span className="font-mono text-xs">
              {open ? t("nav.close") : t("nav.menu")}
            </span>
          </button>
        </div>
      </div>

      {open ? (
        <div className="border-t border-line bg-limestone px-5 py-4 xl:hidden">
          <nav className="flex flex-col gap-3 text-sm text-mist">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="py-1 hover:text-ink"
                onClick={() => setOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/client-policy"
              className="py-1 hover:text-ink"
              onClick={() => setOpen(false)}
            >
              {t("nav.policy")}
            </Link>
            <div className="pt-2">
              <LanguageSwitcher />
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
