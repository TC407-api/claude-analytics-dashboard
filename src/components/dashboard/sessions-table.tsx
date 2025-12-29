"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { SessionStats } from "@/lib/types";
import { format } from "date-fns";

interface SessionsTableProps {
  sessions: SessionStats[];
}

export function SessionsTable({ sessions }: SessionsTableProps) {
  const formatDuration = (minutes: number) => {
    if (minutes < 1) return "<1m";
    if (minutes < 60) return `${Math.round(minutes)}m`;
    const hours = Math.floor(minutes / 60);
    const mins = Math.round(minutes % 60);
    return `${hours}h ${mins}m`;
  };

  const topTools = (tools: Record<string, number>) => {
    return Object.entries(tools)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([name]) => name);
  };

  return (
    <Card className="col-span-4">
      <CardHeader>
        <CardTitle>Recent Sessions</CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[400px]">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Session</TableHead>
                <TableHead>Started</TableHead>
                <TableHead>Duration</TableHead>
                <TableHead>Tokens</TableHead>
                <TableHead>Cost</TableHead>
                <TableHead>Tools</TableHead>
                <TableHead>Top Tools</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sessions.map((session) => (
                <TableRow key={session.sessionId}>
                  <TableCell className="font-mono text-xs">
                    {session.sessionId.slice(0, 8)}...
                  </TableCell>
                  <TableCell className="text-sm">
                    {format(session.startTime, "MMM d, HH:mm")}
                  </TableCell>
                  <TableCell>{formatDuration(session.duration)}</TableCell>
                  <TableCell>{session.tokens.toLocaleString()}</TableCell>
                  <TableCell>${session.cost.toFixed(4)}</TableCell>
                  <TableCell>{session.toolCalls}</TableCell>
                  <TableCell>
                    <div className="flex gap-1 flex-wrap">
                      {topTools(session.tools).map((tool) => (
                        <Badge
                          key={tool}
                          variant="secondary"
                          className="text-xs"
                        >
                          {tool}
                        </Badge>
                      ))}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
