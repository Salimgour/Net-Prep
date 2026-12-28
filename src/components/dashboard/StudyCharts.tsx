"use client";

import React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ChartCard } from "@/components/ui/ChartCard";
import { useTracker } from "@/context/TrackerContext";
import { SubjectProgressSummary } from "@/lib/metrics";

interface WeeklyChartItem {
  date: string;
  label: string;
  conceptHrs: number;
  numericalHrs: number;
  pyqHrs: number;
  revisionHrs: number;
  totalHrs: number;
  totalMinutes: number;
  questionsSolved: number;
}

export function WeeklyStudyChart({
  data,
  dailyTargetMinutes,
}: {
  data: WeeklyChartItem[];
  dailyTargetMinutes: number;
}) {
  const { resolvedTheme } = useTracker();
  const isDark = resolvedTheme === "dark";
  const gridColor = isDark ? "#1f2937" : "#e2e8f0";
  const axisColor = isDark ? "#94a3b8" : "#64748b";
  const targetHours = Number((dailyTargetMinutes / 60).toFixed(2));

  return (
    <ChartCard
      title="Weekly Study Hours"
      subtitle={`Last 7 days breakdown vs ${targetHours}h daily target`}
      height={270}
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 10, left: -16, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fill: axisColor, fontSize: 11 }}
            axisLine={{ stroke: gridColor }}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: axisColor, fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            unit="h"
          />
          <Tooltip
            cursor={{ fill: isDark ? "rgba(148,163,184,0.08)" : "rgba(99,102,241,0.06)" }}
            contentStyle={{
              backgroundColor: isDark ? "#0f172a" : "#ffffff",
              borderColor: isDark ? "#334155" : "#e2e8f0",
              borderRadius: "0.75rem",
              fontSize: "12px",
              color: isDark ? "#f1f5f9" : "#0f172a",
            }}
            formatter={(value, name) => [`${Number(value ?? 0).toFixed(2)} hrs`, String(name ?? "")]}
          />
          <Legend wrapperStyle={{ fontSize: "11px" }} />
          <ReferenceLine
            y={targetHours}
            stroke="#6366f1"
            strokeDasharray="4 4"
            label={{
              value: `Goal ${targetHours}h`,
              position: "insideTopRight",
              fill: "#6366f1",
              fontSize: 10,
            }}
          />
          <Bar dataKey="conceptHrs" name="Concept" stackId="a" fill="#4f46e5" radius={[0, 0, 0, 0]} />
          <Bar dataKey="numericalHrs" name="Numerical" stackId="a" fill="#0ea5e9" radius={[0, 0, 0, 0]} />
          <Bar dataKey="pyqHrs" name="PYQ" stackId="a" fill="#10b981" radius={[0, 0, 0, 0]} />
          <Bar dataKey="revisionHrs" name="Revision" stackId="a" fill="#f59e0b" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

export function SubjectProgressChart({
  subjects,
}: {
  subjects: SubjectProgressSummary[];
}) {
  const { resolvedTheme } = useTracker();
  const isDark = resolvedTheme === "dark";
  const gridColor = isDark ? "#1f2937" : "#e2e8f0";
  const axisColor = isDark ? "#94a3b8" : "#64748b";

  const chartData = subjects.map((s) => ({
    name: s.meta.shortName,
    fullName: s.meta.name,
    percent: s.percent,
    completed: s.completedCount,
    total: s.totalTopics,
    color: s.meta.accentColor,
  }));

  return (
    <ChartCard
      title="Subject-wise Syllabus Progress"
      subtitle="Completion percentage across all 12 CS subjects"
      height={270}
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={chartData}
          layout="vertical"
          margin={{ top: 4, right: 16, left: 10, bottom: 0 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke={gridColor} horizontal={false} />
          <XAxis
            type="number"
            domain={[0, 100]}
            tick={{ fill: axisColor, fontSize: 11 }}
            axisLine={{ stroke: gridColor }}
            tickLine={false}
            unit="%"
          />
          <YAxis
            type="category"
            dataKey="name"
            width={82}
            tick={{ fill: axisColor, fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            cursor={{ fill: isDark ? "rgba(148,163,184,0.08)" : "rgba(99,102,241,0.06)" }}
            contentStyle={{
              backgroundColor: isDark ? "#0f172a" : "#ffffff",
              borderColor: isDark ? "#334155" : "#e2e8f0",
              borderRadius: "0.75rem",
              fontSize: "12px",
              color: isDark ? "#f1f5f9" : "#0f172a",
            }}
            formatter={(value, _name, props) => {
              const p = props?.payload as
                | { fullName?: string; completed?: number; total?: number }
                | undefined;
              return [
                `${value ?? 0}% (${p?.completed ?? 0}/${p?.total ?? 0} topics)`,
                p?.fullName ?? "Progress",
              ];
            }}
          />
          <Bar dataKey="percent" radius={[0, 4, 4, 0]} barSize={14}>
            {chartData.map((entry) => (
              <Cell key={entry.name} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
