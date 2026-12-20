import { Suspense, lazy, useState } from 'react';
import { BrowserRouter, useLocation, useNavigate } from 'react-router-dom';
import { Sidebar } from './components/Layout/Sidebar';
import { Header } from './components/Layout/Header';
import { HomePage } from './pages/HomePage';
import type { Page, FracPage } from './types';
import { pageToPath, pathToPage } from './routes';

// Combinatória
import { LaboratorioPage, type Tool } from './pages/LaboratorioPage';
import { ExploradorPage } from './pages/ExploradorPage';

// Frações
import { FracoesPage } from './fracoes/FracoesPage';

// Razão e Proporção
import { ImagensProporcaoPage, type PropTool } from './proporcao/imagens';

// Equações — carregada sob demanda (traz MathLive, pesado)
const EquacoesPage = lazy(() =>
  import('./equacoes/EquacoesPage').then((m) => ({ default: m.EquacoesPage })),
);

const combToolByPage: Record<string, Tool> = {
  comb_permutacao:   'permutacao',
  comb_combinacao:   'combinacao',
  comb_arvore:       'arvore',
  comb_barras:       'barras',
  comb_subconjuntos: 'subconjuntos',
};

const propToolByPage: Record<string, PropTool> = {
  prop_simples:   'simples',
  prop_composta:  'composta',
  prop_conversao: 'conversao',
};

function AppShell() {
  const location = useLocation();
  const routerNavigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const page = pathToPage(location.pathname);

  const navigate = (p: Page) => {
    routerNavigate(pageToPath(p));
    setSidebarOpen(false);
    window.scrollTo(0, 0);
  };

  const isFrac = page.startsWith('frac_');
  const fracSub = (isFrac ? page : 'frac_visualizador') as FracPage;
  const combTool = combToolByPage[page];
  const propTool = propToolByPage[page];

  return (
    <div className="app-layout">
      <Sidebar
        currentPage={page}
        onNavigate={navigate}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="main-content">
        <Header currentPage={page} onMenuToggle={() => setSidebarOpen(o => !o)} />

        <div className="content-area">
          {page === 'home' && <div className="content-scroll"><HomePage onNavigate={navigate} /></div>}
          {page === 'comb_explorador' && <div className="content-scroll"><ExploradorPage /></div>}

          {combTool && <LaboratorioPage activeTool={combTool} />}
          {isFrac && <FracoesPage activeSub={fracSub} />}
          {propTool && <ImagensProporcaoPage activeTool={propTool} />}
          {page === 'eq_balanca' && (
            <Suspense fallback={<div className="content-scroll" style={{ padding: '2rem 2.5rem', color: 'var(--text-3)' }}>Carregando editor…</div>}>
              <EquacoesPage />
            </Suspense>
          )}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}
