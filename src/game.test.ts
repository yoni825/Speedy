import { describe, expect, it } from "vitest";
import { DEFAULTS, isCorrect, isValid, makeQuestion, nextQuestion, Op, Settings } from "./game";

const only = (op: Op, s: Settings = DEFAULTS): Settings => ({ ...s, ops: { "+": false, "-": false, "*": false, "/": false, [op]: true } });
const nums = (text: string) => text.split(/ [^\d] /).map(Number);
const inR = (n: number, r: { min: number; max: number }) => n >= r.min && n <= r.max && Number.isInteger(n);

describe("questions", () => {
  it("addition: correct and operands in range", () => {
    for (let i = 0; i < 2000; i++) {
      const q = makeQuestion(only("+"));
      const [a, b] = nums(q.text);
      expect(q.answer).toBe(a + b);
      expect(inR(a, DEFAULTS.add[0]) && inR(b, DEFAULTS.add[1])).toBe(true);
    }
  });
  it("subtraction: reversed addition, positive whole answer in range", () => {
    for (let i = 0; i < 2000; i++) {
      const q = makeQuestion(only("-"));
      const [c, a] = nums(q.text);
      expect(q.answer).toBe(c - a);
      expect(inR(a, DEFAULTS.add[0]) && inR(q.answer, DEFAULTS.add[1])).toBe(true);
    }
  });
  it("multiplication: correct and operands in range", () => {
    for (let i = 0; i < 2000; i++) {
      const q = makeQuestion(only("*"));
      const [a, b] = nums(q.text);
      expect(q.answer).toBe(a * b);
      expect(inR(a, DEFAULTS.mul[0]) && inR(b, DEFAULTS.mul[1])).toBe(true);
    }
  });
  it("division: reversed multiplication, positive whole answer in range", () => {
    for (let i = 0; i < 2000; i++) {
      const q = makeQuestion(only("/"));
      const [c, a] = nums(q.text);
      expect(q.answer).toBe(c / a);
      expect(inR(a, DEFAULTS.mul[0]) && inR(q.answer, DEFAULTS.mul[1])).toBe(true);
    }
  });
  it("custom ranges respected, including large ones", () => {
    const s: Settings = { ...DEFAULTS, add: [{ min: 999990, max: 1000000 }, { min: 1, max: 1 }], mul: [{ min: 7, max: 7 }, { min: 500, max: 510 }] };
    for (let i = 0; i < 500; i++) {
      const q = makeQuestion(s);
      expect(Number.isInteger(q.answer) && q.answer > 0).toBe(true);
    }
  });
  it("avoids the same question twice in a row", () => {
    const s: Settings = { ...only("+"), add: [{ min: 1, max: 2 }, { min: 1, max: 1 }] };
    let prev: string | null = null;
    for (let i = 0; i < 200; i++) {
      const q = nextQuestion(s, prev);
      expect(q.text).not.toBe(prev);
      prev = q.text;
    }
  });
});

describe("settings validation", () => {
  const r = (min: number, max: number) => ({ min, max });
  it("accepts defaults", () => expect(isValid(DEFAULTS)).toBe(true));
  it.each([
    ["no ops", { ...DEFAULTS, ops: { "+": false, "-": false, "*": false, "/": false } }],
    ["min > max", { ...DEFAULTS, add: [r(10, 5), r(2, 100)] }],
    ["zero", { ...DEFAULTS, mul: [r(0, 12), r(2, 100)] }],
    ["negative", { ...DEFAULTS, add: [r(-5, 5), r(2, 100)] }],
    ["decimal", { ...DEFAULTS, add: [r(1.5, 5), r(2, 100)] }],
    ["too big", { ...DEFAULTS, mul: [r(2, 12), r(2, 1000001)] }],
    ["empty (NaN)", { ...DEFAULTS, add: [r(NaN, 5), r(2, 100)] }],
    ["bad duration", { ...DEFAULTS, duration: 45 }],
    ["unknown op key", { ...DEFAULTS, ops: { x: true } }],
    ["one range only", { ...DEFAULTS, add: [r(2, 100)] }],
  ])("rejects %s", (_, s) => expect(isValid(s as Settings)).toBe(false));
});

describe("answer check", () => {
  it.each([["", 0, false], ["  ", 0, false], ["12", 13, false], ["13", 13, true], [" 13", 13, true], ["0", 0, true]])(
    "%j vs %d is %s", (v, a, ok) => expect(isCorrect(v as string, a as number)).toBe(ok));
});
