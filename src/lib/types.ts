export interface ToolEvent {
  sessionId: string;
  workingDir: string;
  toolName: string;
  timestamp: string;
  filePath?: string;
  hookType: string;
  toolInput?: Record<string, unknown>;
  toolOutput?: string;
  projectDir?: string;
}

export interface CostEntry {
  timestamp: string;
  sessionId: string;
  project: string;
  estimatedTokens: number;
  estimatedCost: number;
}

export interface SubagentEvent {
  timestamp: string;
  hookType: string;
  sessionId: string;
  transcriptPath?: string;
  projectDir?: string;
  cwd?: string;
}

export interface SessionStats {
  sessionId: string;
  startTime: Date;
  endTime: Date;
  duration: number; // minutes
  toolCalls: number;
  tokens: number;
  cost: number;
  tools: Record<string, number>;
}

export interface DailyStats {
  date: string;
  tokens: number;
  cost: number;
  sessions: number;
  toolCalls: number;
}

export interface ToolStats {
  name: string;
  count: number;
  percentage: number;
}

export interface DashboardData {
  totalTokens: number;
  totalCost: number;
  totalSessions: number;
  totalToolCalls: number;
  dailyStats: DailyStats[];
  toolStats: ToolStats[];
  sessions: SessionStats[];
  recentEvents: ToolEvent[];
}
