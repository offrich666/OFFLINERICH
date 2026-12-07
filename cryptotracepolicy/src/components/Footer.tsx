import Link from "next/link";
import { Logo } from "@/components/Logo";

export function Footer() {
  return (
    <footer className="border-t border-line bg-[#e7ecf1]">
      <div className="section-inner flex flex-col gap-8 px-5 py-10 md:flex-row md:items-end md:justify-between md:px-6">
        <div className="max-w-md">
          <Logo />
          <p className="mt-4 text-sm leading-relaxed text-mist">
            CryptoTracepolicy helps victims of crypto fraud recover funds through
            tracing, IP intelligence, exchange liaison, and structured claims.
          </p>
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-3 text-sm text-mist">
          <a href="#ip-intel" className="hover:text-ink">
            IP Intel
          </a>
          <a href="#safeguards" className="hover:text-ink">
            Safeguards
          </a>
          <Link href="/client-policy" className="hover:text-ink">
            Client policy
          </Link>
          <a href="#case-review" className="hover:text-ink">
            Request a case review
          </a>
        </div>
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
