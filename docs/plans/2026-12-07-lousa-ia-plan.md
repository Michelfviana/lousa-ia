# Implementation Plan: Lousa IA (Option 1)

## Shared Contracts (Committed in Base)
- `src/types/lesson.ts`: `Lesson`, `LessonNode`, `LessonEdge`, `LessonStep`, `DrawTool`, `DrawItem`, `ThemeId`, `NodeCategory`, `NodeVariant`.
- `src/app/globals.css`: Theme variables (`giz`, `estudio`, `readme`), `.board`, `.noise-bg`, `.rough-node-animated`, `.rough-edge-animated`, `.rough-edge-arrow-animated`.

## Parallel Worker Units (`/alethe` `parallel-worktrees`)
1. **Worker `rough`**: `src/components/rough/rough-node.tsx`, `src/components/rough/rough-edge.tsx`, `src/components/rough/index.ts`.
2. **Worker `draw`**: `src/components/draw/draw-layer.tsx`, `src/components/draw/draw-toolbar.tsx`, `src/components/draw/index.ts`.
3. **Worker `lessons`**: `src/lessons/mapa-das-ias.ts`, `src/lessons/index.ts`.
4. **Worker `chrome`**: `src/components/chrome/aulas-menu.tsx`, `src/components/chrome/step-controls.tsx`, `src/components/chrome/noise-bg.tsx`, `src/components/chrome/index.ts`.

## Integration & Verification (Lead)
- Integrate patches from `.alethe/worktrees/`, clean worktrees.
- Build `src/components/board.tsx` and wire `src/app/page.tsx`.
- Run `orchestration-gate`, verify live in Orca embedded browser, run `/alethe` `review-gate`.
