import { DEFAULTS, isValid, Settings } from "./game";
import { THEMES } from "./themes";

export type Run = { key: string; score: number; times: number[]; date: number };

const RUNS = "speedy.runs";
const SETTINGS = "speedy.settings";
const THEME = "speedy.theme";
const MAX_RUNS = 1000;

function read<T>(k: string): T | null {
  try {
    const v = localStorage.getItem(k);
    return v == null ? null : (JSON.parse(v) as T);
  } catch {
    return null;
  }
}

function write(k: string, v: unknown): void {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch {
    // storage full or blocked: keep playing without saving
  }
}

const isRun = (r: any): r is Run =>
  r && typeof r.key === "string" && Number.isFinite(r.score) && Array.isArray(r.times) && Number.isFinite(r.date);

export function loadRuns(): Run[] {
  const v = read<unknown>(RUNS);
  return Array.isArray(v) ? v.filter(isRun) : [];
}

export function saveRun(r: Run): void {
  write(RUNS, [...loadRuns(), r].slice(-MAX_RUNS));
}

export function loadSettings(): Settings {
  const s = read<Settings>(SETTINGS);
  try {
    if (s && isValid(s)) return s;
  } catch {}
  return DEFAULTS;
}

// Half-typed (invalid) settings must not replace the last good ones.
export const saveSettings = (s: Settings) => { if (isValid(s)) write(SETTINGS, s); };
export const loadTheme = () => { const t = read<unknown>(THEME); return Number.isInteger(t) && (t as number) >= 0 && (t as number) < THEMES.length ? (t as number) : 0; };
export const saveTheme = (i: number) => write(THEME, i);
