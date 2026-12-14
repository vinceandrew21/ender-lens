import { Asset } from "expo-asset";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Alert, Image, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { clearSession, keepPhoto, loadSession, saveSession, uploadSession } from "@/lib/capture";
import { baseName, ROOM_NAMES, removeRoom, uniqueName, type Session } from "@/lib/capture-plan";
import { looksLike360, pickImages } from "@/lib/pick";
import { colors, fonts } from "@/lib/theme";
import { Button, Caps, Label, ProgressBar, s, TextLink, Ticket } from "@/lib/ui";

// Demo mode stands in for the Insta360 X3 until its SDK is added: "Shoot" captures these CC0 sample rooms in turn.
const SAMPLES = [
  require("../../../../assets/samples/living-area.jpg"),
  require("../../../../assets/samples/bedroom.jpg"),
  require("../../../../assets/samples/bathroom.jpg"),
];
const COUNTDOWN = 3;

// Suggest the next common room not shot yet, so most shoots are just Shoot, walk, Shoot.
const nextName = (taken: string[]) => ROOM_NAMES.find((n) => !taken.some((t) => t.toLowerCase() === n.toLowerCase())) ?? "";

/** On-site shoot: stand the camera in a room, shoot, walk to the next room, repeat. Rooms link as you walk. */
export default function Capture() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [session, setSession] = useState<Session | null>(null);
  const [name, setName] = useState(ROOM_NAMES[0]);
  const [from, setFrom] = useState<string | null>(null);
  const [count, setCount] = useState<number | null>(null);
  const [upload, setUpload] = useState<{ label: string; fraction: number } | null>(null);
  // A shot waiting for Keep or Retake; only kept shots are saved.
  const [review, setReview] = useState<{ uri: string; type: string; source: "camera" | "phone" } | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    loadSession(id).then((s) => {
      setSession(s);
      setFrom(s.rooms.at(-1)?.key ?? null);
      setName(nextName(s.rooms.map((r) => r.name)));
    });
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, [id]);

  async function update(next: Session) {
    setSession(next);
    await saveSession(id, next);
  }

  async function addRoom(uri: string, type: string) {
    if (!session) return;
    const key = `r${Date.now()}`;
    const kept = await keepPhoto(id, uri, key);
    const roomName = uniqueName(name, session.rooms.map((r) => r.name));
    await update({ ...session, rooms: [...session.rooms, { key, name: roomName, uri: kept, type, from }] });
    // You're now standing in the room you just shot; the next one is walked into from here.
    setFrom(key);
    setName(nextName([...session.rooms.map((r) => r.name), roomName]));
  }

  function shoot() {
    setCount(COUNTDOWN);
    let left = COUNTDOWN;
    timer.current = setInterval(async () => {
      left -= 1;
      if (left > 0) return setCount(left);
      clearInterval(timer.current!);
      try {
        const [asset] = await Asset.loadAsync(SAMPLES[(session?.rooms.length ?? 0) % SAMPLES.length]);
        setReview({ uri: asset.localUri ?? asset.uri, type: "image/jpeg", source: "camera" });
      } catch (e) {
        Alert.alert("Couldn't take the photo", (e as Error).message);
      }
      setCount(null);
    }, 1000);
  }

  async function fromPhone() {
    const [p] = await pickImages(false);
    if (!p) return;
    if (!looksLike360(p)) {
      Alert.alert("Not a 360 photo", `This photo is ${p.width}×${p.height}. 360 photos are twice as wide as they are tall.`);
      return;
    }
    setReview({ uri: p.uri, type: p.type, source: "phone" });
  }

  async function keep() {
    if (!review) return;
    try {
      await addRoom(review.uri, review.type);
      setReview(null);
    } catch (e) {
      Alert.alert("Couldn't save the photo", (e as Error).message);
    }
  }

  function retake() {
    const source = review?.source;
    setReview(null);
    if (source === "phone") fromPhone();
    else shoot();
  }

  /** Big rooms get more than one spot, like Matterport's scan points: "Sala 2", linked to Sala. */
  function anotherSpot(key: string, roomName: string) {
    setName(baseName(roomName));
    setFrom(key);
  }

  function removeCaptured(key: string, roomName: string) {
    Alert.alert(`Remove ${roomName}?`, "Rooms you walked into from here will link to the room before it.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Remove",
        style: "destructive",
        onPress: async () => {
          const next = removeRoom(session!.rooms, key);
          await update({ ...session!, rooms: next });
          if (from === key) setFrom(next.at(-1)?.key ?? null);
        },
      },
    ]);
  }

  async function finish() {
    if (!session) return;
    setUpload({ label: "Starting upload", fraction: 0 });
    try {
      await uploadSession(id, session, (label, fraction) => setUpload({ label, fraction }));
      clearSession(id);
      router.back();
    } catch (e) {
      setUpload(null);
      // Progress is saved, so Finish again picks up where it stopped.
      setSession(await loadSession(id));
      Alert.alert("Upload stopped", `${(e as Error).message}\n\nEverything is still saved on this phone. Tap Finish again to continue.`);
    }
  }

  if (!session)
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.cream }}>
        <ActivityIndicator color={colors.indigo} />
      </View>
    );

  const last = session.rooms.at(-1);
  const busy = count !== null || upload !== null || review !== null;
  const shotName = uniqueName(name, session.rooms.map((r) => r.name));
  const fromName = session.rooms.find((r) => r.key === from)?.name;

  return (
    <SafeAreaView edges={["bottom"]} style={s.screen}>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 16, paddingBottom: 24 }} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <Ticket bg={colors.lilac} tilt={-2}>
            ○ X3 not connected
          </Ticket>
          <Label color={colors.muted}>[ Demo mode ]</Label>
        </View>

        {/* Viewfinder: the camera's live preview goes here once the X3 SDK is in; for now the last shot. */}
        <View style={{ backgroundColor: colors.ink, padding: 8, gap: 8 }}>
          <View style={{ aspectRatio: 2, backgroundColor: colors.indigo, alignItems: "center", justifyContent: "center" }}>
            {(review || last) && count === null ? (
              <Image source={{ uri: review?.uri ?? last!.uri }} style={{ position: "absolute", inset: 0 }} resizeMode="cover" />
            ) : null}
            {count !== null ? (
              <View style={{ alignItems: "center", gap: 6 }}>
                <Caps size={96} color={colors.peri}>
                  {count}
                </Caps>
                <Label color={colors.cream}>Step out of view</Label>
              </View>
            ) : !last && !review ? (
              <Text style={{ fontFamily: fonts.sans, fontSize: 15, color: colors.lilac, textAlign: "center", paddingHorizontal: 24 }}>
                Stand the camera in the middle of the first room, about chest height.
              </Text>
            ) : null}
          </View>
          <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
            <Label color="#c9a86a">▸ {String(session.rooms.length + 1).padStart(2, "0")}A</Label>
            <Label color="#c9a86a">{review ? `Review: ${shotName}` : last ? `Last: ${last.name}` : "No rooms yet"}</Label>
          </View>
        </View>

        {review ? (
          <View style={{ gap: 12 }}>
            <Caps size={30}>
              Keep this shot of <Caps.Accent>{shotName}</Caps.Accent>?
            </Caps>
            <Text style={s.muted}>Check that nobody is in the photo and nothing blocks the view.</Text>
            <Button label={`Keep ${shotName}`} onPress={keep} />
            <Button label="Retake" variant="outline" onPress={retake} />
          </View>
        ) : (
          <>
            <Label>[ Now shooting ]</Label>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
              {ROOM_NAMES.map((n) => (
                <Chip key={n} label={n} on={name === n} onPress={() => setName(n)} />
              ))}
            </ScrollView>
            <TextInput
              value={name}
              onChangeText={setName}
              maxLength={80}
              accessibilityLabel="Room name"
              placeholder="Or type a name"
              placeholderTextColor={colors.muted}
              style={[s.input, { fontFamily: fonts.caps, fontSize: 22, paddingVertical: 10 }]}
            />

            {session.rooms.length > 0 && (
              <>
                <Label>[ Walked in from ]</Label>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
                  {session.rooms.map((r) => (
                    <Chip key={r.key} label={r.name} on={from === r.key} onPress={() => setFrom(r.key)} />
                  ))}
                  <Chip label="Not linked" on={from === null} onPress={() => setFrom(null)} />
                </ScrollView>
              </>
            )}

            <Button
              label={count !== null ? `Step out of view · ${count}` : `Shoot ${shotName}`}
              onPress={shoot}
              busy={count !== null}
              disabled={busy}
            />
            <TextLink label="Use a 360 photo from the phone instead" onPress={fromPhone} />
            {last && count === null && <TextLink label={`+ Another spot in ${baseName(last.name)}`} onPress={() => anotherSpot(last.key, last.name)} />}
            {fromName && <Text style={s.muted}>It will link to {fromName}, with a door each way.</Text>}
          </>
        )}

        {session.rooms.length > 0 && (
          <>
            <View style={{ flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", marginTop: 10 }}>
              <Caps size={32}>Shot so far</Caps>
              <Label style={{ marginBottom: 2 }}>({session.rooms.length}) Saved on phone</Label>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
              {session.rooms.map((r, i) => (
                <Pressable
                  key={r.key}
                  accessibilityRole="button"
                  accessibilityLabel={`${r.name}, tap to remove`}
                  disabled={busy}
                  onPress={() => removeCaptured(r.key, r.name)}
                  style={{ width: 132, backgroundColor: colors.ink, padding: 4, gap: 4 }}
                >
                  <Image source={{ uri: r.uri }} style={{ width: "100%", aspectRatio: 2 }} resizeMode="cover" />
                  <Label color="#c9a86a">
                    ▸ {String(i + 1).padStart(2, "0")}A {r.serverId ? "✓" : ""}
                  </Label>
                  <Text numberOfLines={1} style={{ fontFamily: fonts.caps, fontSize: 17, color: colors.cream, textTransform: "uppercase" }}>
                    {r.name}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          </>
        )}

        {upload ? (
          <View style={{ gap: 6 }}>
            <Label>{upload.label}</Label>
            <ProgressBar fraction={upload.fraction} />
          </View>
        ) : (
          session.rooms.length > 0 && <Button label={`Finish · upload ${session.rooms.length} rooms`} variant="outline" onPress={finish} disabled={busy} />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function Chip({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: on }}
      onPress={onPress}
      style={{ borderWidth: 2, borderColor: on ? colors.ink : "rgba(17,17,16,0.25)", backgroundColor: on ? colors.peri : "transparent", paddingHorizontal: 12, paddingVertical: 8 }}
    >
      <Text style={{ fontFamily: fonts.caps, fontSize: 17, textTransform: "uppercase", color: colors.ink }}>{label}</Text>
    </Pressable>
  );
}
