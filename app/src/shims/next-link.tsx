import { forwardRef } from "react";
const Link = forwardRef<HTMLAnchorElement, any>(({ href, prefetch, replace, scroll, shallow, ...rest }, ref) => (
  <a href={typeof href === "string" ? href : "#"} ref={ref} onClick={(e) => { e.preventDefault(); rest.onClick?.(e); }} {...rest} />
));
export default Link;
