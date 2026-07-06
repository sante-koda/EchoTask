"use client";

import { ArrowRight, Play } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden pt-32 pb-20 sm:pt-40 sm:pb-28">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-40 right-0 h-[600px] w-[600px] rounded-full bg-gradient-glow opacity-60" />
        <div className="absolute -bottom-40 left-0 h-[400px] w-[400px] rounded-full bg-gradient-glow opacity-40" />
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border-primary bg-surface-1 px-4 py-1.5 text-xs text-text-secondary shadow-sm">
            <span className="flex h-2 w-2 rounded-full bg-success" />
            AI-Powered Meeting Intelligence
          </div>

          <h1 className="font-display text-4xl font-bold leading-tight tracking-tight text-text-primary sm:text-5xl lg:text-6xl">
            Every meeting should end with{" "}
            <span className="bg-gradient-to-r from-[#2F6BFF] to-[#4C8DFF] bg-clip-text text-transparent">
              clear actions
            </span>
            , accountability, and execution.
          </h1>

          <p className="mt-6 text-lg text-text-secondary sm:text-xl">
            EchoTask automatically transcribes, analyzes, and transforms your
            meetings into structured tasks, decisions, and follow-ups — so you
            can move from discussion to execution instantly.
          </p>

          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link href="#cta">
              <Button size="lg">
                Start Free
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="#how-it-works">
              <Button variant="secondary" size="lg">
                <Play className="h-4 w-4" />
                How It Works
              </Button>
            </Link>
          </div>
        </div>

        <div className="mt-20">
          <div className="mx-auto grid max-w-2xl grid-cols-5 gap-3 rounded-2xl border border-border-primary bg-surface-1 p-4 shadow-lg sm:p-6">
            {["Meeting", "Transcript", "AI Intelligence", "Tasks", "Execution"].map(
              (step, i) => (
                <div key={step} className="flex flex-col items-center gap-2">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-[#2F6BFF] to-[#4C8DFF] text-white text-sm font-bold shadow-sm sm:h-14 sm:w-14 sm:text-base">
                    {i + 1}
                  </div>
                  <span className="text-center text-[10px] font-medium text-text-secondary sm:text-xs">
                    {step}
                  </span>
                  {i < 4 && (
                    <div className="hidden h-px w-full bg-gradient-to-r from-accent-primary/40 to-transparent sm:block" />
                  )}
                </div>
              )
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
