"use client";

import { ArrowRight, Check, ChevronRight, MessageSquareText, Play, Sparkles, Star } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export function HeroSection() {
  return (
    <section className="pt-20 pb-16 sm:pt-28 sm:pb-20">
      <div className="mx-auto max-w-7xl px-6 sm:px-8 lg:px-12">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div className="space-y-6">
            <h1 className="text-4xl font-bold leading-tight tracking-[-1px] sm:text-5xl lg:text-[52px] lg:leading-[1.1] lg:tracking-[-2px]">
              <span className="bg-gradient-to-r from-[#1F3D1A] to-[#8FE000] bg-clip-text text-transparent">
                Turn meetings into action
              </span>
              <br />
              <span className="text-text-primary">with AI-powered</span>
              <br />
              <span className="text-text-primary">intelligence.</span>
            </h1>

            <p className="text-lg text-text-muted leading-relaxed sm:text-xl">
              EchoTask automatically transcribes, analyzes, and transforms your
              meetings into structured tasks, decisions, and follow-ups — so you
              can move from discussion to execution instantly.
            </p>

            <div className="flex flex-col gap-3 sm:flex-row">
              <Link href="#cta">
                <Button size="lg" className="active:scale-[0.98]">
                  <Play className="h-4 w-4 fill-white" />
                  Get Started Free
                </Button>
              </Link>
              <Link href="#how-it-works">
                <Button variant="secondary" size="lg">
                  See How It Works
                </Button>
              </Link>
            </div>

            <div className="flex items-center gap-4 text-sm text-text-muted">
              <span className="flex items-center gap-1">
                <Check className="h-3.5 w-3.5 text-[#3DBE64]" />
                31-day free trial
              </span>
              <span className="h-1 w-1 rounded-full bg-gray-300" />
              <span className="flex items-center gap-1">
                <Check className="h-3.5 w-3.5 text-[#3DBE64]" />
                No credit card required
              </span>
              <span className="h-1 w-1 rounded-full bg-gray-300" />
              <span className="flex items-center gap-1">
                <Check className="h-3.5 w-3.5 text-[#3DBE64]" />
                Cancel anytime
              </span>
            </div>
          </div>

          <div className="relative">
            <div className="relative mx-auto h-[400px] w-full max-w-[480px] sm:h-[460px]">
              {/* Top-left photo */}
              <div className="absolute -left-1 top-4 z-10 h-20 w-20 rounded-[16px] bg-gray-200 shadow-md sm:h-24 sm:w-24">
                <div className="relative h-full w-full rounded-[16px] bg-gradient-to-br from-gray-300 to-gray-400 overflow-hidden">
                  <div className="absolute bottom-1 left-1 flex h-5 w-5 items-center justify-center rounded-full bg-surface-1 shadow-sm">
                    <Play className="h-2.5 w-2.5 fill-gray-600 text-gray-600" />
                  </div>
                </div>
              </div>

              {/* Top-right photo */}
              <div className="absolute -right-1 top-8 z-10 h-16 w-16 rounded-[16px] bg-gray-200 shadow-md sm:h-20 sm:w-20">
                <div className="h-full w-full rounded-[16px] bg-gradient-to-br from-gray-300 to-gray-400 overflow-hidden" />
              </div>

              {/* Bottom-left photo */}
              <div className="absolute bottom-16 left-0 z-10 h-16 w-16 rounded-[16px] bg-gray-200 shadow-md sm:h-20 sm:w-20">
                <div className="h-full w-full rounded-[16px] bg-gradient-to-br from-gray-300 to-gray-400 overflow-hidden" />
              </div>

              {/* Bottom-right photo */}
              <div className="absolute bottom-4 right-0 z-10 h-20 w-20 rounded-[16px] bg-gray-200 shadow-md sm:h-24 sm:w-24">
                <div className="h-full w-full rounded-[16px] bg-gradient-to-br from-gray-300 to-gray-400 overflow-hidden">
                  <div className="absolute bottom-1 left-1 flex h-5 w-5 items-center justify-center rounded-full bg-surface-1 shadow-sm">
                    <Play className="h-2.5 w-2.5 fill-gray-600 text-gray-600" />
                  </div>
                </div>
              </div>

              {/* Central mockup card */}
              <div className="absolute left-1/2 top-1/2 z-20 w-[280px] -translate-x-1/2 -translate-y-1/2 sm:w-[320px]">
                <div className="absolute -top-8 left-4 rounded-full bg-surface-1 px-3 py-1 shadow-md">
                  <div className="flex items-center gap-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="h-3 w-3 fill-[#8FE000] text-[#8FE000]" />
                    ))}
                    <span className="ml-1 text-xs font-semibold text-text-primary">5.0/5.0</span>
                  </div>
                  <p className="text-[9px] text-text-muted">from 2,500+ reviews</p>
                </div>

                <div className="rounded-[20px] border border-border-light bg-surface-1 p-4 shadow-[0_8px_24px_rgba(0,0,0,0.08)]">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-text-primary">End-of-Sprint Meeting</h3>
                    <button className="text-text-muted">...</button>
                  </div>

                  <div className="mt-3 flex items-end gap-0.5 h-12">
                    {Array.from({ length: 32 }).map((_, i) => (
                      <div
                        key={i}
                        className="flex-1 rounded-t-sm bg-[#8FE000]"
                        style={{
                          height: `${20 + Math.sin(i * 0.6) * 18 + ((i * 13 + 7) % 11) * 0.3}px`,
                          opacity: 0.4 + Math.sin(i * 0.4) * 0.3,
                        }}
                      />
                    ))}
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-xs text-text-muted">00:05:39</span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#8FE000]/15 px-2.5 py-0.5 text-[10px] font-medium text-[#8FE000]">
                      <Sparkles className="h-3 w-3" />
                      Analysing...
                    </span>
                  </div>
                </div>

                {/* Floating transcript bubble */}
                <div className="absolute -bottom-8 right-2 z-30 w-[200px] rounded-xl border border-border-light bg-surface-1 p-3 shadow-md">
                  <div className="flex items-start gap-2">
                    <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gray-200 text-[9px] font-bold text-gray-500">
                      A
                    </div>
                    <div>
                      <div className="flex items-center gap-1">
                        <span className="text-[10px] font-semibold text-text-primary">Alice Chen</span>
                        <span className="text-[8px] text-text-muted">12:34</span>
                      </div>
                      <p className="text-[10px] text-text-primary leading-tight">
                        Let&apos;s finalize the sprint goals before tomorrow&apos;s review.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Connector dot */}
              <div className="absolute left-[72px] top-[100px] z-20 h-2.5 w-2.5 rounded-full bg-[#8FE000] shadow-[0_0_0_3px_rgba(143,224,0,0.2)]" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
