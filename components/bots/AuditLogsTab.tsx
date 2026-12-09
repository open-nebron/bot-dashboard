'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { FileText, RefreshCw } from 'lucide-react';
import { developerApi, type BotAuditLogItem } from '@/lib/bots-api';
import { Badge, Button, Card, Input } from '@/components/ui/primitives';

const ACTION_TYPES = [
  '',
  'BAN_MEMBER',
  'KICK_MEMBER',
  'TIMEOUT_MEMBER',
  'ROLE_UPDATE',
  'MESSAGE_CREATE',
  'MESSAGE_EDIT',
  'MESSAGE_DELETE',
  'POST_CREATE',
  'COMMENT_CREATE',
  'WEBHOOK_EXECUTE',
  'THREAD_CREATE',
  'THREAD_UPDATE',
];

export function AuditLogsTab({ botId }: { botId: string }) {
  const [logs, setLogs] = useState<BotAuditLogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionType, setActionType] = useState('');
  const [targetId, setTargetId] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const loadLogs = useCallback(async () => {
    setLoading(true);
    try {
      const items = await developerApi.listAuditLogs(botId, {
        actionType: actionType || undefined,
        targetId: targetId.trim() || undefined,
        from: fromDate || undefined,
        to: toDate || undefined,
      });
      setLogs(items);
    } finally {
      setLoading(false);
    }
  }, [botId, actionType, targetId, fromDate, toDate]);

  useEffect(() => {
    void loadLogs();
  }, [loadLogs]);

  return (
    <Card className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <FileText className="w-5 h-5 text-indigo-400 mt-0.5 shrink-0" />
          <div>
            <h3 className="text-base font-semibold">Audit Logs</h3>
            <p className="text-xs text-zinc-400">
              Every Bot REST call, User App action, and incoming webhook execution is recorded here.
            </p>
          </div>
        </div>
        <Button type="button" size="sm" variant="outline" onClick={() => void loadLogs()}>
          <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
          Refresh
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
        <select
          value={actionType}
          onChange={(e) => setActionType(e.target.value)}
          className="h-9 rounded-lg border border-zinc-800 bg-zinc-950 px-2.5 text-xs text-zinc-100"
        >
          <option value="">All Action Types</option>
          {ACTION_TYPES.filter(Boolean).map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>

        <Input
          value={targetId}
          onChange={(e) => setTargetId(e.target.value)}
          placeholder="Filter by Target ID"
          className="text-xs"
        />

        <Input
          type="date"
          value={fromDate}
          onChange={(e) => setFromDate(e.target.value)}
          className="text-xs"
        />

        <Input
          type="date"
          value={toDate}
          onChange={(e) => setToDate(e.target.value)}
          className="text-xs"
        />
      </div>

      {loading ? (
        <div className="text-xs text-zinc-400 py-8 text-center">Loading audit events...</div>
      ) : logs.length === 0 ? (
        <div className="text-xs text-zinc-400 py-8 text-center">
          No audit log entries match your current filters.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-zinc-800">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-900/80 text-zinc-400 border-b border-zinc-800">
              <tr>
                <th className="px-3 py-2 font-medium">Action Type</th>
                <th className="px-3 py-2 font-medium">Actor</th>
                <th className="px-3 py-2 font-medium">Target</th>
                <th className="px-3 py-2 font-medium">Details</th>
                <th className="px-3 py-2 font-medium">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/80">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-zinc-900/40">
                  <td className="px-3 py-2">
                    <Badge variant="indigo">{log.actionType}</Badge>
                  </td>
                  <td className="px-3 py-2 font-mono text-zinc-300">{log.actorId}</td>
                  <td className="px-3 py-2 font-mono text-zinc-300">{log.targetId}</td>
                  <td className="px-3 py-2 font-mono text-zinc-400 max-w-[240px] truncate">
                    {JSON.stringify(log.metadata ?? {})}
                  </td>
                  <td className="px-3 py-2 text-zinc-400 whitespace-nowrap">
                    {new Date(log.createdAt).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
