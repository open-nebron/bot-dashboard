'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Bot, LogOut, Plus, ArrowRight, ShieldCheck } from 'lucide-react';
import {
  clearStoredSession,
  developerApi,
  readStoredSession,
  type BotApplication,
  type DevSessionUser,
} from '@/lib/bots-api';
import { Badge, Button, Card, Input } from '@/components/ui/primitives';
import { CreateBotDialog } from '@/components/bots/CreateBotDialog';

export default function DeveloperDashboardPage() {
  const [hydrated, setHydrated] = useState(false);
  const [sessionUser, setSessionUser] = useState<DevSessionUser | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [bots, setBots] = useState<BotApplication[]>([]);
  const [loadingBots, setLoadingBots] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);

  const loadBots = useCallback(async () => {
    setLoadingBots(true);
    try {
      const list = await developerApi.listMyBots();
      setBots(list);
    } catch {
      // session may have expired
    } finally {
      setLoadingBots(false);
    }
  }, []);

  useEffect(() => {
    const { token, user } = readStoredSession();
    if (token && user) {
      setSessionUser(user);
      void loadBots();
    }
    setHydrated(true);
  }, [loadBots]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoggingIn(true);
    setAuthError(null);
    try {
      const res = await developerApi.login(email.trim(), password);
      setSessionUser(res.user);
      setPassword('');
      await loadBots();
    } catch (err: any) {
      setAuthError(err?.message || 'Login failed');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = () => {
    clearStoredSession();
    setSessionUser(null);
    setBots([]);
  };

  if (!hydrated) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm text-zinc-400">
        Loading Developer Portal...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <header className="border-b border-zinc-800 bg-zinc-950/90 sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
              <Bot className="w-4 h-4 text-white" />
            </div>
            <div>
              <h1 className="text-sm font-bold tracking-tight">Nebron Developer Portal</h1>
              <p className="text-[11px] text-zinc-400">Bots, Slash Commands & Gateway Apps</p>
            </div>
          </div>
          {sessionUser && (
            <div className="flex items-center gap-3">
              <span className="text-xs text-zinc-400 hidden sm:inline">
                {sessionUser.username ? `@${sessionUser.username}` : sessionUser.email || sessionUser.userId}
              </span>
              <Button type="button" variant="outline" size="sm" onClick={handleLogout}>
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </Button>
            </div>
          )}
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-5 py-8">
        {!sessionUser ? (
          <div className="max-w-md mx-auto mt-10">
            <Card className="space-y-4">
              <div>
                <h2 className="text-lg font-semibold">Developer Sign In</h2>
                <p className="text-xs text-zinc-400">
                  Sign in with your Nebron account to create and configure bot applications.
                </p>
              </div>
              {authError && (
                <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-300">
                  {authError}
                </div>
              )}
              <form onSubmit={handleLogin} className="space-y-3">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-zinc-300">Email</label>
                  <Input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="dev@nebron.app"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-zinc-300">Password</label>
                  <Input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Your password"
                  />
                </div>
                <Button type="submit" className="w-full" disabled={loggingIn}>
                  {loggingIn ? 'Signing In...' : 'Sign In'}
                </Button>
              </form>
            </Card>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold">My Bots</h2>
                <p className="text-xs text-zinc-400">
                  Manage gateway intents, slash commands, tokens, webhooks, teams, and analytics.
                </p>
              </div>
              <Button type="button" onClick={() => setCreateOpen(true)}>
                <Plus className="w-4 h-4" />
                Create Bot
              </Button>
            </div>

            {loadingBots ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[1, 2, 3].map((k) => (
                  <Card key={k} className="h-36 animate-pulse bg-zinc-900/40">
                    <div />
                  </Card>
                ))}
              </div>
            ) : bots.length === 0 ? (
              <Card className="text-center py-12 space-y-3">
                <Bot className="w-8 h-8 text-indigo-400 mx-auto" />
                <div className="text-sm font-semibold">No bot applications yet</div>
                <p className="text-xs text-zinc-400 max-w-sm mx-auto">
                  Create your first Nebron Bot to receive Gateway events, respond with embeds/modals, and expose slash commands.
                </p>
                <div className="pt-2">
                  <Button type="button" onClick={() => setCreateOpen(true)}>
                    <Plus className="w-4 h-4" />
                    Create Your First Bot
                  </Button>
                </div>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {bots.map((bot) => (
                  <Card
                    key={bot.id}
                    className="flex flex-col justify-between gap-4 hover:border-zinc-700 transition-colors"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-10 h-10 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center shrink-0">
                            <Bot className="w-5 h-5 text-indigo-400" />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <h3 className="text-sm font-semibold truncate">{bot.name}</h3>
                              <Badge variant="indigo">BOT</Badge>
                            </div>
                            <div className="text-[11px] font-mono text-zinc-500 truncate">
                              {bot.id}
                            </div>
                          </div>
                        </div>
                        {bot.isVerified && (
                          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                        )}
                      </div>
                      <p className="text-xs text-zinc-400 line-clamp-2">
                        {bot.description || 'No description provided.'}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-zinc-800/80 text-xs">
                      <span className="text-zinc-400">
                        {bot.messageCount ?? 0} msgs • {bot.apiCalls ?? 0} calls
                      </span>
                      <Link
                        href={`/bots/${bot.id}`}
                        className="inline-flex items-center gap-1 font-medium text-indigo-400 hover:text-indigo-300"
                      >
                        Manage
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      <CreateBotDialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={(bot) => setBots((prev) => [bot, ...prev])}
      />
    </div>
  );
}
