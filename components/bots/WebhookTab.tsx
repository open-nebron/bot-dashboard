'use client';

import React, { useState } from 'react';
import { Webhook } from 'lucide-react';
import { developerApi, type BotApplication } from '@/lib/bots-api';
import { Button, Card, Input } from '@/components/ui/primitives';

export function WebhookTab({
  bot,
  onUpdated,
}: {
  bot: BotApplication;
  onUpdated: (next: BotApplication) => void;
}) {
  const [url, setUrl] = useState(bot.webhookUrl || '');
  const [secret, setSecret] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    setError(null);
    try {
      const updated = await developerApi.updateWebhook(
        bot.id,
        url.trim() ? url.trim() : null,
        secret.trim() ? secret.trim() : undefined
      );
      onUpdated(updated);
      setSecret('');
      setMessage(
        updated.webhookUrl
          ? 'Webhook endpoint saved. Offline gateway events will POST to this URL.'
          : 'Webhook URL cleared.'
      );
    } catch (err: any) {
      setError(err?.message || 'Failed updating webhook settings');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card className="space-y-4">
      <div className="flex items-start gap-3">
        <Webhook className="w-5 h-5 text-indigo-400 mt-0.5 shrink-0" />
        <div>
          <h3 className="text-base font-semibold">Webhook Fallback Setup</h3>
          <p className="text-xs text-zinc-400">
            When no WebSocket Gateway shard is connected, bot_gateway POSTs JSON events to your webhook endpoint with X-Nebron-Event and X-Nebron-Signature-256 headers.
          </p>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-300">
          {error}
        </div>
      )}
      {message && (
        <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300">
          {message}
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-4">
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-zinc-300">Webhook Endpoint URL</label>
          <Input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://my-bot-server.example.com/nebron/events"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-zinc-300">
            HMAC Signing Secret (optional, min 8 chars)
          </label>
          <Input
            type="password"
            value={secret}
            onChange={(e) => setSecret(e.target.value)}
            placeholder="Leave empty to keep existing secret"
          />
        </div>

        <div className="flex items-center gap-2">
          <Button type="submit" disabled={saving}>
            {saving ? 'Saving...' : 'Save Webhook'}
          </Button>
          {bot.webhookUrl && (
            <Button
              type="button"
              variant="outline"
              disabled={saving}
              onClick={() => {
                setUrl('');
                void developerApi.updateWebhook(bot.id, null).then(onUpdated);
              }}
            >
              Clear Webhook
            </Button>
          )}
        </div>
      </form>
    </Card>
  );
}
