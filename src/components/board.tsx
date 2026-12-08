"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Background,
  BackgroundVariant,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
  type Edge,
  type Node,
} from "@xyflow/react";
import type {
  DrawItem,
  DrawTool,
  Lesson,
  LessonEdgeData,
  LessonNodeData,
  ThemeId,
} from "@/types/lesson";
import { DEFAULT_LESSON, LESSONS, getLessonBySlug } from "@/lessons";
import { edgeTypes, nodeTypes } from "@/components/rough";
import { DrawLayer, DrawToolbar } from "@/components/draw";
import { AulasMenu, NoiseBg, StepControls } from "@/components/chrome";

function getInitialTheme(): ThemeId {
  if (typeof document === "undefined") return "giz";
  const attr = document.documentElement.dataset.tema;
  if (attr === "estudio" || attr === "readme" || attr === "giz") {
    return attr;
  }
  return "giz";
}

interface BoardCanvasProps {
  lesson: Lesson;
  stepIndex: number;
  isInteractive: boolean;
  fitAllSignal: number;
}

function BoardCanvas({
  lesson,
  stepIndex,
  isInteractive,
  fitAllSignal,
}: BoardCanvasProps) {
  const { fitView } = useReactFlow();

  const currentStepObj = lesson.steps[stepIndex] ?? lesson.steps[0];
  const activeStepNumber = currentStepObj?.step ?? 1;

  const visibleNodes = useMemo<Node<LessonNodeData>[]>(
    () =>
      lesson.nodes
        .filter((n) => n.data.step <= activeStepNumber)
        .map((n) => ({
          ...n,
          draggable: false,
          selectable: false,
        })),
    [lesson.nodes, activeStepNumber]
  );

  const visibleEdges = useMemo<Edge<LessonEdgeData>[]>(
    () =>
      lesson.edges
        .filter((e) => e.data.step <= activeStepNumber)
        .map((e) => ({ ...e })),
    [lesson.edges, activeStepNumber]
  );

  useEffect(() => {
    const focusIds = currentStepObj?.focusNodeIds;
    const timer = window.setTimeout(() => {
      if (focusIds && focusIds.length > 0) {
        fitView({
          nodes: focusIds.map((id) => ({ id })),
          duration: 600,
          padding: 0.32,
          maxZoom: 1.15,
        });
      } else {
        fitView({ duration: 600, padding: 0.22, maxZoom: 1.1 });
      }
    }, 60);
    return () => window.clearTimeout(timer);
  }, [lesson.slug, stepIndex, currentStepObj, fitView]);

  useEffect(() => {
    if (fitAllSignal === 0) return;
    const timer = window.setTimeout(() => {
      fitView({ duration: 650, padding: 0.28, maxZoom: 1.0 });
    }, 80);
    return () => window.clearTimeout(timer);
  }, [fitAllSignal, fitView]);

  return (
    <ReactFlow
      key={lesson.slug}
      nodes={visibleNodes}
      edges={visibleEdges}
      nodeTypes={nodeTypes}
      edgeTypes={edgeTypes}
      fitView
      fitViewOptions={{ padding: 0.28, maxZoom: 1.05 }}
      minZoom={0.25}
      maxZoom={2.2}
      panOnDrag={isInteractive}
      zoomOnScroll={isInteractive}
      zoomOnPinch={isInteractive}
      nodesDraggable={false}
      disableKeyboardA11y
      proOptions={{ hideAttribution: true }}
    >
      <Background
        variant={BackgroundVariant.Dots}
        gap={24}
        size={1.5}
        color="var(--dot)"
      />
    </ReactFlow>
  );
}

export function Board() {
  const [activeSlug, setActiveSlug] = useState<string>(DEFAULT_LESSON.slug);
  const [stepIndex, setStepIndex] = useState<number>(0);
  const [fitAllSignal, setFitAllSignal] = useState<number>(0);
  const [theme, setTheme] = useState<ThemeId>("giz");
  const [tool, setTool] = useState<DrawTool>("navigate");
  const [color, setColor] = useState<string>("var(--chalk)");
  const [drawItems, setDrawItems] = useState<DrawItem[]>([]);

  useEffect(() => {
    setTheme(getInitialTheme());
  }, []);

  const lesson = useMemo(
    () => getLessonBySlug(activeSlug) ?? DEFAULT_LESSON,
    [activeSlug]
  );

  const handleSelectLesson = useCallback((slug: string) => {
    setActiveSlug(slug);
    setStepIndex(0);
    setDrawItems([]);
  }, []);

  const handleThemeChange = useCallback((nextTheme: ThemeId) => {
    setTheme(nextTheme);
    if (nextTheme === "giz") {
      delete document.documentElement.dataset.tema;
    } else {
      document.documentElement.dataset.tema = nextTheme;
    }
    try {
      localStorage.setItem("lousa-tema", nextTheme);
    } catch {
      // ignore storage errors
    }
  }, []);

  const handleToolChange = useCallback((nextTool: DrawTool) => {
    setTool(nextTool);
  }, []);

  const handleAddItem = useCallback((item: DrawItem) => {
    setDrawItems((prev) => [...prev, item]);
  }, []);

  const handleRemoveItem = useCallback((id: string) => {
    setDrawItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const handleUndo = useCallback(() => {
    setDrawItems((prev) => prev.slice(0, -1));
  }, []);

  const handleClear = useCallback(() => {
    setDrawItems([]);
  }, []);

  const handleStepChange = useCallback(
    (nextIndex: number) => {
      const clamped = Math.max(0, Math.min(lesson.steps.length - 1, nextIndex));
      setStepIndex(clamped);
    },
    [lesson.steps.length]
  );

  const handleFitAll = useCallback(() => {
    setStepIndex(lesson.steps.length - 1);
    setFitAllSignal((n) => n + 1);
  }, [lesson.steps.length]);

  return (
    <main className="board">
      <ReactFlowProvider>
        <BoardCanvas
          lesson={lesson}
          stepIndex={stepIndex}
          isInteractive={tool === "navigate"}
          fitAllSignal={fitAllSignal}
        />
      </ReactFlowProvider>

      <DrawLayer
        tool={tool}
        color={color}
        items={drawItems}
        onAddItem={handleAddItem}
        onRemoveItem={handleRemoveItem}
      />

      <AulasMenu
        lessons={LESSONS}
        activeSlug={lesson.slug}
        onSelectLesson={handleSelectLesson}
        theme={theme}
        onThemeChange={handleThemeChange}
      />

      <DrawToolbar
        tool={tool}
        onToolChange={handleToolChange}
        color={color}
        onColorChange={setColor}
        canUndo={drawItems.length > 0}
        onUndo={handleUndo}
        onClear={handleClear}
        itemCount={drawItems.length}
      />

      <StepControls
        steps={lesson.steps}
        currentStep={stepIndex}
        onStepChange={handleStepChange}
        onFitAll={handleFitAll}
        lessonTitle={lesson.title}
      />

      <NoiseBg />
    </main>
  );
}
