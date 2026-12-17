import { LessonData } from "@/types/lesson";
import lesson01 from "@/data/lessons/pt/01-conheca-o-atomo.json";
import lesson02 from "@/data/lessons/pt/02-faca-uma-ligacao.json";
import lesson03 from "@/data/lessons/pt/03-troque-eletrons.json";
import lesson04 from "@/data/lessons/pt/04-modele-a-geometria.json";
import lesson05 from "@/data/lessons/pt/05-misture-cores-ph.json";
import lesson06 from "@/data/lessons/pt/06-dissolva-na-agua.json";
import lesson07 from "@/data/lessons/pt/07-equilibre-a-balanca.json";
import lesson08 from "@/data/lessons/pt/08-meca-a-concentracao.json";
import lesson09 from "@/data/lessons/pt/09-aperte-o-gas.json";
import lesson10 from "@/data/lessons/pt/10-sinta-o-calor.json";
import lesson11 from "@/data/lessons/pt/11-acelere-a-reacao.json";
import lesson12 from "@/data/lessons/pt/12-ache-o-equilibrio.json";
import lesson13 from "@/data/lessons/pt/13-gere-eletricidade.json";
import lesson14 from "@/data/lessons/pt/14-construa-cadeias.json";
import lesson15 from "@/data/lessons/pt/15-titule-com-precisao.json";
import lesson16 from "@/data/lessons/pt/16-estacao-de-tratamento.json";

const LESSONS: LessonData[] = [
  lesson01 as unknown as LessonData,
  lesson02 as unknown as LessonData,
  lesson03 as unknown as LessonData,
  lesson04 as unknown as LessonData,
  lesson05 as unknown as LessonData,
  lesson06 as unknown as LessonData,
  lesson07 as unknown as LessonData,
  lesson08 as unknown as LessonData,
  lesson09 as unknown as LessonData,
  lesson10 as unknown as LessonData,
  lesson11 as unknown as LessonData,
  lesson12 as unknown as LessonData,
  lesson13 as unknown as LessonData,
  lesson14 as unknown as LessonData,
  lesson15 as unknown as LessonData,
  lesson16 as unknown as LessonData,
];

export interface CurriculumEntry {
  id: number;
  module: string;
  title: string;
  slug: string;
}

export const FULL_CURRICULUM: CurriculumEntry[] = LESSONS.map((l) => ({
  id: l.id,
  module: l.module,
  title: l.title,
  slug: l.slug,
}));

export function getAllLessons(): LessonData[] {
  return LESSONS;
}

export function getLessonBySlug(slug: string): LessonData | undefined {
  return LESSONS.find((l) => l.slug === slug);
}
