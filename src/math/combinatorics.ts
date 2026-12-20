/**
 * Core combinatorics math library.
 * All functions are pure and validated.
 */

/** Computes n! for non-negative integers. Throws for n < 0 or n > 20 (overflow). */
export function factorial(n: number): number {
  if (!Number.isInteger(n) || n < 0) throw new Error(`Fatorial indefinido para n = ${n}`);
  if (n > 20) throw new Error(`Fatorial de ${n} excede a precisão de inteiros JavaScript`);
  if (n === 0 || n === 1) return 1;
  let result = 1;
  for (let i = 2; i <= n; i++) result *= i;
  return result;
}

/** Safe factorial returning BigInt for large values */
export function factorialBig(n: number): bigint {
  if (!Number.isInteger(n) || n < 0) throw new Error(`Fatorial indefinido para n = ${n}`);
  if (n === 0 || n === 1) return 1n;
  let result = 1n;
  for (let i = 2; i <= n; i++) result *= BigInt(i);
  return result;
}

/** P(n) = n! — simple permutation of n distinct elements */
export function permutation(n: number): number {
  if (!Number.isInteger(n) || n < 0) throw new Error(`n deve ser inteiro não-negativo`);
  return factorial(n);
}

/** A(n, p) = n! / (n-p)! — arrangement of p elements from n distinct elements */
export function arrangement(n: number, p: number): number {
  if (!Number.isInteger(n) || !Number.isInteger(p)) throw new Error(`n e p devem ser inteiros`);
  if (n < 0 || p < 0) throw new Error(`n e p devem ser não-negativos`);
  if (p > n) throw new Error(`p não pode ser maior que n`);
  if (p === 0) return 1;
  // Compute directly to avoid large factorials
  let result = 1;
  for (let i = n; i > n - p; i--) {
    result *= i;
    if (result > Number.MAX_SAFE_INTEGER) throw new Error(`Resultado excede precisão`);
  }
  return result;
}

/** C(n, p) = n! / (p! * (n-p)!) — combination of p elements from n */
export function combination(n: number, p: number): number {
  if (!Number.isInteger(n) || !Number.isInteger(p)) throw new Error(`n e p devem ser inteiros`);
  if (n < 0 || p < 0) throw new Error(`n e p devem ser não-negativos`);
  if (p > n) return 0;
  if (p === 0 || p === n) return 1;
  // Use symmetry
  const k = p > n - p ? n - p : p;
  let result = 1;
  for (let i = 0; i < k; i++) {
    result = (result * (n - i)) / (i + 1);
  }
  return Math.round(result);
}

/** CR(n, p) = C(n+p-1, p) — combination with repetition */
export function combinationWithRepetition(n: number, p: number): number {
  if (!Number.isInteger(n) || !Number.isInteger(p)) throw new Error(`n e p devem ser inteiros`);
  if (n <= 0 || p < 0) throw new Error(`n deve ser positivo e p não-negativo`);
  return combination(n + p - 1, p);
}

/** AR(n, p) = n^p — arrangement with repetition */
export function arrangementWithRepetition(n: number, p: number): number {
  if (!Number.isInteger(n) || !Number.isInteger(p)) throw new Error(`n e p devem ser inteiros`);
  if (n < 0 || p < 0) throw new Error(`n e p devem ser não-negativos`);
  return Math.pow(n, p);
}

/** Permutation with repetitions: n! / (n1! * n2! * ... * nk!) */
export function permutationWithRepetition(counts: number[]): number {
  const n = counts.reduce((a, b) => a + b, 0);
  let result = factorial(n);
  for (const c of counts) {
    result /= factorial(c);
  }
  return Math.round(result);
}

/** Circular permutation: (n-1)! */
export function circularPermutation(n: number): number {
  if (!Number.isInteger(n) || n < 1) throw new Error(`n deve ser inteiro positivo`);
  if (n === 1) return 1;
  return factorial(n - 1);
}

/** Generate all permutations of an array */
export function generatePermutations<T>(arr: T[]): T[][] {
  if (arr.length === 0) return [[]];
  if (arr.length === 1) return [[arr[0]]];
  if (arr.length > 8) throw new Error(`Muitos elementos para listar todas as permutações (máx 8)`);
  const result: T[][] = [];
  for (let i = 0; i < arr.length; i++) {
    const rest = [...arr.slice(0, i), ...arr.slice(i + 1)];
    for (const perm of generatePermutations(rest)) {
      result.push([arr[i], ...perm]);
    }
  }
  return result;
}

