import { lines, readInput } from "../../lib/input.ts";

type Graph = Map<number, Set<number>>;

function parseGraph(text: string): Graph {
  const graph: Graph = new Map();

  const link = (a: number, b: number) => {
    if (!graph.has(a)) graph.set(a, new Set());
    graph.get(a)!.add(b);
  };

  for (const line of lines(text)) {
    const [id, rest] = line.split("-");
    const from = Number(id);

    for (const to of rest.split(",").map(Number)) {
      link(from, to);
      link(to, from);
    }
  }

  return graph;
}

function distances(graph: Graph, start: number): Map<number, number> {
  const dist = new Map<number, number>([[start, 0]]);
  const queue = [start];

  for (let i = 0; i < queue.length; i++) {
    const node = queue[i];

    for (const next of graph.get(node)!) {
      if (!dist.has(next)) {
        dist.set(next, dist.get(node)! + 1);
        queue.push(next);
      }
    }
  }

  return dist;
}

function partOne(graph: Graph): number {
  const corners = [...graph.keys()].filter((id) => graph.get(id)!.size === 2);
  const fromCorners = corners.map((corner) => distances(graph, corner));

  const center = [...graph.keys()].find((id) => {
    const d = fromCorners.map((dist) => dist.get(id)!);
    return d.every((x) => x === d[0]);
  });

  if (center === undefined) throw new Error("no center found");
  return center;
}

type Point = [number, number];

function gridPositions(graph: Graph): Map<number, Point> {
  const corners = [...graph.keys()].filter((id) => graph.get(id)!.size === 2);
  const origin = distances(graph, corners[0]);

  const side = Math.min(...corners
    .slice(1)
    .map((c) => origin.get(c)!));
    
  const neighbour = corners.find((c) => origin.get(c) === side)!;
  const across = distances(graph, neighbour);
  const positions = new Map<number, Point>();

  for (const id of graph.keys()) {
    const d0 = origin.get(id)!;
    const d1 = across.get(id)!;
    const row = (d0 + d1 - side) / 2;
    positions.set(id, [row, d0 - row]);
  }

  return positions;
}

function partTwo(graph: Graph, anchors: [number, Point][], target: number): string {
  const grid = gridPositions(graph);
  const [[a, pa], [b, pb], [c, pc]] = anchors;
  const ga = grid.get(a)!;
  const sub = (p: Point, q: Point): Point => [p[0] - q[0], p[1] - q[1]];
  const [u, v] = [sub(grid.get(b)!, ga), sub(grid.get(c)!, ga)];
  const [u2, v2] = [sub(pb, pa), sub(pc, pa)];
  const det = u[0] * v[1] - u[1] * v[0];

  const m = [0, 1].map((i) => [
    (u2[i] * v[1] - v2[i] * u[1]) / det,
    (v2[i] * u[0] - u2[i] * v[0]) / det,
  ]);

  const d = sub(grid.get(target)!, ga);
  const x = pa[0] + m[0][0] * d[0] + m[0][1] * d[1];
  const y = pa[1] + m[1][0] * d[0] + m[1][1] * d[1];
  return `${x},${y}`;
}

const example = process.argv.includes("--example");
const graph = parseGraph(readInput(import.meta.dirname));

console.log("Part 1:", partOne(graph));
console.log(
  "Part 2:",
  example
    ? partTwo(graph, [[1, [11, 20]], [2, [10, 22]], [3, [12, 20]]], 7)
    : partTwo(graph, [[1, [47, 30]], [2, [29, 59]], [3, [56, 35]]], 2026),
);
