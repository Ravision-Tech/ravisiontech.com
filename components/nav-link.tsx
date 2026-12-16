import type { ComponentPropsWithoutRef } from "react";

import { cn } from "@/lib/utils";
import ScrollLink from "./scroll-link";

const CORNERS = [
  "top-0 left-0 border-t-2 border-l-2",
  "top-0 right-0 border-t-2 border-r-2",
  "bottom-0 left-0 border-b-2 border-l-2",
  "right-0 bottom-0 border-r-2 border-b-2",
];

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
      <span
        aria-hidden
        className="pointer-events-none absolute -inset-x-5 -inset-y-3.5 opacity-0 transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:-inset-x-2.5 group-hover:-inset-y-1.5 group-hover:opacity-100 group-focus-visible:-inset-x-2.5 group-focus-visible:-inset-y-1.5 group-focus-visible:opacity-100 motion-reduce:transition-none"
      >
        {CORNERS.map((corner) => (
          <span key={corner} className={cn("absolute h-[7px] w-[7px] border-primary", corner)} />
        ))}
      </span>
    </ScrollLink>
  );
};

export default NavLink;
