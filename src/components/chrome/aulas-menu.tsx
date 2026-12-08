"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import type { Lesson, ThemeId } from "@/types/lesson";

export interface AulasMenuProps {
  lessons: Lesson[];
  activeSlug: string;
  onSelectLesson: (slug: string) => void;
  theme: ThemeId;
  onThemeChange: (theme: ThemeId) => void;
}

const THEMES: { id: ThemeId; label: string }[] = [
  { id: "giz", label: "Giz" },
  { id: "estudio", label: "Estúdio" },
  { id: "readme", label: "Readme" },
];

const panelStyle: CSSProperties = {
  position: "absolute",
  top: "calc(100% + 8px)",
  left: 0,
  width: 300,
  maxHeight: "70vh",
  overflowY: "auto",
  padding: 14,
  borderRadius: 10,
  border: "1px solid var(--chalk-soft)",
  background: "rgb(var(--panel-rgb) / 0.96)",
  color: "var(--text)",
  boxShadow: "0 12px 32px rgb(0 0 0 / 0.55)",
  backdropFilter: "blur(8px)",
};

const buttonBase: CSSProperties = {
  fontFamily: "var(--font-hand)",
  color: "var(--text)",
  background: "transparent",
  border: "1px solid var(--chalk-faint)",
  borderRadius: 8,
  padding: "6px 10px",
  cursor: "pointer",
  textAlign: "left",
};

export function AulasMenu({
  lessons,
  activeSlug,
  onSelectLesson,
  theme,
  onThemeChange,
}: AulasMenuProps) {
  const [open, setOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);

  const activeLesson = lessons.find((l) => l.slug === activeSlug);

  useEffect(() => {
    if (!open) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onPointer = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onPointer);
    };
  }, [open]);

  return (
    <nav
      ref={navRef}
      className="aulas-menu"
      style={{ position: "fixed", top: 16, left: 16, zIndex: 50, userSelect: "none" }}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="true"
        style={{
          ...buttonBase,
          display: "flex",
          alignItems: "center",
          gap: 8,
          background: "rgb(var(--panel-rgb) / 0.8)",
          border: "1px solid var(--chalk-soft)",
          fontSize: 18,
        }}
      >
        <span aria-hidden="true">☰</span>
        <span>Aulas</span>
        {activeLesson && (
          <span
            style={{
              fontSize: 14,
              color: "var(--text-dim)",
              maxWidth: 200,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            · {activeLesson.title}
          </span>
        )}
      </button>

      {open && (
        <div style={panelStyle} role="dialog" aria-label="Menu de aulas">
          <p
            style={{
              fontSize: 13,
              letterSpacing: 1,
              textTransform: "uppercase",
              color: "var(--text-dim)",
              marginBottom: 8,
            }}
          >
            Aulas
          </p>
          <ul style={{ listStyle: "none", display: "grid", gap: 6 }}>
            {lessons.map((lesson) => {
              const isActive = lesson.slug === activeSlug;
              return (
                <li key={lesson.slug}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectLesson(lesson.slug);
                      setOpen(false);
                    }}
                    aria-current={isActive ? "page" : undefined}
                    style={{
                      ...buttonBase,
                      width: "100%",
                      display: "block",
                      borderColor: isActive
                        ? "var(--chalk)"
                        : "var(--chalk-faint)",
                      background: isActive
                        ? "var(--chalk-faint)"
                        : "transparent",
                      fontWeight: isActive ? 700 : 400,
                    }}
                  >
                    <span style={{ display: "block", fontSize: 16 }}>
                      {lesson.title}
                    </span>
                    {lesson.description && (
                      <span
                        style={{
                          display: "block",
                          fontSize: 13,
                          color: "var(--text-dim)",
                        }}
                      >
                        {lesson.description}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>

          <p
            style={{
              fontSize: 13,
              letterSpacing: 1,
              textTransform: "uppercase",
              color: "var(--text-dim)",
              margin: "14px 0 8px",
            }}
          >
            Tema da lousa
          </p>
          <div style={{ display: "flex", gap: 6 }} role="group" aria-label="Tema da lousa">
            {THEMES.map((t) => {
              const isActive = t.id === theme;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onThemeChange(t.id)}
                  aria-pressed={isActive}
                  style={{
                    ...buttonBase,
                    flex: 1,
                    textAlign: "center",
                    borderColor: isActive ? "var(--chalk)" : "var(--chalk-faint)",
                    background: isActive ? "var(--chalk-faint)" : "transparent",
                    fontWeight: isActive ? 700 : 400,
                  }}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </nav>
  );
}
