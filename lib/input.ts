import { readFileSync } from "node:fs";
import { join } from "node:path";

export function readInput(dir: string): string {
  const file = process.argv.includes("--example") ? "example.txt" : "input.txt";
  return readFileSync(join(dir, file), "utf8").trimEnd();
}

export function lines(text: string): string[] {
  return text.split(/\r?\n/);
}
