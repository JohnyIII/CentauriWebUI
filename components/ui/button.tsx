import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  // nova .nx-btn: inkoust na papiru, rovne rohy, posunuty stin pri najeti
  "inline-flex items-center justify-center gap-2 whitespace-nowrap border font-sans text-sm font-semibold leading-none transition-[transform,box-shadow,background-color] duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:translate-x-0 active:translate-y-0 active:shadow-none disabled:pointer-events-none disabled:opacity-45 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "border-primary bg-primary text-primary-foreground hover:-translate-x-px hover:-translate-y-px hover:shadow-[3px_3px_0_var(--nx-accent)]",
        destructive:
          "border-destructive bg-destructive text-destructive-foreground hover:-translate-x-px hover:-translate-y-px hover:shadow-offset-sm",
        outline:
          "border-rule bg-transparent text-foreground hover:-translate-x-px hover:-translate-y-px hover:bg-hover hover:shadow-offset-sm",
        secondary:
          "border-rule-soft bg-paper text-foreground hover:border-rule hover:bg-hover",
        ghost: "border-transparent bg-transparent text-foreground hover:bg-hover",
        link: "border-transparent bg-transparent font-medium text-foreground underline decoration-accent decoration-1 underline-offset-[3px] hover:text-accent",
      },
      size: {
        default: "h-[42px] px-4",
        sm: "h-[34px] px-3 text-[0.84rem]",
        lg: "h-12 px-7",
        icon: "h-[42px] w-[42px]",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
