import * as React from "react";

export interface ChipProps extends React.HTMLAttributes<HTMLDivElement> {
  label: string;
  showPlus?: boolean;
}

export function Chip({ className = "", label, showPlus = true, ...props }: ChipProps) {
  return (
    <div
      className={`inline-flex items-center gap-2 rounded-full border border-[#E5E7EB] bg-[#F6F6F6] px-4 py-2 text-[13px] font-medium text-[#0D0D0F] select-none hover:bg-white hover:shadow-sm transition-all duration-150 cursor-pointer ${className}`}
      {...props}
    >
      <span>{label}</span>
      {showPlus && (
        <svg viewBox="0 0 24 24" aria-hidden="true" className="h-3.5 w-3.5 stroke-current fill-none" strokeWidth="2.5" strokeLinecap="round">
          <line x1="12" y1="5" x2="12" y2="19" />
          <line x1="5" y1="12" x2="19" y2="12" />
        </svg>
      )}
    </div>
  );
}

