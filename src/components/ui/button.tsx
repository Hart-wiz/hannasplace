import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B45309] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-[#1C1917] text-[#FAF8F5] shadow-sm hover:bg-[#2E2925] active:scale-[0.99]",
        primary:
          "bg-[#B45309] text-[#FAF8F5] shadow-sm hover:bg-[#9A4407] active:scale-[0.99]",
        indigo:
          "bg-[#1E3A5F] text-[#FAF8F5] shadow-sm hover:bg-[#172D4B] active:scale-[0.99]",
        emerald:
          "bg-[#0F766E] text-[#FAF8F5] shadow-sm hover:bg-[#0D625C] active:scale-[0.99]",
        destructive:
          "bg-[#B91C1C] text-[#FAF8F5] shadow-sm hover:bg-[#991B1B]",
        outline:
          "border border-[#DFD6C9] bg-white text-[#1C1917] hover:bg-[#F3EDE4] hover:border-[#C26D2E]/50",
        secondary:
          "bg-[#F3EDE4] text-[#1C1917] hover:bg-[#E7DDD0]",
        ghost:
          "text-[#1C1917] hover:bg-[#F3EDE4]",
        link: "text-[#B45309] underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-8 rounded-md px-3 text-xs",
        lg: "h-12 rounded-md px-7 text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
