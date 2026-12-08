'use client';

import React, { useState } from 'react';
import { Trash2, UserPlus, Users } from 'lucide-react';
import { developerApi, type BotApplication } from '@/lib/bots-api';
import { Badge, Button, Card, Input } from '@/components/ui/primitives';

export function TeamTab({
  bot,
  onUpdated,
}: {
  bot: BotApplication;
  onUpdated: (next: BotApplication) => void;
}) {
  const [memberInput, setMemberInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!memberInput.trim()) return;
    setSaving(true);
    setError(null);
    try {
      const updated = await developerApi.addTeamMember(bot.id, memberInput);
      onUpdated(updated);
      setMemberInput('');
    } catch (err: any) {
      setError(err?.message || 'Could not add team member');
    } finally {
      setSaving(false);
    }
  };

  const handleRemove = async (memberId: string) => {
    setError(null);
    try {
      const updated = await developerApi.removeTeamMember(bot.id, memberId);
      onUpdated(updated);
    } catch (err: any) {
      setError(err?.message || 'Could not remove team member');
    }
  };

  return (
    <Card className="space-y-4">
      <div className="flex items-start gap-3">
        <Users className="w-5 h-5 text-indigo-400 mt-0.5 shrink-0" />
        <div>
          <h3 className="text-base font-semibold">Team Management</h3>
          <p className="text-xs text-zinc-400">
            Invite other Nebron developers by @username or userId to manage commands, webhooks, and tokens.
          </p>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-300">
          {error}
        </div>
      )}

      <form onSubmit={handleAdd} className="flex items-center gap-2">
        <Input
          value={memberInput}
          onChange={(e) => setMemberInput(e.target.value)}
          placeholder="Enter @username or 24-char userId"
        />
        <Button type="submit" disabled={saving || !memberInput.trim()}>
          <UserPlus className="w-4 h-4" />
          Add Collaborator
        </Button>
      </form>

      <div className="space-y-2 pt-2">
        {(bot.teamMemberIds || [bot.ownerId]).map((memberId) => {
          const isOwner = memberId === bot.ownerId;
          return (
            <div
              key={memberId}
              className="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-950/60 px-3.5 py-2.5"
            >
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs text-zinc-200">{memberId}</span>
                {isOwner ? (
                  <Badge variant="indigo">Owner</Badge>
                ) : (
                  <Badge>Developer</Badge>
                )}
              </div>
              {!isOwner && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => void handleRemove(memberId)}
                  aria-label={`Remove ${memberId}`}
                >
                  <Trash2 className="w-4 h-4 text-red-400" />
                </Button>
              )}
            </div>
          );
        })}
      </div>
    </Card>
  );
}
