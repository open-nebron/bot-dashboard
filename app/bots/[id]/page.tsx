'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  Activity,
  ArrowLeft,
  Bot,
  ExternalLink,
  KeyRound,
  Settings,
  Terminal,
  Users,
  Webhook,
} from 'lucide-react';
import {
  BOT_PERMISSION_PRESETS,
  combineIntentsBitmask,
  computePermissionsString,
  developerApi,
  extractSelectedIntentBits,
  GATEWAY_INTENTS,
  type BotAnalytics,
  type BotApplication,
  type BotCommand,
} from '@/lib/bots-api';
import { Badge, Button, Card, Input, Textarea } from '@/components/ui/primitives';
import { CommandBuilderTab } from '@/components/bots/CommandBuilderTab';
import { TokenManagerTab } from '@/components/bots/TokenManagerTab';
import { WebhookTab } from '@/components/bots/WebhookTab';
import { TeamTab } from '@/components/bots/TeamTab';
import { AnalyticsTab } from '@/components/bots/AnalyticsTab';
import { AuditLogsTab } from '@/components/bots/AuditLogsTab';
import { VerificationTab } from '@/components/bots/VerificationTab';
import { FileText, ShieldCheck } from 'lucide-react';

type TabKey = 'overview' | 'commands' | 'token' | 'webhook' | 'team' | 'analytics' | 'audit' | 'verification';

