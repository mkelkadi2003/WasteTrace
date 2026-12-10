import { Capabilities } from "@/components/landing/Capabilities";
import { FaqSection } from "@/components/landing/FaqSection";
import { FinalCta } from "@/components/landing/FinalCta";
import { Hero } from "@/components/landing/Hero";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { ImpactSection } from "@/components/landing/ImpactSection";
import { ProblemSection } from "@/components/landing/ProblemSection";
import { StakeholdersTabs } from "@/components/landing/StakeholdersTabs";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main id="main-content">
        <Hero />
        <ProblemSection />
        <HowItWorks />
        <StakeholdersTabs />
        <Capabilities />
        <ImpactSection />
        <FaqSection />
        <FinalCta />
      </main>
      <SiteFooter />
    </>
  );
}
