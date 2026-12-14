import { Asset } from "expo-asset";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Image, Pressable, ScrollView, Text, View } from "react-native";
import { upload, type Scene } from "@/lib/api";
import { looksLike360, pickImages, type Picked } from "@/lib/pick";
import { colors, fonts } from "@/lib/theme";
import { Button, Field, Label, ProgressBar, s, TextLink } from "@/lib/ui";

// CC0 360 photos from polyhaven.com, so the flow can be shown before the camera arrives.
const samples = [
  { name: "Living area", module: require("../../../../assets/samples/living-area.jpg") },
  { name: "Bedroom", module: require("../../../../assets/samples/bedroom.jpg") },
  { name: "Bathroom", module: require("../../../../assets/samples/bathroom.jpg") },
];

export default function AddRoom() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [name, setName] = useState("");
  const [photo, setPhoto] = useState<Picked | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function fromLibrary() {
    setError(null);
    const [p] = await pickImages(false);
    if (p) setPhoto(p);
  }

  async function fromSample(sample: (typeof samples)[number]) {
    setError(null);
    const [asset] = await Asset.loadAsync(sample.module);
    setPhoto({ uri: asset.localUri ?? asset.uri, width: asset.width ?? 2, height: asset.height ?? 1, type: "image/jpeg", name: `${sample.name}.jpg` });
    if (!name.trim()) setName(sample.name);
  }

  async function save() {
    if (!photo) return;
    setProgress(0);
    setError(null);
    try {
      await upload<Scene>(`/api/studio/projects/${id}/scenes`, photo, { name: name.trim() }, setProgress);
      router.back();
    } catch (e) {
      setError((e as Error).message);
      setProgress(null);
    }
  }

  return (
    <ScrollView contentContainerStyle={{ padding: 20, gap: 10, paddingBottom: 40 }} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets>
      <Field label="Room name" value={name} onChangeText={setName} placeholder="Living room, Master bedroom…" maxLength={80} />

      <Label style={{ marginTop: 12 }}>360 photo</Label>
      {photo ? (
        <View style={{ gap: 8 }}>
          <View style={{ backgroundColor: colors.ink, padding: 8 }}>
            <Image source={{ uri: photo.uri }} style={{ width: "100%", aspectRatio: 2, backgroundColor: colors.indigo }} resizeMode="cover" />
          </View>
          {!looksLike360(photo) && (
            <Text style={s.error}>
              This doesn&apos;t look like a 360 photo ({photo.width}×{photo.height}). 360 photos are twice as wide as they are tall, so it will look stretched in the tour.
            </Text>
          )}
          <TextLink label="Choose a different photo" onPress={() => setPhoto(null)} />
        </View>
      ) : (
        <View style={{ gap: 10 }}>
          <Button label="Choose from Photos" onPress={fromLibrary} />
          {/* Where "Shoot with camera" goes once the Insta360 X3 is connected. */}
          <Label color={colors.muted} style={{ marginTop: 10 }}>
            [ No 360 camera yet? Try a sample ]
          </Label>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
            {samples.map((sm) => (
              <Pressable
                key={sm.name}
                accessibilityRole="button"
                onPress={() => fromSample(sm)}
                style={({ pressed }) => [{ borderWidth: 2, borderColor: "rgba(17,17,16,0.6)", paddingHorizontal: 14, paddingVertical: 10 }, pressed && { backgroundColor: colors.lilac }]}
              >
                <Text style={{ fontFamily: fonts.caps, fontSize: 18, textTransform: "uppercase", color: colors.ink }}>{sm.name}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      )}

      {error && <Text style={[s.error, { marginTop: 8 }]}>{error}</Text>}
      <View style={{ height: 16 }} />
      {progress !== null && <ProgressBar fraction={progress} />}
      <Button label="Add room" onPress={save} busy={progress !== null} disabled={!photo} />
    </ScrollView>
  );
}
