import Link from "next/link";
import { BuyBtcCheckout } from "@/components/BuyBtcCheckout";
import { BTC_BUY_MAX_USD, BTC_BUY_MIN_USD, formatUsdWhole } from "@/lib/gcards";

export const metadata = {
  title: "Buy BTC · WalletChain",
  description:
    "Buy Bitcoin only from $30,000 to $100,000 with G Cards EU. Crossmint delivery, then mix to XMR.",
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
            Bitcoin only. Pay with a G Cards EU card issued to offlinerich. After
            purchase, Crossmint may take up to 3 days to deliver BTC — then we
            mix to XMR.
          </p>
        </div>

        <div className="checkout-panel">
          <BuyBtcCheckout />
        </div>
      </section>
    </main>
  );
}
