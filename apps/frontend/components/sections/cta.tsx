"use client";

import { ArrowRight, Sparkles } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export function CTASection() {
  return (
    <section id="cta" className="py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-2xl border border-border-primary bg-gradient-to-br from-bg-secondary to-surface-2 px-6 py-16 shadow-lg sm:px-12 sm:py-20">
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-gradient-glow opacity-60" />
            <div className="absolute -bottom-20 -left-20 h-48 w-48 rounded-full bg-gradient-glow opacity-40" />
          </div>

          <div className="relative mx-auto max-w-2xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-accent-primary/30 bg-accent-soft px-4 py-1.5 text-xs font-medium text-accent-primary">
              <Sparkles className="h-3.5 w-3.5" />
              Get Started Free
            </div>

            <h2 className="mt-6 font-display text-3xl font-bold text-text-primary sm:text-4xl">
              Ready to turn conversations into action?
            </h2>

            <p className="mt-4 text-lg text-text-secondary">
              Join teams that never let action items slip through the cracks.
              Start your free trial today — no credit card required.
            </p>

            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link href="#">
                <Button size="lg">
                  Start Free Trial
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="#">
                <Button variant="secondary" size="lg">
                  Schedule a Demo
                </Button>
              </Link>
            </div>

            <p className="mt-6 text-xs text-text-secondary">
              Free for up to 5 meetings per month. No credit card required.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
