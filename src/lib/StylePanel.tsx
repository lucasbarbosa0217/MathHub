import React from 'react';
import { SCALE_LABELS, type ExportScale, type ExportBackground } from './export';
import { INHERIT_FONT, useUserFonts, type CaptureStyle } from './useCaptureStyle';

interface StylePanelProps {
  style: CaptureStyle;
  update: <K extends keyof CaptureStyle>(key: K, value: CaptureStyle[K]) => void;
  reset: () => void;
  /** Mostra os controles de preenchimento/borda (desligue em ferramentas sem área preenchida). */
  showFill?: boolean;
  /** Mostra a 2ª cor de preenchimento (ex.: 2ª fração na calculadora). */
  showFill2?: boolean;
  /** Mostra os controles de texto (cor, tamanho, família). */
  showFont?: boolean;
  /** Mostra a opção de ocultar rótulos. */
  showLabels?: boolean;
}

function GroupBox({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ background: 'var(--bg-3)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '0.6rem 0.7rem' }}>
      <div style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-3)', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{title}</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>{children}</div>
    </div>
  );
}

function CtrlRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div style={{ fontSize: '0.74rem', color: 'var(--text-3)', marginBottom: '0.2rem' }}>{label}</div>
      {children}
    </div>
  );
}

const colorInputStyle: React.CSSProperties = {
  width: '100%', height: 32, borderRadius: 6, border: '1px solid var(--border)',
  background: 'var(--bg-3)', cursor: 'pointer', padding: 2,
};

const rangeStyle: React.CSSProperties = { width: '100%', accentColor: 'var(--accent)' };

/**
 * Painel lateral de personalização reutilizável.
 * Controla cores, opacidades, espessura de borda, fonte, fundo e escala do PNG.
 */
