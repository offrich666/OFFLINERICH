import Link from "next/link";
import { Logo } from "@/components/Logo";

const columns = [
  {
    title: "Recovery",
    links: [
      { href: "/services", label: "Crypto recovery" },
      { href: "/bank-recovery", label: "Bank & card losses" },
      { href: "/ip-intel", label: "IP Intel" },
      { href: "/process", label: "How it works" },
    ],
  },
  {
    title: "Clients",
    links: [
      { href: "/case-review", label: "Request a case review" },
      { href: "/fees", label: "Fees & safeguards" },
      { href: "/faq", label: "FAQ" },
      { href: "/client-policy", label: "Client policy" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-line bg-[#e7ecf1]">
      <div className="section-inner grid gap-10 px-5 py-12 md:grid-cols-[1.4fr_1fr_1fr] md:px-6">
        <div className="max-w-md">
          <Logo />
          <p className="mt-4 text-sm leading-relaxed text-mist">
            CryptoTracepolicy recovers crypto and bank losses from fraud through
            tracing, chargebacks, IP intelligence, and structured claims. Success
            fee only.
          </p>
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
          <p>© 2026 CryptoTracepolicy. All rights reserved.</p>
          <p className="font-mono uppercase tracking-[0.12em]">CTP recovery desk</p>
        </div>
      </div>
    </footer>
  );
}
