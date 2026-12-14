import { useEffect, useState } from "react";
import { Image, Pressable, Text, View, type LayoutChangeEvent } from "react-native";
import { fileUrl, type Scene } from "@/lib/api";
import { colors, fonts } from "@/lib/theme";

type Props = {
  url: string;
  scenes: Pick<Scene, "id" | "name" | "mapX" | "mapY">[];
  /** Highlighted pin, e.g. the room being placed or the room you're in. */
  current?: string | null;
  onPick?: (id: string) => void;
  /** Editing: tap empty space on the plan to place the current room (x, y from 0 to 1, like the website). */
  onPlace?: (x: number, y: number) => void;
  labels?: boolean;
};

/** Floor plan image with room pins; same 0–1 coordinates as the website's FloorPlan, so pins match on both. */
export function FloorPlan({ url, scenes, current, onPick, onPlace, labels = true }: Props) {
  const [aspect, setAspect] = useState(4 / 3);
  const [size, setSize] = useState({ w: 0, h: 0 });

  useEffect(() => {
    Image.getSize(fileUrl(url), (w, h) => setAspect(w / h), () => {});
  }, [url]);

  const onLayout = (e: LayoutChangeEvent) => setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height });

  return (
    <Pressable
      disabled={!onPlace}
      accessibilityLabel={onPlace ? "Floor plan, tap where the room is" : "Floor plan"}
      onLayout={onLayout}
      onPress={(e) => size.w && onPlace?.(e.nativeEvent.locationX / size.w, e.nativeEvent.locationY / size.h)}
      style={{ width: "100%", aspectRatio: aspect, backgroundColor: "#fff" }}
    >
      <Image source={{ uri: fileUrl(url) }} style={{ width: "100%", height: "100%" }} resizeMode="contain" />
      {scenes.map((s) => {
        if (s.mapX == null || s.mapY == null) return null;
        const on = s.id === current;
        return (
          <Pressable
            key={s.id}
            accessibilityRole="button"
            accessibilityLabel={`${s.name} pin`}
            hitSlop={10}
            onPress={() => onPick?.(s.id)}
            style={{ position: "absolute", left: s.mapX * size.w - 11, top: s.mapY * size.h - 11, alignItems: "center" }}
          >
            <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 3, borderColor: "#fff", backgroundColor: on ? colors.indigo : colors.peri, transform: [{ scale: on ? 1.25 : 1 }], shadowColor: "#000", shadowOpacity: 0.35, shadowRadius: 4, shadowOffset: { width: 0, height: 2 }, elevation: 4 }} />
            {labels && (
              <Text numberOfLines={1} style={{ marginTop: 3, backgroundColor: colors.ink, color: "#fff", fontFamily: fonts.monoMedium, fontSize: 9, letterSpacing: 1, textTransform: "uppercase", paddingHorizontal: 4, paddingVertical: 1 }}>
                {s.name}
              </Text>
            )}
          </Pressable>
        );
      })}
    </Pressable>
  );
}
