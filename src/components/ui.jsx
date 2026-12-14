// Adapted from shadcn/ui, New York registry. See THIRD_PARTY_NOTICES.md.
// JSX and semantic CSS replace TypeScript and Tailwind; Radix behavior is retained.
import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import * as CheckboxPrimitive from "@radix-ui/react-checkbox";
import * as ProgressPrimitive from "@radix-ui/react-progress";
import { cva } from "class-variance-authority";
import { clsx } from "clsx";
import { Check } from "lucide-react";

export const cn = clsx;
const buttonVariants = cva("ui-button", {
  variants: {
    variant: { default: "button-primary", outline: "button-outline", ghost: "button-ghost" },
    size: { default: "", icon: "button-icon" },
  },
  defaultVariants: { variant: "default", size: "default" },
});

export const Button = React.forwardRef(function Button(
  { className, variant, size, asChild = false, type = "button", ...props }, ref,
) {
  const Comp = asChild ? Slot : "button";
  return <Comp ref={ref} {...(!asChild && { type })} className={cn(buttonVariants({ variant, size }), className)} {...props} />;
});

export const Checkbox = React.forwardRef(function Checkbox({ className, ...props }, ref) {
  return (
    <CheckboxPrimitive.Root ref={ref} className={cn("ui-checkbox", className)} {...props}>
      <CheckboxPrimitive.Indicator className="checkbox-indicator">
        <Check size={14} strokeWidth={2.8} aria-hidden="true" />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
});

export const Progress = React.forwardRef(function Progress({ className, value = 0, ...props }, ref) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <ProgressPrimitive.Root ref={ref} className={cn("ui-progress", className)} value={clamped} {...props}>
      <ProgressPrimitive.Indicator className="progress-indicator" style={{ transform: `translateX(-${100 - clamped}%)` }} />
    </ProgressPrimitive.Root>
  );
});
