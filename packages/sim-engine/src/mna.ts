export type Branch =
  | { kind: "R"; id: string; a: string; b: string; ohms: number }
  | { kind: "V"; id: string; a: string; b: string; volts: number };

const LEAK_S = 1e-9;

/** Rezolvă un circuit DC rezistiv cu surse ideale de tensiune. Model didactic, nu un înlocuitor de proiectare. */
export function solveMna(branches: Branch[], ground = "GND"): Record<string, number> {
  const nodeNames = new Set<string>([ground]);
  for (const branch of branches) {
    nodeNames.add(branch.a);
    nodeNames.add(branch.b);
  }
  const nodes = [...nodeNames].filter((name) => name !== ground);
  const sources = branches.filter((branch): branch is Extract<Branch, { kind: "V" }> => branch.kind === "V");
  const size = nodes.length + sources.length;
  const index = new Map(nodes.map((name, i) => [name, i]));
  const matrix = Array.from({ length: size }, () => new Array<number>(size).fill(0));
  const vector = new Array<number>(size).fill(0);

  for (const branch of branches) {
    if (branch.kind !== "R" || branch.ohms <= 0) continue;
    const conductance = 1 / branch.ohms;
    stampConductance(matrix, index, branch.a, branch.b, conductance);
  }
  for (let row = 0; row < nodes.length; row += 1) {
    matrix[row][row] += LEAK_S;
  }
  sources.forEach((source, offset) => {
    const column = nodes.length + offset;
    stampSource(matrix, index, source.a, column, 1);
    stampSource(matrix, index, source.b, column, -1);
    vector[column] = source.volts;
  });

  const solution = solveLinear(matrix, vector);
  const voltages: Record<string, number> = { [ground]: 0 };
  nodes.forEach((name, i) => {
    const value = solution[i] ?? 0;
    voltages[name] = Number.isFinite(value) ? value : 0;
  });
  return voltages;
}

function stampConductance(matrix: number[][], index: Map<string, number>, a: string, b: string, conductance: number) {
  const ia = index.get(a);
  const ib = index.get(b);
  if (ia !== undefined) matrix[ia][ia] += conductance;
  if (ib !== undefined) matrix[ib][ib] += conductance;
  if (ia !== undefined && ib !== undefined) {
    matrix[ia][ib] -= conductance;
    matrix[ib][ia] -= conductance;
  }
}

function stampSource(matrix: number[][], index: Map<string, number>, node: string, column: number, sign: number) {
  const row = index.get(node);
  if (row === undefined) return;
  matrix[row][column] += sign;
  matrix[column][row] += sign;
}

function solveLinear(matrix: number[][], vector: number[]): number[] {
  const size = vector.length;
  const rows = matrix.map((row, index) => [...row, vector[index] ?? 0]);
  for (let column = 0; column < size; column += 1) {
    let pivot = column;
    for (let row = column + 1; row < size; row += 1) {
      if (Math.abs(rows[row][column] ?? 0) > Math.abs(rows[pivot][column] ?? 0)) pivot = row;
    }
    if (Math.abs(rows[pivot][column] ?? 0) < 1e-14) continue;
    [rows[column], rows[pivot]] = [rows[pivot], rows[column]];
    const divisor = rows[column][column] ?? 1;
    for (let cursor = column; cursor <= size; cursor += 1) {
      rows[column][cursor] = (rows[column][cursor] ?? 0) / divisor;
    }
    for (let row = 0; row < size; row += 1) {
      if (row === column) continue;
      const factor = rows[row][column] ?? 0;
      if (factor === 0) continue;
      for (let cursor = column; cursor <= size; cursor += 1) {
        rows[row][cursor] = (rows[row][cursor] ?? 0) - factor * (rows[column][cursor] ?? 0);
      }
    }
  }
  return rows.map((row) => row[size] ?? 0);
}

export function voltageBetween(voltages: Record<string, number>, a: string, b: string): number {
  return (voltages[a] ?? 0) - (voltages[b] ?? 0);
}
