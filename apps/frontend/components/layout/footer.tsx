import { Code2, Globe2 } from "lucide-react";
import Link from "next/link";

const footerLinks = {
  Product: [
    { label: "Platform", href: "#workflow" },
    { label: "Features", href: "#features" },
    { label: "Architecture", href: "#architecture" },
    { label: "Pricing", href: "#" },
  ],
  Resources: [
    { label: "Documentation", href: "#" },
    { label: "API Reference", href: "#" },
    { label: "Blog", href: "#" },
    { label: "Community", href: "#" },
  ],
  Company: [
    { label: "About", href: "#" },
    { label: "Careers", href: "#" },
    { label: "Contact", href: "#" },
    { label: "Privacy", href: "#" },
  ],
};

export function Footer() {
  return (
    <footer className="border-t border-border-primary bg-bg-secondary">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#2F6BFF] to-[#4C8DFF] text-white text-xs font-bold">
                ET
              </div>
              <span className="font-display text-lg font-bold text-text-primary">
                EchoTask
              </span>
            </Link>
            <p className="mt-4 max-w-xs text-sm text-text-secondary">
              Turn conversations into action. Every meeting should end with clear
              actions, accountability, and execution.
            </p>
            <div className="mt-6 flex items-center gap-4">
              <a
                href="#"
                className="text-text-secondary transition-colors hover:text-text-primary"
                aria-label="GitHub"
              >
                <Code2 className="h-5 w-5" />
              </a>
              <a
                href="#"
                className="text-text-secondary transition-colors hover:text-text-primary"
                aria-label="Twitter"
              >
                <Globe2 className="h-5 w-5" />
              </a>
              <a
                href="#"
                className="text-text-secondary transition-colors hover:text-text-primary"
                aria-label="LinkedIn"
              >
                <Globe2 className="h-5 w-5" />
              </a>
            </div>
          </div>
          {Object.entries(footerLinks).map(([title, links]) => (
            <div key={title}>
              <h4 className="text-sm font-semibold text-text-primary">
                {title}
              </h4>
              <ul className="mt-4 space-y-3">
                {links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-text-secondary transition-colors hover:text-text-primary"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 border-t border-border-primary pt-8">
          <p className="text-center text-sm text-text-secondary">
            &copy; {new Date().getFullYear()} EchoTask. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
