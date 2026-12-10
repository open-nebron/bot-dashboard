'use client';

import React, { useState } from 'react';
import { Bot, Check, Copy, X } from 'lucide-react';
import {
  combineIntentsBitmask,
  developerApi,
  GATEWAY_INTENTS,
  type BotApplication,
} from '@/lib/bots-api';
import { Button, Input, Textarea } from '@/components/ui/primitives';

export function CreateBotDialog({
  open,
  onClose,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  onCreated: (bot: BotApplication) => void;
}) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [selectedIntents, setSelectedIntents] = useState<number[]>([1, 4, 8, 64]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdResult, setCreatedResult] = useState<{
    bot: BotApplication;
    token: string;
    clientSecret: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const toggleIntent = (bit: number) => {
    setSelectedIntents((prev) =>
      prev.includes(bit) ? prev.filter((b) => b !== bit) : [...prev, bit]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Bot name is required');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const res = await developerApi.createBot({
        name: name.trim(),
        description: description.trim(),
        avatarUrl: avatarUrl.trim() ? avatarUrl.trim() : null,
        flags: combineIntentsBitmask(selectedIntents),
      });
      setCreatedResult(res);
      onCreated(res.bot);
    } catch (err: any) {
      setError(err?.message || 'Failed creating bot application');
    } finally {
      setSubmitting(false);
    }
  };

  const resetAndClose = () => {
    setName('');
    setDescription('');
    setAvatarUrl('');
    setSelectedIntents([1, 4, 8, 64]);
    setCreatedResult(null);
    setError(null);
    setCopied(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-xl rounded-2xl border border-zinc-800 bg-zinc-950 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-800">
          <div className="flex items-center gap-2">
            <Bot className="w-5 h-5 text-indigo-400" />
            <h2 className="text-base font-semibold">
              {createdResult ? 'Bot Created' : 'Create New Bot Application'}
            </h2>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            className="p-1 text-zinc-400 hover:text-zinc-100 rounded"
            aria-label="Close dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {createdResult ? (
          <div className="p-5 space-y-4">
            <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3.5 text-xs text-amber-200">
              Save your Bot Token now. For security, Nebron stores only a SHA-256 hash and will not show this token again unless you regenerate it.
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-400">Bot Token</label>
              <div className="flex items-center gap-2">
                <Input readOnly value={createdResult.token} className="font-mono text-xs" />
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    navigator.clipboard?.writeText(createdResult.token);
                    setCopied(true);
                  }}
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  {copied ? 'Copied' : 'Copy'}
                </Button>
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-400">OAuth2 Client Secret</label>
              <Input readOnly value={createdResult.clientSecret} className="font-mono text-xs" />
            </div>
            <div className="flex justify-end pt-2">
              <Button type="button" onClick={resetAndClose}>
                Done
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-5 space-y-4 max-h-[80vh] overflow-y-auto">
            {error && (
              <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-300">
                {error}
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-300">Bot Name *</label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. ModerationAssistant"
                maxLength={80}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-300">Description</label>
              <Textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe what your bot does..."
                maxLength={400}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-300">Avatar URL (optional)</label>
              <Input
                value={avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
                placeholder="https://example.com/bot-avatar.png"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium text-zinc-300">Agent Scopes</label>
              <div className="space-y-2">
                {GATEWAY_INTENTS.map((intent) => {
                  const checked = selectedIntents.includes(intent.bit);
                  return (
                    <label
                      key={intent.key}
                      className="flex items-start gap-2.5 rounded-lg border border-zinc-800 bg-zinc-900/60 p-2.5 cursor-pointer hover:border-zinc-700"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleIntent(intent.bit)}
                        className="mt-0.5 rounded border-zinc-700 bg-zinc-900"
                      />
                      <div>
                        <div className="text-xs font-semibold text-zinc-100">{intent.label}</div>
                        <div className="text-[11px] text-zinc-400">{intent.description}</div>
                      </div>
                    </label>
                  );
                })}
              </div>
              {selectedIntents.includes(1 << 7) && (
                <div
                  title="Bots in Voice Channels can record audio depending on your local laws. Ensure you have consent."
                  className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-200"
                >
                  <span className="font-semibold">Voice Permissions:</span> Bots in Voice Channels can record audio depending on your local laws. Ensure you have consent.
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={resetAndClose}>
                Cancel
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? 'Creating...' : 'Create Bot'}
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
