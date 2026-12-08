import { beforeEach, expect, it, vi } from "vitest";
import { DEFAULTS } from "./game";
import { loadRuns, loadSettings, loadTheme, saveRun, saveSettings } from "./storage";

const mem: Record<string, string> = {};
beforeEach(() => {
  for (const k in mem) delete mem[k];
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => mem[k] ?? null,
    setItem: (k: string, v: string) => { mem[k] = v; },
  });
});

it("corrupt storage falls back instead of crashing", () => {
  mem["speedy.runs"] = "{not json";
  mem["speedy.settings"] = '{"ops":null}';
  expect(loadRuns()).toEqual([]);
  expect(loadSettings()).toEqual(DEFAULTS);
});

it("drops malformed run entries", () => {
  mem["speedy.runs"] = JSON.stringify([{ key: "k", score: 3, times: [1], date: 1 }, { junk: true }, null]);
  expect(loadRuns()).toHaveLength(1);
});

it("full storage does not throw", () => {
  vi.stubGlobal("localStorage", { getItem: () => null, setItem: () => { throw new Error("QuotaExceededError"); } });
  expect(() => saveRun({ key: "k", score: 1, times: [1], date: 1 })).not.toThrow();
});

it("invalid settings do not overwrite saved ones", () => {
  const custom = { ...DEFAULTS, duration: 30 };
  saveSettings(custom);
  saveSettings({ ...DEFAULTS, add: [{ min: NaN, max: 5 }, DEFAULTS.add[1]] });
  expect(loadSettings()).toEqual(custom);
});

it("out of range theme falls back to 0", () => {
  mem["speedy.theme"] = "99";
  expect(loadTheme()).toBe(0);
  mem["speedy.theme"] = "-1";
  expect(loadTheme()).toBe(0);
  mem["speedy.theme"] = "3";
  expect(loadTheme()).toBe(3);
});
