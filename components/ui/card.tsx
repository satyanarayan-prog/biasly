import * as React from "react";
import Link from "next/link";
import { BiasMeter } from "./bias-meter";

export interface CardProps {
  category: string;
  region: string;
  title: string;
  description: string;
  timeAgo: string;
  readTime: string;
  left: number;
  center: number;
  right: number;
  sources: number;
}

export function Card({
  category,
  region,
  title,
  description,
  timeAgo,
  readTime,
  left,
  center,
  right,
  sources,
}: CardProps) {
  return (
    <article className="overflow-hidden rounded-[12px] border border-[#E5E7EB] bg-white shadow-[0_4px_12px_rgba(0,0,0,0.08)] flex flex-col md:flex-row transition-all duration-200 hover:shadow-[0_12px_24px_rgba(0,0,0,0.12)]">
      {/* Image CSS Placeholder area */}
      <div className="relative aspect-[1.78/1] md:aspect-auto md:w-[280px] md:shrink-0 overflow-hidden bg-gradient-to-br from-red-50 to-amber-50 text-red-500 flex items-center justify-center">
        {/* SVG stylized pattern to represent visual media */}
        <div className="absolute inset-0 flex items-center justify-center opacity-25">
          <svg viewBox="0 0 100 100" className="w-16 h-16 stroke-current fill-none" strokeWidth="1.5">
            <rect x="10" y="20" width="80" height="60" rx="6" />
            <circle cx="35" cy="42" r="7" />
            <path d="M10 65 L40 40 L65 60 L80 48 L90 58" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        
        {/* Info circular icon button - overlayed top right */}
        <div className="absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full border border-white/60 bg-black/25 text-white backdrop-blur-sm transition hover:bg-black/45 cursor-pointer">
          <svg viewBox="0 0 24 24" aria-hidden="true" className="h-3.5 w-3.5 stroke-current fill-none" strokeWidth="2" strokeLinecap="round">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="16" x2="12" y2="12" />
            <line x1="12" y1="8" x2="12.01" y2="8" />
          </svg>
        </div>
        
        {/* Mini Label badge on image to indicate category context */}
        <div className="absolute bottom-3 left-3 bg-white/80 backdrop-blur-sm text-[10px] font-bold px-2 py-0.5 rounded-[4px] text-[#0D0D0F] tracking-wide shadow-sm select-none">
          {category.toUpperCase()}
        </div>
      </div>

      {/* Card Details content area */}
      <div className="flex flex-1 flex-col justify-between p-5 md:p-6">
        <div className="space-y-2">
          {/* Category & Region */}
          <div className="text-[11px] text-[#6B7280] font-medium tracking-wide flex items-center gap-1.5 select-none">
            <span className="text-[#0D0D0F] font-semibold">{category}</span>
            <span className="text-neutral-300">•</span>
            <span>{region}</span>
          </div>

          {/* Title */}
          <h2 className="text-[20px] font-semibold leading-tight text-[#0D0D0F] transition-colors duration-150 hover:text-blue-700">
            <Link href="/">{title}</Link>
          </h2>

          {/* Description */}
          <p className="text-[13px] text-[#6B7280] leading-relaxed line-clamp-2">
            {description}
          </p>
        </div>

        {/* Bias Meter */}
        <div className="mt-4">
          <BiasMeter left={left} center={center} right={right} />
        </div>

        {/* Card Footer details */}
        <div className="mt-5 flex items-center justify-between border-t border-[#E5E7EB] pt-4 text-[11px] text-[#6B7280] font-medium select-none">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1">
              <svg viewBox="0 0 24 24" aria-hidden="true" className="h-3.5 w-3.5 stroke-current fill-none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
              <span>{timeAgo}</span>
            </div>
            <div className="flex items-center gap-1">
              <svg viewBox="0 0 24 24" aria-hidden="true" className="h-3.5 w-3.5 stroke-current fill-none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
              </svg>
              <span>{readTime}</span>
            </div>
          </div>
          <div className="text-[#0D0D0F] font-semibold">
            {sources} sources
          </div>
        </div>
      </div>
    </article>
  );
}

