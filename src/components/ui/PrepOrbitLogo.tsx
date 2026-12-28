import React from "react";

interface PrepOrbitLogoProps {
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZE_MAP: Record<NonNullable<PrepOrbitLogoProps["size"]>, string> = {
  sm: "h-9 w-9 rounded-xl",
  md: "h-11 w-11 rounded-xl",
  lg: "h-12 w-12 rounded-2xl",
};

export function PrepOrbitLogo({
  size = "md",
  className = "",
}: PrepOrbitLogoProps) {
  return (
    <div
      className={`relative inline-flex shrink-0 items-center justify-center bg-gradient-to-br from-[#0b1f3b] via-[#153e75] to-[#1d4ed8] text-white shadow-sm ring-1 ring-amber-400/25 ${SIZE_MAP[size]} ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 32 32"
        fill="none"
        className="h-[68%] w-[68%]"
        xmlns="http://www.w3.org/2000/svg"
      >
        <ellipse
          cx="16"
          cy="16"
          rx="11.5"
          ry="5.8"
          transform="rotate(-28 16 16)"
          stroke="#FBBF24"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        <circle cx="16" cy="16" r="5" fill="white" fillOpacity="0.96" />
        <circle cx="24.2" cy="10.4" r="2.2" fill="#FBBF24" />
      </svg>
    </div>
  );
}
