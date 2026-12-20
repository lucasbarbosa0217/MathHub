export const gcd = (a: number, b: number): number =>
  b === 0 ? Math.abs(a) : gcd(b, a % b)

export const lcm = (a: number, b: number): number =>
  Math.abs(a * b) / (gcd(a, b) || 1)

export const rnd = (min: number, max: number): number =>
  Math.floor(Math.random() * (max - min + 1)) + min

export const estimateImageCount = (num: number, den: number): number =>
  Math.ceil(Math.abs(num) / den) || 1

export function getBestGrid(n: number): { cols: number; rows: number } {
  const sqrt = Math.sqrt(n)
  if (Number.isInteger(sqrt)) return { cols: sqrt, rows: sqrt }

  const maxCols = 12
  let bestExact: { cols: number; rows: number; diff: number } | null = null
  for (let c = 2; c <= maxCols; c++) {
    if (n % c === 0) {
      const r = n / c
      const diff = Math.abs(c - r)
      if (!bestExact || diff < bestExact.diff) bestExact = { cols: c, rows: r, diff }
    }
  }

  if (bestExact && bestExact.rows > 12 && bestExact.cols <= 4) bestExact = null
  if (bestExact) return { cols: bestExact.cols, rows: bestExact.rows }

  let c = Math.ceil(Math.sqrt(n))
  if (c > 12) c = 12
  const r = Math.ceil(n / c)
  return { cols: c, rows: r }
}

export const POINT_COLORS = [
  '#6c5ce7', '#e17055', '#00b894', '#0984e3',
  '#e84393', '#d63031', '#00cec9', '#fdcb6e',
]

export const SHAPES = ['circle', 'rect', 'poly', 'star'] as const
export type ShapeType = typeof SHAPES[number]

export const QUIZ_COLORS = ['#FF6B6B', '#4ECDC4', '#6c5ce7', '#00b894', '#e17055', '#0984e3']
