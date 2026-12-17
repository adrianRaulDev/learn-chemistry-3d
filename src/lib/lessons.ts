import { LessonData } from "@/types/lesson";
import lesson01 from "@/data/lessons/pt/01-conheca-o-atomo.json";
import lesson02 from "@/data/lessons/pt/02-faca-uma-ligacao.json";
import lesson03 from "@/data/lessons/pt/03-troque-eletrons.json";
import lesson04 from "@/data/lessons/pt/04-modele-a-geometria.json";
import lesson05 from "@/data/lessons/pt/05-misture-cores-ph.json";
import lesson09 from "@/data/lessons/pt/09-aperte-o-gas.json";
import lesson13 from "@/data/lessons/pt/13-gere-eletricidade.json";
import lesson15 from "@/data/lessons/pt/15-titule-com-precisao.json";

const LESSONS: LessonData[] = [
  lesson01 as unknown as LessonData,
  lesson02 as unknown as LessonData,
  lesson03 as unknown as LessonData,
  lesson04 as unknown as LessonData,
  lesson05 as unknown as LessonData,
  lesson09 as unknown as LessonData,
  lesson13 as unknown as LessonData,
  lesson15 as unknown as LessonData,
];

export interface CurriculumEntry {
  id: number;
  module: string;
  title: string;
  slug?: string;
}

export const FULL_CURRICULUM: CurriculumEntry[] = [
  { id: 1, module: "Fundamentos", title: "Conheça o Átomo", slug: "conheca-o-atomo" },
  { id: 2, module: "Fundamentos", title: "Faça uma Ligação", slug: "faca-uma-ligacao" },
  { id: 3, module: "Fundamentos", title: "Troque Elétrons", slug: "troque-eletrons" },
  { id: 4, module: "Fundamentos", title: "Modele a Geometria", slug: "modele-a-geometria" },
  { id: 5, module: "Soluções", title: "Misture Cores e pH", slug: "misture-cores-ph" },
  { id: 6, module: "Soluções", title: "Dissolva na Água" },
  { id: 7, module: "Soluções", title: "Equilibre a Balança" },
  { id: 8, module: "Soluções", title: "Meça a Concentração" },
  { id: 9, module: "Gases e Energia", title: "Aperte o Gás", slug: "aperte-o-gas" },
  { id: 10, module: "Gases e Energia", title: "Sinta o Calor" },
  { id: 11, module: "Gases e Energia", title: "Acelere a Reação" },
  { id: 12, module: "Gases e Energia", title: "Ache o Equilíbrio" },
  { id: 13, module: "Sistemas Complexos", title: "Gere Eletricidade", slug: "gere-eletricidade" },
  { id: 14, module: "Sistemas Complexos", title: "Construa Cadeias" },
  { id: 15, module: "Sistemas Complexos", title: "Titule com Precisão", slug: "titule-com-precisao" },
  { id: 16, module: "Sistemas Complexos", title: "Estação de Tratamento" },
];

export function getAllLessons(): LessonData[] {
  return LESSONS;
}

export function getLessonBySlug(slug: string): LessonData | undefined {
  return LESSONS.find((l) => l.slug === slug);
}
