import { lines, readInput } from "../../lib/input.ts";

function fitsPeriod(barcode: string, period: number): boolean {
  const colors: string[] = new Array(period);

  for (let i = 0; i < barcode.length; i++) {
    const color = barcode[i];
    if (color === "?") continue;
    const slot = i % period;
    if (colors[slot] === undefined) colors[slot] = color;
    else if (colors[slot] !== color) return false;
  }
  return true;
}

function minInstructions(barcode: string): number {
  for (let period = 1; period < barcode.length; period++) {
    if (fitsPeriod(barcode, period)) return period;
  }
  
  return barcode.length;
}

function partOne(barcodes: string[]): number {
  return barcodes.reduce((sum, barcode) => sum + minInstructions(barcode), 0);
}

function partTwo(barcodes: string[]): number {
  return minInstructions(barcodes.join(""));
}

const barcodes = lines(readInput(import.meta.dirname));

console.log("Part 1:", partOne(barcodes));
console.log("Part 2:", partTwo(barcodes));
