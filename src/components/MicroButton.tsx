"use client";

import React from "react";
import { Check } from "lucide-react";

interface MicroButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "cta" | "primary" | "secondary" | "ghost";
  success?: boolean;
  successLabel?: string;
}

export function MicroButton({
  variant = "secondary",
  success = false,
  successLabel,
  className = "",
  children,
  disabled,
  type = "button",
  ...rest
}: MicroButtonProps) {
  const variantClasses: Record<NonNullable<MicroButtonProps["variant"]>, string> = {
    cta: "btn-micro-cta",
    primary:
      "bg-[#1A0E33] text-white border border-[#2B3E78]/40 hover:bg-[#251548] shadow-md",
    secondary:
      "bg-white/90 text-[#1A0E33] border border-[#2B3E78]/25 hover:bg-white hover:border-[#2B3E78]/50 shadow-sm",
    ghost:
      "bg-transparent text-current border border-white/20 hover:bg-white/10",
  };

  return (
    <button
      type={type}
      disabled={disabled}
      className={`btn-micro rounded-xl px-4 py-2 font-semibold cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 ${
        variantClasses[variant]
      } ${success ? "btn-micro-success" : ""} ${className}`}
      {...rest}
    >
      {success ? (
        <>
          <Check className="h-4 w-4 shrink-0" />
          <span>{successLabel ?? "Done"}</span>
        </>
      ) : (
        children
      )}
    </button>
  );
}
