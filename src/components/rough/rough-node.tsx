"use client";

import { memo, useMemo, type CSSProperties } from "react";
import { Handle, Position, type Node, type NodeProps } from "@xyflow/react";
import type { LessonNodeData, NodeVariant } from "@/types/lesson";
import { roughGenerator, seedFromId } from "./seed";

export type RoughFlowNode = Node<LessonNodeData, "roughNode">;

const DEFAULT_SIZE: Record<NodeVariant, { w: number; h: number }> = {
  card: { w: 200, h: 80 },
  group: { w: 420, h: 280 },
  thesis: { w: 260, h: 100 },
  pill: { w: 120, h: 36 },
};

const PAD = 6;

function roundedRectPath(x: number, y: number, w: number, h: number, r: number): string {
  const rr = Math.max(0, Math.min(r, w / 2, h / 2));
  return [
    `M${x + rr},${y}`,
    `L${x + w - rr},${y}`,
    `Q${x + w},${y} ${x + w},${y + rr}`,
    `L${x + w},${y + h - rr}`,
    `Q${x + w},${y + h} ${x + w - rr},${y + h}`,
    `L${x + rr},${y + h}`,
    `Q${x},${y + h} ${x},${y + h - rr}`,
    `L${x},${y + rr}`,
    `Q${x},${y} ${x + rr},${y}`,
    "Z",
  ].join(" ");
}

interface PathSpec {
  d: string;
  stroke: string;
  strokeWidth: number;
  fill?: string;
  dash?: string;
  opacity?: number;
}

function buildPaths(
  id: string,
  data: LessonNodeData,
  w: number,
  h: number,
  color: string,
): PathSpec[] {
  const seed = seedFromId(id);
  const roughness = data.roughness ?? (data.variant === "pill" ? 0.8 : 1.2);
  const iw = w - PAD * 2;
  const ih = h - PAD * 2;
  const out: PathSpec[] = [];
  const push = (drawable: ReturnType<typeof roughGenerator.path>, extra: Partial<PathSpec> = {}) => {
    for (const p of roughGenerator.toPaths(drawable)) {
      const isFill = p.fill && p.fill !== "none";
      out.push({
        d: p.d,
        stroke: p.stroke === "none" ? "none" : color,
        strokeWidth: p.strokeWidth,
        fill: isFill ? color : "none",
        ...extra,
        opacity: extra.opacity ?? 1,
      });
    }
  };

  switch (data.variant) {
    case "group": {
      const d = roundedRectPath(PAD, PAD, iw, ih, 18);
      push(
        roughGenerator.path(d, {
          seed,
          roughness: roughness * 0.8,
          stroke: color,
          strokeWidth: 1.4,
          fill: color,
          fillStyle: data.fillStyle ?? "hachure",
          hachureGap: 14,
          fillWeight: 0.6,
        }),
        { opacity: 0.55 },
      );
      // dashed outline overlay for container feel
      for (const p of out) if (p.stroke !== "none" && p.fill === "none") p.dash = "8 6";
      break;
    }
    case "thesis": {
      const opts = {
        roughness,
        stroke: color,
        strokeWidth: 2.4,
      };
      push(
        roughGenerator.rectangle(PAD, PAD, iw, ih, {
          ...opts,
          seed,
          fill: color,
          fillStyle: data.fillStyle ?? "cross-hatch",
          hachureGap: 9,
          fillWeight: 0.8,
        }),
      );
      for (const p of out) if (p.fill !== "none") p.opacity = 0.35;
      // second stroke for bold double outline
      push(roughGenerator.rectangle(PAD + 3, PAD + 3, iw - 6, ih - 6, { ...opts, seed: seed + 7, strokeWidth: 1.6 }));
      break;
    }
    case "pill": {
      const d = roundedRectPath(PAD, PAD, iw, ih, ih / 2);
      push(
        roughGenerator.path(d, {
          seed,
          roughness,
          stroke: color,
          strokeWidth: 1.5,
          fill: color,
          fillStyle: data.fillStyle ?? "solid",
        }),
      );
      for (const p of out) if (p.fill !== "none") p.opacity = 0.18;
      break;
    }
    case "card":
    default: {
      const d = roundedRectPath(PAD, PAD, iw, ih, 12);
      push(
        roughGenerator.path(d, {
          seed,
          roughness,
          stroke: color,
          strokeWidth: 1.8,
          fill: color,
          fillStyle: data.fillStyle ?? "hachure",
          hachureGap: 8,
          fillWeight: 0.5,
        }),
      );
      for (const p of out) if (p.stroke === color && p.fill === "none" && p.strokeWidth < 1) p.opacity = 0.25;
      break;
    }
  }
  return out;
}

