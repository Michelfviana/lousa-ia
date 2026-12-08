"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { getStroke } from "perfect-freehand";
import { RoughGenerator } from "roughjs/bin/generator";
import type { DrawItem, DrawRect, DrawStroke, DrawText, DrawTool } from "@/types/lesson";

export interface DrawLayerProps {
  tool: DrawTool;
  color: string;
  items: DrawItem[];
  onAddItem: (item: DrawItem) => void;
  onRemoveItem: (id: string) => void;
}

const STROKE_OPTIONS = { size: 5, thinning: 0.55, smoothing: 0.5, streamline: 0.5 };
const TEXT_SIZE = 26;
const generator = new RoughGenerator();

function makeId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `d-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function getSvgPathFromStroke(stroke: number[][]): string {
  if (!stroke.length) return "";
  const d = stroke.reduce<(string | number)[]>(
    (acc, [x0, y0], i, arr) => {
      const [x1, y1] = arr[(i + 1) % arr.length];
      acc.push(x0, y0, (x0 + x1) / 2, (y0 + y1) / 2);
      return acc;
    },
    ["M", ...stroke[0], "Q"],
  );
  d.push("Z");
  return d.join(" ");
}

function strokePath(points: [number, number, number][], size: number): string {
  return getSvgPathFromStroke(getStroke(points, { ...STROKE_OPTIONS, size }));
}

function normalizeRect(x0: number, y0: number, x1: number, y1: number) {
  return { x: Math.min(x0, x1), y: Math.min(y0, y1), width: Math.abs(x1 - x0), height: Math.abs(y1 - y0) };
}

function RoughRect({ rect }: { rect: Pick<DrawRect, "x" | "y" | "width" | "height" | "color" | "seed"> }) {
  const paths = useMemo(() => {
    const drawable = generator.rectangle(rect.x, rect.y, rect.width, rect.height, {
      stroke: rect.color,
      strokeWidth: 2,
      roughness: 1.4,
      seed: rect.seed,
    });
    return generator.toPaths(drawable);
  }, [rect.x, rect.y, rect.width, rect.height, rect.color, rect.seed]);
  return (
    <>
      {paths.map((p, i) => (
        <path key={i} d={p.d} stroke={p.stroke} strokeWidth={p.strokeWidth} fill={p.fill ?? "none"} />
      ))}
    </>
  );
}

const CURSORS: Record<DrawTool, string> = {
  navigate: "default",
  pencil: "crosshair",
  rect: "crosshair",
  text: "text",
  eraser: "cell",
};

interface PendingText {
  x: number;
  y: number;
  value: string;
}

export function DrawLayer({ tool, color, items, onAddItem, onRemoveItem }: DrawLayerProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [points, setPoints] = useState<[number, number, number][] | null>(null);
  const [rectDraft, setRectDraft] = useState<{ x0: number; y0: number; x1: number; y1: number; seed: number } | null>(null);
  const [pendingText, setPendingText] = useState<PendingText | null>(null);
  const erasingRef = useRef(false);
  const textDoneRef = useRef(false);

  const local = useCallback((e: { clientX: number; clientY: number }) => {
    const r = svgRef.current?.getBoundingClientRect();
    return { x: e.clientX - (r?.left ?? 0), y: e.clientY - (r?.top ?? 0) };
  }, []);

  const commitText = useCallback(() => {
    if (textDoneRef.current) return;
    textDoneRef.current = true;
    setPendingText((pt) => {
      if (pt && pt.value.trim()) {
        const item: DrawText = { id: makeId(), tool: "text", x: pt.x, y: pt.y, text: pt.value, color };
        queueMicrotask(() => onAddItem(item));
      }
      return null;
    });
  }, [color, onAddItem]);

  const onPointerDown = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (tool === "navigate" || e.button !== 0) return;
    const { x, y } = local(e);
    if (tool === "pencil") {
      e.currentTarget.setPointerCapture(e.pointerId);
      setPoints([[x, y, e.pressure || 0.5]]);
    } else if (tool === "rect") {
      e.currentTarget.setPointerCapture(e.pointerId);
      setRectDraft({ x0: x, y0: y, x1: x, y1: y, seed: Math.floor(Math.random() * 2 ** 31) + 1 });
    } else if (tool === "text") {
      e.preventDefault();
      if (pendingText) {
        commitText();
        return;
      }
      textDoneRef.current = false;
      setPendingText({ x, y, value: "" });
    } else if (tool === "eraser") {
      erasingRef.current = true;
    }
  };

  const onPointerMove = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (tool === "pencil" && points) {
      const { x, y } = local(e);
      setPoints((p) => (p ? [...p, [x, y, e.pressure || 0.5]] : p));
    } else if (tool === "rect" && rectDraft) {
      const { x, y } = local(e);
      setRectDraft((r) => (r ? { ...r, x1: x, y1: y } : r));
    }
  };

  const onPointerUp = () => {
    erasingRef.current = false;
    if (tool === "pencil" && points) {
      if (points.length > 0) {
        const stroke: DrawStroke = { id: makeId(), tool: "pencil", points, color, size: STROKE_OPTIONS.size };
        onAddItem(stroke);
      }
      setPoints(null);
    } else if (tool === "rect" && rectDraft) {
      const n = normalizeRect(rectDraft.x0, rectDraft.y0, rectDraft.x1, rectDraft.y1);
      if (n.width > 3 && n.height > 3) {
        onAddItem({ id: makeId(), tool: "rect", ...n, color, seed: rectDraft.seed });
      }
      setRectDraft(null);
    }
  };

  const eraserProps = (id: string) =>
    tool === "eraser"
      ? {
          style: { pointerEvents: "visiblePainted" as const, cursor: "cell" },
          onPointerDown: (e: ReactPointerEvent) => {
            e.stopPropagation();
            erasingRef.current = true;
            onRemoveItem(id);
          },
          onPointerEnter: (e: ReactPointerEvent) => {
            if (erasingRef.current || e.buttons & 1) onRemoveItem(id);
          },
        }
      : { style: { pointerEvents: "none" as const } };

  const active = tool !== "navigate";

  return (
    <div
      className="draw-layer"
      style={{ position: "absolute", inset: 0, zIndex: 20, pointerEvents: active ? "auto" : "none", cursor: CURSORS[tool] }}
    >
      <svg
        ref={svgRef}
        width="100%"
        height="100%"
        style={{ position: "absolute", inset: 0, touchAction: active ? "none" : "auto" }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onPointerLeave={() => (erasingRef.current = false)}
      >
        {items.map((item) => {
          if (item.tool === "pencil") {
            const d = strokePath(item.points, item.size);
            return (
              <g key={item.id} {...eraserProps(item.id)}>
                <path d={d} fill="none" stroke="transparent" strokeWidth={18} strokeLinejoin="round" />
                <path d={d} fill={item.color} />
              </g>
            );
          }
          if (item.tool === "rect") {
            return (
              <g key={item.id} {...eraserProps(item.id)}>
                <rect x={item.x} y={item.y} width={item.width} height={item.height} fill="none" stroke="transparent" strokeWidth={18} />
                <RoughRect rect={item} />
              </g>
            );
          }
          return (
            <g key={item.id} {...eraserProps(item.id)}>
              <text
                x={item.x}
                y={item.y}
                fill={item.color}
                stroke="transparent"
                strokeWidth={14}
                dominantBaseline="hanging"
                style={{ fontFamily: "var(--font-hand)", fontSize: TEXT_SIZE, userSelect: "none", paintOrder: "stroke" }}
              >
                {item.text}
              </text>
            </g>
          );
        })}
        {points && <path d={strokePath(points, STROKE_OPTIONS.size)} fill={color} pointerEvents="none" />}
        {rectDraft && (() => {
          const n = normalizeRect(rectDraft.x0, rectDraft.y0, rectDraft.x1, rectDraft.y1);
          return n.width > 0 && n.height > 0 ? (
            <g pointerEvents="none" opacity={0.8}>
              <RoughRect rect={{ ...n, color, seed: rectDraft.seed }} />
            </g>
          ) : null;
        })()}
      </svg>
      {pendingText && (
        <input
          autoFocus
          aria-label="Text annotation"
          value={pendingText.value}
          onChange={(e) => {
            const value = e.target.value;
            setPendingText((pt) => (pt ? { ...pt, value } : pt));
          }}
          onKeyDown={(e) => {
            e.stopPropagation();
            if (e.key === "Enter") commitText();
            else if (e.key === "Escape") {
              textDoneRef.current = true;
              setPendingText(null);
            }
          }}
          onBlur={commitText}
          onPointerDown={(e) => e.stopPropagation()}
          style={{
            position: "absolute",
            left: pendingText.x,
            top: pendingText.y - 4,
            minWidth: 160,
            background: "transparent",
            border: "none",
            borderBottom: "1px dashed var(--chalk-faint)",
            outline: "none",
            color,
            caretColor: color,
            fontFamily: "var(--font-hand)",
            fontSize: TEXT_SIZE,
            lineHeight: 1.2,
            padding: 0,
            zIndex: 21,
          }}
        />
      )}
    </div>
  );
}
