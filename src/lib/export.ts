import html2canvas from 'html2canvas';

/** Fundo da imagem exportada. */
export type ExportBackground = 'transparent' | 'white' | 'custom';

/** Fator de escala de renderização. Multiplica a resolução do PNG. */
export type ExportScale = 1 | 2 | 3 | 4;

export interface ExportOptions {
  /** Fundo do PNG. 'custom' usa customColor. */
  background?: ExportBackground;
  /** Cor usada quando background === 'custom'. */
  customColor?: string;
  /** Escala de renderização (1x a 4x). Padrão 2x. */
  scale?: ExportScale;
}

/** Rótulos legíveis para cada escala, usados na UI. */
export const SCALE_LABELS: Record<ExportScale, string> = {
  1: '1x — tela (72 dpi)',
  2: '2x — padrão',
  3: '3x — impressão',
  4: '4x — alta resolução',
};

function resolveBackground(opts: ExportOptions): string | null {
  switch (opts.background) {
    case 'white':
      return '#ffffff';
    case 'custom':
      return opts.customColor ?? '#ffffff';
    case 'transparent':
    default:
      return null;
  }
}

async function renderCanvas(
  el: HTMLElement,
  opts: ExportOptions,
): Promise<HTMLCanvasElement> {
  return html2canvas(el, {
    backgroundColor: resolveBackground(opts),
    scale: opts.scale ?? 2,
    useCORS: true,
    logging: false,
  });
}

/** Monta um nome de arquivo seguro com prefixo e data. */
export function buildFilename(prefix: string): string {
  const safe = prefix
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9-_]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .toLowerCase();
  const stamp = new Date().toISOString().slice(0, 10);
  return `${safe || 'imagem'}-${stamp}.png`;
}

/** Baixa o elemento como PNG. Retorna true em caso de sucesso. */
export async function downloadPng(
  el: HTMLElement | null,
  prefix: string,
  opts: ExportOptions = {},
): Promise<boolean> {
  if (!el) return false;
  try {
    const canvas = await renderCanvas(el, opts);
    const link = document.createElement('a');
    link.href = canvas.toDataURL('image/png');
    link.download = buildFilename(prefix);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return true;
  } catch (err) {
    console.error('Falha ao baixar PNG:', err);
    return false;
  }
}

/** Copia o elemento como PNG para a área de transferência. */
export async function copyPng(
  el: HTMLElement | null,
  opts: ExportOptions = {},
): Promise<boolean> {
  if (!el) return false;
  try {
    const canvas = await renderCanvas(el, opts);
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/png'),
    );
    if (!blob) return false;
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
    return true;
  } catch (err) {
    console.error('Falha ao copiar PNG:', err);
    return false;
  }
}
