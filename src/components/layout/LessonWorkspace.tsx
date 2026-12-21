"use client";

import { useEffect } from "react";
import { LessonData } from "@/types/lesson";
import { useLabStore } from "@/store/useLabStore";
import { TopNav } from "./TopNav";
import { Footer } from "./Footer";
import { LessonSidebar } from "./LessonSidebar";
import { LabMonitor } from "./LabMonitor";
import { ControlPanel } from "../controls/ControlPanel";
import { Stage3D } from "../scene/Stage3D";

interface LessonWorkspaceProps {
  lesson: LessonData;
  allLessons: LessonData[];
}

export function LessonWorkspace({ lesson }: LessonWorkspaceProps) {
  const initLesson = useLabStore((s) => s.initLesson);

  useEffect(() => {
    initLesson(lesson);
  }, [lesson, initLesson]);

  return (
    <div className="bg-grid-pattern flex min-h-screen flex-col bg-[#f4f7fb] transition-colors dark:bg-[#050811]">
      <TopNav currentLesson={lesson} />

      <main className="grid flex-1 grid-cols-1 gap-4 p-4 lg:grid-cols-12">
        <div className="h-[56vh] lg:col-span-8 lg:h-[calc(100vh-8.5rem)]">
          <Stage3D
            sceneType={lesson.scene.type}
            cameraPosition={lesson.scene.cameraPosition}
          />
        </div>

        <aside className="flex flex-col gap-4 overflow-y-auto pr-0.5 lg:col-span-4 lg:max-h-[calc(100vh-8.5rem)]">
          <LessonSidebar lesson={lesson} />
          <ControlPanel />
          <LabMonitor />
        </aside>
      </main>

      <Footer />
    </div>
  );
}
