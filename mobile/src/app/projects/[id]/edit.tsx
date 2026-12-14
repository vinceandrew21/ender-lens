import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Text, View } from "react-native";
import { ProjectForm } from "@/components/project-form";
import { api, type Project } from "@/lib/api";
import { colors } from "@/lib/theme";
import { s } from "@/lib/ui";

export default function EditProject() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [project, setProject] = useState<Project | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api<Project>(`/api/studio/projects/${id}`).then(setProject, (e: Error) => setError(e.message));
  }, [id]);

  if (!project)
    return <View style={{ padding: 20 }}>{error ? <Text style={s.error}>{error}</Text> : <ActivityIndicator color={colors.indigo} />}</View>;

  return (
    <ProjectForm
      initial={project}
      submitLabel="Save changes"
      onSubmit={async (v) => {
        await api(`/api/studio/projects/${id}`, { method: "PATCH", json: v });
        router.back();
      }}
    />
  );
}
