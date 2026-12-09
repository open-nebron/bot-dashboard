import { PermissionBits, serializePermissions } from '@nebron/permissions';

export const GATEWAY_INTENTS = [
  {
    bit: 1 << 0,
    key: 'GUILDS',
    label: 'Guilds (Spaces)',
    description: 'Receive READY installed space payloads and channel metadata.',
  },
  {
    bit: 1 << 1,
    key: 'GUILD_MEMBERS',
    label: 'Guild Members',
    description: 'Receive GUILD_MEMBER_ADD and GUILD_MEMBER_REMOVE events.',
  },
  {
    bit: 1 << 2,
    key: 'GUILD_MESSAGES',
    label: 'Guild Messages',
    description: 'Receive MESSAGE_CREATE, MESSAGE_UPDATE, and MESSAGE_DELETE in Spaces.',
  },
  {
    bit: 1 << 3,
    key: 'MESSAGE_CONTENT',
    label: 'Message Content',
    description: 'Read plaintext message body on unencrypted channels (E2E channels remain blocked).',
  },
  {
    bit: 1 << 4,
    key: 'DIRECT_MESSAGES',
    label: 'Direct Messages',
    description: 'Receive DM events when users opt in and disable DM E2E.',
  },
  {
    bit: 1 << 5,
    key: 'GUILD_MESSAGE_REACTIONS',
    label: 'Message Reactions',
    description: 'Receive reaction updates inside unencrypted Space channels.',
  },
  {
    bit: 1 << 6,
    key: 'INTERACTIONS',
    label: 'Actions & Triggers',
    description: 'Receive custom triggers, context actions, clickables, dropdowns, and form submits.',
  },
  {
    bit: 1 << 7,
    key: 'VOICE_CONNECT',
    label: 'Voice Connect (voice.connect)',
    description: 'Join Space voice channels and stream 48kHz PCM audio via LiveKit.',
  },
] as const;

export const BOT_PERMISSION_PRESETS = [
  { key: 'VIEW_CHANNEL', bit: PermissionBits.VIEW_CHANNEL, label: 'Read Messages & Channels' },
  { key: 'SEND_MESSAGES', bit: PermissionBits.SEND_MESSAGES, label: 'Send Messages & Cards' },
  { key: 'MANAGE_MESSAGES', bit: PermissionBits.MANAGE_MESSAGES, label: 'Manage / Delete Messages' },
  { key: 'MANAGE_ROLES', bit: PermissionBits.MANAGE_ROLES, label: 'Manage Member Roles' },
  { key: 'ADD_REACTIONS', bit: PermissionBits.ADD_REACTIONS, label: 'Add Reactions' },
  { key: 'EMBED_LINKS', bit: PermissionBits.EMBED_LINKS, label: 'Send Rich Cards' },
  { key: 'CONNECT', bit: PermissionBits.CONNECT, label: 'Connect to Voice Channels' },
] as const;

export function combineIntentsBitmask(selectedBits: number[]): number {
  return selectedBits.reduce((acc, b) => acc | (Number(b) || 0), 0);
}

export function extractSelectedIntentBits(flags: number): number[] {
  return GATEWAY_INTENTS.filter((i) => (flags & i.bit) === i.bit).map((i) => i.bit);
}

export function computePermissionsString(selectedBits: bigint[]): string {
  const combined = selectedBits.reduce((acc, b) => acc | b, BigInt(0));
  return serializePermissions(combined);
}

export type SlashCommandOptionType = 'string' | 'integer' | 'boolean' | 'user' | 'channel';

export interface SlashCommandOption {
  name: string;
  description: string;
  type: SlashCommandOptionType;
  required: boolean;
}

export type BotCommandType = 'slash' | 'message_context' | 'user_context';

export interface BotCommand {
  _id?: string;
  botId: string;
  name: string;
  description: string;
  type?: BotCommandType;
  options: SlashCommandOption[];
  defaultMemberPermissions?: string;
}

export interface BotApplication {
  id: string;
  name: string;
  description: string;
  avatarUrl: string | null;
  ownerId: string;
  teamMemberIds: string[];
  flags: number;
  isVerified: boolean;
  isPublic?: boolean;
  featured?: boolean;
  category?: string;
  user_app_scopes?: string[];
  isBot: true;
  webhookUrl: string | null;
  messageCount: number;
  apiCalls: number;
  createdAt: string;
}

export interface BotAuditLogItem {
  id: string;
  botId: string;
  actorId: string;
  actionType: string;
  targetId: string;
  metadata?: Record<string, unknown>;
  createdAt: string;
}

