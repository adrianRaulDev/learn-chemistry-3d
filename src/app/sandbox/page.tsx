import { getAllLessons } from "@/lib/lessons";
import { SandboxWorkspace } from "@/components/layout/SandboxWorkspace";

export default function SandboxPage() {
  const allLessons = getAllLessons();
  return <SandboxWorkspace allLessons={allLessons} />;
}
