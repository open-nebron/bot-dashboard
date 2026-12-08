'use client';

import React from 'react';
import { Activity, MessageSquare, Radio, RefreshCw, Zap } from 'lucide-react';
import type { BotAnalytics } from '@/lib/bots-api';
import { Badge, Button, Card } from '@/components/ui/primitives';

function formatUptime(totalSeconds: number): string {
  if (!totalSeconds || totalSeconds < 60) return `${totalSeconds || 0}s`;
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return h > 0 ? `${h}h ${m}m ${s}s` : `${m}m ${s}s`;
}

export function AnalyticsTab({
  analytics,
  loading,
  onRefresh,
}: {
  analytics: BotAnalytics | null;
  loading: boolean;
  onRefresh: () => void;
}) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold">Bot Telemetry & Gateway Uptime</h3>
          <p className="text-xs text-zinc-400">
            Real-time message delivery count, REST API invocations, and WebSocket shard uptime.
          </p>
        </div>
        <Button type="button" variant="outline" size="sm" disabled={loading} onClick={onRefresh}>
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="space-y-2">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Gateway Status</span>
            <Radio className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={analytics?.isOnline ? 'success' : 'default'}>
              {analytics?.isOnline ? 'Online' : 'Offline'}
            </Badge>
            <span className="text-xs text-zinc-400">
              {analytics?.activeConnections ?? 0} shards
            </span>
          </div>
        </Card>

        <Card className="space-y-1.5">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Messages Sent</span>
            <MessageSquare className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-2xl font-bold">{analytics?.messageCount ?? 0}</div>
        </Card>

        <Card className="space-y-1.5">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>REST API Calls</span>
            <Zap className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold">{analytics?.apiCalls ?? 0}</div>
        </Card>

        <Card className="space-y-1.5">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>WS Uptime</span>
            <Activity className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold">
            {formatUptime(analytics?.wsUptimeSeconds ?? 0)}
          </div>
        </Card>
      </div>
    </div>
  );
}
