"use client";

import React from "react";

interface ScoreRingProps {
  score: number;
  label: string;
  size?: number;
  delta?: number;
}

export function ScoreRing({
  score,
  label,
  size = 84,
  delta,
}: ScoreRingProps) {
  const strokeWidth = 7;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, score));
  const offset = circumference - (clamped / 100) * circumference;

  const colorClass =
    clamped >= 80
      ? "text-emerald-600"
      : clamped >= 60
      ? "text-amber-600"
      : "text-rose-600";

  return (
    <div className="flex items-center gap-3">
      <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            className="text-slate-200"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className={`${colorClass} transition-all duration-500`}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xl font-semibold tracking-tight text-slate-900">
            {clamped}
          </span>
          <span className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
            / 100
          </span>
        </div>
      </div>

      <div>
        <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
          {label}
        </p>
        {typeof delta === "number" && delta !== 0 && (
          <span
            className={`mt-1 inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ${
              delta > 0
                ? "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20"
                : "bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/20"
            }`}
          >
            {delta > 0 ? `+${delta} pts` : `${delta} pts`}
          </span>
        )}
      </div>
    </div>
  );
}
