import Link from "next/link";
import { BtcAdminPanel } from "@/components/BtcAdminPanel";

export const metadata = {
  title: "BTC Admin · WalletChain",
  description: "Approve offlinerich Buy BTC purchases pending Crossmint confirmation.",
};

export default function BtcAdminPage() {
  return (
    <main className="page checkout-page btc-buy-page">
      <header className="topbar">
        <Link href="/" className="brand-mark">
          OFFLINERICH
        </Link>
        <span className="ghost-link">BTC admin approvals</span>
      </header>

      <section className="checkout-layout checkout-layout-simple">
        <div className="checkout-copy checkout-copy-simple">
          <p className="eyebrow">Admin</p>
          <h1>BTC approvals</h1>
          <p>
            Approve or reject offlinerich purchases. Until approval, users only
            see pending confirmation from Crossmint.
          </p>
        </div>
        <div className="checkout-panel">
          <BtcAdminPanel />
        </div>
      </section>
    </main>
  );
}
