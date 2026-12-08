# Lousa IA

Lousa interativa estilo quadro-negro desenhado a giz para apresentar mapas mentais e aulas passo a passo, com camada de desenho livre por cima.

## Recursos

- **Canvas infinito** com pan, zoom e enquadramento automático por passo (`@xyflow/react`).
- **Visual desenhado à mão** com [Rough.js](https://roughjs.com/) (caixas, hachuras, grupos, teses e setas) + animação CSS de traço progressivo.
- **Textura de giz em SVG puro** (`feTurbulence`), sem imagens pesadas.
- **3 temas** com persistência em `localStorage` (`lousa-tema`): **Giz**, **Estúdio** e **Readme**.
- **Camada de desenho livre** com [`perfect-freehand`](https://github.com/steveruizok/perfect-freehand): lápis, retângulo, texto manuscrito, borracha, paleta de cores, desfazer e limpar.
- **Aulas em arquivos**: conteúdo declarativo em `src/lessons/` (inclui *"O mapa das IAs"* e *"Como funciona um Agente"*).

## Atalhos de Teclado

| Tecla | Ação |
| :--- | :--- |
| `→` / `Espaço` | Próximo passo |
| `←` | Passo anterior |
| `Home` / `End` | Primeiro / último passo |
| `V` | Ferramenta navegar |
| `P` | Lápis (desenho livre) |
| `R` | Retângulo rabiscado |
| `T` | Texto manuscrito |
| `E` | Borracha |
| `Esc` | Fechar menu / cancelar texto |

## Como Rodar Localmente

```bash
npm install
npm run dev
```

Abra `http://localhost:3000` no navegador.

Para build de produção:

```bash
npm run build
PORT=3133 npm run start
```

## Como Criar uma Nova Aula

1. Crie um novo arquivo em `src/lessons/minha-aula.ts` exportando um objeto `Lesson` (veja `src/types/lesson.ts` e `src/lessons/mapa-das-ias.ts` como referência).
2. Registre a aula no array `LESSONS` em `src/lessons/index.ts`.
3. Recarregue o app e selecione a nova aula no menu **`☰ Aulas`**.

## Estrutura do Projeto

```text
src/
├── app/
│   ├── globals.css          # Variáveis dos 3 temas e animações CSS de traço
│   ├── layout.tsx           # Fontes manuscritas/mono e init anti-FOUC do tema
│   └── page.tsx
├── components/
│   ├── board.tsx            # Integração React Flow + passos + desenho + chrome
│   ├── chrome/              # Menu de aulas/temas, controles de passo e NoiseBg
│   ├── draw/                # Camada SVG perfect-freehand e barra de ferramentas
│   └── rough/               # Nós e arestas customizados em Rough.js
├── lessons/                 # Aulas declarativas (mapa-das-ias, agentes-ia)
└── types/lesson.ts          # Contratos TypeScript compartilhados
```

## Ideias para Próximas Versões

- Ancorar os desenhos livres nas coordenadas do mapa (`screenToFlowPosition`) para acompanhar zoom e pan.
- Modo **controle remoto ao vivo** pelo celular via Server-Sent Events (`/api/live` + QR Code na tecla `C`).
- Rotas por aula (`/aulas/[slug]?step=3`) para compartilhar links diretos.
- Ponteiro laser temporário (traço que some em ~1,5s) para gravação de vídeo e aulas ao vivo.
- Exportação do mapa atual em PNG/SVG.
