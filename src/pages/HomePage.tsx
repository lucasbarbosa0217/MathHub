import type { Page } from '../types';

interface HomePageProps {
  onNavigate: (page: Page) => void;
}

interface Tool {
  id: string;
  icon: string;
  iconBg: string;
  name: string;
  tagline: string;
  description: string;
  highlight: string;
  highlightSoft: string;
  items: { label: string; page: Page }[];
}

const tools: Tool[] = [
  {
    id: 'combinatoria',
    icon: 'Σ',
    iconBg: 'linear-gradient(135deg,#4f8ef7,#7c5ef8)',
    name: 'Análise Combinatória',
    tagline: 'Permutações, arranjos, árvores e tabelas',
    description: 'Gere imagens de permutações, combinações, árvores de decisão, combinação completa e subconjuntos, prontas para exportar.',
    highlight: 'var(--accent)',
    highlightSoft: 'var(--accent-soft)',
    items: [
      { label: 'Permutação',           page: 'comb_permutacao' },
      { label: 'Combinação / Arranjo', page: 'comb_combinacao' },
      { label: 'Árvore de Decisão',    page: 'comb_arvore' },
      { label: 'Combinação completa',  page: 'comb_barras' },
      { label: 'Subconjuntos',         page: 'comb_subconjuntos' },
      { label: 'Explorador',           page: 'comb_explorador' },
    ],
  },
  {
    id: 'fracoes',
    icon: '½',
    iconBg: 'linear-gradient(135deg,#7c5ef8,#e17055)',
    name: 'Frações',
    tagline: 'Visualizador, calculadora e reta',
    description: 'Monte representações de frações em círculos e retângulos, operações passo a passo, equivalências e marcações na reta numérica.',
    highlight: 'var(--accent-2)',
    highlightSoft: 'var(--accent-2-soft)',
    items: [
      { label: 'Visualizador', page: 'frac_visualizador' },
      { label: 'Calculadora',  page: 'frac_calculadora' },
      { label: 'Equivalentes', page: 'frac_equivalentes' },
      { label: 'Reta Real',    page: 'frac_reta' },
    ],
  },
  {
    id: 'proporcao',
    icon: '∝',
    iconBg: 'linear-gradient(135deg,#3ecf8e,#0984e3)',
    name: 'Razão e Proporção',
    tagline: 'Regra de três e conversões',
    description: 'Gere tabelas de regra de três simples e composta e tabelas completas de conversão de medidas.',
    highlight: 'var(--success)',
    highlightSoft: 'var(--success-soft)',
    items: [
      { label: 'Regra de Três Simples',  page: 'prop_simples' },
      { label: 'Regra de Três Composta', page: 'prop_composta' },
      { label: 'Conversão de Medidas',   page: 'prop_conversao' },
    ],
  },
  {
    id: 'equacoes',
    icon: '⚖️',
    iconBg: 'linear-gradient(135deg,#f5a623,#e17055)',
    name: 'Equações',
    tagline: 'Modelo de balança passo a passo',
    description: 'Resolva equações do 1º grau com o modelo de balança, aplicando a operação inversa nos dois lados até isolar o x.',
    highlight: 'var(--warning)',
    highlightSoft: 'var(--warning-soft)',
    items: [
      { label: 'Balança', page: 'eq_balanca' },
    ],
  },
];

export function HomePage({ onNavigate }: HomePageProps) {
  return (
    <div className="page-body animate-fade" style={{ maxWidth: 1080 }}>

      {/* Hero */}
      <div className="home-hero" style={{
        background: 'linear-gradient(135deg,rgba(79,142,247,0.07) 0%,rgba(124,94,248,0.07) 100%)',
        border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)',
        padding: '2rem 2.25rem', marginBottom: '1.75rem', position: 'relative', overflow: 'hidden',
      }}>
        <div style={{ position:'absolute',top:-60,right:-60,width:200,height:200,borderRadius:'50%',background:'radial-gradient(circle,rgba(124,94,248,0.08),transparent 70%)',pointerEvents:'none' }} />
        <div style={{ display:'flex',alignItems:'center',gap:'0.9rem',marginBottom:'0.9rem' }}>
          <div style={{ width:42,height:42,borderRadius:11,flexShrink:0,background:'linear-gradient(135deg,var(--accent),var(--accent-2))',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'1.2rem',fontWeight:800,color:'white' }}>𝕄</div>
          <div>
            <h2 style={{ fontSize:'1.5rem',color:'var(--text)',marginBottom:2 }}>Math Hub</h2>
            <p style={{ margin:0,color:'var(--text-3)',fontSize:'0.85rem' }}>Gerador de imagens de matemática</p>
          </div>
        </div>
        <p style={{ maxWidth:580,color:'var(--text-2)',lineHeight:1.75,fontSize:'0.95rem',margin:0 }}>
          Monte imagens de combinatória, frações e proporção, personalize cores, fonte e tamanho, e exporte em PNG para usar nos seus exercícios e provas. Clique em qualquer texto da imagem para editá-lo antes de exportar.
        </p>
      </div>

      {/* Tool cards */}
      <div className="tool-cards-grid">
        {tools.map(tool => (
          <div key={tool.id} className="card" style={{ display:'flex',flexDirection:'column',gap:'0.9rem',transition:'all 0.18s' }}
            onMouseEnter={e => { const el=e.currentTarget as HTMLElement; el.style.borderColor=tool.highlight; el.style.transform='translateY(-2px)'; el.style.boxShadow='0 10px 28px rgba(0,0,0,0.25)'; }}
            onMouseLeave={e => { const el=e.currentTarget as HTMLElement; el.style.borderColor='var(--border)'; el.style.transform='none'; el.style.boxShadow='none'; }}
          >
            <div style={{ display:'flex',alignItems:'center',gap:'0.8rem' }}>
              <div style={{ width:44,height:44,borderRadius:12,flexShrink:0,background:tool.iconBg,display:'flex',alignItems:'center',justifyContent:'center',fontSize:'1.3rem',fontWeight:800,color:'white' }}>
                {tool.icon}
              </div>
              <div>
                <div style={{ fontWeight:700,fontSize:'1rem',color:'var(--text)' }}>{tool.name}</div>
                <div style={{ fontSize:'0.75rem',color:'var(--text-3)',marginTop:2 }}>{tool.tagline}</div>
              </div>
            </div>

            <p style={{ fontSize:'0.845rem',color:'var(--text-2)',lineHeight:1.6,margin:0 }}>{tool.description}</p>

            <div style={{ display:'flex',flexDirection:'column',gap:'0.3rem',marginTop:'auto' }}>
              {tool.items.map(item => (
                <button key={item.label} onClick={() => onNavigate(item.page)} style={{
                  textAlign:'left', background:'var(--bg-3)', border:'1px solid var(--border)',
                  borderRadius:'var(--radius-sm)', padding:'0.4rem 0.7rem',
                  fontSize:'0.82rem', color:'var(--text-2)', cursor:'pointer', transition:'all 0.13s',
                }}
                  onMouseEnter={e => { const el=e.currentTarget as HTMLElement; el.style.borderColor=tool.highlight; el.style.color=tool.highlight; }}
                  onMouseLeave={e => { const el=e.currentTarget as HTMLElement; el.style.borderColor='var(--border)'; el.style.color='var(--text-2)'; }}
                >{item.label}</button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
