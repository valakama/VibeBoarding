"use client";

import { useState } from "react";

export function BrandLogo() {
  const [hasError, setHasError] = useState(false);

  return (
    <div className="flex items-center gap-2.5 px-2">
      {hasError ? (
        <span
          aria-hidden="true"
          className="grid h-[30px] w-[30px] shrink-0 place-items-center rounded-[9px] bg-[var(--primary,#7A2E5A)]"
        >
          <span className="h-3 w-3 rounded-full bg-white" />
        </span>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src="/bado/bado-icon.svg"
          alt=""
          width={30}
          height={30}
          onError={() => setHasError(true)}
          className="h-[30px] w-[30px] shrink-0 rounded-[9px]"
        />
      )}
      <span
        className="text-[17px] font-bold tracking-[-0.01em]"
        style={{ fontFamily: "var(--font-heading, Unbounded, sans-serif)" }}
      >
        vibeboarding
      </span>
    </div>
  );
}