export interface IncomingWebhookItem {
  webhookId: string;
  botId: string;
  channelId: string;
  name: string;
  token?: string;
  path: string;
  url?: string;
  createdAt: string;
}

export interface BotAnalytics {
  botId: string;
  messageCount: number;
  apiCalls: number;
  isOnline: boolean;
  activeConnections: number;
  wsUptimeSeconds: number;
}

export function validateCommandInput(params: {
  name: string;
  description: string;
  options: SlashCommandOption[];
}): string | null {
  const cleanName = params.name.trim().toLowerCase();
  if (!/^[a-z0-9_-]{1,32}$/.test(cleanName)) {
    return 'Command name must be 1-32 lowercase letters, numbers, dashes, or underscores.';
  }
  if (!params.description.trim() || params.description.trim().length > 100) {
    return 'Command description is required (max 100 characters).';
  }
  if (params.options.length > 5) {
    return 'A custom trigger can have at most 5 options.';
  }
  for (const opt of params.options) {
    if (!/^[a-z0-9_-]{1,32}$/.test(opt.name.trim().toLowerCase())) {
      return `Invalid option name "${opt.name}". Use lowercase alphanumeric characters.`;
    }
    if (!opt.description.trim()) {
      return `Option "${opt.name}" needs a description.`;
    }
  }
  return null;
}

const TOKEN_STORAGE_KEY = 'nebron_dev_access_token';
const USER_STORAGE_KEY = 'nebron_dev_user';

export interface DevSessionUser {
  userId: string;
  email?: string;
  username?: string;
  name?: string | null;
}

export function readStoredSession(): { token: string | null; user: DevSessionUser | null } {
  if (typeof window === 'undefined') return { token: null, user: null };
  const token = window.localStorage.getItem(TOKEN_STORAGE_KEY);
  const rawUser = window.localStorage.getItem(USER_STORAGE_KEY);
  let user: DevSessionUser | null = null;
  if (rawUser) {
    try {
      user = JSON.parse(rawUser) as DevSessionUser;
    } catch {
      user = null;
    }
  }
  return { token, user };
}

export function saveStoredSession(token: string, user: DevSessionUser | null): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
  if (user) {
    window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
  }
}

export function clearStoredSession(): void {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(TOKEN_STORAGE_KEY);
  window.localStorage.removeItem(USER_STORAGE_KEY);
}

async function devFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const { token } = readStoredSession();
  const headers: Record<string, string> = {
    ...(init.body ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(init.headers as Record<string, string> | undefined),
  };

  const res = await fetch(path, { ...init, headers });
  if (res.status === 204) return undefined as T;

  let json: any = null;
  try {
    json = await res.json();
  } catch {
    json = null;
  }

  if (!res.ok) {
    throw new Error(json?.error?.message || json?.message || `HTTP ${res.status}`);
  }
  return json as T;
}

