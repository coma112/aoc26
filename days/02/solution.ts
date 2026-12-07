import { readInput } from "../../lib/input.ts";

const COLORS = "roygbv";
const N = COLORS.length;

function stepDistance(from: number, to: number): number {
  return ((to - from - 1 + N) % N) + 1;
}

function partOne(program: string): number {
  let position = 0;
  let distance = 0;

  for (const color of program) {
    const target = COLORS.indexOf(color);
    distance += stepDistance(position, target);
    position = target;
  }

  return distance;
}

function partTwo(program: string): number {
  const remaining = new Array<number>(N).fill(0);

  for (const color of program) {
    remaining[COLORS.indexOf(color)]++;
  }

  let position = 0;
  let distance = 0;

  for (let moves = 0; moves < program.length; moves++) {
    for (let back = 0; back < N; back++) {
      const target = (position - back + N) % N;
      
      if (remaining[target] > 0) {
        remaining[target]--;
        distance += stepDistance(position, target);
        position = target;
        break;
      }
    }
  }

  return distance;
}

const program = readInput(import.meta.dirname);

console.log("Part 1:", partOne(program));
console.log("Part 2:", partTwo(program));
