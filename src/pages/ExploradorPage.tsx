import React, { useState } from 'react';
import { KatexRenderer } from '../components/Formula/KatexRenderer';
import {
  factorial,
  permutation,
  arrangement,
  combination,
  combinationWithRepetition,
  arrangementWithRepetition,
  circularPermutation,
  arrangementSteps,
  combinationSteps,
} from '../math/combinatorics';

type FormulaType = 'permutacao' | 'perm_circ' | 'arranjo' | 'arr_rep' | 'combinacao' | 'comb_rep';

const formulaOptions: { id: FormulaType; name: string; short: string; usesP: boolean }[] = [
  { id: 'permutacao', name: 'Permutação Simples', short: 'P_n = n!', usesP: false },
  { id: 'perm_circ', name: 'Permutação Circular', short: 'P_c(n) = (n-1)!', usesP: false },
  { id: 'arranjo', name: 'Arranjo Simples', short: 'A_{n,p} = \\dfrac{n!}{(n-p)!}', usesP: true },
  { id: 'arr_rep', name: 'Arranjo com Repetição', short: 'AR_{n,p} = n^p', usesP: true },
  { id: 'combinacao', name: 'Combinação Simples', short: 'C_{n,p} = \\dfrac{n!}{p!\\,(n-p)!}', usesP: true },
  { id: 'comb_rep', name: 'Combinação c/ Repetição', short: 'CR_{n,p} = C_{n+p-1,\\,p}', usesP: true },
];

function FactTable({ n }: { n: number }) {
  const vals: { label: string; val: number }[] = [];
  for (let i = 0; i <= Math.min(n, 15); i++) {
    try { vals.push({ label: `${i}!`, val: factorial(i) }); } catch { break; }
  }
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem', marginTop: '0.5rem' }}>
      {vals.map((v) => (
        <div key={v.label} style={{
          background: 'var(--bg-3)', border: '1px solid var(--border)',
          borderRadius: 6, padding: '0.2rem 0.5rem',
          fontFamily: 'JetBrains Mono', fontSize: '0.78rem',
          color: 'var(--accent)',
        }}>
          {v.label} = {v.val.toLocaleString('pt-BR')}
        </div>
      ))}
    </div>
  );
}

