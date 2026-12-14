import { router, Stack, useLocalSearchParams } from "expo-router";
import { useHeaderHeight } from "expo-router/react-navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ActivityIndicator, Alert, Image as ImageRN, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { PanoViewer, type Door } from "@/components/pano-viewer";
import { api, fileUrl, type Project, type Scene } from "@/lib/api";
import { colors, fonts } from "@/lib/theme";
import { Button, Label, s, TextLink, Ticket } from "@/lib/ui";

export default function Room() {
  const { id, sceneId } = useLocalSearchParams<{ id: string; sceneId: string }>();
  const [project, setProject] = useState<Project | null>(null);
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  // "pick-spot": waiting for a tap on the doorway; a spot: waiting for which room it leads to.
  const [adding, setAdding] = useState<null | "pick-spot" | { yaw: number; pitch: number }>(null);
  const [saving, setSaving] = useState(false);
  const headerHeight = useHeaderHeight();

  const load = useCallback(
    () =>
      api<Project>(`/api/studio/projects/${id}`).then(
        (p) => {
          setProject(p);
          return p;
        },
        (e: Error) => {
          setError(e.message);
          return null;
        },
      ),
    [id],
  );

  useEffect(() => {
    load().then((p) => {
      const sc = p?.scenes.find((x) => x.id === sceneId);
      if (p && !sc) setError("This room was deleted.");
      if (sc) setName(sc.name);
    });
  }, [load, sceneId]);

  const scene = project?.scenes.find((x) => x.id === sceneId);
  const names = useMemo(() => Object.fromEntries(project?.scenes.map((x) => [x.id, x.name]) ?? []), [project]);
  const doors: Door[] = useMemo(
    () => scene?.hotspots.map((h) => ({ id: h.id, yaw: h.yaw, pitch: h.pitch, label: names[h.targetSceneId] ?? "Room" })) ?? [],
    [scene, names],
  );

  async function patch(data: Partial<Scene>) {
    try {
      await api(`/api/studio/scenes/${sceneId}`, { method: "PATCH", json: data });
      await load();
    } catch (e) {
      Alert.alert("Couldn't save", (e as Error).message);
    }
  }

  function rename() {
    const next = name.trim();
    if (!scene || next === scene.name) return;
    if (!next) return setName(scene.name);
    patch({ name: next });
  }

  async function addDoor(targetSceneId: string) {
    if (!adding || adding === "pick-spot") return;
    setSaving(true);
    try {
      await api(`/api/studio/scenes/${sceneId}/hotspots`, { method: "POST", json: { targetSceneId, ...adding } });
      await load();
      setAdding(null);
    } catch (e) {
      Alert.alert("Couldn't add the door", (e as Error).message);
    }
    setSaving(false);
  }

  function doorTapped(hotspotId: string) {
    const h = scene?.hotspots.find((x) => x.id === hotspotId);
    if (!h || adding) return;
    const target = names[h.targetSceneId] ?? "this room";
    Alert.alert(`Door to ${target}`, undefined, [
      { text: `Go to ${target}`, onPress: () => router.replace(`/projects/${id}/rooms/${h.targetSceneId}`) },
      {
        text: "Remove door",
        style: "destructive",
        onPress: () => api(`/api/studio/hotspots/${hotspotId}`, { method: "DELETE" }).then(load, (e: Error) => Alert.alert("Couldn't remove", e.message)),
      },
      { text: "Cancel", style: "cancel" },
    ]);
  }

  function confirmDelete() {
    Alert.alert("Delete this room?", "Its 360 photo and any doors leading to it are removed.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () =>
          api(`/api/studio/scenes/${sceneId}`, { method: "DELETE" }).then(
            () => router.back(),
            (e: Error) => Alert.alert("Couldn't delete", e.message),
          ),
      },
    ]);
  }

  if (!scene)
    return <View style={{ padding: 20 }}>{error ? <Text style={s.error}>{error}</Text> : <ActivityIndicator color={colors.indigo} />}</View>;

  const others = project!.scenes.filter((x) => x.id !== scene.id);

  return (
    // Lifts the name field above the keyboard; the 360 view just gets shorter.
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} keyboardVerticalOffset={headerHeight} style={{ flex: 1, backgroundColor: colors.ink }}>
      <Stack.Screen options={{ title: scene.name.toUpperCase() }} />
      <View style={{ flex: 1 }}>
        <PanoViewer
          // While picking where it leads, the tapped spot shows as a "New door" marker.
          config={{ mode: "room", src: scene.imageUrl, doors: adding && adding !== "pick-spot" ? [...doors, { id: "new", ...adding, label: "New door" }] : doors }}
          onTap={(yaw, pitch) => adding === "pick-spot" && setAdding({ yaw, pitch })}
          onDoor={doorTapped}
        />
        {adding === "pick-spot" && (
          <View pointerEvents="none" style={{ position: "absolute", top: 14, left: 14, right: 14, alignItems: "center" }}>
            <Ticket bg={colors.peri} tilt={-2}>
              Turn to the doorway, then tap it
            </Ticket>
          </View>
        )}
      </View>

      <SafeAreaView edges={["bottom"]} style={{ backgroundColor: colors.cream, paddingHorizontal: 20, paddingTop: 14, gap: 10 }}>
        {adding && adding !== "pick-spot" ? (
          <>
            <Label>[ This door leads to… ]</Label>
            {others.length === 0 ? (
              <Text style={s.muted}>Add another room first, then come back to link it.</Text>
            ) : (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                {others.map((o) => (
                  <Pressable
                    key={o.id}
                    accessibilityRole="button"
                    accessibilityLabel={`Leads to ${o.name}`}
                    disabled={saving}
                    onPress={() => addDoor(o.id)}
                    style={({ pressed }) => [{ width: 120, backgroundColor: colors.ink, padding: 4, gap: 4 }, (pressed || saving) && { opacity: 0.6 }]}
                  >
                    <Image360 uri={fileUrl(o.imageUrl)} />
                    <Text numberOfLines={1} style={{ fontFamily: fonts.caps, fontSize: 18, color: colors.cream, textTransform: "uppercase", paddingHorizontal: 2 }}>
                      {o.name}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>
            )}
            <TextLink label="Cancel" onPress={() => setAdding(null)} />
          </>
        ) : adding === "pick-spot" ? (
          <Button label="Cancel" variant="outline" onPress={() => setAdding(null)} />
        ) : (
          <>
            <Label color={colors.muted}>[ Room name ]</Label>
            <TextInput
              value={name}
              onChangeText={setName}
              onEndEditing={rename}
              returnKeyType="done"
              maxLength={80}
              accessibilityLabel="Room name"
              style={[s.input, { fontFamily: fonts.caps, fontSize: 24, textTransform: "uppercase", paddingVertical: 10 }]}
            />
            <Button label={doors.length ? `Add door · ${doors.length} so far` : "Add door"} onPress={() => setAdding("pick-spot")} />
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingBottom: 6 }}>
              {scene.isStart ? <Ticket tilt={-2}>Tour starts here</Ticket> : <TextLink label="Start the tour here" onPress={() => patch({ isStart: true })} />}
              <TextLink label="Delete room" color={colors.error} onPress={confirmDelete} />
            </View>
          </>
        )}
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

function Image360({ uri }: { uri: string }) {
  return <ImageRN source={{ uri }} style={{ width: "100%", aspectRatio: 2, backgroundColor: colors.indigo }} resizeMode="cover" />;
}
