import { cn } from "@/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";
import { forwardRef, type ButtonHTMLAttributes } from "react";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 font-medium transition-all duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.97]",
  {
    variants: {
      variant: {
    primary:
      "bg-gradient-to-r from-[#1F3D1A] to-[#8FE000] text-white hover:brightness-110 shadow-card px-8 py-[14px] text-sm leading-tight rounded-full",
    secondary:
      "border border-border-primary bg-transparent text-text-primary hover:bg-surface-2 px-8 py-[14px] text-sm leading-tight rounded-full",
        ghost:
          "bg-transparent text-text-secondary hover:text-text-primary hover:bg-surface-2 px-3 py-2 text-sm leading-tight rounded-full",
        link:
          "bg-transparent text-accent-primary underline-offset-4 hover:underline p-0 text-sm leading-tight rounded-none",
        icon:
          "border border-border-primary bg-surface-1 text-text-primary hover:bg-surface-2 h-8 w-8 p-0 rounded-full",
      },
      size: {
        sm: "h-9 px-3 text-sm",
        md: "h-10 px-5 text-sm",
        lg: "h-12 px-8 text-base",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <button
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
