export type Locale = "en" | "sv";

export const locales: { code: Locale; label: string; native: string }[] = [
  { code: "en", label: "English", native: "EN" },
  { code: "sv", label: "Svenska", native: "SV" },
];

const en = {
  "nav.process": "Process",
  "nav.services": "Services",
  "nav.bank": "Bank recovery",
  "nav.fees": "Fees",
  "nav.faq": "FAQ",
  "nav.about": "About",
  "nav.policy": "Client policy",
  "nav.cta": "Request a case review",
  "nav.ctaShort": "Case review",
  "nav.menu": "MENU",
  "nav.close": "CLOSE",
  "nav.homeAria": "CryptoTracepolicy home",
  "nav.lang": "Language",

  "hero.tag": "CTP · fraud recovery",
  "hero.title": "Lost funds to a fraudulent platform? We pursue them back.",
  "hero.body":
    "We act for investors deceived by fake crypto exchanges, trading brokers, and investment schemes — tracing funds and pursuing refunds through banks, exchanges, and authorities.",
  "hero.ctaPrimary": "Request a case review",
  "hero.ctaSecondary": "How recovery works",
  "hero.noFees": "No upfront fees. You pay only if funds are recovered.",
  "hero.desk": "Recovery desk",
  "hero.deskLine": "Confidential review. Structured claims. Success-fee only.",
  "hero.step1k": "01 · Intake",
  "hero.step1v": "Confidential review",
  "hero.step2k": "02 · Tracing",
  "hero.step2v": "Funds flow mapped",
  "hero.step3k": "03 · Claims",
  "hero.step3v": "Disputes filed",
  "hero.step4k": "04 · Settlement",
  "hero.step4v": "Funds returned",

  "metrics.countries": "Countries of operation",
  "metrics.offices": "Core offices: UK, California & Sweden",
  "metrics.upfront": "Upfront fees, ever",
  "metrics.ifNone": "Fee if nothing is recovered",

  "home.processEyebrow": "Process",
  "home.processTitle": "A structured path from loss to recovery.",
  "home.processBody":
    "Recovering funds from fraud is slow, technical work. We handle it methodically, with a clear record at every stage, and with you informed throughout.",
  "home.servicesEyebrow": "Services",
  "home.servicesTitle": "Specialists in investment fraud and crypto scams.",
  "home.feesEyebrow": "Fees",
  "home.feesTitle": "No upfront fees. Success fee only.",
  "home.feesBody":
    "Victims of fraud should not have to pay again to pursue their own money. We are paid an agreed percentage of funds actually returned to you.",
  "home.officesEyebrow": "Offices",
  "home.officesTitle":
    "Founded in the United Kingdom. Working across 12 countries, including Sweden.",
  "home.faqEyebrow": "FAQ",
  "home.faqTitle": "What clients ask us first.",
  "home.ctaTitle": "Request a confidential case review.",
  "home.ctaBody":
    "Tell us what happened. A case officer will review the details and contact you with an honest assessment. No charge and no obligation.",
  "home.ctaFees": "Fees & safeguards",

  "process.1.title": "Confidential case review",
  "process.1.body":
    "You tell us what happened. A case officer reviews your account, transaction records, and correspondence, and tells you plainly whether there is a realistic route to recovery.",
  "process.2.title": "Tracing and evidence",
  "process.2.body":
    "We follow the flow of funds across wallets, exchanges, and payment processors, and assemble a structured evidence file that banks, exchanges, and authorities can act on.",
  "process.3.title": "Claims and representation",
  "process.3.body":
    "Acting as your intermediary, we file disputes and refund claims, engage the exchanges and payment providers involved, and coordinate with legal partners and law enforcement where required.",
  "process.4.title": "Resolution and settlement",
  "process.4.body":
    "Recovered funds are returned to an account in your own name. Our success fee, agreed in writing at the start, is only due once you have received funds.",

  "services.1.title": "Fake investment and trading platforms",
  "services.1.body":
    "Fraudulent brokers, crypto trading dashboards, and managed-account schemes that show fictitious profits and block withdrawals.",
  "services.2.title": "Card and bank transfer disputes",
  "services.2.body":
    "Chargeback and authorised push payment claims for deposits made by card or bank transfer to fraudulent merchants and intermediaries.",
  "services.3.title": "Blockchain tracing reports",
  "services.3.body":
    "Forensic analysis of on-chain transactions to identify where funds went, which exchanges received them, and whether they can be frozen.",
  "services.4.title": "Romance and relationship scams",
  "services.4.body":
    "Long-con pig-butchering schemes in which a contact builds trust over weeks before steering the victim into a fake platform.",
  "services.5.title": "Impersonation and phishing",
  "services.5.body":
    "Losses from fake exchange support desks, cloned wallets, and impersonated financial institutions or public officials.",
  "services.6.title": "Authority and legal liaison",
  "services.6.body":
    "Preparing reports for police and regulators, and working with partner law firms when civil action or asset freezing orders are appropriate.",

  "fees.review": "Case review",
  "fees.reviewValue": "Free",
  "fees.tracing": "Tracing & evidence file",
  "fees.tracingValue": "No upfront charge",
  "fees.claims": "Claims & representation",
  "fees.claimsValue": "No upfront charge",
  "fees.recovered": "If funds are recovered",
  "fees.recoveredValue": "Agreed success fee",
  "fees.none": "If nothing is recovered",
  "fees.noneValue": "Nothing to pay",

  "safeguards.eyebrow": "Safeguards",
  "safeguards.title": "Beware of recovery scams.",
  "safeguards.body":
    "Fraud victims are often targeted a second time by fake recovery services. These are the standards we hold ourselves to. Use them to judge anyone who offers to get your money back.",
  "safeguards.1.title": "We never charge upfront",
  "safeguards.1.body":
    "No registration, release, tax, or unlocking fees. If anyone asks for payment before funds are returned, it is not CryptoTracepolicy.",
  "safeguards.2.title": "We never ask for private keys",
  "safeguards.2.body":
    "We will never request your seed phrase, wallet password, or remote access to your device.",
  "safeguards.3.title": "We never guarantee results",
  "safeguards.3.body":
    "Every case is different. Anyone promising a guaranteed full recovery is misleading you.",
  "safeguards.4.title": "We do not cold-call victims",
  "safeguards.4.body":
    "We do not contact people unprompted about their losses. Engagement always starts with you.",

  "offices.uk.title": "United Kingdom",
  "offices.uk.body":
    "Case strategy, compliance, and client relations for the UK and Europe.",
  "offices.us.title": "California, United States",
  "offices.us.body":
    "Client support across North America and liaison with US exchanges and agencies.",
  "offices.se.title": "Sweden",
  "offices.se.body":
    "Nordic client support, Swedish-language case intake, and liaison with Nordic banks and authorities.",
  "offices.active.title": "12 countries active",
  "offices.active.body":
    "Including the United Kingdom, United States, and Sweden, plus further jurisdictions worldwide.",

  "faq.1.q": "Is it possible to get money back from a crypto scam?",
  "faq.1.a":
    "Sometimes. Outcomes depend on how you paid, how much time has passed, and where the funds ended up. Card and bank payments can often be disputed, and crypto that reaches a regulated exchange can sometimes be frozen. Our first review tells you honestly whether your case is worth pursuing.",
  "faq.2.q": "What does it cost?",
  "faq.2.a":
    "There is no upfront fee. We work on a success fee only: an agreed percentage of the funds actually returned to you, confirmed in writing before any work begins. If nothing is recovered, you pay nothing.",
  "faq.3.q": "How long does recovery take?",
  "faq.3.a":
    "Card disputes can resolve in weeks. Exchange freezes and multi-jurisdiction claims can take several months. We give you a realistic timeline after the case review and update you at each stage.",
  "faq.4.q": "Which documents should I prepare?",
  "faq.4.a":
    "Bank or card statements showing payments, screenshots of the platform, and any emails or chat messages with the people involved. Never send us passwords or seed phrases.",
  "faq.5.q": "Do I still need to report the scam to the police?",
  "faq.5.a":
    "Yes. We recommend reporting to Action Fraud in the UK, Polisen in Sweden, or the FBI Internet Crime Complaint Center (IC3) in the US, and to your bank. A crime reference number strengthens most claims, and we can help you prepare the report.",
  "faq.6.q": "Will my information be kept confidential?",
  "faq.6.a":
    "Yes. Case details are shared only with the parties needed to pursue your claim, such as your bank, the exchanges involved, legal partners, or the authorities, and only with your agreement.",

  "footer.blurb":
    "CryptoTracepolicy recovers losses from investment fraud and crypto scams through tracing, bank disputes, and structured claims. Success fee only.",
  "footer.recovery": "Recovery",
  "footer.clients": "Clients",
  "footer.services": "Services",
  "footer.bank": "Bank & card losses",
  "footer.process": "How it works",
  "footer.about": "About",
  "footer.case": "Request a case review",
  "footer.fees": "Fees & safeguards",
  "footer.faq": "FAQ",
  "footer.policy": "Client policy",
  "footer.rights": "© 2026 CryptoTracepolicy. All rights reserved.",
  "footer.desk": "CTP recovery desk",

  "form.before": "Before you submit",
  "form.tip1":
    "Act quickly. The sooner a case is reported, the better the chance of freezing funds.",
  "form.tip2":
    "Keep statements, payment records, platform screenshots, and messages ready for follow-up.",
  "form.tip3":
    "Stop all further payments to the platform, including any withdrawal fees.",
  "form.tip4":
    "Report the fraud to your bank and to Action Fraud (UK), Polisen (Sweden), or IC3 (US).",
  "form.eyebrow": "Case review request",
  "form.intro":
    "Include how you paid and key dates. Never send passwords, seed phrases, or private keys.",
  "form.name": "Full name",
  "form.email": "Email",
  "form.phone": "Phone (optional)",
  "form.country": "Country of residence",
  "form.lossType": "Type of loss",
  "form.lossTypePlaceholder": "Select the closest match",
  "form.loss.fake": "Fake investment or trading platform",
  "form.loss.card": "Card payment to fraudulent merchant",
  "form.loss.bank": "Bank transfer / APP scam",
  "form.loss.romance": "Romance or pig-butchering scheme",
  "form.loss.phish": "Impersonation or phishing",
  "form.loss.other": "Other",
  "form.amount": "Approximate loss",
  "form.amountPh": "e.g. £12,500 / 125 000 kr",
  "form.payment": "Payment method",
  "form.paymentPlaceholder": "Select how you paid",
  "form.pay.card": "Debit / credit card",
  "form.pay.bank": "Bank transfer",
  "form.pay.crypto": "Crypto",
  "form.pay.mixed": "Mixed",
  "form.pay.other": "Other",
  "form.summary": "What happened",
  "form.summaryPh":
    "Briefly describe the platform, how you were contacted, and what you paid.",
  "form.submit": "Request a case review",
  "form.submitting": "Submitting…",
  "form.success": "Case review received. Reference ID:",
  "form.errorGeneric": "Could not submit case review.",
  "form.errorNetwork": "Network error while submitting your case review.",

  "page.case.eyebrow": "Case review",
  "page.case.title": "Request a confidential case review.",
  "page.case.body":
    "Tell us what happened. A case officer will review the details and contact you with an honest assessment of your options. There is no charge and no obligation.",
  "page.case.secondary": "Fees & safeguards",

  "page.about.eyebrow": "About CTP",
  "page.about.title":
    "Founded for serious recovery work across crypto and banking rails.",
  "page.about.body":
    "CryptoTracepolicy operates from the United Kingdom with branches in California and Sweden, coordinating claims across exchanges, banks, and authorities.",
  "page.about.cta": "Request a case review",

  "page.process.eyebrow": "Process",
  "page.process.title": "A structured path from loss to recovery.",
  "page.process.body":
    "Whether funds left as crypto, card, or bank transfer, CTP runs a clear desk process with evidence at every stage.",
  "page.process.cta": "Start a case review",

  "page.services.eyebrow": "Services",
  "page.services.title": "Specialists in investment fraud and crypto scams.",
  "page.services.body":
    "We pursue funds lost to fake exchanges, trading brokers, and investment schemes through tracing, exchange freezes, bank disputes, and structured claims.",
  "page.services.secondary": "Bank & card losses",
  "page.services.note":
    "Paid by card or bank transfer into a scam? CTP also runs bank dispute and chargeback pathways.",
  "page.services.bankCta": "View bank recovery",

  "page.fees.eyebrow": "Fees & safeguards",
  "page.fees.title": "No upfront fees. Success fee only.",
  "page.fees.body":
    "Victims of fraud should not pay again to pursue their own money. CTP is paid an agreed percentage of funds actually returned to you.",
  "page.fees.cta": "Request a case review",

  "page.faq.eyebrow": "FAQ",
  "page.faq.title": "What clients ask us first.",
  "page.faq.body":
    "Straight answers on recovery chances, fees, timelines, documents, and confidentiality.",
  "page.faq.cta": "Request a case review",

  "page.bank.eyebrow": "Bank & card recovery",
  "page.bank.title": "Recover losses sent by bank transfer or card.",
  "page.bank.body":
    "CTP pursues refunds when fraudsters took money through your bank or card. Chargebacks, APP claims, and bank liaison sit alongside crypto tracing.",
  "page.bank.secondary": "Submit case details",
  "page.bank.tracksTitle": "Bank recovery tracks we run.",
  "page.bank.1.title": "Card chargebacks",
  "page.bank.1.body":
    "When you paid a fraudulent merchant by debit or credit card, we prepare a structured dispute pack for your issuer covering merchant descriptors, timelines, and evidence of deception.",
  "page.bank.2.title": "Authorised push payment (APP) claims",
  "page.bank.2.body":
    "For bank transfers you authorised under false pretences, we help assemble the APP file banks need: payment references, chat logs, platform screenshots, and police references.",
  "page.bank.3.title": "Bank liaison and escalation",
  "page.bank.3.body":
    "We act as your intermediary with the paying bank, receiving bank where identifiable, and payment processors, keeping a clear record of every chase and response.",
  "page.bank.4.title": "Hybrid crypto and bank cases",
  "page.bank.4.body":
    "Many victims send both card deposits and crypto top-ups. CTP coordinates both rails so chargebacks, freezes, and on-chain tracing reinforce each other.",
  "page.bank.checkEyebrow": "Evidence checklist",
  "page.bank.checkTitle": "What strengthens a bank recovery file.",
  "page.bank.checkBody":
    "Never send passwords, seed phrases, or remote-access tools. Bank recovery depends on payment records and deception evidence.",
  "page.bank.c1": "Bank or card statements showing each payment",
  "page.bank.c2":
    "Merchant name / descriptor exactly as it appears on the statement",
  "page.bank.c3": "Dates, amounts, and currencies for every transfer",
  "page.bank.c4":
    "Screenshots of the platform, withdrawal blocks, and support chats",
  "page.bank.c5":
    "Crime reference from Action Fraud (UK), Polisen (Sweden), IC3 (US), or local police where filed",
  "page.bank.ctaTitle": "Tell us how the money left your account.",
  "page.bank.ctaBody":
    "Include card, bank transfer, or open-banking details in your case review. We assess crypto and bank rails together when both apply.",
  "page.bank.ctaServices": "View all services",

  "page.policy.eyebrow": "Client policy",
  "page.policy.title": "How CryptoTracepolicy works with clients.",
  "page.policy.intro":
    "This page summarises the standards that govern case reviews, evidence handling, fees, and communications. Request a case review only after reading these points.",
  "page.policy.1.title": "Who we are",
  "page.policy.1.body":
    "CryptoTracepolicy (CTP) provides fraud recovery support, including case review, blockchain tracing, card chargebacks, authorised push payment claims, exchange and bank liaison, and structured claims assistance. We are not a law firm unless a specific engagement with a licensed partner firm is confirmed in writing.",
  "page.policy.2.title": "Confidentiality",
  "page.policy.2.body":
    "Case materials are treated as confidential. We share details only with parties needed to pursue a claim, such as banks, payment providers, exchanges, legal partners, or authorities, and only with your agreement or where required by law.",
  "page.policy.3.title": "Evidence you should provide",
  "page.policy.3.body":
    "Useful materials include bank or card statements, payment references, screenshots, emails, and chat logs. Never send seed phrases, private keys, wallet passwords, or remote-access credentials.",
  "page.policy.4.title": "Fees",
  "page.policy.4.body":
    "The initial case review is free. Active recovery work is typically success-fee based. Any fee percentage is agreed in writing before work begins. If no funds are recovered, you pay nothing under a pure success-fee engagement.",
  "page.policy.5.title": "No guarantees",
  "page.policy.5.body":
    "Recovery is not guaranteed. Outcomes depend on payment method, timing, destination of funds, cooperation from third parties, and jurisdictional factors. Anyone promising a certain full recovery is not following CTP standards.",
  "page.policy.6.title": "Communications",
  "page.policy.6.body":
    "Engagement begins when you contact us. CTP does not cold-call victims about alleged losses. Be cautious of impersonators requesting upfront payment or private keys.",
  "page.policy.7.title": "Data retention",
  "page.policy.7.body":
    "Case submissions are accepted through the secure intake API and are not written to downloadable website files. Production deployments should route intake to secured case systems with retention limits aligned to the case lifecycle and legal requirements.",
  "page.policy.home": "Back to home",
} as const;

