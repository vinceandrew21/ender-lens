import { router, Stack, useLocalSearchParams } from "expo-router";
import { useHeaderHeight } from "expo-router/react-navigation";
import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { PanoViewer } from "@/components/pano-viewer";
import { api, type Project, type Scene } from "@/lib/api";
import { colors, fonts } from "@/lib/theme";
import { Label, s, TextLink, Ticket } from "@/lib/ui";

export default function Room() {
  const { id, sceneId } = useLocalSearchParams<{ id: string; sceneId: string }>();
  const [scene, setScene] = useState<Scene | null>(null);
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const headerHeight = useHeaderHeight();

  useEffect(() => {
    api<Project>(`/api/studio/projects/${id}`).then((p) => {
      const sc = p.scenes.find((x) => x.id === sceneId);
      if (!sc) return setError("This room was deleted.");
      setScene(sc);
      setName(sc.name);
    }, (e: Error) => setError(e.message));
  }, [id, sceneId]);

  async function patch(data: Partial<Scene>) {
    try {
      setScene(await api<Scene>(`/api/studio/scenes/${sceneId}`, { method: "PATCH", json: data }));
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

  function confirmDelete() {
    Alert.alert("Delete this room?", "Its 360 photo and any arrows leading to it are removed.", [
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

  return (
    // Lifts the name field above the keyboard; the 360 view just gets shorter.
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} keyboardVerticalOffset={headerHeight} style={{ flex: 1, backgroundColor: colors.ink }}>
      <Stack.Screen options={{ title: scene.name.toUpperCase() }} />
      <PanoViewer src={scene.imageUrl} />
      <SafeAreaView edges={["bottom"]} style={{ backgroundColor: colors.cream, paddingHorizontal: 20, paddingTop: 14, gap: 10 }}>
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
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingBottom: 6 }}>
          {scene.isStart ? <Ticket tilt={-2}>Tour starts here</Ticket> : <TextLink label="Start the tour here" onPress={() => patch({ isStart: true })} />}
          <TextLink label="Delete room" color={colors.error} onPress={confirmDelete} />
        </View>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}
