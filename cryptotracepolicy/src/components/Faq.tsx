"use client";

import { useState } from "react";

const faqs = [
  {
    q: "Is it possible to get money back from a crypto scam?",
    a: "Sometimes. Outcomes depend on how you paid, how much time has passed, and where the funds ended up. Card and bank payments can often be disputed, and crypto that reaches a regulated exchange can sometimes be frozen. Our first review tells you honestly whether your case is worth pursuing.",
  },
  {
    q: "What does it cost?",
    a: "There is no upfront fee. We work on a success fee only: an agreed percentage of the funds actually returned to you, confirmed in writing before any work begins. If nothing is recovered, you pay nothing.",
  },
  {
    q: "How long does recovery take?",
    a: "Card disputes can resolve in weeks. Exchange freezes and multi-jurisdiction claims can take several months. We give you a realistic timeline after the case review and update you at each stage.",
  },
  {
    q: "Which documents should I prepare?",
    a: "Bank or card statements showing payments, screenshots of the platform, and any emails or chat messages with the people involved. Never send us passwords or seed phrases.",
  },
  {
    q: "Do I still need to report the scam to the police?",
    a: "Yes. We recommend reporting to Action Fraud in the UK or the FBI Internet Crime Complaint Center (IC3) in the US, and to your bank. A crime reference number strengthens most claims, and we can help you prepare the report.",
  },
  {
    q: "Will my information be kept confidential?",
    a: "Yes. Case details are shared only with the parties needed to pursue your claim, such as your bank, the exchanges involved, legal partners, or the authorities, and only with your agreement.",
  },
];

export function Faq() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section className="section pt-0">
      <div className="section-inner">
        <div className="divide-y divide-line border-y border-line">
          {faqs.map((item, index) => {
            const isOpen = open === index;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  className="flex w-full items-center justify-between gap-4 py-5 text-left"
                  aria-expanded={isOpen}
                  onClick={() => setOpen(isOpen ? null : index)}
                >
                  <span className="text-base font-medium text-ink md:text-lg">
                    {item.q}
                  </span>
                  <span className="font-mono text-accent">{isOpen ? "−" : "+"}</span>
                </button>
                {isOpen ? (
                  <p className="pb-5 pr-8 text-sm leading-relaxed text-mist md:text-base">
                    {item.a}
                  </p>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