export default function BotManagePage() {
  const params = useParams<{ id: string }>();
  const botId = params?.id;

  const [tab, setTab] = useState<TabKey>('overview');
  const [bot, setBot] = useState<BotApplication | null>(null);
  const [commands, setCommands] = useState<BotCommand[]>([]);
  const [analytics, setAnalytics] = useState<BotAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Overview editable fields
  const [editName, setEditName] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editAvatar, setEditAvatar] = useState('');
  const [editIntents, setEditIntents] = useState<number[]>([]);
  const [editIsPublic, setEditIsPublic] = useState(false);
  const [editFeatured, setEditFeatured] = useState(false);
  const [editCategory, setEditCategory] = useState('Utility');
  const [savingGeneral, setSavingGeneral] = useState(false);
  const [generalMsg, setGeneralMsg] = useState<string | null>(null);

  // OAuth2 URL Generator
  const [selectedPerms, setSelectedPerms] = useState<bigint[]>([
    BOT_PERMISSION_PRESETS[0].bit,
    BOT_PERMISSION_PRESETS[1].bit,
  ]);
  const [loadingAnalytics, setLoadingAnalytics] = useState(false);

  const loadAll = useCallback(async () => {
    if (!botId) return;
    setLoading(true);
    setError(null);
    try {
      const [botData, cmdList, stats] = await Promise.all([
        developerApi.getManageBot(botId),
        developerApi.listCommands(botId),
        developerApi.getAnalytics(botId),
      ]);
      setBot(botData);
      setEditName(botData.name);
      setEditDesc(botData.description);
      setEditAvatar(botData.avatarUrl || '');
      setEditIntents(extractSelectedIntentBits(botData.flags));
      setEditIsPublic(Boolean(botData.isPublic));
      setEditFeatured(Boolean(botData.featured));
      setEditCategory(botData.category || 'Utility');
      setCommands(cmdList);
      setAnalytics(stats);
    } catch (err: any) {
      setError(err?.message || 'Failed loading bot');
    } finally {
      setLoading(false);
    }
  }, [botId]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const refreshCommands = async () => {
    if (!botId) return;
    const cmdList = await developerApi.listCommands(botId);
    setCommands(cmdList);
  };

  const refreshAnalytics = async () => {
    if (!botId) return;
    setLoadingAnalytics(true);
    try {
      const stats = await developerApi.getAnalytics(botId);
      setAnalytics(stats);
    } finally {
      setLoadingAnalytics(false);
    }
  };

  const handleSaveGeneral = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!botId) return;
    setSavingGeneral(true);
    setGeneralMsg(null);
    try {
      const updated = await developerApi.updateBot(botId, {
        name: editName.trim(),
        description: editDesc.trim(),
        avatarUrl: editAvatar.trim() ? editAvatar.trim() : null,
        flags: combineIntentsBitmask(editIntents),
        isPublic: editIsPublic,
        featured: editFeatured,
        category: editCategory,
      });
      setBot(updated);
      setGeneralMsg('Bot settings and Scopes saved.');
    } catch (err: any) {
      setError(err?.message || 'Could not update bot');
    } finally {
      setSavingGeneral(false);
    }
  };

  const permValue = computePermissionsString(selectedPerms);
  const webPublicUrl =
    process.env.NEXT_PUBLIC_WEB_URL || 'http://localhost:3000';
  const installUrl = bot
    ? `${webPublicUrl}/bots/authorize/${encodeURIComponent(bot.id)}?permissions=${encodeURIComponent(permValue)}&scope=bot+applications.commands`
    : '';

  const TABS: Array<{ key: TabKey; label: string; icon: React.ReactNode }> = [
    { key: 'overview', label: 'General & OAuth2', icon: <Settings className="w-4 h-4" /> },
    { key: 'commands', label: 'Custom Triggers', icon: <Terminal className="w-4 h-4" /> },
    { key: 'token', label: 'Token Manager', icon: <KeyRound className="w-4 h-4" /> },
    { key: 'webhook', label: 'Webhook Setup', icon: <Webhook className="w-4 h-4" /> },
    { key: 'team', label: 'Team Management', icon: <Users className="w-4 h-4" /> },
    { key: 'analytics', label: 'Analytics', icon: <Activity className="w-4 h-4" /> },
    { key: 'audit', label: 'Audit Logs', icon: <FileText className="w-4 h-4" /> },
    { key: 'verification', label: 'Verification', icon: <ShieldCheck className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <header className="border-b border-zinc-800 bg-zinc-950/90 sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-zinc-100"
            >
              <ArrowLeft className="w-4 h-4" />
              My Bots
            </Link>
            <span className="text-zinc-700">/</span>
            <div className="flex items-center gap-2">
              <Bot className="w-4 h-4 text-indigo-400" />
              <span className="text-sm font-semibold">{bot?.name || 'Bot Console'}</span>
              <Badge variant="indigo">BOT</Badge>
            </div>
          </div>
          {analytics && (
            <Badge variant={analytics.isOnline ? 'success' : 'default'}>
              {analytics.isOnline ? 'Gateway Online' : 'Gateway Offline'}
            </Badge>
          )}
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-5 py-6">
        {loading ? (
          <Card className="text-sm text-zinc-400 py-10 text-center">
            Loading bot application...
          </Card>
        ) : error && !bot ? (
          <Card className="space-y-3 border-red-500/40 bg-red-500/10">
            <div className="text-sm font-semibold text-red-300">{error}</div>
            <Link href="/" className="inline-block text-xs text-indigo-400 hover:underline">
              Return to My Bots
            </Link>
          </Card>
        ) : bot ? (
          <div className="space-y-4">
            {!bot.isVerified && (bot.flags & (1 << 9)) === 0 && (
              <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-200 flex items-center justify-between gap-2">
                <span>This bot is unverified and may be malicious. Unverified bots cannot exceed 100 Space installs.</span>
                <button
                  type="button"
                  onClick={() => setTab('verification')}
                  className="text-amber-100 font-semibold underline shrink-0"
                >
                  View Verification
                </button>
              </div>
            )}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <aside className="lg:col-span-3 space-y-1">
              {TABS.map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setTab(t.key)}
                  className={`w-full flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors text-left ${
                    tab === t.key
                      ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/40'
                      : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900'
                  }`}
                >
                  {t.icon}
                  <span>{t.label}</span>
                </button>
              ))}
            </aside>

            <section className="lg:col-span-9 space-y-6">
              {tab === 'overview' && (
                <>
                  <Card>
                    <h2 className="text-base font-semibold mb-4">Profile & Agent Scopes</h2>
                    {generalMsg && (
                      <div className="mb-3 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300">
                        {generalMsg}
                      </div>
                    )}
                    <form onSubmit={handleSaveGeneral} className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                          <label className="text-xs font-medium text-zinc-300">Bot Name</label>
                          <Input value={editName} onChange={(e) => setEditName(e.target.value)} />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-xs font-medium text-zinc-300">Avatar URL</label>
                          <Input
                            value={editAvatar}
                            onChange={(e) => setEditAvatar(e.target.value)}
                            placeholder="https://..."
                          />
                        </div>
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-medium text-zinc-300">Description</label>
                        <Textarea
                          rows={2}
                          value={editDesc}
                          onChange={(e) => setEditDesc(e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-medium text-zinc-300">Agent Scopes</label>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {GATEWAY_INTENTS.map((intent) => {
                            const checked = editIntents.includes(intent.bit);
                            return (
                              <label
                                key={intent.key}
                                className="flex items-start gap-2 rounded-lg border border-zinc-800 bg-zinc-950/60 p-2.5 cursor-pointer"
                              >
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() =>
                                    setEditIntents((prev) =>
                                      prev.includes(intent.bit)
                                        ? prev.filter((b) => b !== intent.bit)
                                        : [...prev, intent.bit]
                                    )
                                  }
                                  className="mt-0.5"
                                />
                                <div>
                                  <div className="text-xs font-semibold">{intent.label}</div>
                                  <div className="text-[11px] text-zinc-400">
                                    {intent.description}
                                  </div>
                                </div>
                              </label>
                            );
                          })}
                        </div>
                        {editIntents.includes(1 << 7) && (
                          <div
                            title="Bots in Voice Channels can record audio depending on your local laws. Ensure you have consent."
                            className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-200"
                          >
                            <span className="font-semibold">Voice Permissions:</span> Bots in Voice Channels can record audio depending on your local laws. Ensure you have consent.
                          </div>
                        )}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-lg border border-zinc-800 bg-zinc-950/60 p-3">
                        <label className="flex items-center gap-2 text-xs text-zinc-200 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={editIsPublic}
                            onChange={(e) => setEditIsPublic(e.target.checked)}
                          />
                          <span>List in Public App Directory</span>
                        </label>
                        <label className="flex items-center gap-2 text-xs text-zinc-200 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={editFeatured}
                            onChange={(e) => setEditFeatured(e.target.checked)}
                          />
                          <span>Featured App Slot</span>
                        </label>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-zinc-400">Category</span>
                          <select
                            value={editCategory}
                            onChange={(e) => setEditCategory(e.target.value)}
                            className="h-8 flex-1 rounded-md border border-zinc-800 bg-zinc-900 px-2 text-xs text-zinc-100"
                          >
                            {['Moderation', 'Games', 'Utility', 'AI'].map((cat) => (
                              <option key={cat} value={cat}>
                                {cat}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                      <Button type="submit" disabled={savingGeneral}>
                        {savingGeneral ? 'Saving...' : 'Save Changes'}
                      </Button>
                    </form>
                  </Card>

                  <Card className="space-y-4">
                    <div>
                      <h3 className="text-base font-semibold">OAuth2 Space Install Link</h3>
                      <p className="text-xs text-zinc-400">
                        Select requested BigInt permissions to generate an OAuth2 authorize URL for server admins.
                      </p>
                    </div>
                    <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-200">
                      E2E Encryption is enabled here when a Space activates E2E. Bots cannot read content inside E2E encrypted channels (they receive [Encrypted] metadata only and REST sends return 403).
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {BOT_PERMISSION_PRESETS.map((p) => {
                        const active = selectedPerms.includes(p.bit);
                        return (
                          <label
                            key={p.key}
                            className="flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-950/60 px-3 py-2 text-xs cursor-pointer"
                          >
                            <input
                              type="checkbox"
                              checked={active}
                              onChange={() =>
                                setSelectedPerms((prev) =>
                                  prev.includes(p.bit)
                                    ? prev.filter((b) => b !== p.bit)
                                    : [...prev, p.bit]
                                )
                              }
                            />
                            <span>{p.label}</span>
                          </label>
                        );
                      })}
                    </div>
                    <div className="flex items-center gap-2">
                      <Input readOnly value={installUrl} className="font-mono text-xs" />
                      <a
                        href={installUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-500 bg-indigo-600 px-3 h-9 text-xs font-medium text-white shrink-0"
                      >
                        Open
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </Card>
                </>
              )}

              {tab === 'commands' && (
                <CommandBuilderTab
                  botId={bot.id}
                  commands={commands}
                  onChanged={() => void refreshCommands()}
                />
              )}

              {tab === 'token' && <TokenManagerTab botId={bot.id} />}

              {tab === 'webhook' && <WebhookTab bot={bot} onUpdated={setBot} />}

              {tab === 'team' && <TeamTab bot={bot} onUpdated={setBot} />}

              {tab === 'analytics' && (
                <AnalyticsTab
                  analytics={analytics}
                  loading={loadingAnalytics}
                  onRefresh={() => void refreshAnalytics()}
                />
              )}

              {tab === 'audit' && <AuditLogsTab botId={bot.id} />}

              {tab === 'verification' && <VerificationTab bot={bot} />}
            </section>
          </div>
          </div>
        ) : null}
      </main>
    </div>
  );
}
