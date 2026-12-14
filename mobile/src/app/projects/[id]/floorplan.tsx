import { useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Alert, Pressable, ScrollView, Text, View } from "react-native";
import { FloorPlan } from "@/components/floor-plan";
import { api, upload, type Project } from "@/lib/api";
import { pickImages, takePhoto, type Picked } from "@/lib/pick";
import { colors, fonts } from "@/lib/theme";
import { Button, Caps, Label, ProgressBar, s, TextLink } from "@/lib/ui";

/** Add the developer's plan (or a photo of a sketch), then tap where each room is. */
export default function FloorPlanScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [p, setP] = useState<Project | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [progress, setProgress] = useState<number | null>(null);

  const load = useCallback(
    () =>
      api<Project>(`/api/studio/projects/${id}`).then(
        (next) => {
          setP(next);
          return next;
        },
        (e: Error) => {
          setError(e.message);
          return null;
        },
      ),
    [id],
  );

  useEffect(() => {
    // Start with the first room that has no pin yet.
    load().then((next) => next && setSelected((next.scenes.find((x) => x.mapX == null) ?? next.scenes[0])?.id ?? null));
  }, [load]);

  async function addPlan(get: () => Promise<Picked[]>) {
    try {
      const [photo] = await get();
      if (!photo) return;
      setProgress(0);
      await upload(`/api/studio/projects/${id}/floorplan`, photo, {}, setProgress);
      await load();
    } catch (e) {
      Alert.alert("Couldn't add the plan", (e as Error).message);
    }
    setProgress(null);
  }

  async function place(x: number, y: number) {
    if (!selected || !p) return;
    const mapX = Math.min(Math.max(x, 0), 1);
    const mapY = Math.min(Math.max(y, 0), 1);
    // Move the pin straight away; the save happens in the background.
    setP({ ...p, scenes: p.scenes.map((sc) => (sc.id === selected ? { ...sc, mapX, mapY } : sc)) });
    const nextUnplaced = p.scenes.find((sc) => sc.id !== selected && sc.mapX == null);
    if (nextUnplaced) setSelected(nextUnplaced.id);
    try {
      await api(`/api/studio/scenes/${selected}`, { method: "PATCH", json: { mapX, mapY } });
    } catch (e) {
      Alert.alert("Couldn't save the pin", (e as Error).message);
      load();
    }
  }

  async function removePin(sceneId: string) {
    await api(`/api/studio/scenes/${sceneId}`, { method: "PATCH", json: { mapX: null, mapY: null } }).then(load, (e: Error) => Alert.alert("Couldn't remove the pin", e.message));
    setSelected(sceneId);
  }

  if (!p) return <View style={{ padding: 20 }}>{error ? <Text style={s.error}>{error}</Text> : <ActivityIndicator color={colors.indigo} />}</View>;

  const placed = p.scenes.filter((x) => x.mapX != null).length;
  const sel = p.scenes.find((x) => x.id === selected);

  const addButtons = (
    <View style={{ gap: 10 }}>
      <Button label="Take a photo of the plan" onPress={() => addPlan(takePhoto)} />
      <Button label="Choose from Photos" variant="outline" onPress={() => addPlan(() => pickImages(false))} />
    </View>
  );

  return (
    <ScrollView contentContainerStyle={{ padding: 20, gap: 16, paddingBottom: 48 }}>
      {!p.floorplanUrl ? (
        <>
          <Caps size={44}>
            Add the <Caps.Accent>floor plan</Caps.Accent>
          </Caps>
          <Text style={s.body}>Use the developer&apos;s layout from the brochure, or a clear photo of a sketch. Any shape works.</Text>
          {progress !== null ? <ProgressBar fraction={progress} /> : addButtons}
        </>
      ) : (
        <>
          <View style={{ flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between" }}>
            <Caps size={40}>Pin the rooms</Caps>
            <Label style={{ marginBottom: 4 }}>
              ({placed}/{p.scenes.length}) Placed
            </Label>
          </View>
          {p.scenes.length === 0 ? (
            <Text style={s.muted}>Add rooms first, then come back to pin them on the plan.</Text>
          ) : (
            <>
              <Label color={colors.muted}>[ Pick a room, then tap where it is ]</Label>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
                {p.scenes.map((sc) => {
                  const on = sc.id === selected;
                  return (
                    <Pressable
                      key={sc.id}
                      accessibilityRole="button"
                      accessibilityState={{ selected: on }}
                      onPress={() => setSelected(sc.id)}
                      style={{ borderWidth: 2, borderColor: on ? colors.ink : "rgba(17,17,16,0.25)", backgroundColor: on ? colors.peri : "transparent", paddingHorizontal: 12, paddingVertical: 8 }}
                    >
                      <Text style={{ fontFamily: fonts.caps, fontSize: 17, textTransform: "uppercase", color: colors.ink }}>
                        {sc.mapX != null ? "● " : "○ "}
                        {sc.name}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </>
          )}
          <View style={[s.shadow, { backgroundColor: "#fff", padding: 6 }]}>
            <FloorPlan url={p.floorplanUrl} scenes={p.scenes} current={selected} onPick={setSelected} onPlace={p.scenes.length ? place : undefined} />
          </View>
          {sel && (
            <Text style={s.muted}>
              {sel.mapX != null ? `Tap the plan to move ${sel.name}'s pin.` : `Tap the plan where ${sel.name} is.`}
            </Text>
          )}
          {sel?.mapX != null && <TextLink label={`Remove ${sel.name}'s pin`} color={colors.error} onPress={() => removePin(sel.id)} />}
          <Label style={{ marginTop: 16 }}>[ Replace the plan ]</Label>
          {progress !== null ? <ProgressBar fraction={progress} /> : addButtons}
        </>
      )}
    </ScrollView>
  );
}
