"use client";

import Link from "next/link";
import { Logo } from "@/components/Logo";
import { useT } from "@/lib/i18n/LocaleProvider";

export function Footer() {
  const t = useT();
  const columns = [
    {
      title: t("footer.recovery"),
      links: [
        { href: "/services", label: t("footer.services") },
        { href: "/bank-recovery", label: t("footer.bank") },
        { href: "/process", label: t("footer.process") },
        { href: "/about", label: t("footer.about") },
      ],
    },
    {
      title: t("footer.clients"),
      links: [
        { href: "/case-review", label: t("footer.case") },
        { href: "/fees", label: t("footer.fees") },
        { href: "/faq", label: t("footer.faq") },
        { href: "/client-policy", label: t("footer.policy") },
      ],
    },
  ];

  return (
    <footer className="border-t border-line bg-[#e8ebef]">
      <div className="section-inner grid gap-10 px-5 py-12 md:grid-cols-[1.4fr_1fr_1fr] md:px-6">
        <div className="max-w-md">
          <Logo />
          <p className="mt-4 text-sm leading-relaxed text-mist">{t("footer.blurb")}</p>
        </div>
        {columns.map((column) => (
          <div key={column.title}>
            <p className="font-mono text-[0.65rem] uppercase tracking-[0.14em] text-accent">
              {column.title}
            </p>
            <ul className="mt-4 space-y-3 text-sm text-mist">
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:text-ink">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-line/80">
        <div className="section-inner flex flex-col gap-2 px-5 py-4 text-xs text-mist md:flex-row md:items-center md:justify-between md:px-6">
          <p>{t("footer.rights")}</p>
          <p className="font-mono uppercase tracking-[0.12em]">{t("footer.desk")}</p>
        </div>
      </div>
    </footer>
  );
}
