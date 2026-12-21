import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { LessonData, Locale, ThemeMode } from "@/types/lesson";

type ParamValue = number | string | boolean;
type SceneParams = Record<string, ParamValue>;

interface LabState {
  currentLesson: LessonData | null;
  params: SceneParams;
  activeHotspotId: string | null;
  isChallengeCompleted: boolean;
  completedLessons: number[];
  locale: Locale;
  theme: ThemeMode;

  initLesson: (lesson: LessonData) => void;
  setParam: (key: string, value: ParamValue) => void;
  resetParams: () => void;
  setActiveHotspot: (id: string | null) => void;
  resetProgress: () => void;
  setLocale: (locale: Locale) => void;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
}

function checkChallenge(
  currentParams: SceneParams,
  targetState?: SceneParams
): boolean {
  if (!targetState || Object.keys(targetState).length === 0) return false;

  return Object.entries(targetState).every(([key, targetVal]) => {
    const currentVal = currentParams[key];

    if (typeof targetVal === "number" && typeof currentVal === "number") {
      return Math.abs(currentVal - targetVal) < 0.01;
    }
    return currentVal === targetVal;
  });
}

export const useLabStore = create<LabState>()(
  persist(
    (set, get) => ({
      currentLesson: null,
      params: {},
      activeHotspotId: null,
      isChallengeCompleted: false,
      completedLessons: [],
      locale: "pt",
      theme: "dark",

      initLesson: (lesson) => {
        const initialParams = { ...lesson.scene.initialParams };
        const alreadyCompleted = get().completedLessons.includes(lesson.id);

        set({
          currentLesson: lesson,
          params: initialParams,
          activeHotspotId: null,
          isChallengeCompleted: alreadyCompleted,
        });
      },

      setParam: (key, value) => {
        const { currentLesson, params, completedLessons } = get();
        const nextParams = { ...params, [key]: value };

        const targetState = currentLesson?.tabs.challenge.targetState;
        const justSolved = checkChallenge(nextParams, targetState);

        let nextCompleted = completedLessons;
        if (justSolved && currentLesson && !completedLessons.includes(currentLesson.id)) {
          nextCompleted = [...completedLessons, currentLesson.id];
        }

        set({
          params: nextParams,
          isChallengeCompleted:
            justSolved || (currentLesson ? completedLessons.includes(currentLesson.id) : false),
          completedLessons: nextCompleted,
        });
      },

      resetParams: () => {
        const { currentLesson } = get();
        if (!currentLesson) return;

        set({
          params: { ...currentLesson.scene.initialParams },
          activeHotspotId: null,
        });
      },

      setActiveHotspot: (id) => set({ activeHotspotId: id }),

      resetProgress: () =>
        set({
          completedLessons: [],
          isChallengeCompleted: false,
        }),

      setLocale: (locale) => set({ locale }),

      setTheme: (theme) => set({ theme }),

      toggleTheme: () =>
        set((state) => ({
          theme: state.theme === "dark" ? "light" : "dark",
        })),
    }),
    {
      name: "learn-chemistry-progress-v1",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        completedLessons: state.completedLessons,
        locale: state.locale,
        theme: state.theme,
      }),
    }
  )
);
