"use client";

import { memo, useMemo } from "react";
import { BaseEdge, EdgeLabelRenderer, getBezierPath, type Edge, type EdgeProps } from "@xyflow/react";
import type { LessonEdgeData } from "@/types/lesson";
import { roughGenerator, seedFromId } from "./seed";

export type RoughFlowEdge = Edge<LessonEdgeData, "roughEdge">;

function RoughEdgeImpl({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  data,
  markerStart,
}: EdgeProps<RoughFlowEdge>) {
  const [smoothPath, labelX, labelY] = getBezierPath({
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
  });

  const color = `var(--cat-${data?.category ?? "branch"})`;
  const animated = data?.animatedDraw !== false;
  const seed = seedFromId(id);

  const { mainD, arrowD } = useMemo(() => {
    const main = roughGenerator.path(smoothPath, {
      seed,
      roughness: 0.9,
      bowing: 1.2,
      disableMultiStroke: true,
      preserveVertices: true,
    });
    const mainPaths = roughGenerator.toPaths(main).map((p) => p.d);

    // Arrowhead direction: tangent near target, approximated by targetPosition.
    const dirs: Record<string, [number, number]> = {
      top: [0, 1],
      bottom: [0, -1],
      left: [1, 0],
      right: [-1, 0],
    };
    const [dx, dy] = dirs[targetPosition] ?? [targetX - sourceX, targetY - sourceY];
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len;
    const uy = dy / len;
    const size = 11;
    const spread = 0.5;
    const bx = targetX - ux * size;
    const by = targetY - uy * size;
    const px = -uy * size * spread;
    const py = ux * size * spread;
    const arrow = roughGenerator.linearPath(
      [
        [bx + px, by + py],
        [targetX, targetY],
        [bx - px, by - py],
      ],
      { seed: seed + 3, roughness: 0.7, disableMultiStroke: true },
    );
    return { mainD: mainPaths.join(" "), arrowD: roughGenerator.toPaths(arrow).map((p) => p.d).join(" ") };
  }, [smoothPath, seed, targetPosition, targetX, targetY, sourceX, sourceY]);

  return (
    <>
      {/* invisible wide path for interaction */}
      <BaseEdge id={id} path={smoothPath} markerStart={markerStart} style={{ stroke: "transparent", strokeWidth: 0 }} interactionWidth={18} />
      <path
        d={mainD}
        pathLength={1000}
        fill="none"
        stroke={color}
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={data?.dashed ? "8 6" : undefined}
        className={animated && !data?.dashed ? "rough-edge-animated" : undefined}
      />
      <path
        d={arrowD}
        fill="none"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={animated ? "rough-edge-arrow-animated" : undefined}
      />
      {data?.label && (
        <EdgeLabelRenderer>
          <div
            className="nodrag nopan rough-edge-label"
            style={{
              position: "absolute",
              transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
              pointerEvents: "all",
              fontFamily: "var(--font-hand)",
              fontSize: 14,
              color,
              background: "var(--board, rgba(20, 30, 25, 0.9))",
              border: `1.5px solid ${color}`,
              borderRadius: 999,
              padding: "2px 10px",
              whiteSpace: "nowrap",
            }}
          >
            {data.label}
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  );
}

export const RoughEdge = memo(RoughEdgeImpl);
RoughEdge.displayName = "RoughEdge";
