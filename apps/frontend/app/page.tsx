import { ChevronRight, LogIn, MessageSquareText, RotateCcw, User } from "lucide-react";
import Link from "next/link";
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

const navLinks = [
  { label: "How it works", href: "#how-it-works" },
  { label: "Use cases", href: "#features" },
  { label: "Features", href: "#features" },
  { label: "Pricing", href: "#cta" },
  { label: "FAQ", href: "#faq" },
];

const partnerLogos = [
  { icon: "S", name: "Stripe" },
  { icon: "Z", name: "Zapier" },
  { icon: "N", name: "Notion" },
  { icon: "F", name: "Figma" },
  { icon: "A", name: "Asana" },
];

function PromoBar() {
  return (
    <div className="border-t border-border-soft bg-surface-1">
      <div className="mx-auto flex max-w-7xl items-center justify-center gap-3 px-6 py-4 sm:px-8 lg:px-12">
        <p className="text-sm font-semibold text-text-primary">
          Enjoy 50% off premium features for first 3 months — 28 days remaining
        </p>
        <Link
          href="#cta"
          className="flex items-center gap-1 text-sm font-medium text-text-primary hover:underline"
        >
          <RotateCcw className="h-4 w-4 text-[#8FE000]" />
          Start 14 days trial
          <ChevronRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}

function LogoStrip() {
  return (
    <div className="border-t border-border-soft bg-surface-1">
      <div className="mx-auto flex max-w-7xl items-center justify-center gap-12 px-6 py-8 sm:px-8 lg:px-12">
        {partnerLogos.map((p) => (
          <div key={p.name} className="flex items-center gap-2 text-text-primary">
            <div className="flex h-6 w-6 items-center justify-center rounded bg-surface-2 text-[10px] font-bold">
              {p.icon}
            </div>
            <span className="text-sm font-medium">{p.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <div className="min-h-screen bg-bg-primary">
        <header className="flex items-center justify-between px-6 pt-4 pb-2 sm:px-8 lg:px-12 lg:pt-6">
          <Link href="/" className="flex h-10 w-10 items-center justify-center rounded-xl bg-dark-pill">
            <img src="/echo-logo2.png" alt="EchoTask" className="h-6 w-6" />
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="rounded-sm px-3 py-1.5 text-sm font-medium text-text-primary transition-colors hover:text-text-secondary"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-border-soft bg-surface-1 text-text-primary hover:bg-surface-2"
              aria-label="Login"
            >
              <LogIn className="h-4 w-4" />
            </Link>
            <Link
              href="/register"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-border-soft bg-surface-1 text-text-primary hover:bg-surface-2"
              aria-label="Sign up"
            >
              <User className="h-4 w-4" />
            </Link>
          </div>
        </header>

        <main>
          <FadeInView>
            <HeroSection />
          </FadeInView>

          <PromoBar />
          <LogoStrip />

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
    </div>
  );
}
