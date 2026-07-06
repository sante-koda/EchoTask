"use client";

import { Menu, X, Code2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { cn } from "@/lib/utils";

const navLinks = [
  { label: "Platform", href: "#workflow" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "AI Intelligence", href: "#ai-intelligence" },
  { label: "Documentation", href: "#" },
];

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
        scrolled
          ? "bg-bg-primary/80 backdrop-blur-xl border-b border-border-primary shadow-sm"
          : "bg-transparent"
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#2F6BFF] to-[#4C8DFF] text-white text-xs font-bold">
            ET
          </div>
          <span className="font-display text-lg font-bold text-text-primary">
            EchoTask
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="rounded-md px-3 py-2 text-sm text-text-secondary transition-colors hover:text-text-primary hover:bg-accent-soft/50"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <ThemeToggle />
          <Link
            href="#"
            className="rounded-md p-2 text-text-secondary transition-colors hover:text-text-primary"
            aria-label="GitHub"
          >
            <Code2 className="h-5 w-5" />
          </Link>
          <Link href="#">
            <Button variant="ghost" size="sm">
              Login
            </Button>
          </Link>
          <Link href="#cta">
            <Button size="sm">Start Free</Button>
          </Link>
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="rounded-md p-2 text-text-secondary hover:text-text-primary"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-border-primary bg-bg-primary/95 backdrop-blur-xl md:hidden">
          <div className="flex flex-col gap-2 px-4 py-4">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-md px-3 py-2 text-sm text-text-secondary transition-colors hover:text-text-primary hover:bg-accent-soft/50"
              >
                {link.label}
              </Link>
            ))}
            <hr className="my-2 border-border-primary" />
            <Link href="#" onClick={() => setMobileOpen(false)}>
              <Button variant="ghost" size="sm" className="w-full">
                Login
              </Button>
            </Link>
            <Link href="#cta" onClick={() => setMobileOpen(false)}>
              <Button size="sm" className="w-full">
                Start Free
              </Button>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
