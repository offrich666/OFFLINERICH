import Link from "next/link";
import { BuyBtcCheckout } from "@/components/BuyBtcCheckout";
import { BTC_BUY_MAX_USD, BTC_BUY_MIN_USD, formatUsdWhole } from "@/lib/gcards";

export const metadata = {
  title: "Buy BTC · WalletChain",
  description:
    "Sign in to buy Bitcoin $30,000–$100,000 with G Cards EU. Confirm 3-D Secure, then pending Crossmint until admin approval.",
};

export default function BuyBtcPage() {
  return (
    <main className="page checkout-page btc-buy-page">
      <header className="topbar">
        <Link href="/" className="brand-mark">
          OFFLINERICH
        </Link>
        <span className="ghost-link">
          BTC only · {formatUsdWhole(BTC_BUY_MIN_USD)} –{" "}
          {formatUsdWhole(BTC_BUY_MAX_USD)}
        </span>
      </header>

      <section className="checkout-layout checkout-layout-simple">
        <div className="checkout-copy checkout-copy-simple">
          <p className="eyebrow">WalletChain</p>
          <h1>Buy BTC</h1>
          <p>
            Sign in as offlinerich, pay with a G Cards EU card, and track
            purchases in transaction history.
          </p>
        </div>

        <div className="checkout-panel">
          <BuyBtcCheckout />
        </div>
      </section>
    </main>
  );
}
