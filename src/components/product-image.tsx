"use client";

import Image from "next/image";
import { useState } from "react";

interface ProductImageProps {
  src: string;
  alt: string;
  sizes: string;
  className?: string;
  loading?: "lazy" | "eager";
  fetchPriority?: "high" | "low" | "auto";
  fallbackSrc?: string;
}

// Keep arbitrary backend image hosts working with the browser's native loader.
// The hosts supported by the Next.js optimizer match next.config.ts.
function canOptimize(src: string): boolean {
  if (src.startsWith("/") && !src.startsWith("//")) return true;
  try {
    const url = new URL(src);
    return url.protocol === "https:" &&
      (url.hostname === "res.cloudinary.com" || url.hostname === "images.unsplash.com");
  } catch {
    return false;
  }
}

/** Render inside a positioned container with a defined size or aspect ratio. */
export function ProductImage({
  src, alt, sizes, className, loading = "lazy", fetchPriority, fallbackSrc,
}: ProductImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const imageSrc = failedSrc === src && fallbackSrc ? fallbackSrc : src;
  const onError = () => {
    if (fallbackSrc && imageSrc !== fallbackSrc) setFailedSrc(src);
  };

  if (!canOptimize(imageSrc)) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={imageSrc} alt={alt} className={className} loading={loading} fetchPriority={fetchPriority} onError={onError} />;
  }

  return (
    <Image
      src={imageSrc}
      alt={alt}
      fill
      sizes={sizes}
      className={className}
      loading={loading}
      fetchPriority={fetchPriority}
      onError={onError}
    />
  );
}
