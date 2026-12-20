import { useState } from 'react';
import type { Page, CombPage, FracPage, PropPage, EqPage } from '../../types';

interface NavItem { id: Page; label: string; icon: string }

const combItems: NavItem[] = [
  { id: 'comb_permutacao',   label: 'Permutação',           icon: '🔀' },
  { id: 'comb_combinacao',   label: 'Combinação / Arranjo', icon: '🎯' },
  { id: 'comb_arvore',       label: 'Árvore de Decisão',    icon: '🌳' },
  { id: 'comb_barras',       label: 'Combinação completa',  icon: '⬛' },
  { id: 'comb_subconjuntos', label: 'Subconjuntos',         icon: '🔵' },
  { id: 'comb_explorador',   label: 'Explorador',           icon: '🔢' },
];

const fracItems: NavItem[] = [
  { id: 'frac_visualizador', label: 'Visualizador',  icon: '🔵' },
  { id: 'frac_calculadora',  label: 'Calculadora',   icon: '➕' },
  { id: 'frac_equivalentes', label: 'Equivalentes',  icon: '⚖️' },
  { id: 'frac_reta',         label: 'Reta Real',     icon: '📏' },
];

const propItems: NavItem[] = [
  { id: 'prop_simples',   label: 'Regra de Três Simples',  icon: '↕' },
  { id: 'prop_composta',  label: 'Regra de Três Composta', icon: '⇶' },
  { id: 'prop_conversao', label: 'Conversão de Medidas',   icon: '⚖' },
];

const eqItems: NavItem[] = [
  { id: 'eq_balanca', label: 'Balança', icon: '⚖️' },
];

function isCombPage(p: Page): p is CombPage { return String(p).startsWith('comb_'); }
function isFracPage(p: Page): p is FracPage { return String(p).startsWith('frac_'); }
function isPropPage(p: Page): p is PropPage { return String(p).startsWith('prop_'); }
function isEqPage(p: Page): p is EqPage { return String(p).startsWith('eq_'); }

/* ── NavBtn ───────────────────────────────────────────────────────────────── */
function NavBtn({ item, active, accentVar, onClick }:
  { item: NavItem; active: boolean; accentVar: string; onClick: () => void }) {
  return (
    <button onClick={onClick} style={{
      display: 'flex', alignItems: 'center', gap: '0.6rem',
      width: '100%', padding: '0.46rem 0.7rem',
      borderRadius: 'var(--radius-sm)',
      background: active ? `rgba(${accentVar},0.12)` : 'transparent',
      color: active ? `rgb(${accentVar})` : 'var(--text-2)',
      border: active ? `1px solid rgba(${accentVar},0.22)` : '1px solid transparent',
      fontSize: '0.845rem', fontWeight: active ? 600 : 400,
      cursor: 'pointer', transition: 'all 0.12s', textAlign: 'left',
      marginBottom: 1, flexShrink: 0,
    }}
      onMouseEnter={e => { if (!active) { const el = e.currentTarget as HTMLElement; el.style.background = 'var(--bg-3)'; el.style.color = 'var(--text)'; } }}
      onMouseLeave={e => { if (!active) { const el = e.currentTarget as HTMLElement; el.style.background = 'transparent'; el.style.color = 'var(--text-2)'; } }}
    >
      <span style={{ fontSize: '0.88rem', width: 17, textAlign: 'center', flexShrink: 0 }}>{item.icon}</span>
      {item.label}
    </button>
  );
}

