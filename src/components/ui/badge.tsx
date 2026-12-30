import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors",
  {
    variants: {
      variant: {
        default: "border-transparent bg-[#1C1917] text-[#FAF8F5]",
        primary: "border-transparent bg-[#B45309] text-[#FAF8F5]",
        indigo: "border-transparent bg-[#1E3A5F] text-[#FAF8F5]",
        emerald: "border-transparent bg-[#0F766E]/10 text-[#0F766E] border-[#0F766E]/25",
        warning: "border-transparent bg-amber-100 text-amber-900 border-amber-300",
        destructive: "border-transparent bg-red-100 text-red-800 border-red-200",
        secondary: "border-transparent bg-[#F3EDE4] text-[#1C1917]",
        outline: "border-[#DFD6C9] text-[#1C1917] bg-white",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
