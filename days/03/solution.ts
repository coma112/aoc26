import { lines, readInput } from "../../lib/input.ts";

type Point = [row: number, col: number];

function trees(grid: string[]): Point[] {
  const points: Point[] = [];
  grid.forEach((line, row) => {
    for (let col = 0; col < line.length; col++) {
      if (line[col] === "#") points.push([row, col]);
    }
  });
  return points;
}

function partOne(grid: string[]): number {
  const isTree = (row: number, col: number) => grid[row]?.[col] === "#";
  let count = 0;

  for (let row = 0; row < grid.length; row++) {
    const width = grid[row].length;
    for (let left = 0; left < width; left++) {
      if (!isTree(row, left)) continue;
      for (let right = left + 1; right < width; right++) {
        if (!isTree(row, right)) continue;
        const bottom = row + (right - left);
        if (isTree(bottom, left) && isTree(bottom, right)) count++;
      }
    }
  }

  return count;
}

// Every square, walked in one rotational direction, has exactly one directed
// edge (dRow, dCol) with dCol > 0 and dRow >= 0. Counting only those edges
// and completing the square on the same side counts each square once.
function partTwo(grid: string[]): number {
  const isTree = (row: number, col: number) => grid[row]?.[col] === "#";
  const points = trees(grid);
  let count = 0;

  for (const [r1, c1] of points) {
    for (const [r2, c2] of points) {
      const dRow = r2 - r1;
      const dCol = c2 - c1;
      if (dCol <= 0 || dRow < 0) continue;
      if (isTree(r1 + dCol, c1 - dRow) && isTree(r2 + dCol, c2 - dRow)) count++;
    }
  }

  return count;
}

const grid = lines(readInput(import.meta.dirname));

console.log("Part 1:", partOne(grid));
console.log("Part 2:", partTwo(grid));
