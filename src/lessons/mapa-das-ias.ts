import type { Lesson, LessonEdge, LessonNode, LessonNodeData } from "@/types/lesson";

function node(id: string, x: number, y: number, data: LessonNodeData, zIndex?: number): LessonNode {
  return { id, type: "roughNode", position: { x, y }, zIndex, data };
}

function edge(
  id: string,
  source: string,
  target: string,
  step: number,
  label?: string,
  dashed = false,
): LessonEdge {
  return {
    id,
    source,
    target,
    type: "roughEdge",
    data: { step, label, dashed, animatedDraw: true },
  };
}

const nodes: LessonNode[] = [
  // Passo 1 — tese central
  node("brain", 0, 320, {
    label: "O Mapa das IAs",
    subtitle: "Modelos vs. Ferramentas",
    category: "brain",
    variant: "thesis",
    step: 1,
    width: 240,
    height: 110,
    fillStyle: "cross-hatch",
  }),

  // Passo 2 — provedores de modelos
  node("openai", 300, 0, {
    label: "OpenAI / GPT",
    subtitle: "Modelos",
    category: "provider",
    variant: "card",
    step: 2,
    width: 220,
    height: 110,
  }),
  node("anthropic", 300, 320, {
    label: "Anthropic / Claude",
    subtitle: "Modelos",
    category: "provider",
    variant: "card",
    step: 2,
    width: 220,
    height: 110,
  }),
  node("google", 300, 640, {
    label: "Google / Gemini",
    subtitle: "Modelos",
    category: "provider",
    variant: "card",
    step: 2,
    width: 220,
    height: 110,
  }),

  // Passo 3 — chatbots
  node("chatgpt", 600, 0, {
    label: "ChatGPT",
    subtitle: "Chat no navegador",
    category: "chatbot",
    variant: "card",
    step: 3,
    width: 210,
    height: 100,
  }),
  node("claude-ai", 600, 320, {
    label: "Claude.ai",
    subtitle: "Chat no navegador",
    category: "chatbot",
    variant: "card",
    step: 3,
    width: 210,
    height: 100,
  }),
  node("gemini-app", 600, 640, {
    label: "Gemini App",
    subtitle: "Chat no navegador",
    category: "chatbot",
    variant: "card",
    step: 3,
    width: 210,
    height: 100,
  }),

  // Passo 4 — assistentes de código (ramo com ferramentas)
  node("assistentes-codigo", 900, 320, {
    label: "Assistentes de Código",
    subtitle: "Trabalham no repositório",
    category: "group-code",
    variant: "group",
    step: 4,
    width: 230,
    height: 100,
    fillStyle: "hachure",
  }),
  node("claude-code", 1200, 160, {
    label: "Claude Code",
    subtitle: "Terminal",
    category: "assistant",
    variant: "card",
    step: 4,
    width: 200,
    height: 96,
  }),
  node("codex-cli", 1200, 320, {
    label: "Codex CLI",
    subtitle: "Terminal",
    category: "assistant",
    variant: "card",
    step: 4,
    width: 200,
    height: 96,
  }),
  node("cursor", 1200, 480, {
    label: "Cursor / Antigravity",
    subtitle: "IDE",
    category: "tool",
    variant: "card",
    step: 4,
    width: 210,
    height: 96,
  }),
  node("gemini-cli", 1200, 640, {
    label: "Gemini CLI",
    subtitle: "Terminal",
    category: "assistant",
    variant: "card",
    step: 4,
    width: 200,
    height: 96,
  }),

  // Passo 5 — modelos locais e open-weights
  node("ollama", 600, 1000, {
    label: "Ollama / Modelos Locais",
    subtitle: "Roda no seu PC",
    category: "tool",
    variant: "pill",
    step: 5,
    width: 240,
    height: 80,
  }),
  node("open-weights", 900, 1000, {
    label: "Open Weights: Llama / Qwen / DeepSeek",
    subtitle: "Pesos abertos",
    category: "tool",
    variant: "pill",
    step: 5,
    width: 280,
    height: 80,
  }),

  // Passo 6 — agentes
  node("agentes", 1500, 320, {
    label: "Agentes = Modelo + Ferramentas + Loop",
    subtitle: "Tese final",
    category: "thesis",
    variant: "thesis",
    step: 6,
    width: 300,
    height: 120,
    fillStyle: "cross-hatch",
  }),
  node("mcp", 1800, 160, {
    label: "Ferramentas (MCP)",
    subtitle: "Conectores e skills",
    category: "tool",
    variant: "card",
    step: 6,
    width: 210,
    height: 96,
  }),
  node("verificacao", 1800, 480, {
    label: "Verificação",
    subtitle: "Testes e revisão",
    category: "tag",
    variant: "pill",
    step: 6,
    width: 210,
    height: 80,
  }),
];

