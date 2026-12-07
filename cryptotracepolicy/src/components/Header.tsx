import Link from "next/link";
import { Logo } from "@/components/Logo";

const links = [
  { href: "#process", label: "Process" },
  { href: "#services", label: "Services" },
  { href: "#ip-intel", label: "IP Intel" },
  { href: "#fees", label: "Fees" },
  { href: "#faq", label: "FAQ" },
];

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-limestone/85 backdrop-blur-md">
      <div className="section-inner flex items-center justify-between gap-4 px-5 py-3.5 md:px-6">
        <Link href="/" aria-label="CryptoTracepolicy home">
          <Logo compact />
        </Link>
        <nav className="hidden items-center gap-6 text-sm text-mist lg:flex">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="transition-colors hover:text-ink"
            >
              {link.label}
            </a>
          ))}
          <Link href="/client-policy" className="transition-colors hover:text-ink">
            Client policy
          </Link>
        </nav>
        <a href="#case-review" className="cta-button text-sm">
          Request a case review
        </a>
      </div>
    </header>
  );
}
