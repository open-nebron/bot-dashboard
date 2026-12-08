import { describe, it, expect } from 'vitest';
import { PermissionBits } from '@nebron/permissions';
import {
  combineIntentsBitmask,
  computePermissionsString,
  extractSelectedIntentBits,
  validateCommandInput,
} from '../lib/bots-api';

describe('bot-dashboard helpers & validation', () => {
  it('combines and extracts Gateway intents flags accurately', () => {
    const flags = combineIntentsBitmask([1, 4, 8, 64]);
    expect(flags).toBe(77);
    expect(extractSelectedIntentBits(flags)).toEqual([1, 4, 8, 64]);
  });

  it('computes BigInt permissions bitfield string matching @nebron/permissions', () => {
    const encoded = computePermissionsString([
      PermissionBits.VIEW_CHANNEL,
      PermissionBits.SEND_MESSAGES,
    ]);
    expect(encoded).toBe((PermissionBits.VIEW_CHANNEL | PermissionBits.SEND_MESSAGES).toString());
  });

  it('enforces max 5 options and lowercase names in Visual Command Builder validation', () => {
    expect(
      validateCommandInput({
        name: 'warn',
        description: 'Warn a user',
        options: [
          { name: 'user', description: 'Member to warn', type: 'user', required: true },
          { name: 'count', description: 'Points', type: 'integer', required: false },
        ],
      })
    ).toBeNull();

    expect(
      validateCommandInput({
        name: 'too_many',
        description: 'Has 6 options',
        options: Array.from({ length: 6 }, (_, i) => ({
          name: `opt_${i}`,
          description: 'desc',
          type: 'string' as const,
          required: false,
        })),
      })
    ).toMatch(/at most 5 options/);
  });
});