const edges: LessonEdge[] = [
  // Passo 2
  edge("e-brain-openai", "brain", "openai", 2, "fornece"),
  edge("e-brain-anthropic", "brain", "anthropic", 2, "fornece"),
  edge("e-brain-google", "brain", "google", 2, "fornece"),

  // Passo 3
  edge("e-openai-chatgpt", "openai", "chatgpt", 3, "vira chat"),
  edge("e-anthropic-claude", "anthropic", "claude-ai", 3, "vira chat"),
  edge("e-google-gemini", "google", "gemini-app", 3, "vira chat"),

  // Passo 4
  edge("e-anthropic-assist", "anthropic", "assistentes-codigo", 4, "alimenta"),
  edge("e-assist-claude-code", "assistentes-codigo", "claude-code", 4),
  edge("e-assist-codex", "assistentes-codigo", "codex-cli", 4),
  edge("e-assist-cursor", "assistentes-codigo", "cursor", 4),
  edge("e-assist-gemini-cli", "assistentes-codigo", "gemini-cli", 4),

  // Passo 5
  edge("e-brain-ollama", "brain", "ollama", 5, "offline", true),
  edge("e-ollama-open", "ollama", "open-weights", 5, "pesos abertos", true),

  // Passo 6
  edge("e-claude-code-agentes", "claude-code", "agentes", 6, "age"),
  edge("e-cursor-agentes", "cursor", "agentes", 6, "age"),
  edge("e-agentes-mcp", "agentes", "mcp", 6, "usa"),
  edge("e-agentes-verificacao", "agentes", "verificacao", 6, "checa"),
];

export const mapaDasIas: Lesson = {
  slug: "mapa-das-ias",
  title: "O mapa das IAs",
  description:
    "Mapa mental desenhado a giz: o ecossistema de ferramentas de IA, revelado passo a passo.",
  nodes,
  edges,
  steps: [
    {
      step: 1,
      label: "O centro: modelos e ferramentas",
      focusNodeIds: ["brain"],
      note: "Um modelo é o cérebro; uma ferramenta é o produto que você usa para falar com ele.",
    },
    {
      step: 2,
      label: "Os provedores de modelos",
      focusNodeIds: ["openai", "anthropic", "google"],
      note: "OpenAI, Anthropic e Google treinam os modelos base (GPT, Claude, Gemini).",
    },
    {
      step: 3,
      label: "Chatbots para conversar",
      focusNodeIds: ["chatgpt", "claude-ai", "gemini-app"],
      note: "Cada provedor oferece uma interface de chat pronta para uso no navegador.",
    },
    {
      step: 4,
      label: "Assistentes de código",
      focusNodeIds: ["assistentes-codigo", "claude-code", "codex-cli", "cursor", "gemini-cli"],
      note: "Assistentes de código leem e editam o seu repositório, rodando comandos no terminal ou na IDE.",
    },
    {
      step: 5,
      label: "Modelos locais e open-weights",
      focusNodeIds: ["ollama", "open-weights"],
      note: "Com pesos abertos, você pode rodar o modelo no próprio computador, offline e com privacidade.",
    },
    {
      step: 6,
      label: "Agentes: modelo + ferramentas + loop",
      focusNodeIds: ["agentes", "mcp", "verificacao"],
      note: "Um agente combina um modelo, ferramentas e um loop de observar, agir e verificar até concluir a tarefa.",
    },
  ],
};
