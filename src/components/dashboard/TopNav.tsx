"use client";

import { useState } from "react";
import Image from "next/image";

type TopNavProps = {
  logoSrc?: string;
  productName: string;
  pageLabel?: string;
};

export function TopNav(props: TopNavProps) {
  const [failed, setFailed] = useState(false);

  return (
    <div className="sticky top-0 z-20 border-b border-white/10 bg-black/60 backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <div className="relative h-9 w-9 overflow-hidden rounded-xl border border-white/10 bg-white/[0.04] shadow-[0_0_0_1px_rgba(255,255,255,0.04)]">
            {!failed ? (
              <Image
                src={props.logoSrc ?? "/nc-logo.png"}
                alt={`${props.productName} logo`}
                fill
                sizes="32px"
                className="object-contain p-1"
                priority
                onError={() => setFailed(true)}
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-xs font-semibold text-white/80">
                NC
              </div>
            )}
          </div>
          <div className="hidden sm:block">
            <div className="text-sm font-semibold tracking-tight text-white">
              {props.productName}
            </div>
            <div className="text-xs text-white/50">
              Government-grade environmental intelligence
            </div>
          </div>
        </div>

        <div className="text-xs font-semibold text-white/70">
          {props.pageLabel ?? "City Ranking"}
        </div>
      </div>
    </div>
  );
}
