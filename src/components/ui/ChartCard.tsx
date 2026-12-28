"use client";

import React, { useEffect, useRef, useState } from "react";
import { Card } from "@/components/ui/Card";

interface ChartCardProps {
  title: string;
  subtitle?: string;
  height?: number;
  rightSlot?: React.ReactNode;
  children: React.ReactNode;
}

/**
 * Wraps chart content with a ResizeObserver guard so Recharts never renders
 * inside a 0x0 or display:none container (e.g. Next.js Activity hidden routes).
 */
export function ChartCard({
  title,
  subtitle,
  height = 260,
  rightSlot,
  children,
}: ChartCardProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [canRender, setCanRender] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const update = () => {
      const rect = el.getBoundingClientRect();
      setCanRender(rect.width > 10 && rect.height > 10);
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <Card className="p-4 sm:p-5">
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {title}
          </h2>
          {subtitle && (
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {subtitle}
            </p>
          )}
        </div>
        {rightSlot}
      </div>
      <div ref={containerRef} style={{ height }} className="w-full min-w-0">
        {canRender ? (
          children
        ) : (
          <div className="flex h-full w-full items-center justify-center rounded-lg bg-slate-50 text-xs text-slate-400 dark:bg-slate-800/40">
            Loading chart...
          </div>
        )}
      </div>
    </Card>
  );
}
