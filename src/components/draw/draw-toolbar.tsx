"use client";

import { useEffect } from "react";
import type { CSSProperties } from "react";
import { Eraser, MousePointer2, Pencil, Square, Trash2, Type, Undo2 } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { DrawTool } from "@/types/lesson";

export interface DrawToolbarProps {
  tool: DrawTool;
  onToolChange: (tool: DrawTool) => void;
  color: string;
  onColorChange: (color: string) => void;
  canUndo: boolean;
  onUndo: () => void;
  onClear: () => void;
  itemCount: number;
}

const TOOLS: { id: DrawTool; label: string; key: string; Icon: LucideIcon }[] = [
  { id: "navigate", label: "Navigate", key: "V", Icon: MousePointer2 },
  { id: "pencil", label: "Pencil", key: "P", Icon: Pencil },
  { id: "rect", label: "Rectangle", key: "R", Icon: Square },
  { id: "text", label: "Text", key: "T", Icon: Type },
  { id: "eraser", label: "Eraser", key: "E", Icon: Eraser },
];

const COLORS = ["var(--chalk)", "#f59e0b", "#3b82f6", "#ef4444", "#f0ece8"];

const KEY_MAP: Record<string, DrawTool> = { v: "navigate", p: "pencil", r: "rect", t: "text", e: "eraser" };

const buttonStyle = (active: boolean, disabled = false): CSSProperties => ({
  width: 36,
  height: 36,
  display: "grid",
  placeItems: "center",
  borderRadius: 8,
  border: active ? "1px solid var(--chalk-soft)" : "1px solid transparent",
  background: active ? "rgb(var(--chalk-rgb) / 0.16)" : "transparent",
  color: "var(--chalk)",
  cursor: disabled ? "not-allowed" : "pointer",
  opacity: disabled ? 0.35 : 1,
});

export function DrawToolbar({
  tool,
  onToolChange,
  color,
  onColorChange,
  canUndo,
  onUndo,
  onClear,
  itemCount,
}: DrawToolbarProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
      const next = KEY_MAP[e.key.toLowerCase()];
      if (next) {
        e.preventDefault();
        onToolChange(next);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onToolChange]);

  return (
    <aside
      className="draw-toolbar"
      aria-label="Drawing tools"
      style={{
        position: "fixed",
        right: 16,
        top: "50%",
        transform: "translateY(-50%)",
        zIndex: 35,
        userSelect: "none",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 6,
        padding: 8,
        borderRadius: 12,
        background: "rgb(var(--panel-rgb) / 0.88)",
        backdropFilter: "blur(10px)",
        WebkitBackdropFilter: "blur(10px)",
        border: "1px solid var(--chalk-faint)",
      }}
    >
      {TOOLS.map(({ id, label, key, Icon }) => (
        <button
          key={id}
          type="button"
          title={`${label} (${key})`}
          aria-label={`${label} (${key})`}
          aria-pressed={tool === id}
          onClick={() => onToolChange(id)}
          style={buttonStyle(tool === id)}
        >
          <Icon size={18} />
        </button>
      ))}
      <div style={{ width: 24, height: 1, background: "var(--chalk-faint)", margin: "4px 0" }} />
      {COLORS.map((c) => (
        <button
          key={c}
          type="button"
          title={`Color ${c}`}
          aria-label={`Color ${c}`}
          aria-pressed={color === c}
          onClick={() => onColorChange(c)}
          style={{
            width: 22,
            height: 22,
            borderRadius: "50%",
            background: c,
            border: color === c ? "2px solid var(--chalk)" : "2px solid transparent",
            outline: color === c ? "1px solid rgb(var(--panel-rgb))" : "none",
            outlineOffset: -4,
            cursor: "pointer",
          }}
        />
      ))}
      <div style={{ width: 24, height: 1, background: "var(--chalk-faint)", margin: "4px 0" }} />
      <button type="button" title="Undo" aria-label="Undo" disabled={!canUndo} onClick={onUndo} style={buttonStyle(false, !canUndo)}>
        <Undo2 size={18} />
      </button>
      <button
        type="button"
        title={`Clear (${itemCount})`}
        aria-label={`Clear all drawings (${itemCount})`}
        disabled={itemCount === 0}
        onClick={onClear}
        style={buttonStyle(false, itemCount === 0)}
      >
        <Trash2 size={18} />
      </button>
    </aside>
  );
}