/* ── Collapsible section ─────────────────────────────────────────────────── */
function Section({ label, badge, accentRgb, borderRgb, active, defaultOpen, items, currentPage, onNavigate, onClose }:
  {
    label: string; badge: string; accentRgb: string; borderRgb: string;
    active: boolean; defaultOpen: boolean;
    items: NavItem[]; currentPage: Page;
    onNavigate: (p: Page) => void; onClose: () => void;
  }) {
  const [open, setOpen] = useState(defaultOpen || active);

  return (
    <div style={{
      borderRadius: 'var(--radius-sm)',
      border: active ? `1px solid rgba(${borderRgb},0.18)` : '1px solid transparent',
      marginBottom: '0.3rem', overflow: 'hidden',
    }}>
      {/* Section toggle row */}
      <button onClick={() => setOpen(o => !o)} style={{
        width: '100%', textAlign: 'left', border: 'none',
        background: active ? `rgba(${borderRgb},0.06)` : 'transparent',
        padding: '0.42rem 0.7rem',
        display: 'flex', alignItems: 'center', gap: '0.5rem',
        cursor: 'pointer', transition: 'background 0.12s',
      }}
        onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'var(--bg-3)'}
        onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = active ? `rgba(${borderRgb},0.06)` : 'transparent'}
      >
        <span style={{ fontSize: '0.75rem', opacity: 0.6 }}>{badge}</span>
        <span style={{
          fontSize: '0.67rem', fontWeight: 700, color: active ? `rgb(${accentRgb})` : 'var(--text-3)',
          textTransform: 'uppercase', letterSpacing: '0.09em', flex: 1,
        }}>{label}</span>
        <span style={{ fontSize: '0.65rem', color: 'var(--text-3)', transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}>▾</span>
      </button>

      {/* Items */}
      {open && items.map(item => (
        <NavBtn key={item.id} item={item} active={currentPage === item.id}
          accentVar={accentRgb}
          onClick={() => { onNavigate(item.id); onClose(); }} />
      ))}
    </div>
  );
}

/* ── Sidebar ─────────────────────────────────────────────────────────────── */
interface SidebarProps {
  currentPage: Page;
  onNavigate: (page: Page) => void;
  isOpen: boolean;
  onClose: () => void;
}

export function Sidebar({ currentPage, onNavigate, isOpen, onClose }: SidebarProps) {
  return (
    <>
      {isOpen && (
        <div onClick={onClose} style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)', zIndex: 99,
        }} />
      )}

      <aside className={`sidebar ${isOpen ? 'open' : ''}`}
        style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

        {/* Logo — mesma altura do header do conteúdo */}
        <button onClick={() => { onNavigate('home'); onClose(); }} style={{
          display: 'flex', alignItems: 'center', gap: '0.7rem',
          height: 'var(--header-height)', padding: '0 1.1rem', flexShrink: 0,
          width: '100%', background: 'transparent', border: 'none',
          borderBottom: '1px solid var(--border)',
          cursor: 'pointer', textAlign: 'left', transition: 'background 0.12s',
        }}
          onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'var(--bg-3)'}
          onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}
        >
          <div style={{
            width: 32, height: 32, flexShrink: 0,
            background: 'linear-gradient(135deg,var(--accent),var(--accent-2))',
            borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '1rem', fontWeight: 800, color: 'white',
          }}>𝕄</div>
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--text)', letterSpacing: '-0.02em' }}>Math Hub</div>
            <div style={{ fontSize: '0.65rem', color: 'var(--text-3)', marginTop: 1 }}>Ferramentas de matemática</div>
          </div>
        </button>

        {/* Scrollable nav — OCUPA O ESPAÇO RESTANTE */}
        <nav style={{
          flex: 1, minHeight: 0,          /* ← chave: flex+minHeight permite scroll */
          overflowY: 'auto', overflowX: 'hidden',
          padding: '0.5rem 0.55rem',
        }}>
          <Section label="Combinatória"      badge="Σ"  accentRgb="79,142,247"  borderRgb="79,142,247"
            active={isCombPage(currentPage)} defaultOpen={isCombPage(currentPage)}
            items={combItems} currentPage={currentPage} onNavigate={onNavigate} onClose={onClose} />

          <Section label="Frações"           badge="½"  accentRgb="124,94,248"  borderRgb="124,94,248"
            active={isFracPage(currentPage)} defaultOpen={isFracPage(currentPage)}
            items={fracItems} currentPage={currentPage} onNavigate={onNavigate} onClose={onClose} />

          <Section label="Razão e Proporção" badge="∝"  accentRgb="62,207,142"  borderRgb="62,207,142"
            active={isPropPage(currentPage)} defaultOpen={isPropPage(currentPage)}
            items={propItems} currentPage={currentPage} onNavigate={onNavigate} onClose={onClose} />

          <Section label="Equações"          badge="⚖️" accentRgb="245,166,35"  borderRgb="245,166,35"
            active={isEqPage(currentPage)} defaultOpen={isEqPage(currentPage)}
            items={eqItems} currentPage={currentPage} onNavigate={onNavigate} onClose={onClose} />
        </nav>

        <div style={{ padding: '0.65rem 1.1rem', borderTop: '1px solid var(--border)', flexShrink: 0, fontSize: '0.68rem', color: 'var(--text-3)' }}>
          Math Hub · v3.0
        </div>
      </aside>
    </>
  );
}
