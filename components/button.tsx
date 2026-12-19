import type { ComponentPropsWithoutRef } from "react";

import { cn } from "@/lib/utils";
import ScrollLink from "./scroll-link";

const variants = {
  primary: "bg-primary font-bold text-primary-foreground hover:bg-brand-light",
  secondary:
    "border border-border-bolder font-semibold text-muted-foreground hover:border-highlight hover:text-highlight",
};

type CommonProps = {
  variant?: keyof typeof variants;
  className?: string;
  children: React.ReactNode;
};

type AsButton = CommonProps & ComponentPropsWithoutRef<"button"> & { href?: never };
type AsLink = CommonProps & { href: string } & Omit<ComponentPropsWithoutRef<typeof ScrollLink>, "href" | "children">;

export type ButtonProps = AsButton | AsLink;

const Button = ({ variant = "primary", className, children, ...props }: ButtonProps) => {
  const classes = cn(
    "inline-flex items-center justify-center gap-2 rounded-lg px-8 py-[0.9rem] text-[0.88rem] cursor-pointer select-none",
    "transition-[background-color,border-color,color,opacity,transform] duration-200 active:scale-[0.98]",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-highlight",
    variants[variant],
    className
  );

  if ("href" in props && props.href !== undefined) {
    return (
      <ScrollLink className={classes} {...(props as AsLink)}>
        {children}
      </ScrollLink>
    );
  }

  return (
    <button className={classes} {...(props as AsButton)}>
      {children}
    </button>
  );
};

export default Button;
