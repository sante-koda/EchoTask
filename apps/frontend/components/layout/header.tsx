"use client";

import { Menu, X, Code2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { cn } from "@/lib/utils";

const navLinks = [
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
          ? "bg-surface-1/80 backdrop-blur-xl border-b border-border-primary shadow-subtle"
          : "bg-transparent"
      )}
    >
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2">
          <img src="/echo-logo2.png" alt="EchoTask" className="h-7 w-7 rounded-md" />
          <span className="text-sm font-semibold text-text-primary">
            EchoTask
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="rounded-sm px-3 py-1.5 text-sm text-text-secondary transition-colors hover:text-text-primary hover:bg-surface-2"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <ThemeToggle />
          <Link
            href="#"
            className="rounded-md p-1.5 text-text-secondary transition-colors hover:text-text-primary"
            aria-label="GitHub"
          >
            <Code2 className="h-4 w-4" />
          </Link>
          <Link href="/login">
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
            className="rounded-md p-1.5 text-text-secondary hover:text-text-primary"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-border-primary bg-surface-1/95 backdrop-blur-xl md:hidden">
          <div className="flex flex-col gap-2 px-4 py-4">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-sm px-3 py-1.5 text-sm text-text-secondary transition-colors hover:text-text-primary hover:bg-surface-2"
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
