import { useLocalSearchParams } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { FloorPlan } from "@/components/floor-plan";
import { PanoViewer, type ViewerHandle } from "@/components/pano-viewer";
import { api, type Project } from "@/lib/api";
import { colors, fonts } from "@/lib/theme";
import { Label, s } from "@/lib/ui";

/** The walk-through the client gets on the website: tap the arrows to move between rooms. */
export default function Tour() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [project, setProject] = useState<Project | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [current, setCurrent] = useState<string | null>(null);
  const viewer = useRef<ViewerHandle>(null);
  const [playing, setPlaying] = useState(false);
  const [showPlan, setShowPlan] = useState(true);

  useEffect(() => {
    api<Project>(`/api/studio/projects/${id}`).then((p) => {
      setProject(p);
      setCurrent((p.scenes.find((x) => x.isStart) ?? p.scenes[0])?.id ?? null);
    }, (e: Error) => setError(e.message));
  }, [id]);

  if (!project || !current)
    return (
      <View style={{ flex: 1, padding: 20, backgroundColor: colors.ink }}>
        {error ? <Text style={s.error}>{error}</Text> : project ? <Text style={[s.muted, { color: colors.lilac }]}>No 360 rooms yet.</Text> : <ActivityIndicator color={colors.lilac} />}
      </View>
    );

  const linked = project.scenes.some((x) => x.hotspots.length > 0);
  const plan = project.floorplanUrl && project.scenes.some((x) => x.mapX != null) ? project.floorplanUrl : null;

  return (
    <View style={{ flex: 1, backgroundColor: colors.ink }}>
      <PanoViewer
        ref={viewer}
        config={{
          mode: "tour",
          startId: current,
          rooms: project.scenes.map((x) => ({ id: x.id, name: x.name, imageUrl: x.imageUrl, doors: x.hotspots.map((h) => ({ targetId: h.targetSceneId, yaw: h.yaw, pitch: h.pitch })) })),
        }}
        onRoom={setCurrent}
        onStopped={() => setPlaying(false)}
      />
      <SafeAreaView edges={["bottom"]} style={{ position: "absolute", left: 0, right: 0, bottom: 0, paddingBottom: 8, gap: 8 }}>
        {plan && (
          <View style={{ alignItems: "flex-end", paddingHorizontal: 14, gap: 6 }}>
            <Pressable accessibilityRole="button" onPress={() => setShowPlan((v) => !v)} style={{ backgroundColor: "rgba(17,17,16,0.7)", paddingHorizontal: 10, paddingVertical: 6 }}>
              <Label color={colors.cream}>{showPlan ? "Hide plan" : "Floor plan"}</Label>
            </Pressable>
            {showPlan && (
              <View style={{ width: 170, backgroundColor: "#fff", padding: 3 }}>
                <FloorPlan url={plan} scenes={project.scenes} current={current} onPick={(sid) => viewer.current?.go(sid)} labels={false} />
              </View>
            )}
          </View>
        )}
        {linked && (
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              viewer.current?.play(!playing);
              setPlaying(!playing);
            }}
            style={{ alignSelf: "flex-start", marginLeft: 14, backgroundColor: colors.peri, paddingHorizontal: 16, paddingVertical: 10 }}
          >
            <Text style={{ fontFamily: fonts.caps, fontSize: 20, textTransform: "uppercase", color: colors.ink }}>{playing ? "❚❚ Pause" : "▶\uFE0E Play tour"}</Text>
          </Pressable>
        )}
        {!linked && <Label color={colors.lilac} style={{ paddingHorizontal: 14 }}>[ No doors yet · add them in each room ]</Label>}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, paddingHorizontal: 14 }}>
          {project.scenes.map((x) => {
            const on = x.id === current;
            return (
              <Pressable
                key={x.id}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                onPress={() => viewer.current?.go(x.id)}
                style={{ backgroundColor: on ? colors.peri : "rgba(17,17,16,0.7)", paddingHorizontal: 12, paddingVertical: 8 }}
              >
                <Text style={{ fontFamily: fonts.caps, fontSize: 18, textTransform: "uppercase", color: on ? colors.ink : colors.cream }}>{x.name}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
