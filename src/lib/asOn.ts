/** Convert `yyyy-MM-dd` to Buildesk `AsOnTimeStamp` (UTC midnight, epoch ms). */
export function asOnToTimestampMs(asOnDate: string): number {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(asOnDate.trim());
  if (!match) return Date.now();
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  return Date.UTC(year, month - 1, day);
}

/** Today's date as `yyyy-MM-dd` in local time (for picker default). */
export function todayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
