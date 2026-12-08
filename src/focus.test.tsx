// @vitest-environment jsdom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, it, vi } from "vitest";
import { Game } from "./App";
import { DEFAULTS } from "./game";

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

it("answer box refocuses when the window becomes active again", async () => {
  const root = document.body.appendChild(document.createElement("div"));
  await act(async () => createRoot(root).render(<Game settings={DEFAULTS} onQuit={() => {}} onDone={() => {}} />));
  const input = root.querySelector("input")!;

  vi.spyOn(document, "hasFocus").mockReturnValue(false); // user alt-tabs away
  await act(async () => { input.blur(); await new Promise((r) => setTimeout(r)); });
  expect(document.activeElement).not.toBe(input);

  vi.spyOn(document, "hasFocus").mockReturnValue(true); // user comes back
  await act(async () => { window.dispatchEvent(new Event("focus")); });
  expect(document.activeElement).toBe(input);
});
