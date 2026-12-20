/**
 * FracoesPage — container das ferramentas visuais de frações.
 * Usa o painel de personalização reutilizável (lib/StylePanel) e o
 * estado de estilo compartilhado (lib/useCaptureStyle).
 */
import './fracoes.css';
import Visualizer from './Visualizer';
import Calculator from './Calculator';
import Equivalent from './Equivalent';
import NumberLine from './NumberLine';
import type { FracPage } from '../types';
import { useCaptureStyle } from '../lib/useCaptureStyle';
import { StylePanel } from '../lib/StylePanel';

interface FracoesPageProps {
  activeSub: FracPage;
}

function resolveBg(style: ReturnType<typeof useCaptureStyle>['style']): string {
  switch (style.background) {
    case 'transparent': return 'transparent';
    case 'custom':      return style.customColor;
    case 'white':       return '#ffffff';
    default:            return 'transparent';
  }
}

export function FracoesPage({ activeSub }: FracoesPageProps) {
  const { style, update, reset, computed } = useCaptureStyle();

  // Mapeia o estilo compartilhado para o contrato FracoesProps dos componentes de desenho.
  const sharedProps = {
    thickness: computed.borderWidth,
    numeratorFill: computed.fill,
    unfilledFill: computed.emptyFill,
    borderFill: computed.border,
    globalHideLabel: computed.hideLabels,
    exportOptions: {
      background: style.background,
      customColor: style.customColor,
      scale: style.scale,
    },
    captureBg: resolveBg(style),
    textColor: computed.textColor,
    fontFamily: computed.fontFamily,
    secondFill: computed.fill2,
    fontScale: computed.fontScale,
  };

  return (
    <div className="frac-module" style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>

      {/* Layout: conteúdo + painel de personalização lado a lado */}
      <div className="tool-layout" style={{ flex: 1, display: 'flex', minHeight: 0, overflow: 'hidden' }}>
        {/* min-width:0 é essencial para o scroll horizontal interno funcionar */}
        <div style={{ flex: 1, minWidth: 0, overflowY: 'auto', padding: '1.5rem 2rem' }}>
          <div style={{ maxWidth: 760, margin: '0 auto', fontSize: `${computed.fontScale}em` }}>
            {activeSub === 'frac_visualizador' && <Visualizer  {...sharedProps} />}
            {activeSub === 'frac_calculadora'  && <Calculator  {...sharedProps} />}
            {activeSub === 'frac_equivalentes' && <Equivalent  {...sharedProps} />}
            {activeSub === 'frac_reta'         && <NumberLine  {...sharedProps} />}
          </div>
        </div>

        <StylePanel style={style} update={update} reset={reset} showFill2={activeSub === 'frac_calculadora'} />
      </div>
    </div>
  );
}
