type LogoProps = {
  compact?: boolean;
  className?: string;
};

export function Logo({ compact = false, className = "" }: LogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/assets/ctp-mark.svg"
        alt="CryptoTracepolicy mark"
        width={compact ? 28 : 36}
        height={compact ? 28 : 36}
      />
      <span className="leading-none">
        <span className="block font-semibold tracking-tight text-ink">
          CryptoTracepolicy
        </span>
        {!compact ? (
          <span className="mt-1 block font-mono text-[0.68rem] uppercase tracking-[0.14em] text-mist">
            CTP
          </span>
        ) : null}
      </span>
    </span>
  );
}
