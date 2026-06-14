"use client";

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { mockRiskDistribution } from "@/lib/mock/data";
import type { RiskDistribution } from "@/types";

const data: RiskDistribution[] = mockRiskDistribution;

const totalCount = data.reduce((sum, d) => sum + d.count, 0);

function CustomTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: { payload: RiskDistribution }[];
}) {
  if (!active || !payload?.[0]) return null;
  const item = payload[0].payload;
  return (
    <div className="rounded-lg border bg-white px-3 py-2 shadow-md">
      <p className="text-sm font-medium" style={{ color: item.color }}>
        {item.level}
      </p>
      <p className="text-xs text-muted-foreground">{item.count}个项目</p>
    </div>
  );
}

export function RiskDistributionChart() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>项目风险等级分布</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col items-center">
          <div className="h-[200px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="count"
                  stroke="none"
                >
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          {/* Center text overlay */}
          <div className="-mt-[130px] mb-[70px] flex flex-col items-center">
            <span className="text-2xl font-bold">{totalCount}</span>
            <span className="text-xs text-muted-foreground">项目总数</span>
          </div>
          {/* Legend */}
          <div className="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-1">
            {data.map((item) => (
              <div key={item.level} className="flex items-center gap-1.5">
                <span
                  className="inline-block h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-xs text-muted-foreground">
                  {item.level}({item.count})
                </span>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
