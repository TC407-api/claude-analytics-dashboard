import {
  ToolEvent,
  CostEntry,
  DashboardData,
  SessionStats,
  DailyStats,
  ToolStats,
} from "./types";

const LOGS_DIR =
  process.env.CLAUDE_LOGS_DIR || "C:\\Users\\Travi\\.claude\\logs";

export async function parseEventsFile(): Promise<ToolEvent[]> {
  if (typeof window !== "undefined") {
    throw new Error("This function must be called from server-side");
  }

  const fs = await import("fs/promises");
  const path = await import("path");

  const eventsPath = path.join(LOGS_DIR, "events.jsonl");

  try {
    const content = await fs.readFile(eventsPath, "utf-8");
    const lines = content.trim().split("\n").filter(Boolean);

    return lines
      .map((line) => {
        try {
          return JSON.parse(line) as ToolEvent;
        } catch {
          return null;
        }
      })
      .filter((e): e is ToolEvent => e !== null);
  } catch (error) {
    console.error("Error reading events file:", error);
    return [];
  }
}

export async function parseCostsFile(): Promise<CostEntry[]> {
  if (typeof window !== "undefined") {
    throw new Error("This function must be called from server-side");
  }

  const fs = await import("fs/promises");
  const path = await import("path");

  const costsPath = path.join(LOGS_DIR, "costs.csv");

  try {
    const content = await fs.readFile(costsPath, "utf-8");
    const lines = content.trim().split("\n");

    return lines.slice(1).map((line) => {
      const values = line.split(",");
      // Handle two CSV formats:
      // Old (5 cols): timestamp,sessionId,project,estimatedTokens,estimatedCost
      // New (7 cols): timestamp,sessionId,project,toolName,estimatedTokens,estimatedCost,isMCP
      const isNewFormat = values.length >= 7;
      const tokensIdx = isNewFormat ? 4 : 3;
      const costIdx = isNewFormat ? 5 : 4;

      return {
        timestamp: values[0],
        sessionId: values[1],
        project: values[2],
        estimatedTokens: parseInt(values[tokensIdx]) || 0,
        estimatedCost: parseFloat(values[costIdx]) || 0,
      };
    });
  } catch (error) {
    console.error("Error reading costs file:", error);
    return [];
  }
}

export async function getDashboardData(): Promise<DashboardData> {
  const [events, costs] = await Promise.all([
    parseEventsFile(),
    parseCostsFile(),
  ]);

  // Calculate totals from costs
  const totalTokens = costs.reduce((sum, c) => sum + c.estimatedTokens, 0);
  const totalCost = costs.reduce((sum, c) => sum + c.estimatedCost, 0);

  // Get unique sessions
  const sessionIds = new Set([
    ...events.map((e) => e.sessionId),
    ...costs.map((c) => c.sessionId),
  ]);
  const totalSessions = sessionIds.size;
  const totalToolCalls = events.length;

  // Calculate daily stats
  const dailyMap = new Map<string, DailyStats>();

  for (const cost of costs) {
    const date = cost.timestamp.split("T")[0];
    const existing = dailyMap.get(date) || {
      date,
      tokens: 0,
      cost: 0,
      sessions: 0,
      toolCalls: 0,
    };
    existing.tokens += cost.estimatedTokens;
    existing.cost += cost.estimatedCost;
    dailyMap.set(date, existing);
  }

  // Add session and tool counts per day
  const sessionsPerDay = new Map<string, Set<string>>();
  for (const event of events) {
    const date = event.timestamp.split("T")[0];
    if (!sessionsPerDay.has(date)) {
      sessionsPerDay.set(date, new Set());
    }
    sessionsPerDay.get(date)!.add(event.sessionId);

    const existing = dailyMap.get(date);
    if (existing) {
      existing.toolCalls++;
    }
  }

  for (const [date, sessions] of sessionsPerDay) {
    const existing = dailyMap.get(date);
    if (existing) {
      existing.sessions = sessions.size;
    }
  }

  const dailyStats = Array.from(dailyMap.values())
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-14); // Last 14 days

  // Calculate tool stats
  const toolCounts = new Map<string, number>();
  for (const event of events) {
    const count = toolCounts.get(event.toolName) || 0;
    toolCounts.set(event.toolName, count + 1);
  }

  const toolStats: ToolStats[] = Array.from(toolCounts.entries())
    .map(([name, count]) => ({
      name,
      count,
      percentage: (count / totalToolCalls) * 100,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  // Calculate session stats
  const sessionMap = new Map<
    string,
    { events: ToolEvent[]; costs: CostEntry[] }
  >();

  for (const event of events) {
    if (!sessionMap.has(event.sessionId)) {
      sessionMap.set(event.sessionId, { events: [], costs: [] });
    }
    sessionMap.get(event.sessionId)!.events.push(event);
  }

  for (const cost of costs) {
    if (!sessionMap.has(cost.sessionId)) {
      sessionMap.set(cost.sessionId, { events: [], costs: [] });
    }
    sessionMap.get(cost.sessionId)!.costs.push(cost);
  }

  const sessions: SessionStats[] = Array.from(sessionMap.entries())
    .map(([sessionId, data]) => {
      const timestamps = [
        ...data.events.map((e) => new Date(e.timestamp)),
        ...data.costs.map((c) => new Date(c.timestamp)),
      ].filter((d) => !isNaN(d.getTime()));

      if (timestamps.length === 0) {
        return null;
      }

      const startTime = new Date(
        Math.min(...timestamps.map((d) => d.getTime())),
      );
      const endTime = new Date(Math.max(...timestamps.map((d) => d.getTime())));
      const duration = (endTime.getTime() - startTime.getTime()) / (1000 * 60);

      const toolCallsCount = data.events.length;
      const tokens = data.costs.reduce((sum, c) => sum + c.estimatedTokens, 0);
      const cost = data.costs.reduce((sum, c) => sum + c.estimatedCost, 0);

      const tools: Record<string, number> = {};
      for (const event of data.events) {
        tools[event.toolName] = (tools[event.toolName] || 0) + 1;
      }

      return {
        sessionId,
        startTime,
        endTime,
        duration,
        toolCalls: toolCallsCount,
        tokens,
        cost,
        tools,
      };
    })
    .filter((s): s is SessionStats => s !== null)
    .sort((a, b) => b.startTime.getTime() - a.startTime.getTime())
    .slice(0, 50);

  // Get recent events
  const recentEvents = events
    .sort(
      (a, b) =>
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
    )
    .slice(0, 100);

  return {
    totalTokens,
    totalCost,
    totalSessions,
    totalToolCalls,
    dailyStats,
    toolStats,
    sessions,
    recentEvents,
  };
}
