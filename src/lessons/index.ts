import type { Lesson } from "@/types/lesson";
import { agentesIa } from "./agentes-ia";
import { mapaDasIas } from "./mapa-das-ias";

export const LESSONS: Lesson[] = [mapaDasIas, agentesIa];

export const DEFAULT_LESSON: Lesson = mapaDasIas;

export function getLessonBySlug(slug: string): Lesson | undefined {
  return LESSONS.find((lesson) => lesson.slug === slug);
}
