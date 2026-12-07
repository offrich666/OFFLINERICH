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
              className="rounded-[14px] shadow-[0_16px_40px_rgba(14,21,28,0.18)]"
            />
            <div>
              <p className="text-3xl font-semibold tracking-tight text-ink md:text-4xl">
                CryptoTracepolicy
              </p>
              <p className="mt-1 font-mono text-xs uppercase tracking-[0.18em] text-accent">
                CTP · crypto fraud recovery
              </p>
            </div>
          </div>

          <h1 className="rise rise-delay-1 max-w-3xl text-4xl font-semibold leading-[1.08] tracking-tight text-ink md:text-6xl">
            Trace the path. Recover what was taken.
          </h1>

          <p className="rise rise-delay-2 mt-6 max-w-xl text-lg leading-relaxed text-mist md:text-xl">
            We investigate fake exchanges, investment schemes, and pig-butchering
            frauds with on-chain tracing, IP intelligence, and success-fee
            recovery across banks, exchanges, and authorities.
          </p>

          <div className="rise rise-delay-3 mt-9 flex flex-wrap items-center gap-3">
            <a href="#case-review" className="cta-button">
              Request a case review
            </a>
            <a href="#ip-intel" className="ghost-button">
              Run IP Intel
            </a>
          </div>
        </div>

        <div className="rise rise-delay-4 relative min-h-[280px] overflow-hidden rounded-[1.5rem] border border-line bg-ink text-limestone md:min-h-[360px]">
          <div
            className="absolute inset-0 opacity-90"
            style={{
              background:
                "radial-gradient(circle at 30% 20%, rgba(13,115,119,0.45), transparent 45%), radial-gradient(circle at 80% 70%, rgba(238,241,244,0.12), transparent 40%), linear-gradient(160deg, #0e151c, #16303a 55%, #0e151c)",
            }}
          />
          <div className="scan-bar absolute inset-0" />
          <div className="relative z-10 flex h-full flex-col justify-between p-6 md:p-8">
            <div>
              <p className="font-mono text-[0.72rem] uppercase tracking-[0.16em] text-accent-soft">
                Live recovery stack
              </p>
              <p className="mt-3 max-w-xs text-2xl font-medium leading-snug">
                Wallet trails. Suspect IPs. Exchange freezes.
              </p>
            </div>
            <div className="grid gap-3 font-mono text-xs text-limestone/80 sm:grid-cols-2">
              <div className="border border-white/10 bg-white/5 px-3 py-3">
                <p className="text-limestone/50">Pipeline</p>
                <p className="mt-1 text-sm text-limestone">Intake → Trace → Claim</p>
              </div>
              <div className="border border-white/10 bg-white/5 px-3 py-3">
                <p className="text-limestone/50">Fee model</p>
                <p className="mt-1 text-sm text-limestone">Success fee only</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
