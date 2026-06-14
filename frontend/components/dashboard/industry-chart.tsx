"use client";

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { mockIndustryDistribution } from "@/lib/mock/data";
import type { IndustryDistribution } from "@/types";

const data: IndustryDistribution[] = mockIndustryDistribution;

const COLORS = ["#3B82F6", "#8B5CF6", "#22C55E", "#F59E0B", "#EC4899", "#06B6D4"];

function CustomTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: { payload: IndustryDistribution }[];
}) {
  if (!active || !payload?.[0]) return null;
  const item = payload[0].payload;
  return (
    <div className="rounded-lg border bg-white px-3 py-2 shadow-md">
      <p className="text-sm font-medium">{item.industry}</p>
      <p className="text-xs text-muted-foreground">
        {item.count}个项目 · {item.percentage}%
      </p>
    </div>
  );
}

const renderLabel = ({
  cx,
  cy,
  midAngle,
  innerRadius,
  outerRadius,
  name,
  percent,
}: {
  cx?: number;
  cy?: number;
  midAngle?: number;
  innerRadius?: number;
  outerRadius?: number;
  name?: string;
  percent?: number;
}) => {
  const RADIAN = Math.PI / 180;
  const _cx = cx ?? 0;
  const _cy = cy ?? 0;
  const _midAngle = midAngle ?? 0;
  const _innerRadius = innerRadius ?? 0;
  const _outerRadius = outerRadius ?? 0;
  const radius = _innerRadius + (_outerRadius - _innerRadius) * 1.4;
  const x = _cx + radius * Math.cos(-_midAngle * RADIAN);
  const y = _cy + radius * Math.sin(-_midAngle * RADIAN);

  return (
    <text
      x={x}
      y={y}
      fill="#64748B"
      textAnchor={x > _cx ? "start" : "end"}
      dominantBaseline="central"
      fontSize={11}
    >
      {name} {((percent ?? 0) * 100).toFixed(0)}%
    </text>
  );
};

export function IndustryChart() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>客户行业分布</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[260px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                outerRadius={75}
                dataKey="count"
                nameKey="industry"
                stroke="none"
                label={renderLabel}
                labelLine={false}
              >
                {data.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
