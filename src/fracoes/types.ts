import type { ExportOptions } from '../lib/export';

export interface FracoesProps {
  thickness: number
  numeratorFill: string
  unfilledFill: string
  borderFill: string
  globalHideLabel: boolean
  /** Opções de exportação (fundo, resolução) vindas do painel. */
  exportOptions: ExportOptions
  /** Fundo aplicado à zona de captura (pré-visualização = PNG). */
  captureBg: string
  /** Cor do texto (numeradores, símbolos, rótulos). */
  textColor: string
  /** Família de fonte, ou undefined para herdar a padrão. */
  fontFamily?: string
  /** 2ª cor de preenchimento (2ª fração nos modelos de multiplicação/divisão). */
  secondFill: string
  /** Fator de escala da fonte (1 = 100%), para desenhos em canvas. */
  fontScale: number
}
