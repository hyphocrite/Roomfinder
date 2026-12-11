"use client";
import { useState } from "react";
import { cn } from "@/lib/format";
import { imageUrl } from "@/lib/images";

/** Image that fades and un-blurs in when loaded, over a shimmering placeholder. */
export function Photo({ path, alt, className, imgClassName, eager }: {
  path: string | null | undefined;
  alt: string;
  className?: string;
  imgClassName?: string;
  eager?: boolean;
}) {
  const [loaded, setLoaded] = useState(false);
  return (
    <div className={cn("relative overflow-hidden bg-paper-2", className)}>
      {!loaded && <div className="skeleton absolute inset-0 rounded-none" />}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={imageUrl(path)}
        alt={alt}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        ref={(el) => {
          if (el?.complete && el.naturalWidth > 0) setLoaded(true);
        }}
        onLoad={() => setLoaded(true)}
        onError={() => setLoaded(true)}
        className={cn(
          "absolute inset-0 h-full w-full object-cover transition-[opacity,filter,transform] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]",
          loaded ? "opacity-100 blur-0 scale-100" : "opacity-0 blur-md scale-[1.03]",
          imgClassName,
        )}
      />
    </div>
  );
}
