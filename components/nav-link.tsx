import type { ComponentPropsWithoutRef } from "react";

import { cn } from "@/lib/utils";
import CornerBrackets from "./corner-brackets";
import ScrollLink from "./scroll-link";

/** A link that corner brackets close in on when hovered */
const NavLink = ({ className, children, ...props }: ComponentPropsWithoutRef<typeof ScrollLink>) => {
  return (
    <ScrollLink
      {...props}
      className={cn(
        "group relative text-muted-foreground transition-colors duration-200 outline-none hover:text-foreground focus-visible:text-foreground",
        className
      )}
    >
      {children}
      <CornerBrackets />
    </ScrollLink>
  );
};

export default NavLink;
