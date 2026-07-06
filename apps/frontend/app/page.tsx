import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { HeroSection } from "@/components/sections/hero";
import { WorkflowSection } from "@/components/sections/workflow";
import { AIIntelligenceSection } from "@/components/sections/ai-intelligence";
import { ProductPreviewSection } from "@/components/sections/product-preview";
import { FeaturesSection } from "@/components/sections/features";
import { WhyEchoTaskSection } from "@/components/sections/why-echotask";
import { PlatformArchitectureSection } from "@/components/sections/platform-architecture";
import { FAQSection } from "@/components/sections/faq";
import { CTASection } from "@/components/sections/cta";
import { FadeInView } from "@/components/sections/fade-in-view";

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <FadeInView>
          <HeroSection />
        </FadeInView>
        <FadeInView delay={0.1}>
          <WorkflowSection />
        </FadeInView>
        <FadeInView delay={0.1}>
          <AIIntelligenceSection />
        </FadeInView>
        <FadeInView delay={0.1}>
          <ProductPreviewSection />
        </FadeInView>
        <FadeInView delay={0.1}>
          <FeaturesSection />
        </FadeInView>
        <FadeInView delay={0.1}>
          <WhyEchoTaskSection />
        </FadeInView>
        <FadeInView delay={0.1}>
          <PlatformArchitectureSection />
        </FadeInView>
        <FadeInView delay={0.1}>
          <FAQSection />
        </FadeInView>
        <FadeInView delay={0.1}>
          <CTASection />
        </FadeInView>
      </main>
      <Footer />
    </>
  );
}
