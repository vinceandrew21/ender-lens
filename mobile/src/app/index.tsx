import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { FlatList, Image, Pressable, RefreshControl, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { api, fileUrl, type ProjectSummary } from "@/lib/api";
import { authClient } from "@/lib/auth";
import { colors } from "@/lib/theme";
import { Button, Caps, Label, s, TextLink, Ticket, Wordmark } from "@/lib/ui";

export default function Projects() {
  const { data: session } = authClient.useSession();
  const [projects, setProjects] = useState<ProjectSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      setProjects(await api<ProjectSummary[]>("/api/studio/projects"));
      setError(null);
    } catch (e) {
      setError((e as Error).message);
    }
  }, []);

  // Reloads whenever the screen comes back into view, e.g. after creating or deleting a project.
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  return (
    <SafeAreaView style={s.screen} edges={["top"]}>
      <FlatList
        data={projects ?? []}
        keyExtractor={(p) => p.id}
        contentContainerStyle={{ padding: 20, gap: 28, flexGrow: 1 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            tintColor={colors.indigo}
            onRefresh={async () => {
              setRefreshing(true);
              await load();
              setRefreshing(false);
            }}
          />
        }
        ListHeaderComponent={
          <View style={{ gap: 22, marginBottom: 4 }}>
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
              <Wordmark />
              <TextLink label="Sign out" onPress={() => authClient.signOut()} />
            </View>
            <View style={{ flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", gap: 12 }}>
              <Caps size={68}>Projects</Caps>
              <Label style={{ flexShrink: 1, textAlign: "right", marginBottom: 6 }}>
                ({projects?.length ?? "–"}) Shoots{"\n"}1 per home
              </Label>
            </View>
            <Label color={colors.muted} style={{ textTransform: "none" }}>
              {session?.user.email}
            </Label>
          </View>
        }
        ListEmptyComponent={
          <Text style={error ? s.error : s.muted}>{error ?? (projects ? "No projects yet. Tap New project to start one." : "Loading…")}</Text>
        }
        renderItem={({ item, index }) => (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${item.title}, ${item._count.scenes} rooms, ${item.published ? "live" : "draft"}`}
            onPress={() => router.push(`/projects/${item.id}`)}
            style={({ pressed }) => [s.card, s.shadow, pressed && { opacity: 0.8 }]}
          >
            {item.coverUrl ? (
              <Image source={{ uri: fileUrl(item.coverUrl) }} style={{ width: "100%", aspectRatio: 16 / 9, backgroundColor: colors.line }} resizeMode="cover" />
            ) : (
              <View style={{ width: "100%", aspectRatio: 16 / 9, backgroundColor: colors.ink, alignItems: "center", justifyContent: "center" }}>
                <Caps size={34} color={colors.lilac}>
                  360°
                </Caps>
              </View>
            )}
            <Ticket bg={item.published ? colors.peri : colors.lilac} tilt={index % 2 ? 3 : -3} style={{ position: "absolute", top: 12, left: -6 }}>
              {item.published ? "● Live" : "Draft"}
            </Ticket>
            <View style={{ padding: 16, gap: 10 }}>
              <Caps size={30} lines={2}>
                {item.title}
              </Caps>
              <View style={[s.rule, { paddingTop: 10, flexDirection: "row", justifyContent: "space-between" }]}>
                <Label>
                  ▸ {item._count.scenes} rooms · {item._count.photos} photos
                </Label>
                <Label color={colors.muted}>{item.city ?? ""}</Label>
              </View>
            </View>
          </Pressable>
        )}
      />
      <SafeAreaView edges={["bottom"]} style={{ paddingHorizontal: 20, paddingTop: 10, backgroundColor: colors.cream }}>
        <Button label="New project" onPress={() => router.push("/projects/new")} />
      </SafeAreaView>
    </SafeAreaView>
  );
}
