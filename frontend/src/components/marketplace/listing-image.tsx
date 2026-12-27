"use client";

import { useState } from "react";
import { ImageIcon } from "lucide-react";
import { isImageUrl } from "@/types/marketplace";

export function ListingImage({ src, alt, className = "", contain = false }: {
  src?: string;
  alt: string;
  className?: string;
  contain?: boolean;
}) {
  const [failed, setFailed] = useState<string>();

  return (
    <div className={`relative overflow-hidden bg-muted ${className}`}>
      {src && isImageUrl(src) && failed !== src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={alt} referrerPolicy="no-referrer"
          onError={() => setFailed(src)}
          className={`h-full w-full ${contain ? "object-contain" : "object-cover"}`} />
      ) : (
        <div className="flex h-full w-full items-center justify-center text-muted-foreground/50" aria-label="No image available">
          <ImageIcon className="size-8" />
        </div>
      )}
    </div>
  );
}
