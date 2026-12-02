import { lines, readInput } from "../../lib/input.ts";

function idsByFrequency(ids: number[]): number[] {
  const counts = new Map<number, number>();
  for (const id of ids) {
    counts.set(id, (counts.get(id) ?? 0) + 1);
  }
  return [...counts]
    .sort(([, a], [, b]) => b - a)
    .map(([id]) => id);
}

function product(values: number[]): number {
  return values.reduce((acc, value) => acc * value, 1);
}

function partOne(ids: number[]): number {
  return product(idsByFrequency(ids).slice(0, 3));
}

function partTwo(ids: number[]): number {
  return product(idsByFrequency(ids).slice(-3));
}

const ids = lines(readInput(import.meta.dirname)).map(Number);

console.log("Part 1:", partOne(ids));
console.log("Part 2:", partTwo(ids));
