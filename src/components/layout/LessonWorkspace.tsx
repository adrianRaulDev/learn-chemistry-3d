"use client";

import { useEffect } from "react";
import { LessonData } from "@/types/lesson";
import { useLabStore } from "@/store/useLabStore";
import { TopNav } from "./TopNav";
import { LessonSidebar } from "./LessonSidebar";
import { LabMonitor } from "./LabMonitor";
import { ControlPanel } from "../controls/ControlPanel";
import { Stage3D } from "../scene/Stage3D";

interface LessonWorkspaceProps {
  lesson: LessonData;
  allLessons: LessonData[];
}

export function LessonWorkspace({ lesson, allLessons }: LessonWorkspaceProps) {
  const initLesson = useLabStore((s) => s.initLesson);

  useEffect(() => {
    initLesson(lesson);
  }, [lesson, initLesson]);

  return (
    <div className="flex min-h-screen flex-col bg-slate-950">
      <TopNav currentLesson={lesson} allLessons={allLessons} />

      <main className="grid flex-1 grid-cols-1 gap-4 p-4 lg:grid-cols-12">
        <div className="h-[55vh] lg:col-span-8 lg:h-[calc(100vh-5.5rem)]">
          <Stage3D
            sceneType={lesson.scene.type}
            cameraPosition={lesson.scene.cameraPosition}
          />
        </div>

        <aside className="flex flex-col gap-4 overflow-y-auto lg:col-span-4 lg:max-h-[calc(100vh-5.5rem)]">
          <LessonSidebar lesson={lesson} />
          <ControlPanel />
          <LabMonitor />
        </aside>
      </main>
    </div>
  );
}
