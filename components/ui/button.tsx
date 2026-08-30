import * as React from "react";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "text";
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className = "", variant = "primary", disabled, children, ...props }, ref) => {
    const baseStyles = "inline-flex items-center justify-center font-medium transition-all select-none text-[14px] leading-tight rounded-[8px] h-10 px-5 py-2.5 shadow-sm";
    
    let variantStyles = "";
    if (variant === "primary") {
      variantStyles = disabled
        ? "bg-[#E5E7EB] text-[#9CA3AF] cursor-not-allowed shadow-none"
        : "bg-[#0D0D0F] hover:bg-[#000000] text-white active:scale-[0.98]";
    } else if (variant === "secondary") {
      variantStyles = disabled
        ? "bg-[#FFFFFF] text-[#9CA3AF] border border-[#E5E7EB] cursor-not-allowed shadow-none"
        : "bg-[#FFFFFF] border border-[#E5E7EB] text-[#0D0D0F] hover:bg-[#F6F6F6] active:scale-[0.98]";
    } else if (variant === "outline") {
      variantStyles = disabled
        ? "bg-transparent text-[#9CA3AF] border border-[#E5E7EB] cursor-not-allowed shadow-none"
        : "bg-transparent border border-[#0D0D0F] text-[#0D0D0F] hover:bg-[#F6F6F6] active:scale-[0.98]";
    } else if (variant === "text") {
      variantStyles = disabled
        ? "bg-transparent text-[#9CA3AF] cursor-not-allowed shadow-none"
        : "bg-transparent text-[#0D0D0F] hover:text-[#1D4ED8] shadow-none px-0 py-0 h-auto rounded-none";
    }

    return (
      <button
        ref={ref}
        disabled={disabled}
        className={`${baseStyles} ${variantStyles} ${className}`}
        {...props}
      >
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";
