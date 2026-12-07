import type { ImgHTMLAttributes } from "react";

import { getImageMeta } from "@/lib/images";

type SmartImageProps = Omit<
  ImgHTMLAttributes<HTMLImageElement>,
  "src" | "srcSet" | "width" | "height"
> & {
  src: string;
  alt: string;
  /** Above-the-fold / LCP image: eager + fetchpriority=high. */
  priority?: boolean;
  sizes?: string;
};

/**
 * <img> with explicit width/height (from image-manifest.json), an 800 px srcset variant when
 * available, lazy loading by default and fetchpriority=high for the LCP image.
 */
export function SmartImage({
  src,
  alt,
  priority = false,
  sizes = "(min-width: 1024px) 33vw, 100vw",
  ...rest
}: SmartImageProps) {
  const meta = getImageMeta(src);
  const srcSet = meta.small ? `${meta.small} 800w, ${meta.src} ${meta.width}w` : undefined;
  return (
    <img
      src={meta.src}
      srcSet={srcSet}
      sizes={srcSet ? sizes : undefined}
      width={meta.width}
      height={meta.height}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      decoding={priority ? "sync" : "async"}
      // React 19 supports the lowercase attribute name.
      fetchPriority={priority ? "high" : "auto"}
      {...rest}
    />
  );
}
