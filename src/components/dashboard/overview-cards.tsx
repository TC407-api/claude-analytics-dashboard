"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Activity, DollarSign, Hash, Zap } from "lucide-react";

interface OverviewCardsProps {
  totalTokens: number;
  totalCost: number;
  totalSessions: number;
  totalToolCalls: number;
}

export function OverviewCards({
  totalTokens,
  totalCost,
  totalSessions,
  totalToolCalls,
}: OverviewCardsProps) {
  const formatNumber = (n: number) => {
    if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
    if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
    return n.toString();
  };

  const cards = [
    {
      title: "Total Tokens",
      value: formatNumber(totalTokens),
      icon: Hash,
      description: "Tokens processed",
    },
    {
      title: "Total Cost",
      value: `$${totalCost.toFixed(2)}`,
      icon: DollarSign,
      description: "Estimated cost",
    },
    {
      title: "Sessions",
      value: totalSessions.toString(),
      icon: Activity,
      description: "Unique sessions",
    },
    {
      title: "Tool Calls",
      value: formatNumber(totalToolCalls),
      icon: Zap,
      description: "Total tool invocations",
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => (
        <Card key={card.title}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{card.title}</CardTitle>
            <card.icon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{card.value}</div>
            <p className="text-xs text-muted-foreground">{card.description}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
