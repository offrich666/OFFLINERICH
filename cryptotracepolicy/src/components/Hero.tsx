import Link from "next/link";

export function Hero() {
  return (
    <section className="relative overflow-hidden px-5 pb-16 pt-14 md:px-6 md:pb-24 md:pt-20">
      <div className="section-inner grid items-end gap-12 lg:grid-cols-[1.15fr_0.85fr]">
        <div>
          <div className="rise mb-8 inline-flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/ctp-mark.svg"
              alt=""
              width={56}
              height={56}
              className="rounded-[14px] shadow-[0_16px_40px_rgba(16,24,32,0.16)]"
            />
            <div>
              <p className="text-3xl font-semibold tracking-tight text-ink md:text-4xl">
                CryptoTracepolicy
              </p>
              <p className="mt-1 font-mono text-xs uppercase tracking-[0.18em] text-accent">
                CTP · fraud recovery
              </p>
            </div>
          </div>

          <h1 className="rise rise-delay-1 max-w-3xl text-4xl font-semibold leading-[1.08] tracking-tight text-ink md:text-6xl">
            Lost funds to a fraudulent platform? We pursue them back.
          </h1>

          <p className="rise rise-delay-2 mt-6 max-w-xl text-lg leading-relaxed text-mist md:text-xl">
            We act for investors deceived by fake crypto exchanges, trading
            brokers, and investment schemes — tracing funds and pursuing refunds
            through banks, exchanges, and authorities.
          </p>

          <div className="rise rise-delay-3 mt-9 flex flex-wrap items-center gap-3">
            <Link href="/case-review" className="cta-button">
              Request a case review
            </Link>
            <Link href="/process" className="ghost-button">
              How recovery works
            </Link>
          </div>

          <p className="rise rise-delay-4 mt-6 text-sm text-mist">
            No upfront fees. You pay only if funds are recovered.
          </p>
        </div>

        <div className="rise rise-delay-4 relative min-h-[300px] overflow-hidden border border-line bg-ink text-limestone md:min-h-[380px]">
          <div
            className="absolute inset-0 opacity-95"
            style={{
              background:
                "radial-gradient(circle at 28% 18%, rgba(201,162,39,0.28), transparent 48%), radial-gradient(circle at 82% 72%, rgba(246,247,249,0.08), transparent 42%), linear-gradient(160deg, #101820, #162030 55%, #101820)",
            }}
          />
          <div className="relative z-10 flex h-full flex-col justify-between p-6 md:p-8">
            <div>
              <p className="font-mono text-[0.72rem] uppercase tracking-[0.16em] text-accent-soft">
                Recovery desk
              </p>
              <p className="mt-3 max-w-sm text-2xl font-medium leading-snug">
                Confidential review. Structured claims. Success-fee only.
              </p>
            </div>
            <ol className="grid gap-3 font-mono text-xs text-limestone/85 sm:grid-cols-2">
              <li className="border border-white/10 bg-white/5 px-3 py-3">
                <p className="text-limestone/50">01 · Intake</p>
                <p className="mt-1 text-sm text-limestone">Confidential review</p>
              </li>
              <li className="border border-white/10 bg-white/5 px-3 py-3">
                <p className="text-limestone/50">02 · Tracing</p>
                <p className="mt-1 text-sm text-limestone">Funds flow mapped</p>
              </li>
              <li className="border border-white/10 bg-white/5 px-3 py-3">
                <p className="text-limestone/50">03 · Claims</p>
                <p className="mt-1 text-sm text-limestone">Disputes filed</p>
              </li>
              <li className="border border-white/10 bg-white/5 px-3 py-3">
                <p className="text-limestone/50">04 · Settlement</p>
                <p className="mt-1 text-sm text-limestone">Funds returned</p>
              </li>
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
