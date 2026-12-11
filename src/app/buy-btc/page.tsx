import Link from "next/link";
import { BuyBtcCheckout } from "@/components/BuyBtcCheckout";
import { BTC_BUY_MAX_USD, BTC_BUY_MIN_USD, formatUsdWhole } from "@/lib/gcards";

export const metadata = {
  title: "Buy BTC · WalletChain",
  description: "Sign in and buy Bitcoin $30,000–$100,000 with your cards.",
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
          <p>Sign in, choose a card, and pay.</p>
        </div>

        <div className="checkout-panel">
          <BuyBtcCheckout />
        </div>
      </section>
    </main>
  );
}
