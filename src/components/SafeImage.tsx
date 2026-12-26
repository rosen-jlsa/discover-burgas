"use client";
import Image, { type ImageProps } from "next/image";
import { useState } from "react";

/** Retry a failed optimizer response against the original licensed local asset. */
export default function SafeImage(props: ImageProps) {
  const key =
    typeof props.src === "string" ? props.src : JSON.stringify(props.src);
  const [failedOptimizer, setFailedOptimizer] = useState<string>();
  const [failedOriginal, setFailedOriginal] = useState<string>();
  const raw = props.unoptimized || failedOptimizer === key;
  if (failedOriginal === key) {
    const en =
      typeof document !== "undefined" && document.documentElement.lang === "en";
    return (
      <div
        className="image-unavailable"
        style={
          props.fill
            ? { position: "absolute", inset: 0 }
            : { width: props.width, minHeight: props.height }
        }
      >
        <span role="img" aria-label={props.alt}>
          {props.alt}
        </span>
        <button
          type="button"
          onClick={() => {
            setFailedOriginal(undefined);
            setFailedOptimizer(undefined);
          }}
        >
          {en ? "Retry photo" : "Зареди снимката отново"}
        </button>
      </div>
    );
  }
  return (
    <Image
      {...props}
      alt={props.alt}
      quality={props.quality ?? 85}
      unoptimized={raw}
      onError={(event) => {
        props.onError?.(event);
        if (raw) setFailedOriginal(key);
        else setFailedOptimizer(key);
      }}
    />
  );
}
