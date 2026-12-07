import { readInput } from "../../lib/input.ts";

type Button = (value: bigint) => bigint;

function parseButton(label: string): Button {
  if (label === "oct") return (v) => BigInt(v.toString(8));
  if (label === "bksp") return (v) => (v < 10n ? 0n : v / 10n);
  
  if (label.startsWith("*")) {
    const factor = BigInt(label.slice(1));
    return (v) => v * factor;
  }

  if (label.startsWith("/")) {
    const divisor = BigInt(label.slice(1));
    return (v) => v / divisor;
  }

  if (label.includes("->")) {
    const [from, to] = label.split("->");
    return (v) => BigInt(v.toString().replaceAll(from, to));
  }

  return (v) => (v === 0n ? BigInt(label) : BigInt(v.toString() + label));
}

function parseButtons(text: string): Button[] {
  return [...text.matchAll(/\[([^\]]+)\]/g)].map((m) => parseButton(m[1]));
}

function reachable(buttons: Button[], presses = Infinity, limit?: bigint): Set<bigint> {
  const seen = new Set<bigint>([0n]);
  let frontier = [0n];

  for (let step = 0; step < presses && frontier.length > 0; step++) {
    const next: bigint[] = [];

    for (const value of frontier) {
      for (const press of buttons) {
        const result = press(value);
        if (limit !== undefined && result > limit) continue;

        if (!seen.has(result)) {
          seen.add(result);
          next.push(result);
        }
      }
    }

    frontier = next;
  }

  return seen;
}

function sum(values: Iterable<bigint>): bigint {
  let total = 0n;
  for (const value of values) total += value;
  return total;
}

function partOne(buttons: Button[]): bigint {
  return sum(reachable(buttons, 3));
}

function partTwo(buttons: Button[]): bigint {
  return sum(reachable(buttons, Infinity, 9999n));
}

const buttons = parseButtons(readInput(import.meta.dirname));

console.log("Part 1:", partOne(buttons).toString());
console.log("Part 2:", partTwo(buttons).toString());
