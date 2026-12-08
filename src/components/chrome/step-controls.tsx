"use client";

import { useEffect } from "react";
import type { CSSProperties } from "react";
import type { LessonStep } from "@/types/lesson";

export interface StepControlsProps {
  steps: LessonStep[];
  /** 0-based index into `steps`. */
  currentStep: number;
  /** Receives a 0-based index into `steps`. */
  onStepChange: (step: number) => void;
  onFitAll: () => void;
  lessonTitle: string;
}

const dockStyle: CSSProperties = {
  position: "fixed",
  bottom: 20,
  left: "50%",
  transform: "translateX(-50%)",
  zIndex: 30,
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  gap: 8,
  minWidth: 320,
  maxWidth: "min(720px, calc(100vw - 32px))",
  padding: "10px 14px",
  borderRadius: 12,
  border: "1px solid var(--chalk-soft)",
  background: "rgb(var(--panel-rgb) / 0.85)",
  color: "var(--text)",
  boxShadow: "0 10px 30px rgb(0 0 0 / 0.45)",
  backdropFilter: "blur(4px)",
  fontFamily: "var(--font-hand)",
};

const buttonStyle: CSSProperties = {
  fontFamily: "var(--font-hand)",
  color: "var(--text)",
  background: "transparent",
  border: "1px solid var(--chalk-faint)",
  borderRadius: 8,
  padding: "4px 12px",
  cursor: "pointer",
  fontSize: 16,
};

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  const tag = target.tagName;
  return tag === "INPUT" || tag === "TEXTAREA";
}

export function StepControls({
  steps,
  currentStep,
  onStepChange,
  onFitAll,
  lessonTitle,
}: StepControlsProps) {
  const total = steps.length;
  const lastIndex = Math.max(0, total - 1);
  const current = steps[currentStep];

  useEffect(() => {
    if (total === 0) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (isTypingTarget(e.target)) return;

      const last = total - 1;
      switch (e.key) {
        case "ArrowRight":
        case " ":
          e.preventDefault();
          onStepChange(Math.min(currentStep + 1, last));
          break;
        case "ArrowLeft":
          e.preventDefault();
          onStepChange(Math.max(currentStep - 1, 0));
          break;
        case "Home":
          e.preventDefault();
          onStepChange(0);
          break;
        case "End":
          e.preventDefault();
          onStepChange(last);
          break;
      }
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [currentStep, total, onStepChange]);

  if (total === 0) return null;

  return (
    <div className="step-controls" style={dockStyle} aria-label={`Passos de ${lessonTitle}`}>
      {current && (
        <div style={{ textAlign: "center", minHeight: 20 }}>
          <div style={{ fontSize: 18, color: "var(--chalk)" }}>
            {currentStep + 1}. {current.label}
          </div>
          {current.note && (
            <div style={{ fontSize: 14, color: "var(--text-dim)" }}>{current.note}</div>
          )}
        </div>
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <button
          type="button"
          onClick={() => onStepChange(Math.max(currentStep - 1, 0))}
          disabled={currentStep <= 0}
          style={{ ...buttonStyle, opacity: currentStep <= 0 ? 0.4 : 1 }}
          aria-label="Passo anterior"
        >
          ←
        </button>

        <div style={{ display: "flex", gap: 6 }} role="group" aria-label="Passos">
          {steps.map((s, i) => {
            const isActive = i === currentStep;
            return (
              <button
                key={`${s.step}-${i}`}
                type="button"
                onClick={() => onStepChange(i)}
                aria-label={`Ir para o passo ${i + 1}`}
                aria-current={isActive ? "step" : undefined}
                style={{
                  minWidth: 28,
                  height: 28,
                  padding: "0 6px",
                  borderRadius: 999,
                  cursor: "pointer",
                  fontFamily: "var(--font-tech)",
                  fontSize: 12,
                  color: isActive ? "var(--board)" : "var(--text)",
                  background: isActive ? "var(--chalk)" : "transparent",
                  border: `1px solid ${isActive ? "var(--chalk)" : "var(--chalk-faint)"}`,
                }}
              >
                {i + 1}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => onStepChange(Math.min(currentStep + 1, lastIndex))}
          disabled={currentStep >= lastIndex}
          style={{ ...buttonStyle, opacity: currentStep >= lastIndex ? 0.4 : 1 }}
          aria-label="Próximo passo"
        >
          →
        </button>

        <button
          type="button"
          onClick={() => {
            onStepChange(lastIndex);
            onFitAll();
          }}
          style={buttonStyle}
        >
          Ver tudo
        </button>
      </div>
    </div>
  );
}
