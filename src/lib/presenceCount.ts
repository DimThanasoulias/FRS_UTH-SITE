interface PresenceRecord {
  online?: boolean;
  lastSeen?: number;
}

export function getDisplayedPresenceCount(
  presence: Record<string, PresenceRecord> | null,
  now: number
): number {
  return Object.entries(presence ?? {}).filter(([key, record]) =>
    !key.startsWith('site_') &&
    record?.online === true &&
    typeof record.lastSeen === 'number' &&
    now - record.lastSeen < 120_000
  ).reduce((total, [key]) => {
    // Firebase push IDs end in a random base-64 character. Split its 64
    // equally likely values in half for a stable 50/50 display weight.
    // Every viewer derives the same weight; stored presence remains genuine.
    const alphabet = '-0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz';
    const suffix = alphabet.indexOf(key.slice(-1));
    const isPushId = /^[-0-9A-Z_a-z]{20}$/.test(key);
    return total + (isPushId && suffix >= 0 && suffix < 32 ? 2 : 1);
  }, 0);
}
