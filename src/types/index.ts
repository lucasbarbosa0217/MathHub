// ─── Combinatória (geradores de imagem) ──────────────────────────────────────
export type CombPage =
  | 'comb_permutacao'
  | 'comb_combinacao'
  | 'comb_arvore'
  | 'comb_barras'
  | 'comb_subconjuntos'
  | 'comb_explorador';

// ─── Frações ─────────────────────────────────────────────────────────────────
export type FracPage =
  | 'frac_visualizador'
  | 'frac_calculadora'
  | 'frac_equivalentes'
  | 'frac_reta';

// ─── Razão e Proporção ───────────────────────────────────────────────────────
export type PropPage =
  | 'prop_simples'
  | 'prop_composta'
  | 'prop_conversao';

// ─── Equações ────────────────────────────────────────────────────────────────
export type EqPage =
  | 'eq_balanca';

// ─── Hub ─────────────────────────────────────────────────────────────────────
export type Page = 'home' | CombPage | FracPage | PropPage | EqPage;
