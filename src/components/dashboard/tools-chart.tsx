"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ToolStats } from "@/lib/types";

interface ToolsChartProps {
  toolStats: ToolStats[];
}

export function ToolsChart({ toolStats }: ToolsChartProps) {
  const colors = [
    "bg-violet-500",
    "bg-blue-500",
    "bg-cyan-500",
    "bg-teal-500",
    "bg-green-500",
    "bg-lime-500",
    "bg-yellow-500",
    "bg-orange-500",
    "bg-red-500",
    "bg-pink-500",
  ];

  return (
    <Card className="col-span-3">
      <CardHeader>
        <CardTitle>Top Tools</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {toolStats.map((tool, index) => (
            <div key={tool.name} className="flex items-center gap-4">
              <Badge
                variant="outline"
                className="w-6 h-6 rounded-full flex items-center justify-center p-0 text-xs"
              >
                {index + 1}
              </Badge>
              <div className="flex-1 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium overflow-hidden text-ellipsis whitespace-nowrap max-w-[150px]">
                    {tool.name}
                  </span>
                  <span className="text-sm text-muted-foreground">
                    {tool.count.toLocaleString()}
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-secondary">
                  <div
                    className={`h-2 rounded-full ${colors[index % colors.length]}`}
                    style={{ width: `${tool.percentage}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
