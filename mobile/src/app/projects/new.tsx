import { router } from "expo-router";
import { ProjectForm } from "@/components/project-form";
import { api, type Project } from "@/lib/api";

export default function NewProject() {
  return (
    <ProjectForm
      submitLabel="Create project"
      onSubmit={async (v) => {
        const p = await api<Project>("/api/studio/projects", { method: "POST", json: v });
        router.replace(`/projects/${p.id}`);
      }}
    />
  );
}
