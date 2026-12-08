export type Op = "+" | "-" | "*" | "/";
export type Range = { min: number; max: number };
export type Settings = {
  ops: Record<Op, boolean>;
  add: [Range, Range];
  mul: [Range, Range];
  duration: number;
};
export type Question = { text: string; answer: number };

export const DURATIONS = [30, 60, 120, 300];

export const DEFAULTS: Settings = {
  ops: { "+": true, "-": true, "*": true, "/": true },
  add: [{ min: 2, max: 100 }, { min: 2, max: 100 }],
  mul: [{ min: 2, max: 12 }, { min: 2, max: 100 }],
  duration: 120,
};

const okNum = (n: unknown) => Number.isInteger(n) && (n as number) >= 1 && (n as number) <= 1_000_000;
const okRange = (r: Range) => okNum(r.min) && okNum(r.max) && r.min <= r.max;

export function isValid(s: Settings): boolean {
  return (
    Object.keys(s.ops).every((k) => ["+", "-", "*", "/"].includes(k)) &&
    Object.values(s.ops).some(Boolean) &&
    s.add.length === 2 && s.mul.length === 2 &&
    [...s.add, ...s.mul].every(okRange) &&
    DURATIONS.includes(s.duration)
  );
}

const rand = (r: Range, rnd: () => number) => r.min + Math.floor(rnd() * (r.max - r.min + 1));

export function makeQuestion(s: Settings, rnd: () => number = Math.random): Question {
  const ops = (Object.keys(s.ops) as Op[]).filter((o) => s.ops[o]);
  const op = ops[Math.floor(rnd() * ops.length)];
  const [ra, rb] = op === "+" || op === "-" ? s.add : s.mul;
  const a = rand(ra, rnd);
  const b = rand(rb, rnd);
  switch (op) {
    case "+": return { text: `${a} + ${b}`, answer: a + b };
    case "-": return { text: `${a + b} − ${a}`, answer: b };
    case "*": return { text: `${a} × ${b}`, answer: a * b };
    case "/": return { text: `${a * b} ÷ ${a}`, answer: b };
  }
}

// Retries a few times; tiny ranges may make a repeat unavoidable.
export function nextQuestion(s: Settings, prev: string | null, rnd: () => number = Math.random): Question {
  let q = makeQuestion(s, rnd);
  for (let i = 0; i < 20 && q.text === prev; i++) q = makeQuestion(s, rnd);
  return q;
}

export const isCorrect = (v: string, answer: number) => v.trim() !== "" && Number(v) === answer;

export const settingsKey = (s: Settings) => JSON.stringify([s.ops, s.add, s.mul, s.duration]);