export const developerApi = {
  async login(email: string, password: string): Promise<{ token: string; user: DevSessionUser }> {
    const res = await devFetch<{
      accessToken: string;
      user?: { id?: string; userId?: string; email?: string; username?: string; name?: string | null };
    }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    const token = res.accessToken;
    const user: DevSessionUser = {
      userId: res.user?.userId || res.user?.id || 'developer',
      email: res.user?.email || email,
      username: res.user?.username,
      name: res.user?.name ?? null,
    };
    saveStoredSession(token, user);
    return { token, user };
  },

  async listMyBots(): Promise<BotApplication[]> {
    const res = await devFetch<{ bots: BotApplication[] }>('/api/bots/bots');
    return res.bots ?? [];
  },

  async createBot(payload: {
    name: string;
    description?: string;
    avatarUrl?: string | null;
    flags: number;
  }): Promise<{ bot: BotApplication; token: string; clientSecret: string }> {
    return devFetch('/api/bots/bots', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async getManageBot(botId: string): Promise<BotApplication> {
    const res = await devFetch<{ bot: BotApplication }>(`/api/bots/bots/${encodeURIComponent(botId)}/manage`);
    return res.bot;
  },

  async updateBot(
    botId: string,
    payload: {
      name?: string;
      description?: string;
      avatarUrl?: string | null;
      flags?: number;
      isPublic?: boolean;
      featured?: boolean;
      category?: string;
      user_app_scopes?: string[];
    }
  ): Promise<BotApplication> {
    const res = await devFetch<{ bot: BotApplication }>(`/api/bots/bots/${encodeURIComponent(botId)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
    return res.bot;
  },

  async regenerateToken(botId: string): Promise<{ token: string; bot: BotApplication }> {
    return devFetch(`/api/bots/bots/${encodeURIComponent(botId)}/token/regenerate`, {
      method: 'POST',
      body: JSON.stringify({}),
    });
  },

  async updateWebhook(botId: string, url: string | null, secret?: string | null): Promise<BotApplication> {
    const res = await devFetch<{ bot: BotApplication }>(
      `/api/bots/bots/${encodeURIComponent(botId)}/webhook`,
      {
        method: 'PUT',
        body: JSON.stringify({ url, ...(secret ? { secret } : {}) }),
      }
    );
    return res.bot;
  },

  async listCommands(botId: string): Promise<BotCommand[]> {
    const res = await devFetch<{ commands: BotCommand[] }>(`/api/bots/bots/${encodeURIComponent(botId)}/commands`);
    return res.commands ?? [];
  },

  async upsertCommand(
    botId: string,
    command: {
      name: string;
      description: string;
      type?: BotCommandType;
      options: SlashCommandOption[];
      defaultMemberPermissions?: string;
    }
  ): Promise<BotCommand> {
    const res = await devFetch<{ command: BotCommand }>(
      `/api/bots/bots/${encodeURIComponent(botId)}/commands`,
      {
        method: 'PUT',
        body: JSON.stringify(command),
      }
    );
    return res.command;
  },

  async deleteCommand(botId: string, name: string): Promise<void> {
    await devFetch(`/api/bots/bots/${encodeURIComponent(botId)}/commands/${encodeURIComponent(name)}`, {
      method: 'DELETE',
    });
  },

  async addTeamMember(botId: string, memberInput: string): Promise<BotApplication> {
    const trimmed = memberInput.trim();
    const isObjectId = /^[a-f0-9]{24}$/i.test(trimmed);
    const res = await devFetch<{ bot: BotApplication }>(`/api/bots/bots/${encodeURIComponent(botId)}/team`, {
      method: 'POST',
      body: JSON.stringify(isObjectId ? { userId: trimmed } : { username: trimmed.replace(/^@/, '') }),
    });
    return res.bot;
  },

  async removeTeamMember(botId: string, memberId: string): Promise<BotApplication> {
    const res = await devFetch<{ bot: BotApplication }>(
      `/api/bots/bots/${encodeURIComponent(botId)}/team/${encodeURIComponent(memberId)}`,
      { method: 'DELETE' }
    );
    return res.bot;
  },

  async getAnalytics(botId: string): Promise<BotAnalytics> {
    return devFetch<BotAnalytics>(`/api/bots/bots/${encodeURIComponent(botId)}/analytics`);
  },

  async listAuditLogs(
    botId: string,
    filters: { actionType?: string; targetId?: string; from?: string; to?: string; limit?: number } = {}
  ): Promise<BotAuditLogItem[]> {
    const qs = new URLSearchParams();
    if (filters.actionType) qs.set('actionType', filters.actionType);
    if (filters.targetId) qs.set('targetId', filters.targetId);
    if (filters.from) qs.set('from', filters.from);
    if (filters.to) qs.set('to', filters.to);
    if (filters.limit) qs.set('limit', String(filters.limit));
    const query = qs.toString();
    const res = await devFetch<{ logs: BotAuditLogItem[] }>(
      `/api/bots/bots/${encodeURIComponent(botId)}/audit-logs${query ? `?${query}` : ''}`
    );
    return res.logs ?? [];
  },

  async listIncomingWebhooks(botId: string): Promise<IncomingWebhookItem[]> {
    const res = await devFetch<{ webhooks: IncomingWebhookItem[] }>(
      `/api/bots/bots/${encodeURIComponent(botId)}/incoming-webhooks`
    );
    return res.webhooks ?? [];
  },

  async createIncomingWebhook(
    botId: string,
    payload: { channelId: string; name?: string }
  ): Promise<IncomingWebhookItem> {
    const res = await devFetch<{ webhook: IncomingWebhookItem }>(
      `/api/bots/bots/${encodeURIComponent(botId)}/incoming-webhooks`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    );
    return res.webhook;
  },

  async deleteIncomingWebhook(botId: string, webhookId: string): Promise<void> {
    await devFetch(
      `/api/bots/bots/${encodeURIComponent(botId)}/incoming-webhooks/${encodeURIComponent(webhookId)}`,
      { method: 'DELETE' }
    );
  },
};
