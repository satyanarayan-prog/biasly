import * as React from "react";

export interface BiasMeterProps {
  left: number;
  center: number;
  right: number;
  showRuler?: boolean;
}

export function BiasMeter({ left, center, right, showRuler = true }: BiasMeterProps) {
  const total = left + center + right;
  const lPct = total > 0 ? (left / total) * 100 : 0;
  const cPct = total > 0 ? (center / total) * 100 : 0;
  const rPct = total > 0 ? (right / total) * 100 : 0;

  const leftLabel = lPct >= 14 ? `Left ${left}%` : lPct >= 8 ? `${left}%` : "";
  const centerLabel = cPct >= 14 ? `Center ${center}%` : cPct >= 8 ? `${center}%` : "";
  const rightLabel = rPct >= 14 ? `Right ${right}%` : rPct >= 8 ? `${right}%` : "";

  return (
    <div className="w-full">
      {/* Contiguous Bar */}
      <div className="flex h-7 w-full overflow-hidden rounded-[4px] text-[11px] font-bold shadow-sm select-none border border-neutral-200/20">
        {lPct > 0 && (
          <div
            style={{ width: `${lPct}%` }}
            className="bg-[#B42318] text-white flex items-center justify-center transition-all duration-300 px-1"
          >
            {leftLabel}
          </div>
        )}
        {cPct > 0 && (
          <div
            style={{ width: `${cPct}%` }}
            className="bg-[#E5E7EB] text-[#0D0D0F] flex items-center justify-center transition-all duration-300 px-1"
          >
            {centerLabel}
          </div>
        )}
        {rPct > 0 && (
          <div
            style={{ width: `${rPct}%` }}
            className="bg-[#1D4ED8] text-white flex items-center justify-center transition-all duration-300 px-1"
          >
            {rightLabel}
          </div>
        )}
      </div>
      {/* Ruler indicators */}
      {showRuler && (
        <div className="flex justify-between text-[10px] font-medium text-[#6B7280] px-0.5 mt-1 leading-none select-none">
          <span>0%</span>
          <span>50%</span>
          <span>100%</span>
        </div>
      )}
    </div>
  );
}

