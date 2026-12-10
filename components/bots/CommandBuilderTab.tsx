'use client';

import React, { useState } from 'react';
import { Plus, Terminal, Trash2 } from 'lucide-react';
import {
  developerApi,
  validateCommandInput,
  type BotCommand,
  type BotCommandType,
  type SlashCommandOption,
  type SlashCommandOptionType,
} from '@/lib/bots-api';
import { Badge, Button, Card, Input } from '@/components/ui/primitives';

const PERMISSION_PRESETS: Array<{ value: string; label: string }> = [
  { value: '0', label: 'Everyone' },
  { value: '560', label: 'Moderator Only' },
  { value: '32', label: 'Ban Members Only' },
  { value: '128', label: 'Admin Only' },
];

const OPTION_TYPES: Array<{ value: SlashCommandOptionType; label: string }> = [
  { value: 'string', label: 'String' },
  { value: 'integer', label: 'Integer' },
  { value: 'boolean', label: 'Boolean' },
  { value: 'user', label: 'User' },
  { value: 'channel', label: 'Channel' },
];

export function CommandBuilderTab({
  botId,
  commands,
  onChanged,
}: {
  botId: string;
  commands: BotCommand[];
  onChanged: () => void;
}) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [commandType, setCommandType] = useState<BotCommandType>('slash');
  const [defaultMemberPermissions, setDefaultMemberPermissions] = useState<string>('0');
  const [options, setOptions] = useState<SlashCommandOption[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const addOption = () => {
    if (options.length >= 5) return;
    setOptions((prev) => [
      ...prev,
      { name: '', description: '', type: 'string', required: false },
    ]);
  };

  const updateOption = (index: number, patch: Partial<SlashCommandOption>) => {
    setOptions((prev) => prev.map((opt, idx) => (idx === index ? { ...opt, ...patch } : opt)));
  };

  const removeOption = (index: number) => {
    setOptions((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setStatusMsg(null);
    const validationErr = validateCommandInput({
      name,
      description,
      options: commandType === 'slash' ? options : [],
    });
    if (validationErr) {
      setError(validationErr);
      return;
    }

    setSaving(true);
    try {
      await developerApi.upsertCommand(botId, {
        name: name.trim().toLowerCase(),
        description: description.trim(),
        type: commandType,
        defaultMemberPermissions,
        options:
          commandType === 'slash'
            ? options.map((o) => ({
                name: o.name.trim().toLowerCase(),
                description: o.description.trim(),
                type: o.type,
                required: Boolean(o.required),
              }))
            : [],
      });
      const prefix = commandType === 'slash' ? '/' : '';
      setStatusMsg(`Saved ${prefix}${name.trim().toLowerCase()} to bot_commands.`);
      setName('');
      setDescription('');
      setCommandType('slash');
      setDefaultMemberPermissions('0');
      setOptions([]);
      onChanged();
    } catch (err: any) {
      setError(err?.message || 'Failed saving command');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (cmdName: string) => {
    setError(null);
    setStatusMsg(null);
    try {
      await developerApi.deleteCommand(botId, cmdName);
      onChanged();
    } catch (err: any) {
      setError(err?.message || 'Failed deleting command');
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <div className="mb-4">
          <h3 className="text-base font-semibold">Visual Custom Trigger Builder</h3>
          <p className="text-xs text-zinc-400">
            Create slash triggers (up to 5 typed options) or right-click Context Actions. No raw JSON required.
          </p>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          {error && (
            <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-300">
              {error}
            </div>
          )}
          {statusMsg && (
            <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300">
              {statusMsg}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-300">Trigger Name</label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value.toLowerCase().replace(/\s+/g, '_'))}
                placeholder={commandType === 'slash' ? 'e.g. warn' : 'e.g. quote_message'}
                maxLength={32}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-300">Trigger Type</label>
              <select
                value={commandType}
                onChange={(e) => setCommandType(e.target.value as BotCommandType)}
                className="h-9 w-full rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 text-sm text-zinc-100"
              >
                <option value="slash">Custom Trigger (/name)</option>
                <option value="message_context">Context Action (Message)</option>
                <option value="user_context">Context Action (User)</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-300">Description</label>
              <Input
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe what this action does"
                maxLength={100}
              />
            </div>
            <div className="sm:col-span-2 space-y-1">
              <label className="text-xs text-zinc-400">Who Can Use</label>
              <select
                value={defaultMemberPermissions}
                onChange={(e) => setDefaultMemberPermissions(e.target.value)}
                className="h-9 w-full rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 text-sm text-zinc-100"
              >
                {PERMISSION_PRESETS.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {commandType === 'slash' && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-zinc-300">
                Options ({options.length} / 5)
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={options.length >= 5}
                onClick={addOption}
              >
                <Plus className="w-3.5 h-3.5" />
                Add Option
              </Button>
            </div>

            {options.map((opt, idx) => (
              <div
                key={idx}
                className="rounded-lg border border-zinc-800 bg-zinc-950/70 p-3 grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end"
              >
                <div className="sm:col-span-3 space-y-1">
                  <label className="text-[11px] text-zinc-400">Option Name</label>
                  <Input
                    value={opt.name}
                    onChange={(e) =>
                      updateOption(idx, {
                        name: e.target.value.toLowerCase().replace(/\s+/g, '_'),
                      })
                    }
                    placeholder="target"
                  />
                </div>
                <div className="sm:col-span-2 space-y-1">
                  <label className="text-[11px] text-zinc-400">Type</label>
                  <select
                    value={opt.type}
                    onChange={(e) =>
                      updateOption(idx, { type: e.target.value as SlashCommandOptionType })
                    }
                    className="h-9 w-full rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 text-sm text-zinc-100"
                  >
                    {OPTION_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-5 space-y-1">
                  <label className="text-[11px] text-zinc-400">Description</label>
                  <Input
                    value={opt.description}
                    onChange={(e) => updateOption(idx, { description: e.target.value })}
                    placeholder="User or reason"
                  />
                </div>
                <div className="sm:col-span-2 flex items-center justify-between gap-2 pb-1">
                  <label className="flex items-center gap-1.5 text-xs text-zinc-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={opt.required}
                      onChange={(e) => updateOption(idx, { required: e.target.checked })}
                    />
                    Req
                  </label>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeOption(idx)}
                    aria-label="Remove option"
                  >
                    <Trash2 className="w-4 h-4 text-red-400" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
          )}

          {name.trim() && (
            <div className="rounded-lg border border-indigo-500/30 bg-indigo-500/10 px-3 py-2 text-xs text-indigo-200 flex items-center gap-2 flex-wrap">
              <Terminal className="w-3.5 h-3.5 text-indigo-400" />
              <span className="font-mono font-semibold">
                {commandType === 'slash' ? `/${name.trim().toLowerCase()}` : name.trim().toLowerCase()}
              </span>
              {commandType !== 'slash' && (
                <Badge>
                  {commandType === 'message_context' ? 'Right-Click Message' : 'Right-Click User'}
                </Badge>
              )}
              {commandType === 'slash' && options.map((o, i) => (
                <span key={i} className="rounded bg-indigo-500/20 px-1.5 py-0.5 font-mono text-[11px]">
                  {o.name || `opt${i + 1}`}:{o.type}
                </span>
              ))}
            </div>
          )}

          <div className="flex justify-end">
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Save Trigger'}
            </Button>
          </div>
        </form>
      </Card>

      <Card>
        <h4 className="text-sm font-semibold mb-3">
          Registered Custom Triggers ({commands.length})
        </h4>
        {commands.length === 0 ? (
          <p className="text-xs text-zinc-500">No triggers registered yet.</p>
        ) : (
          <div className="space-y-2">
            {commands.map((cmd) => (
              <div
                key={cmd.name}
                className="flex items-center justify-between gap-3 rounded-lg border border-zinc-800 bg-zinc-950/60 px-3.5 py-2.5"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-sm font-semibold text-indigo-300">
                      {(cmd.type ?? 'slash') === 'slash' ? `/${cmd.name}` : cmd.name}
                    </span>
                    {cmd.type === 'message_context' && <Badge>Message Action</Badge>}
                    {cmd.type === 'user_context' && <Badge>User Action</Badge>}
                    {(cmd.options || []).map((o) => (
                      <Badge key={o.name}>
                        {o.name}: {o.type}
                        {o.required ? '*' : ''}
                      </Badge>
                    ))}
                  </div>
                  <p className="text-xs text-zinc-400">{cmd.description}</p>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => void handleDelete(cmd.name)}
                  aria-label={`Delete /${cmd.name}`}
                >
                  <Trash2 className="w-4 h-4 text-red-400" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
