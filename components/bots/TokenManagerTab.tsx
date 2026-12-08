'use client';

import React, { useState } from 'react';
import { Check, Copy, KeyRound, RefreshCw, ShieldAlert } from 'lucide-react';
import { developerApi } from '@/lib/bots-api';
import { Button, Card, Input } from '@/components/ui/primitives';

export function TokenManagerTab({
  botId,
  onRegenerated,
}: {
  botId: string;
  onRegenerated?: () => void;
}) {
  const [loading, setLoading] = useState(false);
  const [freshToken, setFreshToken] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRegenerate = async () => {
    setLoading(true);
    setError(null);
    setCopied(false);
    try {
      const res = await developerApi.regenerateToken(botId);
      setFreshToken(res.token);
      onRegenerated?.();
    } catch (err: any) {
      setError(err?.message || 'Failed regenerating token');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="space-y-4">
      <div className="flex items-start gap-3">
        <KeyRound className="w-5 h-5 text-indigo-400 mt-0.5 shrink-0" />
        <div>
          <h3 className="text-base font-semibold">Bot Token Manager</h3>
          <p className="text-xs text-zinc-400">
            Tokens grant full REST and WebSocket Gateway access as your bot. Only a SHA-256 hash is persisted in MongoDB.
          </p>
        </div>
      </div>

      <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 flex items-start gap-2.5 text-xs text-amber-200">
        <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
        <span>
          Regenerating your token immediately disconnects active Gateway sessions using the previous token and revokes it permanently.
        </span>
      </div>

      {error && (
        <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-300">
          {error}
        </div>
      )}

      {freshToken && (
        <div className="space-y-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3.5">
          <div className="text-xs font-semibold text-emerald-300">
            New Bot Token (shown once — store this securely)
          </div>
          <div className="flex items-center gap-2">
            <Input readOnly value={freshToken} className="font-mono text-xs" />
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                navigator.clipboard?.writeText(freshToken);
                setCopied(true);
              }}
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copied' : 'Copy'}
            </Button>
          </div>
        </div>
      )}

      <div>
        <Button type="button" variant="danger" disabled={loading} onClick={() => void handleRegenerate()}>
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          {loading ? 'Regenerating...' : 'Regenerate Bot Token'}
        </Button>
      </div>
    </Card>
  );
}
