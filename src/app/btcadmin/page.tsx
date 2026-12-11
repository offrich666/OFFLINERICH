import Link from "next/link";
import { BtcAdminPanel } from "@/components/BtcAdminPanel";

export const metadata = {
  title: "BTC Admin · WalletChain",
  description: "Approve offlinerich Buy BTC purchases after 3-D Secure.",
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
            Backup approvals. Buyers confirm 3-D Secure on the G Cards desk;
            WalletChain then shows Completed or Failed.
          </p>
        </div>
        <div className="checkout-panel">
          <BtcAdminPanel />
        </div>
      </section>
    </main>
  );
}
