# Math Hub — Gerador de imagens de matemática

Ferramenta local (sem backend, sem login) para professores montarem imagens
matemáticas e exportarem em PNG para usar em exercícios, provas e apostilas.

Cada imagem é personalizável (cores, fonte, tamanho, fundo, resolução) e tem o
texto editável: clique em qualquer rótulo para alterá-lo antes de exportar.

## Módulos

- **Análise Combinatória:** Permutação, Combinação/Arranjo, Árvore de Decisão,
  Combinação completa (estrelas e barras), Subconjuntos e Explorador.
- **Frações:** Visualizador, Calculadora (soma, subtração, multiplicação por
  modelo de área e divisão por modelo de medida), Equivalentes e Reta Real.
- **Razão e Proporção:** Regra de Três Simples, Composta e Conversão de Medidas.

## Stack

React 19 + TypeScript + Vite. Roteamento com React Router. Renderização de
fórmulas com KaTeX e exportação de PNG com html2canvas.

## Desenvolvimento

```bash
npm install
npm run dev      # servidor local em http://localhost:5173
npm run build    # gera a versão de produção em dist/
npm run preview  # pré-visualiza o build
npm run lint     # análise estática com Oxlint
```

## Deploy no Vercel

O projeto é uma SPA Vite. O arquivo `vercel.json` já redireciona todas as rotas
para `index.html`, para o roteamento funcionar ao recarregar uma URL interna.

1. Suba o repositório no GitHub.
2. No Vercel, importe o repositório.
3. As configurações são detectadas automaticamente:
   - Framework: **Vite**
   - Build command: `npm run build`
   - Output directory: `dist`
4. Deploy. Não há variáveis de ambiente nem backend.
