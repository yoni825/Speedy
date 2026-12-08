import { useEffect, useRef, useState } from "react";
import { DEFAULTS, DURATIONS, isCorrect, isValid, nextQuestion, Op, Question, Range, Settings, settingsKey } from "./game";
import { loadRuns, loadSettings, loadTheme, Run, saveRun, saveSettings, saveTheme } from "./storage";
import { applyTheme, THEMES } from "./themes";

type Screen = { name: "setup" } | { name: "game" } | { name: "results"; run: Run };

export default function App() {
  const [settings, setSettings] = useState<Settings>(loadSettings);
  const [theme, setTheme] = useState(loadTheme);
  const [screen, setScreen] = useState<Screen>({ name: "setup" });

  useEffect(() => { applyTheme(theme); saveTheme(theme); }, [theme]);
  useEffect(() => saveSettings(settings), [settings]);

  if (screen.name === "game")
    return <Game settings={settings} onQuit={() => setScreen({ name: "setup" })} onDone={(run) => { saveRun(run); setScreen({ name: "results", run }); }} />;
  if (screen.name === "results")
    return <Results run={screen.run} onAgain={() => setScreen({ name: "game" })} onSetup={() => setScreen({ name: "setup" })} />;
  return <Setup settings={settings} setSettings={setSettings} theme={theme} setTheme={setTheme} onStart={() => setScreen({ name: "game" })} />;
}

function RangeInput({ r, onChange }: { r: Range; onChange: (r: Range) => void }) {
  const num = (n: number) => (Number.isNaN(n) ? "" : n);
  return (
    <span className="range">
      <input type="number" value={num(r.min)} onChange={(e) => onChange({ ...r, min: e.target.valueAsNumber })} />
      <span>to</span>
      <input type="number" value={num(r.max)} onChange={(e) => onChange({ ...r, max: e.target.valueAsNumber })} />
    </span>
  );
}

function Setup(p: { settings: Settings; setSettings: (s: Settings) => void; theme: number; setTheme: (i: number) => void; onStart: () => void }) {
  const s = p.settings;
  const set = (patch: Partial<Settings>) => p.setSettings({ ...s, ...patch });
  const valid = isValid(s);
  const row = (key: "add" | "mul", label: string) => (
    <div className="row">
      <span className="label">{label}</span>
      <RangeInput r={s[key][0]} onChange={(r) => set({ [key]: [r, s[key][1]] })} />
      <span>and</span>
      <RangeInput r={s[key][1]} onChange={(r) => set({ [key]: [s[key][0], r] })} />
    </div>
  );
  return (
    <main className="setup">
      <h1>Speedy</h1>
      <div className="row">
        {(["+", "-", "*", "/"] as Op[]).map((o) => (
          <button key={o} className={s.ops[o] ? "on" : ""} onClick={() => set({ ops: { ...s.ops, [o]: !s.ops[o] } })}>
            {{ "+": "+", "-": "−", "*": "×", "/": "÷" }[o]}
          </button>
        ))}
      </div>
      {row("add", "Addition")}
      {row("mul", "Multiplication")}
      <div className="row">
        <span className="label">Duration</span>
        {DURATIONS.map((d) => (
          <button key={d} className={s.duration === d ? "on" : ""} onClick={() => set({ duration: d })}>{d}s</button>
        ))}
      </div>
      <div className="themes">
        {THEMES.map(([name, bg, panel, fg, muted, accent, font, radius], i) => (
          <button key={name} className={"swatch" + (p.theme === i ? " picked" : "")} aria-pressed={p.theme === i}
            style={{ background: bg, color: fg, fontFamily: font, borderRadius: radius, borderColor: p.theme === i ? accent : panel }}
            onClick={() => p.setTheme(i)}>
            <span>{name}</span>
            <span className="dots">{[accent, muted, fg].map((c, j) => <i key={j} style={{ background: c }} />)}</span>
          </button>
        ))}
      </div>
      <div className="row">
        <button onClick={() => p.setSettings(DEFAULTS)}>Reset</button>
        <button className="primary" disabled={!valid} onClick={p.onStart}>Start</button>
      </div>
      {!valid && <p className="muted">Pick at least one operation. Ranges must be whole numbers from 1 to 1000000, min ≤ max.</p>}
      <History settingsKey={settingsKey(s)} />
    </main>
  );
}

