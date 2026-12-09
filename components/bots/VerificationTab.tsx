'use client';

import React from 'react';
import { CheckCircle2, ShieldAlert } from 'lucide-react';
import { Badge, Card } from '@/components/ui/primitives';
import type { BotApplication } from '@/lib/bots-api';

const BOT_VERIFIED_FLAG = 1 << 9;

interface VerificationTabProps {
  bot: BotApplication;
}

export function VerificationTab({ bot }: VerificationTabProps) {
  const isVerified = Boolean(bot.isVerified) || (bot.flags & BOT_VERIFIED_FLAG) === BOT_VERIFIED_FLAG;

  return (
    <div className="space-y-4">
      {!isVerified && (
        <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-4 flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="text-sm font-semibold text-red-200">
              This bot is unverified and may be malicious.
            </div>
            <p className="text-xs text-red-300/90">
              Unverified bots are capped at 100 Space installations. Complete verification to unlock unlimited installs and the Verified badge across Nebron.
            </p>
          </div>
        </div>
      )}

      <Card className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold">Bot Verification Status</h3>
            <p className="text-xs text-zinc-400">
              Verified apps carry the VERIFIED flag (1 &lt;&lt; 9) and pass safety &amp; E2E compliance checks.
            </p>
          </div>
          <Badge variant={isVerified ? 'success' : 'default'}>
            {isVerified ? (
              <span className="inline-flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Verified
              </span>
            ) : (
              'Unverified'
            )}
          </Badge>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="rounded-lg border border-zinc-800 bg-zinc-950/60 p-3 space-y-1">
            <div className="text-zinc-400">Install Limit</div>
            <div className="font-semibold text-zinc-100">
              {isVerified ? 'Unlimited Spaces' : 'Maximum 100 Spaces'}
            </div>
          </div>
          <div className="rounded-lg border border-zinc-800 bg-zinc-950/60 p-3 space-y-1">
            <div className="text-zinc-400">Gateway Rate Limit</div>
            <div className="font-semibold text-zinc-100">50 req/s REST • 120 events/min WS</div>
          </div>
        </div>
      </Card>
    </div>
  );
}
