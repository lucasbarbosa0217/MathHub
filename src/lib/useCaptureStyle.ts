import { useState, useMemo } from 'react';
import type { ExportBackground, ExportScale } from './export';

/**
 * Estilo visual aplicável a qualquer bloco exportável:
 * cores de preenchimento/borda, opacidades, espessura, texto (cor, tamanho,
 * família) e fundo. Centraliza o que antes existia solto no módulo de Frações.
 */
export interface CaptureStyle {
  fillColor: string;
  fillAlpha: number;
  fillColor2: string;
  fillAlpha2: number;
  emptyColor: string;
  emptyAlpha: number;
  borderColor: string;
  borderAlpha: number;
  borderWidth: number;
  fontScale: number;
  textColor: string;
  fontFamily: string;
  background: ExportBackground;
  customColor: string;
  scale: ExportScale;
  hideLabels: boolean;
}

/** Valor que mantém a fonte padrão herdada (não força família). */
export const INHERIT_FONT = 'inherit';

export const DEFAULT_CAPTURE_STYLE: CaptureStyle = {
  fillColor: '#6bb8ff',
  fillAlpha: 90,
  fillColor2: '#7c5ef8',
  fillAlpha2: 90,
  emptyColor: '#dcdcdc',
  emptyAlpha: 55,
  borderColor: '#353535',
  borderAlpha: 100,
  borderWidth: 2,
  fontScale: 100,
  textColor: '#1a2032',
  fontFamily: INHERIT_FONT,
  background: 'white',
  customColor: '#ffffff',
  scale: 2,
  hideLabels: false,
};

/** Fontes web-safe usadas como fallback quando não há acesso às fontes locais. */
export const WEB_SAFE_FONTS: string[] = [
  'Arial',
  'Helvetica',
  'Times New Roman',
  'Georgia',
  'Garamond',
  'Courier New',
  'Verdana',
  'Tahoma',
  'Trebuchet MS',
  'Comic Sans MS',
  'Inter',
  'JetBrains Mono',
];

interface LocalFontsApi {
  queryLocalFonts?: () => Promise<Array<{ family: string }>>;
}

/**
 * Lê as fontes instaladas no sistema do usuário via Local Font Access API
 * (Chrome/Edge, requer permissão e localhost/HTTPS). Em caso de recusa ou
 * navegador sem suporte, devolve a lista web-safe.
 */
export async function queryUserFonts(): Promise<string[]> {
  const api = window as unknown as LocalFontsApi;
  if (typeof api.queryLocalFonts !== 'function') return WEB_SAFE_FONTS;
  try {
    const fonts = await api.queryLocalFonts();
    const families = Array.from(new Set(fonts.map((f) => f.family))).sort((a, b) =>
      a.localeCompare(b),
    );
    return families.length > 0 ? families : WEB_SAFE_FONTS;
  } catch {
    return WEB_SAFE_FONTS;
  }
}

/** Hook que carrega as fontes do usuário sob demanda. */
export function useUserFonts() {
  const [fonts, setFonts] = useState<string[]>(WEB_SAFE_FONTS);
  const [loaded, setLoaded] = useState(false);

  const load = async () => {
    const list = await queryUserFonts();
    setFonts(list);
    setLoaded(true);
  };

  return { fonts, loaded, load };
}

function parseHex(hex: string): { r: number; g: number; b: number } {
  const h = hex.replace('#', '');
  return {
    r: parseInt(h.slice(0, 2), 16),
    g: parseInt(h.slice(2, 4), 16),
    b: parseInt(h.slice(4, 6), 16),
  };
}

function rgba(hex: string, alphaPercent: number): string {
  const { r, g, b } = parseHex(hex);
  return `rgba(${r},${g},${b},${alphaPercent / 100})`;
}

/** Valores derivados prontos para passar aos componentes de desenho. */
export interface CaptureStyleComputed {
  fill: string;
  fill2: string;
  emptyFill: string;
  border: string;
  borderWidth: number;
  fontScale: number;
  textColor: string;
  /** Família pronta para CSS, ou undefined quando herda a padrão. */
  fontFamily: string | undefined;
  hideLabels: boolean;
}

export function useCaptureStyle(initial?: Partial<CaptureStyle>) {
  const [style, setStyle] = useState<CaptureStyle>({
    ...DEFAULT_CAPTURE_STYLE,
    ...initial,
  });

  const update = <K extends keyof CaptureStyle>(key: K, value: CaptureStyle[K]) =>
    setStyle((s) => ({ ...s, [key]: value }));

  const reset = () => setStyle({ ...DEFAULT_CAPTURE_STYLE, ...initial });

  const computed = useMemo<CaptureStyleComputed>(
    () => ({
      fill: rgba(style.fillColor, style.fillAlpha),
      fill2: rgba(style.fillColor2, style.fillAlpha2),
      emptyFill: rgba(style.emptyColor, style.emptyAlpha),
      border: rgba(style.borderColor, style.borderAlpha),
      borderWidth: style.borderWidth,
      fontScale: style.fontScale / 100,
      textColor: style.textColor,
      fontFamily:
        style.fontFamily === INHERIT_FONT
          ? undefined
          : `'${style.fontFamily}', sans-serif`,
      hideLabels: style.hideLabels,
    }),
    [style],
  );

  return { style, update, reset, computed };
}
