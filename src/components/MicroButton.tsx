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
      "bg-[#432f2e] text-[#feefb8] border border-[#feefb8]/25 hover:bg-[#563d3b] shadow-md",
    secondary:
      "bg-[#feefb8] text-[#432f2e] border border-[#432f2e]/25 hover:bg-[#fff6d6] hover:border-[#432f2e]/50 shadow-sm",
    ghost:
      "bg-[#c4dae8]/20 text-[#feefb8] border border-[#feefb8]/35 hover:bg-[#c4dae8]/35",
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
