import type { Page } from './types';

/**
 * Mapeia cada página para uma URL e vice-versa. Centraliza o roteamento para
 * a sidebar, o header e o App ficarem sincronizados com a URL do navegador.
 */
export const PAGE_TO_PATH: Record<Page, string> = {
  home:              '/',
  comb_permutacao:   '/combinatoria/permutacao',
  comb_combinacao:   '/combinatoria/combinacao',
  comb_arvore:       '/combinatoria/arvore',
  comb_barras:       '/combinatoria/combinacao-completa',
  comb_subconjuntos: '/combinatoria/subconjuntos',
  comb_explorador:   '/combinatoria/explorador',
  frac_visualizador: '/fracoes/visualizador',
  frac_calculadora:  '/fracoes/calculadora',
  frac_equivalentes: '/fracoes/equivalentes',
  frac_reta:         '/fracoes/reta',
  prop_simples:      '/proporcao/regra-de-tres-simples',
  prop_composta:     '/proporcao/regra-de-tres-composta',
  prop_conversao:    '/proporcao/conversao',
  eq_balanca:        '/equacoes/balanca',
};

export const PATH_TO_PAGE: Record<string, Page> = Object.fromEntries(
  Object.entries(PAGE_TO_PATH).map(([page, path]) => [path, page as Page]),
) as Record<string, Page>;

export function pageToPath(page: Page): string {
  return PAGE_TO_PATH[page] ?? '/';
}

export function pathToPage(path: string): Page {
  return PATH_TO_PAGE[path] ?? 'home';
}
