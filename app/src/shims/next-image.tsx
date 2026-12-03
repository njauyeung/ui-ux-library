import type { CSSProperties } from "react";
export default function Image({ src, alt = "", fill, width, height, className, style, priority, quality, placeholder, blurDataURL, unoptimized, loader, sizes, ...rest }: any) {
  const s: CSSProperties = fill ? { position: "absolute", inset: 0, width: "100%", height: "100%", ...style } : style;
  return <img alt={alt} className={className} height={fill ? undefined : height} src={typeof src === "string" ? src : src?.src} style={s} width={fill ? undefined : width} {...rest} />;
}
