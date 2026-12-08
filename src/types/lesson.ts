export type ThemeId = "giz" | "estudio" | "readme";

export type NodeCategory =
  | "brain"
  | "chatbot"
  | "provider"
  | "assistant"
  | "tool"
  | "thesis"
  | "branch"
  | "tag"
  | "group-code"
  | "group-personal";

export type NodeVariant = "card" | "group" | "thesis" | "pill";

export interface LessonNodeData extends Record<string, unknown> {
  label: string;
  subtitle?: string;
  badge?: string;
  category: NodeCategory;
  variant: NodeVariant;
  step: number;
  width?: number;
  height?: number;
  fillStyle?: "hachure" | "solid" | "zigzag" | "cross-hatch";
  roughness?: number;
}

export interface LessonNode {
  id: string;
  type: "roughNode";
  position: { x: number; y: number };
  parentId?: string;
  extent?: "parent";
  zIndex?: number;
  data: LessonNodeData;
}

export interface LessonEdgeData extends Record<string, unknown> {
  label?: string;
  step: number;
  category?: NodeCategory;
  dashed?: boolean;
  animatedDraw?: boolean;
}

export interface LessonEdge {
  id: string;
  source: string;
  target: string;
  sourceHandle?: string;
  targetHandle?: string;
  type: "roughEdge";
  data: LessonEdgeData;
}

export interface LessonStep {
  step: number;
  label: string;
  focusNodeIds?: string[];
  note?: string;
}

export interface Lesson {
  slug: string;
  title: string;
  description: string;
  nodes: LessonNode[];
  edges: LessonEdge[];
  steps: LessonStep[];
}

export type DrawTool = "navigate" | "pencil" | "rect" | "text" | "eraser";

export interface DrawStroke {
  id: string;
  tool: "pencil";
  points: [number, number, number][];
  color: string;
  size: number;
}

export interface DrawRect {
  id: string;
  tool: "rect";
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  seed: number;
}

export interface DrawText {
  id: string;
  tool: "text";
  x: number;
  y: number;
  text: string;
  color: string;
}

export type DrawItem = DrawStroke | DrawRect | DrawText;
