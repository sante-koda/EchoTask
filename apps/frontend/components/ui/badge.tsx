import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors",
  {
    variants: {
      variant: {
        default:
          "border border-border-primary bg-surface-1 text-text-primary",
        secondary:
          "border border-transparent bg-surface-2 text-text-secondary",
        accent:
          "border border-accent-primary/20 bg-accent-soft text-accent-primary",
        success:
          "border border-success/20 bg-success-soft text-success",
        warning:
          "border border-warning/20 bg-warning-soft text-warning",
        error:
          "border border-error/20 bg-error-soft text-error",
        outline:
          "border border-border-primary text-text-secondary",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  )
}

export { Badge, badgeVariants }
