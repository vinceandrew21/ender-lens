import { GeistMono_400Regular, GeistMono_500Medium } from "@expo-google-fonts/geist-mono";
import { InstrumentSerif_400Regular_Italic } from "@expo-google-fonts/instrument-serif";
import { InterTight_400Regular, InterTight_500Medium, InterTight_600SemiBold } from "@expo-google-fonts/inter-tight";
import { useFonts } from "expo-font";
import { router, Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { authClient } from "@/lib/auth";
import { colors, fonts } from "@/lib/theme";

// Modals get a Cancel button; a swipe down isn't obvious to everyone.
const cancel = () => (
  <Pressable accessibilityRole="button" hitSlop={12} onPress={() => router.back()}>
    <Text style={{ fontFamily: fonts.mono, fontSize: 12, letterSpacing: 1.6, textTransform: "uppercase", color: colors.ink }}>Cancel</Text>
  </Pressable>
);

const sub = {
  headerShown: true,
  headerShadowVisible: false,
  headerStyle: { backgroundColor: colors.cream },
  headerTintColor: colors.ink,
  headerTitleStyle: { fontFamily: fonts.caps, fontSize: 22, color: colors.ink },
  headerBackButtonDisplayMode: "minimal" as const,
};

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    ArchivoCaps: require("../../assets/fonts/ArchivoCaps.ttf"),
    GeistMono_400Regular,
    GeistMono_500Medium,
    InstrumentSerif_400Regular_Italic,
    InterTight_400Regular,
    InterTight_500Medium,
    InterTight_600SemiBold,
  });
  const { data: session, isPending } = authClient.useSession();

  if (!fontsLoaded || isPending) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.indigo }}>
        <ActivityIndicator color={colors.lilac} />
      </View>
    );
  }

  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.cream } }}>
        <Stack.Protected guard={!!session}>
          <Stack.Screen name="index" />
          <Stack.Screen name="projects/new" options={{ ...sub, title: "NEW PROJECT", presentation: "modal", headerLeft: cancel }} />
          <Stack.Screen name="projects/[id]/index" options={{ ...sub, title: "" }} />
          <Stack.Screen name="projects/[id]/add-room" options={{ ...sub, title: "ADD ROOM", presentation: "modal", headerLeft: cancel }} />
          <Stack.Screen name="projects/[id]/rooms/[sceneId]" options={{ ...sub, title: "" }} />
          <Stack.Screen name="projects/[id]/capture" options={{ ...sub, title: "CAPTURE", presentation: "fullScreenModal", headerLeft: cancel }} />
          <Stack.Screen name="projects/[id]/floorplan" options={{ ...sub, title: "FLOOR PLAN" }} />
          <Stack.Screen name="projects/[id]/publish" options={{ ...sub, title: "PUBLISH" }} />
          <Stack.Screen name="projects/[id]/tour" options={{ ...sub, title: "TOUR PREVIEW" }} />
          <Stack.Screen name="projects/[id]/edit" options={{ ...sub, title: "EDIT PROJECT", presentation: "modal", headerLeft: cancel }} />
        </Stack.Protected>
        <Stack.Protected guard={!session}>
          <Stack.Screen name="sign-in" />
        </Stack.Protected>
      </Stack>
    </>
  );
}