export function StylePanel({
  style,
  update,
  reset,
  showFill = true,
  showFill2 = false,
  showFont = true,
  showLabels = true,
}: StylePanelProps) {
  const { fonts, loaded, load } = useUserFonts();
  return (
    <div className="style-panel" style={{
      width: 260, flexShrink: 0,
      borderLeft: '1px solid var(--border)',
      padding: '1rem 0.9rem',
      overflowY: 'auto',
      display: 'flex', flexDirection: 'column', gap: '0.75rem',
    }}>
      <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
        Personalizar
      </div>

      <button onClick={reset} style={{
        background: 'var(--bg-3)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)',
        color: 'var(--text-2)', fontSize: '0.78rem', fontWeight: 600, padding: '0.35rem 0.6rem',
        cursor: 'pointer', transition: 'all 0.13s',
      }}>↺ Restaurar padrões</button>

      {showFill && (
        <>
          <GroupBox title={showFill2 ? 'Preenchimento (1ª fração)' : 'Preenchimento'}>
            <CtrlRow label="Cor">
              <input type="color" value={style.fillColor} onChange={e => update('fillColor', e.target.value)} style={colorInputStyle} />
            </CtrlRow>
            <CtrlRow label={`Opacidade ${style.fillAlpha}%`}>
              <input type="range" min={0} max={100} value={style.fillAlpha} onChange={e => update('fillAlpha', Number(e.target.value))} style={rangeStyle} />
            </CtrlRow>
          </GroupBox>

          {showFill2 && (
            <GroupBox title="Preenchimento (2ª fração)">
              <CtrlRow label="Cor">
                <input type="color" value={style.fillColor2} onChange={e => update('fillColor2', e.target.value)} style={colorInputStyle} />
              </CtrlRow>
              <CtrlRow label={`Opacidade ${style.fillAlpha2}%`}>
                <input type="range" min={0} max={100} value={style.fillAlpha2} onChange={e => update('fillAlpha2', Number(e.target.value))} style={{ ...rangeStyle, accentColor: 'var(--accent-2)' }} />
              </CtrlRow>
            </GroupBox>
          )}

          <GroupBox title="Área vazia">
            <CtrlRow label="Cor">
              <input type="color" value={style.emptyColor} onChange={e => update('emptyColor', e.target.value)} style={colorInputStyle} />
            </CtrlRow>
            <CtrlRow label={`Opacidade ${style.emptyAlpha}%`}>
              <input type="range" min={0} max={100} value={style.emptyAlpha} onChange={e => update('emptyAlpha', Number(e.target.value))} style={{ ...rangeStyle, accentColor: 'var(--accent-2)' }} />
            </CtrlRow>
          </GroupBox>

          <GroupBox title="Borda">
            <CtrlRow label="Cor">
              <input type="color" value={style.borderColor} onChange={e => update('borderColor', e.target.value)} style={colorInputStyle} />
            </CtrlRow>
            <CtrlRow label={`Opacidade ${style.borderAlpha}%`}>
              <input type="range" min={0} max={100} value={style.borderAlpha} onChange={e => update('borderAlpha', Number(e.target.value))} style={{ ...rangeStyle, accentColor: 'var(--text-3)' }} />
            </CtrlRow>
            <CtrlRow label={`Espessura ${style.borderWidth}px`}>
              <input type="range" min={1} max={10} value={style.borderWidth} onChange={e => update('borderWidth', Number(e.target.value))} style={{ ...rangeStyle, accentColor: 'var(--warning)' }} />
            </CtrlRow>
          </GroupBox>
        </>
      )}

      {showFont && (
        <GroupBox title="Texto">
          <CtrlRow label="Cor do texto">
            <input type="color" value={style.textColor} onChange={e => update('textColor', e.target.value)} style={colorInputStyle} />
          </CtrlRow>
          <CtrlRow label={`Tamanho da fonte ${style.fontScale}%`}>
            <input type="range" min={60} max={180} step={5} value={style.fontScale} onChange={e => update('fontScale', Number(e.target.value))} style={rangeStyle} />
          </CtrlRow>
          <CtrlRow label="Fonte">
            <select value={style.fontFamily} onChange={e => update('fontFamily', e.target.value)} style={{ width: '100%' }}>
              <option value={INHERIT_FONT}>Padrão</option>
              {fonts.map(f => (
                <option key={f} value={f} style={{ fontFamily: `'${f}'` }}>{f}</option>
              ))}
            </select>
          </CtrlRow>
          {!loaded && (
            <button onClick={load} style={{
              background: 'var(--bg-3)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)',
              color: 'var(--accent)', fontSize: '0.74rem', fontWeight: 600, padding: '0.3rem 0.5rem',
              cursor: 'pointer',
            }}>⤢ Usar fontes do computador</button>
          )}
          {loaded && (
            <div style={{ fontSize: '0.68rem', color: 'var(--text-3)' }}>{fonts.length} fontes carregadas</div>
          )}
        </GroupBox>
      )}



      <GroupBox title="Exportação">
        <CtrlRow label="Fundo">
          <select
            value={style.background}
            onChange={e => update('background', e.target.value as ExportBackground)}
            style={{ width: '100%' }}
          >
            <option value="transparent">Transparente</option>
            <option value="white">Branco</option>
            <option value="custom">Cor personalizada</option>
          </select>
        </CtrlRow>
        {style.background === 'custom' && (
          <CtrlRow label="Cor do fundo">
            <input type="color" value={style.customColor} onChange={e => update('customColor', e.target.value)} style={colorInputStyle} />
          </CtrlRow>
        )}
        <CtrlRow label="Resolução">
          <select
            value={style.scale}
            onChange={e => update('scale', Number(e.target.value) as ExportScale)}
            style={{ width: '100%' }}
          >
            {([1, 2, 3, 4] as ExportScale[]).map(s => (
              <option key={s} value={s}>{SCALE_LABELS[s]}</option>
            ))}
          </select>
        </CtrlRow>
      </GroupBox>

      {showLabels && (
        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.82rem', color: 'var(--text-2)', cursor: 'pointer' }}>
          <input type="checkbox" checked={style.hideLabels} onChange={e => update('hideLabels', e.target.checked)}
            style={{ width: 15, height: 15, accentColor: 'var(--accent)', cursor: 'pointer' }} />
          Ocultar rótulos
        </label>
      )}
    </div>
  );
}
