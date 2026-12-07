import { CaseReviewForm } from "@/components/CaseReviewForm";
import { Faq } from "@/components/Faq";
import { Fees } from "@/components/Fees";
import { Hero } from "@/components/Hero";
import { IpIntel } from "@/components/IpIntel";
import { Metrics } from "@/components/Metrics";
import { Offices } from "@/components/Offices";
import { Process } from "@/components/Process";
import { Safeguards } from "@/components/Safeguards";
import { Services } from "@/components/Services";

export default function Home() {
  return (
    <>
      <Hero />
      <Metrics />
      <Process />
      <Services />
      <IpIntel />
      <Fees />
      <Safeguards />
      <Offices />
      <Faq />
      <CaseReviewForm />
    </>
  );
}
