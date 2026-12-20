import { ComputeEngine } from '@cortex-js/compute-engine';

/**
 * Resolve qualquer equação do 1º grau digitada em LaTeX (ex.: "3x+5=2x-1",
 * "\\frac{x}{2}+1=4", "2(x-3)=x"). Funciona avaliando cada lado como função de
 * x em dois pontos: se L(x) = aL·x + bL, então aL = L(1)-L(0) e bL = L(0).
 * Monta a·x + b = c·x + d e devolve os coeficientes + diagnóstico.
 */

const ce = new ComputeEngine();

export interface Parsed {
  ok: boolean;
  a: number; b: number; c: number; d: number;
  error?: string;
}

function evalAt(latexSide: string, xVal: number): number | null {
  try {
    const v = ce.parse(latexSide).subs({ x: xVal }).N().valueOf();
    return typeof v === 'number' && Number.isFinite(v) ? v : null;
  } catch {
    return null;
  }
}

/** Confirma que o lado é realmente linear (grau 1): L deve ser afim em x. */
function sideCoeffs(latexSide: string): { k1: number; k0: number } | null {
  const at0 = evalAt(latexSide, 0);
  const at1 = evalAt(latexSide, 1);
  const at2 = evalAt(latexSide, 2);
  if (at0 === null || at1 === null || at2 === null) return null;
  const a = at1 - at0;
  // linearidade: L(2)-L(1) deve ser igual a L(1)-L(0)
  if (Math.abs((at2 - at1) - a) > 1e-6) return null; // não é do 1º grau
  return { k1: a, k0: at0 };
}

export function parseEquation(latex: string): Parsed {
  const clean = latex.trim();
  const idx = clean.indexOf('=');
  if (idx < 0) return { ok: false, a: 0, b: 0, c: 0, d: 0, error: 'A equação precisa de um sinal de igual (=).' };

  const leftLx = clean.slice(0, idx);
  const rightLx = clean.slice(idx + 1);
  if (!leftLx.trim() || !rightLx.trim()) return { ok: false, a: 0, b: 0, c: 0, d: 0, error: 'Preencha os dois lados da equação.' };

  const L = sideCoeffs(leftLx);
  const R = sideCoeffs(rightLx);
  if (!L || !R) return { ok: false, a: 0, b: 0, c: 0, d: 0, error: 'Não reconheci como equação do 1º grau. Use apenas x elevado a 1.' };

  const round = (n: number) => Math.abs(n - Math.round(n)) < 1e-9 ? Math.round(n) : n;
  return { ok: true, a: round(L.k1), b: round(L.k0), c: round(R.k1), d: round(R.k0) };
}
