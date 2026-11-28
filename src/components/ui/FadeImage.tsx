"use client";

import Image, { type ImageProps } from "next/image";
import { useCallback, useState } from "react";

/**
 * next/image that fades in when its picture arrives instead of popping into place. The server page shows the
 * picture normally; only once the page is live does an image that is still loading hide and fade in over its
 * soft frame. Priority images (the first screen) are never hidden, so the largest paint is not delayed.
 * Both "load" and "error" end the wait, so a picture cannot stay hidden.
 */
export function FadeImage({ alt, sizes, className = "", priority, onLoad, onError, ...rest }: ImageProps) {
  const [waiting, setWaiting] = useState(false);
  const ref = useCallback((img: HTMLImageElement | null) => {
    if (img && !priority && !img.complete) setWaiting(true);
  }, [priority]);

  return (
    <Image {...rest} ref={ref} alt={alt} sizes={sizes} priority={priority}
      className={`${className} transition-[opacity,transform,scale] duration-500 ease-out ${waiting ? "opacity-0" : "opacity-100"}`}
      onLoad={(event) => { setWaiting(false); onLoad?.(event); }}
      onError={(event) => { setWaiting(false); onError?.(event); }} />
  );
}
