'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Copy, Plus, Trash2, Webhook } from 'lucide-react';
import {
  developerApi,
  type BotApplication,
  type IncomingWebhookItem,
} from '@/lib/bots-api';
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

  // Incoming no-code webhooks
  const [incoming, setIncoming] = useState<IncomingWebhookItem[]>([]);
  const [channelId, setChannelId] = useState('');
  const [webhookName, setWebhookName] = useState('');
  const [creatingIncoming, setCreatingIncoming] = useState(false);
  const [newlyCreatedUrl, setNewlyCreatedUrl] = useState<string | null>(null);

  const loadIncoming = useCallback(async () => {
    try {
      const items = await developerApi.listIncomingWebhooks(bot.id);
      setIncoming(items);
    } catch {
      // ignore if empty
    }
  }, [bot.id]);

  useEffect(() => {
    void loadIncoming();
  }, [loadIncoming]);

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

  const handleCreateIncoming = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!channelId.trim()) return;
    setCreatingIncoming(true);
    setError(null);
    try {
      const created = await developerApi.createIncomingWebhook(bot.id, {
        channelId: channelId.trim(),
        ...(webhookName.trim() ? { name: webhookName.trim() } : {}),
      });
      setIncoming((prev) => [created, ...prev]);
      setNewlyCreatedUrl(created.url || created.path);
      setChannelId('');
      setWebhookName('');
    } catch (err: any) {
      setError(err?.message || 'Failed creating incoming webhook');
    } finally {
      setCreatingIncoming(false);
    }
  };

  const handleDeleteIncoming = async (webhookId: string) => {
    await developerApi.deleteIncomingWebhook(bot.id, webhookId);
    setIncoming((prev) => prev.filter((w) => w.webhookId !== webhookId));
  };

  return (
    <div className="space-y-6">
      <Card className="space-y-4">
        <div className="flex items-start gap-3">
          <Webhook className="w-5 h-5 text-indigo-400 mt-0.5 shrink-0" />
          <div>
            <h3 className="text-base font-semibold">Incoming Channel Webhooks (No-Code)</h3>
            <p className="text-xs text-zinc-400">
              Create a unique URL bound to a channel so CI/CD scripts or external tools can POST {'{ content, cards }'} directly to publish as this bot.
            </p>
          </div>
        </div>

        {newlyCreatedUrl && (
          <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-3 space-y-2">
            <div className="text-xs font-semibold text-emerald-300">
              Webhook URL created (copy now, token is only shown once):
            </div>
            <div className="flex items-center gap-2">
              <Input readOnly value={newlyCreatedUrl} className="font-mono text-xs" />
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => void navigator.clipboard?.writeText(newlyCreatedUrl)}
              >
                <Copy className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>
        )}

        <form onSubmit={handleCreateIncoming} className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <Input
            value={channelId}
            onChange={(e) => setChannelId(e.target.value)}
            placeholder="Target Channel / Conversation ID"
            className="text-xs font-mono"
            required
          />
          <Input
            value={webhookName}
            onChange={(e) => setWebhookName(e.target.value)}
            placeholder="Webhook label (e.g. Deploy Notifier)"
            className="text-xs"
          />
          <Button type="submit" disabled={creatingIncoming}>
            <Plus className="w-4 h-4 mr-1.5" />
            {creatingIncoming ? 'Creating...' : 'Create Webhook'}
          </Button>
        </form>

        {incoming.length > 0 && (
          <div className="space-y-2">
            {incoming.map((w) => (
              <div
                key={w.webhookId}
                className="flex items-center justify-between gap-3 rounded-lg border border-zinc-800 bg-zinc-950/60 px-3 py-2 text-xs"
              >
                <div className="min-w-0">
                  <div className="font-medium text-zinc-200">{w.name}</div>
                  <div className="text-[11px] font-mono text-zinc-400 truncate">
                    Channel: {w.channelId} · {w.path}
                  </div>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => void handleDeleteIncoming(w.webhookId)}
                >
                  <Trash2 className="w-3.5 h-3.5 text-red-400" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card className="space-y-4">
        <div className="flex items-start gap-3">
          <Webhook className="w-5 h-5 text-indigo-400 mt-0.5 shrink-0" />
          <div>
            <h3 className="text-base font-semibold">Outgoing Gateway Event Webhook</h3>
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
    </div>
  );
}
