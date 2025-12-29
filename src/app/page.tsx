import { getDashboardData } from "@/lib/data-utils";
import { OverviewCards } from "@/components/dashboard/overview-cards";
import { UsageChart } from "@/components/dashboard/usage-chart";
import { ToolsChart } from "@/components/dashboard/tools-chart";
import { SessionsTable } from "@/components/dashboard/sessions-table";
import { Activity } from "lucide-react";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function Dashboard() {
  const data = await getDashboardData();

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container flex h-16 items-center px-4">
          <Activity className="h-6 w-6 mr-2" />
          <h1 className="text-xl font-semibold">Claude Code Analytics</h1>
        </div>
      </header>

      <main className="container px-4 py-8 space-y-8">
        <OverviewCards
          totalTokens={data.totalTokens}
          totalCost={data.totalCost}
          totalSessions={data.totalSessions}
          totalToolCalls={data.totalToolCalls}
        />

        <div className="grid gap-4 md:grid-cols-7">
          <UsageChart dailyStats={data.dailyStats} />
          <ToolsChart toolStats={data.toolStats} />
        </div>

        <SessionsTable sessions={data.sessions} />
      </main>

      <footer className="border-t py-4">
        <div className="container px-4 text-center text-sm text-muted-foreground">
          Data from ~/.claude/logs • Last updated: {new Date().toLocaleString()}
        </div>
      </footer>
    </div>
  );
}
