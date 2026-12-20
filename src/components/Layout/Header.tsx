import type { Page } from '../../types';

const pageMeta: Record<Page, { title: string; subtitle: string; tool: 'comb'|'frac'|'prop'|'eq'|'hub' }> = {
  home:               { title: 'Início',                subtitle: 'Gerador de imagens de matemática',        tool: 'hub'  },
  comb_permutacao:    { title: 'Permutação',            subtitle: 'Todas as ordenações',                     tool: 'comb' },
  comb_combinacao:    { title: 'Combinação / Arranjo',  subtitle: 'Grupos com ou sem ordem',                 tool: 'comb' },
  comb_arvore:        { title: 'Árvore de Decisão',     subtitle: 'Ramificações em SVG ou PNG',              tool: 'comb' },
  comb_barras:        { title: 'Combinação completa',   subtitle: 'Estrelas e barras: distribuição com repetição', tool: 'comb' },
  comb_subconjuntos:  { title: 'Subconjuntos',          subtitle: 'Todos os subconjuntos',                   tool: 'comb' },
  comb_explorador:    { title: 'Explorador',            subtitle: 'Como cada cálculo funciona',              tool: 'comb' },
  frac_visualizador:  { title: 'Visualizador',          subtitle: 'Imagens de frações para exportar',        tool: 'frac' },
  frac_calculadora:   { title: 'Calculadora',           subtitle: 'Operações visuais com frações',           tool: 'frac' },
  frac_equivalentes:  { title: 'Equivalentes',          subtitle: 'Amplie e simplifique frações',            tool: 'frac' },
  frac_reta:          { title: 'Reta Real',             subtitle: 'Frações na reta numérica',                tool: 'frac' },
  prop_simples:       { title: 'Regra de Três Simples', subtitle: 'Tabela de razão com fator de escala',    tool: 'prop' },
  prop_composta:      { title: 'Regra de Três Composta',subtitle: 'Múltiplas grandezas D/I',                 tool: 'prop' },
  prop_conversao:     { title: 'Conversão de Medidas',  subtitle: 'Tabela completa de conversão',            tool: 'prop' },
  eq_balanca:         { title: 'Equações — Balança',    subtitle: 'Resolução passo a passo com a balança',   tool: 'eq'   },
};

const pill: Record<'comb'|'frac'|'prop'|'eq'|'hub', { label: string; bg: string; color: string }> = {
  hub:  { label: '',             bg: 'transparent',         color: 'transparent'      },
  comb: { label: 'Combinatória', bg: 'var(--accent-soft)',   color: 'var(--accent)'    },
  frac: { label: 'Frações',      bg: 'var(--accent-2-soft)', color: 'var(--accent-2)'  },
  prop: { label: 'Razão e Prop.', bg: 'var(--success-soft)', color: 'var(--success)'   },
  eq:   { label: 'Equações',     bg: 'var(--warning-soft)',  color: 'var(--warning)'   },
};

export function Header({ currentPage, onMenuToggle }: { currentPage: Page; onMenuToggle: () => void }) {
  const meta = pageMeta[currentPage] ?? pageMeta['home'];
  const p = pill[meta.tool];
  return (
    <header style={{
      height: 'var(--header-height)', flexShrink: 0, borderBottom: '1px solid var(--border)',
      display: 'flex', alignItems: 'center', padding: '0 2rem', gap: '0.75rem',
      background: 'var(--bg-2)', zIndex: 50,
    }}>
      <button onClick={onMenuToggle} id="menu-toggle" aria-label="Menu"
        style={{ background: 'transparent', border: 'none', color: 'var(--text-2)', fontSize: '1.2rem', cursor: 'pointer', padding: '0.3rem', display: 'none', lineHeight: 1 }}>
        ☰
      </button>
      {meta.tool !== 'hub' && (
        <span style={{ background: p.bg, color: p.color, fontSize: '0.68rem', fontWeight: 700, padding: '0.18rem 0.55rem', borderRadius: 20, letterSpacing: '0.04em', textTransform: 'uppercase', flexShrink: 0 }}>
          {p.label}
        </span>
      )}
      <div>
        <h1 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text)', letterSpacing: '-0.02em' }}>{meta.title}</h1>
        <p style={{ fontSize: '0.72rem', color: 'var(--text-3)', margin: 0, lineHeight: 1.3 }}>{meta.subtitle}</p>
      </div>
      <style>{`@media(max-width:768px){#menu-toggle{display:block!important}}`}</style>
    </header>
  );
}
