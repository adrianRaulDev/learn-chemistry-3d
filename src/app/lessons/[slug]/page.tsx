import { notFound } from "next/navigation";
import { getAllLessons, getLessonBySlug } from "@/lib/lessons";
import { LessonWorkspace } from "@/components/layout/LessonWorkspace";

interface LessonPageProps {
  params: { slug: string };
}

export function generateStaticParams() {
  return getAllLessons().map((lesson) => ({ slug: lesson.slug }));
}

export default function LessonPage({ params }: LessonPageProps) {
  const lesson = getLessonBySlug(params.slug);
  const allLessons = getAllLessons();

  if (!lesson) {
    notFound();
  }

  return <LessonWorkspace lesson={lesson} allLessons={allLessons} />;
}