export function Game({ settings, onQuit, onDone }: { settings: Settings; onQuit: () => void; onDone: (r: Run) => void }) {
  const [q, setQ] = useState<Question>(() => nextQuestion(settings, null));
  const [value, setValue] = useState("");
  const [now, setNow] = useState(() => performance.now());
  const start = useRef(now);
  const qStart = useRef(now);
  const times = useRef<number[]>([]);
  const input = useRef<HTMLInputElement>(null);
  const left = Math.max(0, settings.duration - (now - start.current) / 1000);

  useEffect(() => {
    const id = setInterval(() => setNow(performance.now()), 100);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onQuit();
    const refocus = () => input.current?.focus();
    window.addEventListener("keydown", esc);
    window.addEventListener("focus", refocus);
    return () => { clearInterval(id); window.removeEventListener("keydown", esc); window.removeEventListener("focus", refocus); };
  }, [onQuit]);

  useEffect(() => {
    if (left <= 0) onDone({ key: settingsKey(settings), score: times.current.length, times: times.current, date: Date.now() });
  }, [left <= 0]);

  const change = (v: string) => {
    if (isCorrect(v, q.answer)) {
      const t = performance.now();
      times.current.push((t - qStart.current) / 1000);
      qStart.current = t;
      setQ(nextQuestion(settings, q.text));
      setValue("");
    } else setValue(v);
  };

  return (
    <main className="game">
      <div className="hud"><span>{Math.ceil(left)}s</span><span>Score {times.current.length}</span></div>
      <div className="question">{q.text}</div>
      <input ref={input} className="answer" autoFocus inputMode="numeric" value={value}
        onChange={(e) => change(e.target.value)} onBlur={() => setTimeout(() => document.hasFocus() && input.current?.focus())} />
      <p className="muted">Esc to quit</p>
    </main>
  );
}

function Results({ run, onAgain, onSetup }: { run: Run; onAgain: () => void; onSetup: () => void }) {
  const again = useRef<HTMLButtonElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    // Delay so keys still being typed from the game cannot trigger Again.
    const id = setTimeout(() => { setReady(true); setTimeout(() => again.current?.focus()); }, 1000);
    return () => clearTimeout(id);
  }, []);
  return (
    <main className="setup">
      <div className="question">{run.score}</div>
      <p className="muted">correct answers</p>
      <div className="row">
        <button ref={again} className="primary" disabled={!ready} onClick={onAgain}>Again</button>
        <button disabled={!ready} onClick={onSetup}>Settings</button>
      </div>
      <ol className="times">{run.times.map((t, i) => <li key={i}>{t.toFixed(2)}s</li>)}</ol>
      <History settingsKey={run.key} />
    </main>
  );
}

function History({ settingsKey: key }: { settingsKey: string }) {
  const runs = loadRuns().filter((r) => r.key === key);
  if (!runs.length) return <p className="muted">No runs yet with these settings.</p>;
  const last30 = runs.slice(-30).map((r) => r.score);
  const max = Math.max(1, ...last30);
  const pts = last30.map((v, i) => `${(i / Math.max(1, last30.length - 1)) * 300},${100 - (v / max) * 95}`).join(" ");
  const avg = (r: Run) => (r.times.length ? (r.times.reduce((a, b) => a + b, 0) / r.times.length).toFixed(2) + "s" : "-");
  return (
    <section className="panel">
      <p>Best: <b>{Math.max(...runs.map((r) => r.score))}</b></p>
      <svg viewBox="-5 -5 310 110" className="chart"><polyline points={pts} /></svg>
      <table>
        <thead><tr><th>Date</th><th>Score</th><th>Avg/question</th></tr></thead>
        <tbody>
          {runs.slice(-10).reverse().map((r) => (
            <tr key={r.date}><td>{new Date(r.date).toLocaleString()}</td><td>{r.score}</td><td>{avg(r)}</td></tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
