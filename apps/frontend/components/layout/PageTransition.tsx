"use client";

import { useEffect, useState } from "react";

interface PageTransitionProps {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

export function PageTransition({ children, className = "", style }: PageTransitionProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div
      className={`${className} ${mounted ? "animate-fade-in-up" : "opacity-0"}`}
      style={style}
    >
      {children}
    </div>
  );
}
