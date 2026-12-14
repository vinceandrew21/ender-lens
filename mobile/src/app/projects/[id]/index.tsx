import { router, Stack, useFocusEffect, useLocalSearchParams } from "expo-router";
import { useCallback, useState } from "react";
import { ActivityIndicator, Alert, Image, Pressable, ScrollView, Text, View } from "react-native";
import { FloorPlan } from "@/components/floor-plan";
import { api, fileUrl, upload, type Project } from "@/lib/api";
import { pickImages } from "@/lib/pick";
import { colors } from "@/lib/theme";
import { Button, Caps, Label, ProgressBar, s, TextLink, Ticket } from "@/lib/ui";

export default function ProjectDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [project, setProject] = useState<Project | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [uploading, setUploading] = useState<{ done: number; total: number; fraction: number } | null>(null);

  const load = useCallback(() => {
    api<Project>(`/api/studio/projects/${id}`).then(setProject, (e: Error) => setError(e.message));
  }, [id]);
  // Reloads when coming back from adding or editing a room.
  useFocusEffect(load);

  async function addPhotos() {
    const picked = await pickImages(true);
    if (!picked.length) return;
    try {
      // One request per photo so each shows progress and a failure keeps the ones already sent.
      for (const [i, p] of picked.entries()) {
        setUploading({ done: i, total: picked.length, fraction: 0 });
        await upload(`/api/studio/projects/${id}/photos`, p, {}, (fraction) => setUploading({ done: i, total: picked.length, fraction }));
      }
    } catch (e) {
      Alert.alert("Couldn't upload", (e as Error).message);
    }
    setUploading(null);
    load();
  }

  function confirmDeletePhoto(photoId: string) {
    Alert.alert("Delete this photo?", undefined, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => api(`/api/studio/photos/${photoId}`, { method: "DELETE" }).then(load, (e: Error) => Alert.alert("Couldn't delete", e.message)),
      },
    ]);
  }

  function confirmDelete() {
    Alert.alert("Delete this project?", "Its rooms, photos and client link are removed for good.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          setDeleting(true);
          try {
            await api(`/api/studio/projects/${id}`, { method: "DELETE" });
            router.back();
          } catch (e) {
            setDeleting(false);
            Alert.alert("Couldn't delete", (e as Error).message);
          }
        },
      },
    ]);
  }

  if (!project)
    return <View style={{ padding: 20 }}>{error ? <Text style={s.error}>{error}</Text> : <ActivityIndicator color={colors.indigo} />}</View>;

  const facts = [project.propertyType, project.city].filter(Boolean).join(" · ");

  return (
    <ScrollView contentContainerStyle={{ padding: 20, gap: 18, paddingBottom: 48 }}>
      <Stack.Screen options={{ headerRight: () => <TextLink label="Edit" onPress={() => router.push(`/projects/${id}/edit`)} /> }} />

      <Ticket bg={project.published ? colors.peri : colors.lilac}>{project.published ? "● Live" : "Draft"}</Ticket>
      <Caps size={52}>{project.title}</Caps>
      {facts !== "" && <Label>{facts}</Label>}
      <Button label={project.published ? "Share tour" : "Publish"} variant={project.published ? "outline" : "primary"} onPress={() => router.push(`/projects/${id}/publish`)} />
      {project.description && <Text style={s.body}>{project.description}</Text>}

      {(project.clientName || project.address) && (
        <View style={[s.card, { padding: 16, gap: 8, transform: [{ rotate: "-0.6deg" }] }, s.shadow]}>
          <Label color={colors.muted}>[ Private · client only ]</Label>
          {project.clientName && <Text style={s.body}>{project.clientName}</Text>}
          {project.address && <Text style={s.muted}>{project.address}</Text>}
        </View>
      )}

      <View style={{ flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", marginTop: 18 }}>
        <Caps size={40}>Rooms</Caps>
        <Label style={{ marginBottom: 4 }}>({project.scenes.length}) 360 photos</Label>
      </View>
      {project.scenes.length === 0 && <Text style={s.muted}>Add a room for each space, each with its own 360 photo.</Text>}
      {project.scenes.map((sc, i) => (
        <Pressable
          key={sc.id}
          accessibilityRole="button"
          accessibilityLabel={`${sc.name}${sc.isStart ? ", tour starts here" : ""}`}
          onPress={() => router.push(`/projects/${id}/rooms/${sc.id}`)}
          style={({ pressed }) => [{ backgroundColor: colors.ink, padding: 8, paddingBottom: 10, gap: 8 }, pressed && { opacity: 0.8 }]}
        >
          <Image source={{ uri: fileUrl(sc.imageUrl) }} style={{ width: "100%", aspectRatio: 2.4, backgroundColor: colors.indigo }} resizeMode="cover" />
          {/* Film-strip caption, like the website's photo marquee. */}
          <View style={{ flexDirection: "row", justifyContent: "space-between", paddingHorizontal: 2 }}>
            <Label color="#c9a86a">▸ {String(i + 1).padStart(2, "0")}A</Label>
            <Label color="#c9a86a">
              {sc.name} · {sc.hotspots.length} {sc.hotspots.length === 1 ? "door" : "doors"}
            </Label>
          </View>
          {sc.isStart && (
            <Ticket bg={colors.peri} tilt={4} style={{ position: "absolute", top: -6, right: -4 }}>
              Start
            </Ticket>
          )}
        </Pressable>
      ))}
      <Button label="Start capture" onPress={() => router.push(`/projects/${id}/capture`)} />
      <Button label="Add one room" variant="outline" onPress={() => router.push(`/projects/${id}/add-room`)} />
      {project.scenes.length > 0 && <Button label="Preview tour" variant="outline" onPress={() => router.push(`/projects/${id}/tour`)} />}

      <View style={{ flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", marginTop: 18 }}>
        <Caps size={40}>Floor plan</Caps>
        <Label style={{ marginBottom: 4 }}>
          {project.floorplanUrl ? `(${project.scenes.filter((x) => x.mapX != null).length}/${project.scenes.length}) Pinned` : "Optional"}
        </Label>
      </View>
      {project.floorplanUrl ? (
        <Pressable accessibilityRole="button" accessibilityLabel="Edit floor plan" onPress={() => router.push(`/projects/${id}/floorplan`)} style={[s.shadow, { backgroundColor: "#fff", padding: 6 }]}>
          <View pointerEvents="none">
            <FloorPlan url={project.floorplanUrl} scenes={project.scenes} labels={false} />
          </View>
        </Pressable>
      ) : (
        <Text style={s.muted}>Add the layout and pin each room. Clients tap the pins to jump between rooms.</Text>
      )}
      <Button label={project.floorplanUrl ? "Edit floor plan" : "Add floor plan"} variant="outline" onPress={() => router.push(`/projects/${id}/floorplan`)} />

      <View style={{ flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", marginTop: 18 }}>
        <Caps size={40}>Photos</Caps>
        <Label style={{ marginBottom: 4 }}>({project.photos.length}) For the client page</Label>
      </View>
      {project.photos.length === 0 && <Text style={s.muted}>Regular photos, like the front of the house.</Text>}
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        {project.photos.map((ph) => (
          <Pressable key={ph.id} accessibilityRole="button" accessibilityLabel="Photo, tap to delete" onPress={() => confirmDeletePhoto(ph.id)} style={{ width: "31.5%", backgroundColor: colors.paper, padding: 4 }}>
            <Image source={{ uri: fileUrl(ph.url) }} style={{ width: "100%", aspectRatio: 1, backgroundColor: colors.line }} resizeMode="cover" />
          </Pressable>
        ))}
      </View>
      {uploading && (
        <View style={{ gap: 6 }}>
          <Label>
            Photo {uploading.done + 1} of {uploading.total}
          </Label>
          <ProgressBar fraction={(uploading.done + uploading.fraction) / uploading.total} />
        </View>
      )}
      <Button label="Add photos" variant="outline" onPress={addPhotos} busy={!!uploading} />

      <View style={[s.rule, { marginTop: 28, paddingTop: 20 }]}>
        <Button label="Delete project" variant="danger" onPress={confirmDelete} busy={deleting} />
      </View>
    </ScrollView>
  );
}
