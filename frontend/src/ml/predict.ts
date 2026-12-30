import weights from "./coefficients.json" with { type: "json" };
function score([bias, ...w]: number[], x: number[]) {
  return w.reduce((sum, v, i) => sum + v * x[i], bias);
}
export function wait({
  ahead,
  counters: c,
  minutes: m,
}: {
  ahead: number | null;
  counters: number;
  minutes: number | null;
}) {
  if (m === null || ahead === null || ahead < 0 || ahead > 30 || c < 1 || c > 5)
    return null;
  return m === 0
    ? 0
    : Math.max(0, Math.round(score(weights.wait, [ahead / c, 1 / c, m])));
}
export type WindowData = {
  centre_id?: string;
  starts_at: string;
  capacity: number;
  remaining: number;
  centre: string;
  crop: string;
  slot_id: string;
};
export function recommend<Slot extends WindowData & { mine?: boolean }>(
  today: Slot[],
) {
  const now = Date.now();
  const eligible = today.filter((s) => !s.mine && s.remaining > 0);
  const supported = eligible.every((s) => load(s, now) !== null);
  const rank = (s: Slot) =>
    supported ? load(s, now)! : 1 - s.remaining / s.capacity;
  const best = eligible.sort(
    (a, b) =>
      rank(a) - rank(b) || Date.parse(a.starts_at) - Date.parse(b.starts_at),
  )[0];
  return { eligible, supported, rank, best };
}
export function load(s: WindowData, now = Date.now()) {
  const offset = 330 * 60000,
    day = 86400000;
  const time = Date.parse(s.starts_at);
  const local = new Date(time + offset);
  const lead =
    Math.floor((time + offset) / day) - Math.floor((now + offset) / day);
  if (
    !Number.isFinite(time) ||
    time < now ||
    lead > 7 ||
    s.capacity < 15 ||
    s.capacity > 25
  )
    return null;
  const am = Number(local.getUTCHours() < 12),
    weekend = Number([0, 6].includes(local.getUTCDay()));
  const fill = 1 - s.remaining / s.capacity;
  return Math.min(
    1,
    Math.max(
      0,
      score(weights.load, [fill, lead, lead * fill, am, weekend, lead * am]),
    ),
  );
}