/** Generate all combinations of size k from array */
export function generateCombinations<T>(arr: T[], k: number): T[][] {
  if (k === 0) return [[]];
  if (k > arr.length) return [];
  if (arr.length > 10 || k > 6) throw new Error(`Entrada muito grande para listar todas as combinações`);
  const result: T[][] = [];
  function backtrack(start: number, current: T[]) {
    if (current.length === k) {
      result.push([...current]);
      return;
    }
    for (let i = start; i < arr.length; i++) {
      current.push(arr[i]);
      backtrack(i + 1, current);
      current.pop();
    }
  }
  backtrack(0, []);
  return result;
}

/** Generate all arrangements (ordered) of size k from array */
export function generateArrangements<T>(arr: T[], k: number): T[][] {
  if (k === 0) return [[]];
  if (k > arr.length) return [];
  if (arr.length > 7 || k > 5) throw new Error(`Entrada muito grande para listar todos os arranjos`);
  const result: T[][] = [];
  function backtrack(remaining: T[], current: T[]) {
    if (current.length === k) {
      result.push([...current]);
      return;
    }
    for (let i = 0; i < remaining.length; i++) {
      const next = [...remaining.slice(0, i), ...remaining.slice(i + 1)];
      backtrack(next, [...current, remaining[i]]);
    }
  }
  backtrack(arr, []);
  return result;
}

/** Generate all subsets of an array */
export function generateSubsets<T>(arr: T[]): T[][] {
  if (arr.length > 12) throw new Error(`Conjunto muito grande para listar todos os subconjuntos (máx 12)`);
  const result: T[][] = [];
  const total = Math.pow(2, arr.length);
  for (let mask = 0; mask < total; mask++) {
    const subset: T[] = [];
    for (let i = 0; i < arr.length; i++) {
      if (mask & (1 << i)) subset.push(arr[i]);
    }
    result.push(subset);
  }
  return result;
}

/** Generate all ways to distribute `objects` identical objects into `bins` distinct bins */
export function generateDistributions(objects: number, bins: number): number[][] {
  if (objects > 8 || bins > 5) throw new Error(`Entrada muito grande`);
  const result: number[][] = [];
  function backtrack(remaining: number, binIndex: number, current: number[]) {
    if (binIndex === bins - 1) {
      result.push([...current, remaining]);
      return;
    }
    for (let i = 0; i <= remaining; i++) {
      backtrack(remaining - i, binIndex + 1, [...current, i]);
    }
  }
  backtrack(objects, 0, []);
  return result;
}

/** Pascal's triangle row n */
export function pascalRow(n: number): number[] {
  const row: number[] = [];
  for (let k = 0; k <= n; k++) row.push(combination(n, k));
  return row;
}

/** Pascal's triangle up to row n */
export function pascalTriangle(n: number): number[][] {
  const triangle: number[][] = [];
  for (let i = 0; i <= n; i++) triangle.push(pascalRow(i));
  return triangle;
}

/** Steps for computing A(n,p) showing intermediate values */
export interface ArrangementSteps {
  formula: string;
  numerator: number;
  denominator: number;
  numeratorExpanded: string;
  denominatorExpanded: string;
  simplifiedProduct: string;
  result: number;
}

export function arrangementSteps(n: number, p: number): ArrangementSteps {
  const result = arrangement(n, p);
  const denom = n - p;
  const numFactors: number[] = [];
  for (let i = n; i >= 1; i--) numFactors.push(i);
  const denomFactors: number[] = [];
  for (let i = denom; i >= 1; i--) denomFactors.push(i);
  const remaining: number[] = [];
  for (let i = n; i > denom; i--) remaining.push(i);
  return {
    formula: `A(${n},${p}) = ${n}! / (${n}-${p})! = ${n}! / ${denom}!`,
    numerator: factorial(n),
    denominator: denom >= 0 ? factorial(denom) : 1,
    numeratorExpanded: numFactors.join(' × '),
    denominatorExpanded: denomFactors.length > 0 ? denomFactors.join(' × ') : '1',
    simplifiedProduct: remaining.join(' × '),
    result,
  };
}

/** Steps for computing C(n,p) */
export interface CombinationSteps {
  formula: string;
  arrangement: number;
  pFactorial: number;
  result: number;
  expanded: string;
}

export function combinationSteps(n: number, p: number): CombinationSteps {
  const arr = arrangement(n, p);
  const pFact = factorial(p);
  const result = combination(n, p);
  const factors: number[] = [];
  for (let i = n; i > n - p; i--) factors.push(i);
  return {
    formula: `C(${n},${p}) = A(${n},${p}) / ${p}! = ${arr} / ${pFact}`,
    arrangement: arr,
    pFactorial: pFact,
    result,
    expanded: `(${factors.join(' × ')}) / (${p}!) = ${arr} / ${pFact} = ${result}`,
  };
}