function Step({ label, formula, highlight = false }: { label: string; formula: string; highlight?: boolean }) {
  return (
    <div style={{
      display: 'flex', flexDirection: 'column', gap: '0.35rem',
      background: highlight ? 'var(--success-soft)' : 'var(--bg-3)',
      border: `1px solid ${highlight ? 'rgba(62,207,142,0.3)' : 'var(--border)'}`,
      borderRadius: 'var(--radius-sm)', padding: '0.75rem 1rem',
      marginBottom: '0.5rem', overflowX: 'auto',
    }}>
      <div style={{ fontSize: '0.78rem', color: highlight ? 'var(--success)' : 'var(--text-3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</div>
      <div style={{ color: highlight ? 'var(--success)' : 'var(--accent)' }}>
        <KatexRenderer formula={formula} />
      </div>
    </div>
  );
}

export function ExploradorPage() {
  const [type, setType] = useState<FormulaType>('combinacao');
  const [n, setN] = useState(8);
  const [p, setP] = useState(3);

  const opt = formulaOptions.find((f) => f.id === type)!;

  let result: number | null = null;
  let errorMsg: string | null = null;
  let steps: React.ReactNode = null;

  try {
    switch (type) {
      case 'permutacao': result = permutation(n); break;
      case 'perm_circ': result = circularPermutation(n); break;
      case 'arranjo': result = arrangement(n, p); break;
      case 'arr_rep': result = arrangementWithRepetition(n, p); break;
      case 'combinacao': result = combination(n, p); break;
      case 'comb_rep': result = combinationWithRepetition(n, p); break;
    }

    // Build steps
    if (type === 'permutacao') {
      const factors = Array.from({ length: n }, (_, i) => n - i).join(' \\times ');
      steps = (
        <div>
          <Step label="Fórmula" formula={`P_${n} = ${n}!`} />
          <Step label="Expansão" formula={`${n}! = ${factors}`} />
          <Step label="Resultado" formula={`= ${result!.toLocaleString('pt-BR')}`} highlight />
        </div>
      );
    } else if (type === 'perm_circ') {
      const inner = Array.from({ length: n - 1 }, (_, i) => n - 1 - i).join(' \\times ');
      steps = (
        <div>
          <Step label="Fórmula" formula={`P_c(${n}) = (${n}-1)! = ${n-1}!`} />
          <Step label="Expansão" formula={`${n-1}! = ${inner}`} />
          <Step label="Resultado" formula={`= ${result!.toLocaleString('pt-BR')}`} highlight />
        </div>
      );
    } else if (type === 'arranjo') {
      const s = arrangementSteps(n, p);
      steps = (
        <div>
          <Step label="Fórmula" formula={`A_{${n},${p}} = \\dfrac{${n}!}{(${n}-${p})!} = \\dfrac{${n}!}{${n-p}!}`} />
          <Step label="Numerador" formula={`${n}! = ${s.numeratorExpanded}`} />
          <Step label="Denominador" formula={`${n-p}! = ${s.denominatorExpanded}`} />
          <Step label="Simplificação" formula={`${s.simplifiedProduct}`} />
          <Step label="Resultado" formula={`= ${result!.toLocaleString('pt-BR')}`} highlight />
        </div>
      );
    } else if (type === 'arr_rep') {
      steps = (
        <div>
          <Step label="Fórmula" formula={`AR_{${n},${p}} = ${n}^{${p}}`} />
          <Step label="Interpretação" formula={`${p} \\text{ posições, cada uma com } ${n} \\text{ opções}`} />
          <Step label="Cálculo" formula={`\\underbrace{${n} \\times ${n} \\times \\cdots}_{${p}\\text{ vezes}}`} />
          <Step label="Resultado" formula={`= ${result!.toLocaleString('pt-BR')}`} highlight />
        </div>
      );
    } else if (type === 'combinacao') {
      const s = combinationSteps(n, p);
      steps = (
        <div>
          <Step label="Fórmula" formula={`C_{${n},${p}} = \\dfrac{${n}!}{${p}! \\cdot ${n-p}!}`} />
          <Step label="Calcular o arranjo primeiro" formula={`A_{${n},${p}} = \\dfrac{${n}!}{${n-p}!} = ${s.arrangement.toLocaleString('pt-BR')}`} />
          <Step label="Dividir por p!" formula={`${p}! = ${s.pFactorial}`} />
          <Step label="Simplificação" formula={`C_{${n},${p}} = \\dfrac{${s.arrangement}}{${s.pFactorial}}`} />
          <Step label="Resultado" formula={`= ${result!.toLocaleString('pt-BR')}`} highlight />
        </div>
      );
    } else if (type === 'comb_rep') {
      const inner = combinationSteps(n + p - 1, p);
      steps = (
        <div>
          <Step label="Fórmula" formula={`CR_{${n},${p}} = C_{${n}+${p}-1,\\,${p}} = C_{${n+p-1},${p}}`} />
          <Step label="Expandindo" formula={`C_{${n+p-1},${p}} = \\dfrac{${n+p-1}!}{${p}! \\cdot ${n-1}!}`} />
          <Step label="Numerador" formula={`\\dfrac{${n+p-1}!}{${n-1}!} = ${inner.arrangement.toLocaleString('pt-BR')}`} />
          <Step label={`Dividir por ${p}!`} formula={`\\dfrac{${inner.arrangement}}{${inner.pFactorial}}`} />
          <Step label="Resultado" formula={`= ${result!.toLocaleString('pt-BR')}`} highlight />
        </div>
      );
    }
  } catch (e) {
    errorMsg = (e as Error).message;
  }

  return (
    <div className="page-body" style={{ maxWidth: 900 }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
        {/* Controls */}
        <div>
          <h3 style={{ marginBottom: '1rem', fontSize: '1rem' }}>Configuração</h3>

          {/* Formula type */}
          <div style={{ marginBottom: '1.25rem' }}>
            <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--text-3)', marginBottom: 6 }}>Fórmula</label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              {formulaOptions.map((f) => (
                <button
                  key={f.id}
                  onClick={() => setType(f.id)}
                  style={{
                    textAlign: 'left', padding: '0.5rem 0.75rem', borderRadius: 'var(--radius-sm)',
                    background: type === f.id ? 'var(--accent-soft)' : 'var(--bg-3)',
                    color: type === f.id ? 'var(--accent)' : 'var(--text-2)',
                    border: type === f.id ? '1px solid rgba(79,142,247,0.3)' : '1px solid var(--border)',
                    cursor: 'pointer', fontSize: '0.85rem',
                    fontWeight: type === f.id ? 600 : 400,
                    transition: 'all 0.15s',
                  }}
                >
                  <span style={{ fontSize: '0.82rem', display: 'block', marginBottom: 2, color: type === f.id ? 'var(--accent)' : 'var(--text-3)' }}>
                    <KatexRenderer formula={f.short} />
                  </span>
                  {f.name}
                </button>
              ))}
            </div>
          </div>

          {/* n slider */}
          <div style={{ marginBottom: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
              <label style={{ fontSize: '0.85rem', color: 'var(--text-2)' }}>n (total de elementos)</label>
              <strong style={{ fontFamily: 'JetBrains Mono', color: 'var(--accent)' }}>{n}</strong>
            </div>
            <input
              type="range" min={1} max={15} value={n}
              onChange={(e) => { const v = Number(e.target.value); setN(v); if (p > v) setP(v); }}
              style={{ width: '100%', accentColor: 'var(--accent)' }}
            />
          </div>

          {/* p slider */}
          {opt.usesP && (
            <div style={{ marginBottom: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <label style={{ fontSize: '0.85rem', color: 'var(--text-2)' }}>p (elementos selecionados)</label>
                <strong style={{ fontFamily: 'JetBrains Mono', color: 'var(--accent-2)' }}>{p}</strong>
              </div>
              <input
                type="range" min={0} max={n} value={p}
                onChange={(e) => setP(Number(e.target.value))}
                style={{ width: '100%', accentColor: 'var(--accent-2)' }}
              />
            </div>
          )}

          {/* Result display */}
          <div style={{
            background: 'var(--bg-card)', border: '2px solid var(--accent)',
            borderRadius: 'var(--radius)', padding: '1.5rem',
            textAlign: 'center',
          }}>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.5rem' }}>Resultado</div>
            {errorMsg ? (
              <div style={{ color: 'var(--error)', fontSize: '0.9rem' }}>{errorMsg}</div>
            ) : (
              <div style={{ fontSize: '2.2rem', fontWeight: 700, fontFamily: 'JetBrains Mono', color: 'var(--accent)' }}>
                {result?.toLocaleString('pt-BR') ?? '—'}
              </div>
            )}
            <div style={{ marginTop: '0.5rem' }}>
              <KatexRenderer formula={
                type === 'permutacao' ? `P_{${n}}` :
                type === 'perm_circ' ? `P_c(${n})` :
                type === 'arranjo' ? `A_{${n},${p}}` :
                type === 'arr_rep' ? `AR_{${n},${p}}` :
                type === 'combinacao' ? `C_{${n},${p}}` :
                `CR_{${n},${p}}`
              } />
            </div>
          </div>
        </div>

        {/* Steps */}
        <div>
          <h3 style={{ marginBottom: '1rem', fontSize: '1rem' }}>Cálculo intermediário</h3>
          {errorMsg ? (
            <div style={{ padding: '1rem', background: 'var(--error-soft)', borderRadius: 'var(--radius-sm)', fontSize: '0.9rem', color: 'var(--error)' }}>
              {errorMsg}
            </div>
          ) : (
            <div>{steps}</div>
          )}

          {/* Factorial table */}
          <div style={{ marginTop: '1.5rem' }}>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-3)', marginBottom: '0.4rem' }}>
              Fatoriais relevantes (até {n}!):
            </div>
            <FactTable n={n} />
          </div>
        </div>
      </div>
    </div>
  );
}
