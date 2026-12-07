import { lines, readInput } from "../../lib/input.ts";

type Point = [number, number];

type Rule =
  | { kind: "at"; name: string; point: Point }
  | { kind: "offset"; name: string; from: string; delta: Point }
  | { kind: "between"; name: string; a: string; b: string };

function parseRule(line: string): Rule {
  let m = line.match(/^(\w+) is at (-?\d+),(-?\d+)$/);
  if (m) return { kind: "at", name: m[1], point: [Number(m[2]), Number(m[3])] };
  m = line.match(/^(\w+) is ([+-]\d+),([+-]\d+) from (\w+)$/);
  if (m) return { kind: "offset", name: m[1], from: m[4], delta: [Number(m[2]), Number(m[3])] };
  m = line.match(/^(\w+) is between (\w+) and (\w+)$/);
  if (m) return { kind: "between", name: m[1], a: m[2], b: m[3] };
  throw new Error(`róóósz sor: ${line}`);
}

function apply(rule: Rule, known: Map<string, Point>): Point | undefined {
  switch (rule.kind) {
    case "at":
      return rule.point;
    case "offset": {
      const p = known.get(rule.from);
      return p && [p[0] + rule.delta[0], p[1] + rule.delta[1]];
    }
    case "between": {
      const a = known.get(rule.a);
      const b = known.get(rule.b);
      return a && b && [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    }
  }
}

function resolve(rules: Rule[]): Map<string, Point> {
  const known = new Map<string, Point>();
  let pending = rules;
  let progress = true;
  while (progress) {
    progress = false;
    const next: Rule[] = [];
    for (const rule of pending) {
      if (known.has(rule.name)) continue;
      const point = apply(rule, known);
      if (point) {
        known.set(rule.name, point);
        progress = true;
      } else {
        next.push(rule);
      }
    }
    pending = next;
  }
  return known;
}

function partOne(rules: Rule[]): string {
  const shovel = resolve(rules).get("SHOVEL");
  if (!shovel) throw new Error("nope 1");
  return shovel.join(",");
}

type Equation = { coeffs: Map<string, number>; rhs: Point };

function toEquation(rule: Rule): Equation {
  const coeffs = new Map<string, number>();
  const add = (name: string, value: number) => {
    const next = (coeffs.get(name) ?? 0) + value;
    if (next === 0) coeffs.delete(name);
    else coeffs.set(name, next);
  };
  switch (rule.kind) {
    case "at":
      add(rule.name, 1);
      return { coeffs, rhs: rule.point };
    case "offset":
      add(rule.name, 1);
      add(rule.from, -1);
      return { coeffs, rhs: rule.delta };
    case "between":
      add(rule.name, 2);
      add(rule.a, -1);
      add(rule.b, -1);
      return { coeffs, rhs: [0, 0] };
  }
}

function subtract(target: Equation, source: Equation, factor: number): void {
  for (const [name, value] of source.coeffs) {
    const next = (target.coeffs.get(name) ?? 0) - factor * value;
    if (Math.abs(next) < 1e-9) target.coeffs.delete(name);
    else target.coeffs.set(name, next);
  }
  
  target.rhs = [target.rhs[0] - factor * source.rhs[0], target.rhs[1] - factor * source.rhs[1]];
}

function solve(rules: Rule[]): Map<string, Equation> {
  const pivots = new Map<string, Equation>();

  for (const rule of rules) {
    const eq = toEquation(rule);

    for (const name of [...eq.coeffs.keys()]) {
      const pivot = pivots.get(name);
      const value = eq.coeffs.get(name);
      if (pivot && value !== undefined) subtract(eq, pivot, value);
    }

    const [name, value] = eq.coeffs.entries().next().value ?? [];

    if (name === undefined) continue; 
    for (const [other, coeff] of [...eq.coeffs]) eq.coeffs.set(other, coeff / value!);

    eq.rhs = [eq.rhs[0] / value!, eq.rhs[1] / value!];

    for (const pivot of pivots.values()) {
      const factor = pivot.coeffs.get(name);
      if (factor !== undefined) subtract(pivot, eq, factor);
    }

    pivots.set(name, eq);
  }

  return pivots;
}

function partTwo(rules: Rule[]): string {
  const eq = solve(rules).get("X");
  if (!eq || eq.coeffs.size !== 1) throw new Error("nope 2");
  return eq.rhs.map(Math.round).join(",");
}

const rules = lines(readInput(import.meta.dirname)).map(parseRule);

console.log("Part 1:", partOne(rules));
console.log("Part 2:", partTwo(rules));