export type MessageKey = keyof typeof en;

const sv: Record<MessageKey, string> = {
  "nav.process": "Process",
  "nav.services": "Tjänster",
  "nav.bank": "Bankåtervinning",
  "nav.fees": "Avgifter",
  "nav.faq": "Vanliga frågor",
  "nav.about": "Om oss",
  "nav.policy": "Kundpolicy",
  "nav.cta": "Begär ärendegranskning",
  "nav.ctaShort": "Ärendegranskning",
  "nav.menu": "MENY",
  "nav.close": "STÄNG",
  "nav.homeAria": "CryptoTracepolicy startsida",
  "nav.lang": "Språk",

  "hero.tag": "CTP · bedrägeriåtervinning",
  "hero.title":
    "Förlorade pengar till en bedräglig plattform? Vi driver dem tillbaka.",
  "hero.body":
    "Vi företräder investerare som vilseletts av falska kryptobörser, handelsmäklare och investeringsscheman — spårar medel och driver återbetalningar via banker, börser och myndigheter.",
  "hero.ctaPrimary": "Begär ärendegranskning",
  "hero.ctaSecondary": "Så fungerar återvinning",
  "hero.noFees":
    "Inga förskottsavgifter. Du betalar bara om medel återvinns.",
  "hero.desk": "Återvinningsdisk",
  "hero.deskLine":
    "Konfidentiell granskning. Strukturerade krav. Endast framgångsavgift.",
  "hero.step1k": "01 · Intag",
  "hero.step1v": "Konfidentiell granskning",
  "hero.step2k": "02 · Spårning",
  "hero.step2v": "Medelflöde kartlagt",
  "hero.step3k": "03 · Krav",
  "hero.step3v": "Tvister inlämnade",
  "hero.step4k": "04 · Avslut",
  "hero.step4v": "Medel återförda",

  "metrics.countries": "Verksamma länder",
  "metrics.offices": "Kontor: Storbritannien, Kalifornien & Sverige",
  "metrics.upfront": "Förskottsavgifter, någonsin",
  "metrics.ifNone": "Avgift om inget återvinns",

  "home.processEyebrow": "Process",
  "home.processTitle": "En strukturerad väg från förlust till återvinning.",
  "home.processBody":
    "Att återvinna medel efter bedrägeri är långsamt, tekniskt arbete. Vi hanterar det metodiskt, med tydlig dokumentation i varje steg, och håller dig informerad hela vägen.",
  "home.servicesEyebrow": "Tjänster",
  "home.servicesTitle":
    "Specialister på investeringsbedrägerier och kryptobedrägerier.",
  "home.feesEyebrow": "Avgifter",
  "home.feesTitle": "Inga förskottsavgifter. Endast framgångsavgift.",
  "home.feesBody":
    "Bedrägerioffer ska inte behöva betala igen för att driva tillbaka sina egna pengar. Vi får en överenskommen procent av medel som faktiskt återförs till dig.",
  "home.officesEyebrow": "Kontor",
  "home.officesTitle":
    "Grundat i Storbritannien. Verksamma i 12 länder, inklusive Sverige.",
  "home.faqEyebrow": "Vanliga frågor",
  "home.faqTitle": "Vad klienter frågar oss först.",
  "home.ctaTitle": "Begär en konfidentiell ärendegranskning.",
  "home.ctaBody":
    "Berätta vad som hänt. En handläggare granskar uppgifterna och kontaktar dig med en ärlig bedömning. Ingen kostnad och ingen förpliktelse.",
  "home.ctaFees": "Avgifter & skyddsregler",

  "process.1.title": "Konfidentiell ärendegranskning",
  "process.1.body":
    "Du berättar vad som hänt. En handläggare granskar ditt konto, transaktionsunderlag och korrespondens, och säger rakt ut om det finns en realistisk väg till återvinning.",
  "process.2.title": "Spårning och bevis",
  "process.2.body":
    "Vi följer medelflödet över plånböcker, börser och betalningsförmedlare, och sammanställer en strukturerad bevisakt som banker, börser och myndigheter kan agera på.",
  "process.3.title": "Krav och representation",
  "process.3.body":
    "Som din mellanhand lämnar vi in tvister och återbetalningskrav, kontaktar berörda börser och betalningsleverantörer, och samordnar med juridiska partners och rättsvårdande myndigheter vid behov.",
  "process.4.title": "Avslut och uppgörelse",
  "process.4.body":
    "Återvunna medel återförs till ett konto i ditt eget namn. Vår framgångsavgift, överenskommen skriftligt från start, förfaller först när du har mottagit medel.",

  "services.1.title": "Falska investerings- och handelsplattformar",
  "services.1.body":
    "Bedrägliga mäklare, kryptohandelsdashboards och förvaltade konton som visar fiktiva vinster och blockerar uttag.",
  "services.2.title": "Kort- och banköverföringstvister",
  "services.2.body":
    "Chargeback- och auktoriserade push-betalningskrav för insatser via kort eller banköverföring till bedrägliga handlare och mellanhänder.",
  "services.3.title": "Blockchain-spårningsrapporter",
  "services.3.body":
    "Forensisk analys av on-chain-transaktioner för att identifiera vart medel gått, vilka börser som mottagit dem, och om de kan frysas.",
  "services.4.title": "Romance- och relationsbedrägerier",
  "services.4.body":
    "Långdragna pig-butchering-scheman där en kontakt bygger förtroende under veckor innan offret styrs in i en falsk plattform.",
  "services.5.title": "Impersonation och phishing",
  "services.5.body":
    "Förluster från falska supportskrivbord, klonade plånböcker och imiterade finansinstitut eller offentliga tjänstemän.",
  "services.6.title": "Myndighets- och juridisk samverkan",
  "services.6.body":
    "Förbereder rapporter till polis och tillsynsmyndigheter, och samarbetar med partnerbyråer när civila åtgärder eller frysningsbeslut är aktuella.",

  "fees.review": "Ärendegranskning",
  "fees.reviewValue": "Gratis",
  "fees.tracing": "Spårning & bevisakt",
  "fees.tracingValue": "Ingen förskottskostnad",
  "fees.claims": "Krav & representation",
  "fees.claimsValue": "Ingen förskottskostnad",
  "fees.recovered": "Om medel återvinns",
  "fees.recoveredValue": "Överenskommen framgångsavgift",
  "fees.none": "Om inget återvinns",
  "fees.noneValue": "Inget att betala",

  "safeguards.eyebrow": "Skyddsregler",
  "safeguards.title": "Var försiktig med återvinningsscam.",
  "safeguards.body":
    "Bedrägerioffer riktas ofta en andra gång av falska återvinningstjänster. Detta är standarderna vi håller oss till. Använd dem för att bedöma den som erbjuder dig att få tillbaka pengarna.",
  "safeguards.1.title": "Vi tar aldrig förskott",
  "safeguards.1.body":
    "Inga registrerings-, frigörings-, skatte- eller upplåsningsavgifter. Om någon ber om betalning innan medel återförs är det inte CryptoTracepolicy.",
  "safeguards.2.title": "Vi ber aldrig om privata nycklar",
  "safeguards.2.body":
    "Vi kommer aldrig att be om din seed-fras, plånbokslösenord eller fjärråtkomst till din enhet.",
  "safeguards.3.title": "Vi garanterar aldrig resultat",
  "safeguards.3.body":
    "Varje ärende är unikt. Den som lovar garanterad full återvinning vilseleder dig.",
  "safeguards.4.title": "Vi ringer inte upp offer kallt",
  "safeguards.4.body":
    "Vi kontaktar inte människor oombett om deras förluster. Engagemang börjar alltid med dig.",

  "offices.uk.title": "Storbritannien",
  "offices.uk.body":
    "Ärendenstrategi, compliance och kundrelationer för Storbritannien och Europa.",
  "offices.us.title": "Kalifornien, USA",
  "offices.us.body":
    "Kundstöd i Nordamerika och samverkan med amerikanska börser och myndigheter.",
  "offices.se.title": "Sverige",
  "offices.se.body":
    "Nordiskt kundstöd, svensk ärendeintag och samverkan med nordiska banker och myndigheter.",
  "offices.active.title": "12 länder aktiva",
  "offices.active.body":
    "Inklusive Storbritannien, USA och Sverige, plus ytterligare jurisdiktioner världen över.",

  "faq.1.q": "Går det att få tillbaka pengar från ett kryptobedrägeri?",
  "faq.1.a":
    "Ibland. Utfallet beror på hur du betalade, hur lång tid som gått och vart medlen hamnade. Kort- och bankbetalningar kan ofta bestridas, och krypto som når en reglerad börs kan ibland frysas. Vår första granskning säger ärligt om ditt ärende är värt att driva.",
  "faq.2.q": "Vad kostar det?",
  "faq.2.a":
    "Det finns ingen förskottsavgift. Vi arbetar endast med framgångsavgift: en överenskommen procent av medel som faktiskt återförs till dig, bekräftad skriftligt innan arbete påbörjas. Om inget återvinns betalar du ingenting.",
  "faq.3.q": "Hur lång tid tar återvinning?",
  "faq.3.a":
    "Korttvister kan lösas på veckor. Börsfrysningar och krav över flera jurisdiktioner kan ta flera månader. Vi ger dig en realistisk tidplan efter ärendegranskningen och uppdaterar dig i varje steg.",
  "faq.4.q": "Vilka dokument ska jag förbereda?",
  "faq.4.a":
    "Bank- eller kortkontoutdrag som visar betalningar, skärmdumpar av plattformen samt mejl eller chattmeddelanden med de inblandade. Skicka aldrig lösenord eller seed-fraser.",
  "faq.5.q": "Behöver jag fortfarande polisanmäla bedrägeriet?",
  "faq.5.a":
    "Ja. Vi rekommenderar anmälan till Action Fraud i Storbritannien, Polisen i Sverige eller FBI Internet Crime Complaint Center (IC3) i USA, samt till din bank. Ett diarienummer stärker de flesta krav, och vi kan hjälpa dig förbereda anmälan.",
  "faq.6.q": "Behandlas mina uppgifter konfidentiellt?",
  "faq.6.a":
    "Ja. Ärendedetaljer delas endast med parter som behövs för att driva ditt krav, såsom din bank, berörda börser, juridiska partners eller myndigheter, och endast med ditt medgivande.",

  "footer.blurb":
    "CryptoTracepolicy återvinner förluster från investeringsbedrägerier och kryptobedrägerier genom spårning, banktvister och strukturerade krav. Endast framgångsavgift.",
  "footer.recovery": "Återvinning",
  "footer.clients": "Klienter",
  "footer.services": "Tjänster",
  "footer.bank": "Bank- & kortförluster",
  "footer.process": "Så fungerar det",
  "footer.about": "Om oss",
  "footer.case": "Begär ärendegranskning",
  "footer.fees": "Avgifter & skyddsregler",
  "footer.faq": "Vanliga frågor",
  "footer.policy": "Kundpolicy",
  "footer.rights": "© 2026 CryptoTracepolicy. Alla rättigheter förbehållna.",
  "footer.desk": "CTP återvinningsdisk",

  "form.before": "Innan du skickar",
  "form.tip1":
    "Agera snabbt. Ju tidigare ett ärende anmäls, desto större chans att frysa medel.",
  "form.tip2":
    "Ha kontoutdrag, betalningsunderlag, skärmdumpar och meddelanden redo för uppföljning.",
  "form.tip3":
    "Stoppa alla ytterligare betalningar till plattformen, inklusive eventuella uttagsavgifter.",
  "form.tip4":
    "Anmäl bedrägeriet till din bank och till Action Fraud (UK), Polisen (Sverige) eller IC3 (USA).",
  "form.eyebrow": "Begäran om ärendegranskning",
  "form.intro":
    "Ange hur du betalade och viktiga datum. Skicka aldrig lösenord, seed-fraser eller privata nycklar.",
  "form.name": "Fullständigt namn",
  "form.email": "E-post",
  "form.phone": "Telefon (valfritt)",
  "form.country": "Bosättningsland",
  "form.lossType": "Typ av förlust",
  "form.lossTypePlaceholder": "Välj närmaste alternativ",
  "form.loss.fake": "Falsk investerings- eller handelsplattform",
  "form.loss.card": "Kortbetalning till bedräglig handlare",
  "form.loss.bank": "Banköverföring / APP-bedrägeri",
  "form.loss.romance": "Romance- eller pig-butchering-upplägg",
  "form.loss.phish": "Impersonation eller phishing",
  "form.loss.other": "Annat",
  "form.amount": "Ungefärlig förlust",
  "form.amountPh": "t.ex. 125 000 kr",
  "form.payment": "Betalningsmetod",
  "form.paymentPlaceholder": "Välj hur du betalade",
  "form.pay.card": "Debet- / kreditkort",
  "form.pay.bank": "Banköverföring",
  "form.pay.crypto": "Krypto",
  "form.pay.mixed": "Blandat",
  "form.pay.other": "Annat",
  "form.summary": "Vad som hände",
  "form.summaryPh":
    "Beskriv kort plattformen, hur du kontaktades och vad du betalade.",
  "form.submit": "Begär ärendegranskning",
  "form.submitting": "Skickar…",
  "form.success": "Ärendegranskning mottagen. Referens-ID:",
  "form.errorGeneric": "Kunde inte skicka ärendegranskning.",
  "form.errorNetwork": "Nätverksfel när ärendegranskningen skickades.",

  "page.case.eyebrow": "Ärendegranskning",
  "page.case.title": "Begär en konfidentiell ärendegranskning.",
  "page.case.body":
    "Berätta vad som hänt. En handläggare granskar uppgifterna och kontaktar dig med en ärlig bedömning av dina alternativ. Ingen kostnad och ingen förpliktelse.",
  "page.case.secondary": "Avgifter & skyddsregler",

  "page.about.eyebrow": "Om CTP",
  "page.about.title":
    "Grundat för seriöst återvinningsarbete över krypto- och bankspår.",
  "page.about.body":
    "CryptoTracepolicy verkar från Storbritannien med kontor i Kalifornien och Sverige, och samordnar krav mot börser, banker och myndigheter.",
  "page.about.cta": "Begär ärendegranskning",

  "page.process.eyebrow": "Process",
  "page.process.title": "En strukturerad väg från förlust till återvinning.",
  "page.process.body":
    "Oavsett om medel lämnade som krypto, kort eller banköverföring kör CTP en tydlig desk-process med bevis i varje steg.",
  "page.process.cta": "Starta ärendegranskning",

  "page.services.eyebrow": "Tjänster",
  "page.services.title":
    "Specialister på investeringsbedrägerier och kryptobedrägerier.",
  "page.services.body":
    "Vi driver medel förlorade till falska börser, handelsmäklare och investeringsscheman genom spårning, börsfrysningar, banktvister och strukturerade krav.",
  "page.services.secondary": "Bank- & kortförluster",
  "page.services.note":
    "Betalade du med kort eller banköverföring till ett bedrägeri? CTP driver även banktvister och chargebacks.",
  "page.services.bankCta": "Visa bankåtervinning",

  "page.fees.eyebrow": "Avgifter & skyddsregler",
  "page.fees.title": "Inga förskottsavgifter. Endast framgångsavgift.",
  "page.fees.body":
    "Bedrägerioffer ska inte betala igen för att driva tillbaka sina egna pengar. CTP får en överenskommen procent av medel som faktiskt återförs till dig.",
  "page.fees.cta": "Begär ärendegranskning",

  "page.faq.eyebrow": "Vanliga frågor",
  "page.faq.title": "Vad klienter frågar oss först.",
  "page.faq.body":
    "Raka svar om återvinningsmöjligheter, avgifter, tidplaner, dokument och sekretess.",
  "page.faq.cta": "Begär ärendegranskning",

  "page.bank.eyebrow": "Bank- & kortåtervinning",
  "page.bank.title": "Återvinn förluster via banköverföring eller kort.",
  "page.bank.body":
    "CTP driver återbetalningar när bedragare tagit pengar via din bank eller ditt kort. Chargebacks, APP-krav och banksamverkan går hand i hand med kryptospårning.",
  "page.bank.secondary": "Skicka ärendeuppgifter",
  "page.bank.tracksTitle": "Bankspår vi driver.",
  "page.bank.1.title": "Kortchargebacks",
  "page.bank.1.body":
    "När du betalat en bedräglig handlare med debet- eller kreditkort förbereder vi ett strukturerat tvisteunderlag till din kortutgivare med beskrivningar, tidslinjer och bevis på vilseledning.",
  "page.bank.2.title": "Auktoriserade push-betalningskrav (APP)",
  "page.bank.2.body":
    "För banköverföringar du auktoriserat under falska förespeglingar hjälper vi till att sammanställa den APP-akt banker behöver: betalningsreferenser, chattloggar, skärmdumpar och polisreferenser.",
  "page.bank.3.title": "Banksamverkan och eskalering",
  "page.bank.3.body":
    "Vi agerar som din mellanhand mot utbetalande bank, mottagande bank där den kan identifieras, och betalningsförmedlare, med tydlig dokumentation av varje uppföljning.",
  "page.bank.4.title": "Hybridärenden krypto + bank",
  "page.bank.4.body":
    "Många offer skickar både kortinsättningar och kryptopåfyllningar. CTP samordnar båda spåren så att chargebacks, frysningar och on-chain-spårning förstärker varandra.",
  "page.bank.checkEyebrow": "Bevischecklista",
  "page.bank.checkTitle": "Vad stärker en bankåtervinningsakt.",
  "page.bank.checkBody":
    "Skicka aldrig lösenord, seed-fraser eller fjärråtkomstverktyg. Bankåtervinning bygger på betalningsunderlag och bevis på vilseledning.",
  "page.bank.c1": "Bank- eller kortkontoutdrag som visar varje betalning",
  "page.bank.c2":
    "Handlarnamn / beskrivning exakt som den syns på kontoutdraget",
  "page.bank.c3": "Datum, belopp och valutor för varje överföring",
  "page.bank.c4":
    "Skärmdumpar av plattformen, blockerade uttag och supportchattar",
  "page.bank.c5":
    "Diarienummer från Action Fraud (UK), Polisen (Sverige), IC3 (USA) eller lokal polis",
  "page.bank.ctaTitle": "Berätta hur pengarna lämnade ditt konto.",
  "page.bank.ctaBody":
    "Inkludera kort, banköverföring eller open banking i din ärendegranskning. Vi bedömer krypto- och bankspår tillsammans när båda gäller.",
  "page.bank.ctaServices": "Visa alla tjänster",

  "page.policy.eyebrow": "Kundpolicy",
  "page.policy.title": "Hur CryptoTracepolicy arbetar med klienter.",
  "page.policy.intro":
    "Den här sidan sammanfattar standarderna för ärendegranskning, bevishantering, avgifter och kommunikation. Begär ärendegranskning först efter att du läst punkterna.",
  "page.policy.1.title": "Vilka vi är",
  "page.policy.1.body":
    "CryptoTracepolicy (CTP) erbjuder stöd vid bedrägeriåtervinning, inklusive ärendegranskning, blockchain-spårning, kortchargebacks, auktoriserade push-betalningskrav, börs- och banksamverkan samt strukturerad kravhantering. Vi är inte en advokatbyrå om inte ett specifikt uppdrag med en licensierad partner bekräftats skriftligt.",
  "page.policy.2.title": "Sekretess",
  "page.policy.2.body":
    "Ärendeunderlag behandlas konfidentiellt. Vi delar uppgifter endast med parter som behövs för att driva ett krav, såsom banker, betalningsleverantörer, börser, juridiska partners eller myndigheter, och endast med ditt medgivande eller när lag kräver det.",
  "page.policy.3.title": "Bevis du bör lämna",
  "page.policy.3.body":
    "Användbart underlag inkluderar bank- eller kortkontoutdrag, betalningsreferenser, skärmdumpar, mejl och chattloggar. Skicka aldrig seed-fraser, privata nycklar, plånbokslösenord eller fjärråtkomstuppgifter.",
  "page.policy.4.title": "Avgifter",
  "page.policy.4.body":
    "Den första ärendegranskningen är gratis. Aktivt återvinningsarbete sker normalt med framgångsavgift. Eventuell avgiftsprocent överenskommes skriftligt innan arbete börjar. Om inga medel återvinns betalar du ingenting under ett rent framgångsavgiftsuppdrag.",
  "page.policy.5.title": "Inga garantier",
  "page.policy.5.body":
    "Återvinning garanteras inte. Utfallet beror på betalningsmetod, timing, medlens destination, tredjepartssamarbete och jurisdiktionella faktorer. Den som lovar säker full återvinning följer inte CTP:s standarder.",
  "page.policy.6.title": "Kommunikation",
  "page.policy.6.body":
    "Engagemang börjar när du kontaktar oss. CTP ringer inte upp offer oombett om påstådda förluster. Var försiktig med bedragare som begär förskottsbetalning eller privata nycklar.",
  "page.policy.7.title": "Datalagring",
  "page.policy.7.body":
    "Ärendeinlämningar tas emot via säkert intags-API och skrivs inte till nedladdningsbara webbfiler. Produktionsmiljöer bör leda intaget till säkra ärendesystem med lagringstider anpassade till ärendets livscykel och rättsliga krav.",
  "page.policy.home": "Tillbaka till startsidan",
};

export const dictionaries: Record<Locale, Record<MessageKey, string>> = {
  en: en as Record<MessageKey, string>,
  sv,
};