const hiddenHandle: CSSProperties = {
  opacity: 0,
  width: 8,
  height: 8,
  minWidth: 0,
  minHeight: 0,
  border: "none",
  background: "transparent",
  pointerEvents: "none",
};

const SIDES: { id: string; position: Position }[] = [
  { id: "top", position: Position.Top },
  { id: "right", position: Position.Right },
  { id: "bottom", position: Position.Bottom },
  { id: "left", position: Position.Left },
];

function RoughNodeImpl({ id, data, width, height }: NodeProps<RoughFlowNode>) {
  const variant = data.variant ?? "card";
  const def = DEFAULT_SIZE[variant];
  const w = data.width ?? width ?? def.w;
  const h = data.height ?? height ?? def.h;
  const color = `var(--cat-${data.category})`;

  const paths = useMemo(
    () => buildPaths(id, { ...data, variant }, w, h, color),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [id, variant, w, h, color, data.fillStyle, data.roughness],
  );

  const isGroup = variant === "group";
  const isPill = variant === "pill";

  return (
    <div
      className={`rough-node rough-node-${variant} rough-node-animated`}
      data-category={data.category}
      style={{
        position: "relative",
        width: w,
        height: h,
        pointerEvents: isGroup ? "none" : undefined,
      }}
    >
      <svg
        width={w}
        height={h}
        viewBox={`0 0 ${w} ${h}`}
        aria-hidden
        style={{ position: "absolute", inset: 0, overflow: "visible", pointerEvents: "none" }}
      >
        {paths.map((p, i) => (
          <path
            key={i}
            d={p.d}
            stroke={p.stroke}
            strokeWidth={p.strokeWidth}
            fill={p.fill ?? "none"}
            strokeDasharray={p.dash}
            opacity={p.opacity}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ))}
      </svg>

      <div
        style={{
          position: "relative",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: isGroup ? "flex-start" : "center",
          alignItems: isGroup ? "flex-start" : "center",
          textAlign: isGroup ? "left" : "center",
          padding: isGroup ? "14px 20px" : isPill ? "0 14px" : "10px 18px",
          gap: 2,
        }}
      >
        <div
          style={{
            fontFamily: "var(--font-hand)",
            color: isGroup || isPill ? color : "var(--card-title)",
            fontSize: isGroup ? 22 : isPill ? 16 : variant === "thesis" ? 24 : 20,
            fontWeight: variant === "thesis" ? 700 : 400,
            lineHeight: 1.1,
            pointerEvents: isGroup ? "auto" : undefined,
          }}
        >
          {data.label}
        </div>
        {data.subtitle && !isPill && (
          <div style={{ fontFamily: "var(--font-hand)", color: "var(--text-dim)", fontSize: 14, lineHeight: 1.2 }}>
            {data.subtitle}
          </div>
        )}
        {data.badge && (
          <span
            style={{
              fontFamily: "var(--font-tech)",
              fontSize: 10,
              letterSpacing: 0.5,
              textTransform: "uppercase",
              color,
              border: `1px solid ${color}`,
              borderRadius: 999,
              padding: "1px 8px",
              marginTop: 4,
            }}
          >
            {data.badge}
          </span>
        )}
      </div>

      {SIDES.map((s) => (
        <Handle key={`t-${s.id}`} id={s.id} type="target" position={s.position} style={hiddenHandle} isConnectable={false} />
      ))}
      {SIDES.map((s) => (
        <Handle key={`s-${s.id}`} id={s.id} type="source" position={s.position} style={hiddenHandle} isConnectable={false} />
      ))}
    </div>
  );
}

export const RoughNode = memo(RoughNodeImpl);
RoughNode.displayName = "RoughNode";
