import type { Lesson, LessonEdge, LessonNode, LessonNodeData } from "@/types/lesson";

function node(id: string, x: number, y: number, data: LessonNodeData): LessonNode {
  return { id, type: "roughNode", position: { x, y }, data };
}

function edge(id: string, source: string, target: string, step: number, label?: string): LessonEdge {
  return {
    id,
    source,
    target,
    type: "roughEdge",
    data: { step, label, animatedDraw: true },
  };
}

const nodes: LessonNode[] = [
  // Passo 1 — prompt simples
  node("sistema", 0, 0, {
    label: "System prompt",
    subtitle: "Regras e papel",
    category: "tag",
    variant: "pill",
    step: 1,
    width: 220,
    height: 80,
  }),
  node("prompt", 0, 320, {
    label: "Seu prompt",
    subtitle: "Pergunta simples",
    category: "chatbot",
    variant: "card",
    step: 1,
    width: 200,
    height: 96,
  }),
  node("modelo", 300, 160, {
    label: "Modelo (LLM)",
    subtitle: "Prevê o próximo token",
    category: "brain",
    variant: "thesis",
    step: 1,
    width: 230,
    height: 110,
    fillStyle: "cross-hatch",
  }),
  node("resposta", 600, 160, {
    label: "Resposta",
    subtitle: "Texto final",
    category: "chatbot",
    variant: "card",
    step: 1,
    width: 200,
    height: 96,
  }),

  // Passo 2 — ferramentas
  node("ferramentas", 600, 0, {
    label: "Ferramentas",
    subtitle: "Ler arquivos, buscar, executar",
    category: "tool",
    variant: "card",
    step: 2,
    width: 230,
    height: 100,
  }),

  // Passo 3 — loop com memória
  node("loop", 900, 160, {
    label: "Loop agêntico",
    subtitle: "Observa → pensa → age",
    category: "thesis",
    variant: "thesis",
    step: 3,
    width: 240,
    height: 110,
    fillStyle: "zigzag",
  }),
  node("memoria", 900, 320, {
    label: "Memória",
    subtitle: "Contexto e notas",
    category: "tag",
    variant: "pill",
    step: 3,
    width: 200,
    height: 80,
  }),

  // Passo 4 — verificação e entrega
  node("verificacao", 1200, 160, {
    label: "Verificação",
    subtitle: "Testes, lint, revisão",
    category: "tag",
    variant: "card",
    step: 4,
    width: 220,
    height: 96,
  }),
  node("subagentes", 1200, 320, {
    label: "Subagentes",
    subtitle: "Tarefas em paralelo",
    category: "branch",
    variant: "pill",
    step: 4,
    width: 210,
    height: 80,
  }),
  node("entrega", 1500, 160, {
    label: "Entrega final",
    subtitle: "Tarefa concluída",
    category: "chatbot",
    variant: "pill",
    step: 4,
    width: 210,
    height: 80,
  }),
];

const edges: LessonEdge[] = [
  // Passo 1
  edge("e-sistema-modelo", "sistema", "modelo", 1, "instrui"),
  edge("e-prompt-modelo", "prompt", "modelo", 1, "envia"),
  edge("e-modelo-resposta", "modelo", "resposta", 1, "gera"),

  // Passo 2
  edge("e-modelo-ferramentas", "modelo", "ferramentas", 2, "chama"),

  // Passo 3
  edge("e-ferramentas-loop", "ferramentas", "loop", 3, "resultado"),
  edge("e-loop-modelo", "loop", "modelo", 3, "repete"),
  edge("e-loop-memoria", "loop", "memoria", 3, "guarda"),

  // Passo 4
  edge("e-loop-verificacao", "loop", "verificacao", 4, "checa"),
  edge("e-verificacao-entrega", "verificacao", "entrega", 4, "ok"),
  edge("e-loop-subagentes", "loop", "subagentes", 4, "delega"),
];

export const agentesIa: Lesson = {
  slug: "agentes-ia",
  title: "Como funciona um Agente",
  description:
    "Do prompt simples ao loop agêntico com memória, ferramentas e verificação.",
  nodes,
  edges,
  steps: [
    {
      step: 1,
      label: "Prompt simples",
      focusNodeIds: ["sistema", "prompt", "modelo", "resposta"],
      note: "Um modelo recebe texto e gera texto; sem mais nada, ele só responde.",
    },
    {
      step: 2,
      label: "Ferramentas",
      focusNodeIds: ["modelo", "ferramentas"],
      note: "O modelo pode pedir para chamar uma ferramenta, como ler um arquivo ou rodar um comando.",
    },
    {
      step: 3,
      label: "Loop com memória",
      focusNodeIds: ["loop", "memoria", "modelo"],
      note: "O agente repete observar, pensar e agir, guardando o contexto útil em memória a cada volta.",
    },
    {
      step: 4,
      label: "Verificação e entrega",
      focusNodeIds: ["verificacao", "subagentes", "entrega"],
      note: "Antes de entregar, o agente roda testes e revisões, podendo delegar partes a subagentes.",
    },
  ],
};
