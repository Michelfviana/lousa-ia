import type { EdgeTypes, NodeTypes } from "@xyflow/react";
import { RoughNode } from "./rough-node";
import { RoughEdge } from "./rough-edge";

export { RoughNode, RoughEdge };
export type { RoughFlowNode } from "./rough-node";
export type { RoughFlowEdge } from "./rough-edge";
export { seedFromId } from "./seed";

export const nodeTypes = { roughNode: RoughNode } satisfies NodeTypes;
export const edgeTypes = { roughEdge: RoughEdge } satisfies EdgeTypes;
