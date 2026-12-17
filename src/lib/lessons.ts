import { LessonData } from "@/types/lesson";
import lesson01 from "@/data/lessons/pt/01-conheca-o-atomo.json";
import lesson05 from "@/data/lessons/pt/05-misture-cores-ph.json";
import lesson09 from "@/data/lessons/pt/09-aperte-o-gas.json";

const LESSONS: LessonData[] = [
  lesson01 as unknown as LessonData,
  lesson05 as unknown as LessonData,
  lesson09 as unknown as LessonData,
];

export function getAllLessons(): LessonData[] {
  return LESSONS;
}

export function getLessonBySlug(slug: string): LessonData | undefined {
  return LESSONS.find((l) => l.slug === slug);
}
