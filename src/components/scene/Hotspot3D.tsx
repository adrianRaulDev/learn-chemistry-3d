"use client";

import { Html } from "@react-three/drei";
import { Hotspot } from "@/types/lesson";
import { useLabStore } from "@/store/useLabStore";

interface Hotspot3DProps {
  hotspot: Hotspot;
}

export function Hotspot3D({ hotspot }: Hotspot3DProps) {
  const isActive = useLabStore((s) => s.activeHotspotId === hotspot.id);
  const setActiveHotspot = useLabStore((s) => s.setActiveHotspot);

  const toggle = () => {
    setActiveHotspot(isActive ? null : hotspot.id);
  };

  return (
    <Html
      position={hotspot.position}
      center
      distanceFactor={10}
      zIndexRange={[20, 0]}
    >
      <div className="relative select-none">
        <button
          type="button"
          onClick={toggle}
          aria-label={hotspot.label}
          className={`group flex h-6 w-6 items-center justify-center rounded-full border-2 shadow-md transition-transform hover:scale-110 ${
            isActive
              ? "border-sky-400 bg-sky-500 text-white shadow-sky-500/40"
              : "border-sky-600/80 bg-white/95 text-sky-600 hover:border-sky-500 dark:border-white/90 dark:bg-slate-900/80 dark:text-white dark:hover:border-sky-400"
          }`}
        >
          <span className="h-2 w-2 rounded-full bg-current" />
        </button>

        {isActive && (
          <div className="absolute left-8 top-1/2 z-30 w-60 -translate-y-1/2 rounded-xl border border-slate-200 bg-white/95 p-3 text-left text-slate-800 shadow-2xl backdrop-blur-md dark:border-slate-700/80 dark:bg-slate-900/95 dark:text-slate-100">
            <div className="mb-1 flex items-start justify-between gap-2">
              <h4 className="text-xs font-semibold tracking-wide text-sky-700 dark:text-sky-400">
                {hotspot.label}
              </h4>
              <button
                type="button"
                onClick={() => setActiveHotspot(null)}
                className="text-xs text-slate-400 hover:text-slate-900 dark:hover:text-white"
                aria-label="Fechar"
              >
                ✕
              </button>
            </div>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {hotspot.description}
            </p>
          </div>
        )}
      </div>
    </Html>
  );
}
