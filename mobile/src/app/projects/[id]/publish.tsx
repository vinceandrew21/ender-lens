import * as Clipboard from "expo-clipboard";
import { useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Alert, Image, Linking, ScrollView, Share, Switch, Text, View } from "react-native";
import { QrCode } from "@/components/qr-code";
import { api, fileUrl, upload, type Project } from "@/lib/api";
import { WEB_URL } from "@/lib/auth";
import { pickImages } from "@/lib/pick";
import { colors, fonts } from "@/lib/theme";
import { Button, Caps, Label, ProgressBar, s, TextLink, Ticket } from "@/lib/ui";

/** Last step of a shoot: check it, pick a cover, go live, and hand the client their link. */
export default function Publish() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [p, setP] = useState<Project | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [coverProgress, setCoverProgress] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);

  const load = useCallback(() => api<Project>(`/api/studio/projects/${id}`).then(setP, (e: Error) => setError(e.message)), [id]);
  useEffect(() => {
    load();
  }, [load]);

  async function patch(data: Partial<Pick<Project, "published" | "inPortfolio">>) {
    setSaving(true);
    try {
      await api(`/api/studio/projects/${id}`, { method: "PATCH", json: data });
      await load();
    } catch (e) {
      Alert.alert("Couldn't save", (e as Error).message);
    }
    setSaving(false);
  }

  async function chooseCover() {
    const [photo] = await pickImages(false);
    if (!photo) return;
    setCoverProgress(0);
    try {
      await upload(`/api/studio/projects/${id}/cover`, photo, {}, setCoverProgress);
      await load();
    } catch (e) {
      Alert.alert("Couldn't upload the cover", (e as Error).message);
    }
    setCoverProgress(null);
  }

  function newLink() {
    Alert.alert("Make a new link?", "The old link and any QR codes already printed stop working.", [
      { text: "Cancel", style: "cancel" },
      { text: "New link", style: "destructive", onPress: () => api(`/api/studio/projects/${id}/rotate-link`, { method: "POST" }).then(load, (e: Error) => Alert.alert("Couldn't change the link", e.message)) },
    ]);
  }

  if (!p) return <View style={{ padding: 20 }}>{error ? <Text style={s.error}>{error}</Text> : <ActivityIndicator color={colors.indigo} />}</View>;

  const link = `${WEB_URL}/p/${p.shareToken}`;
  const unlinked = p.scenes.length > 1 ? p.scenes.filter((x) => x.hotspots.length === 0) : [];
  const checks = [
    { ok: p.scenes.length > 0, label: p.scenes.length ? `${p.scenes.length} ${p.scenes.length === 1 ? "room" : "rooms"} in 360` : "No 360 rooms yet", must: true },
    { ok: unlinked.length === 0, label: unlinked.length ? `No doors in ${unlinked.map((x) => x.name).join(", ")}` : "Rooms are linked" },
    { ok: !!p.coverUrl, label: p.coverUrl ? "Cover photo set" : "No cover photo (needed for the portfolio)" },
    { ok: p.photos.length > 0, label: p.photos.length ? `${p.photos.length} photos` : "No regular photos" },
  ];
  const canGoLive = checks.every((c) => c.ok || !c.must);

  return (
    <ScrollView contentContainerStyle={{ padding: 20, gap: 18, paddingBottom: 48 }}>
      <Ticket bg={p.published ? colors.peri : colors.lilac}>{p.published ? "● Live" : "Draft"}</Ticket>
      <Caps size={44}>{p.title}</Caps>

      <Label>[ Before going live ]</Label>
      <View style={[s.card, s.shadow, { padding: 16, gap: 10 }]}>
        {checks.map((c) => (
          <View key={c.label} style={{ flexDirection: "row", gap: 10, alignItems: "flex-start" }}>
            <Text style={{ fontFamily: fonts.monoMedium, fontSize: 14, color: c.ok ? colors.indigo : c.must ? colors.error : colors.muted }}>{c.ok ? "✓" : c.must ? "✕" : "!"}</Text>
            <Text style={[s.body, { flex: 1, fontSize: 15, lineHeight: 21, color: c.ok ? colors.ink : colors.muted }]}>{c.label}</Text>
          </View>
        ))}
      </View>

      <Label>[ Cover photo ]</Label>
      {p.coverUrl && (
        <View style={{ backgroundColor: colors.paper, padding: 6 }}>
          <Image source={{ uri: fileUrl(p.coverUrl) }} style={{ width: "100%", aspectRatio: 3 / 2, backgroundColor: colors.line }} resizeMode="cover" />
        </View>
      )}
      {coverProgress !== null ? <ProgressBar fraction={coverProgress} /> : <Button label={p.coverUrl ? "Change cover" : "Choose cover"} variant="outline" onPress={chooseCover} />}

      <Label style={{ marginTop: 8 }}>[ Visibility ]</Label>
      <Toggle
        label="Client link is live"
        hint={canGoLive ? "Off: the link shows nothing." : "Add at least one 360 room first."}
        value={p.published}
        disabled={saving || (!p.published && !canGoLive)}
        onChange={(v) => patch({ published: v })}
      />
      <Toggle label="Show in public portfolio" hint="Only with the client's permission. Their name and address are never shown." value={p.inPortfolio} disabled={saving} onChange={(v) => patch({ inPortfolio: v })} />

      {p.published ? (
        <View style={{ gap: 14, marginTop: 8 }}>
          <Caps size={40}>
            Share the <Caps.Accent>tour</Caps.Accent>
          </Caps>
          <View style={[s.card, { padding: 12, borderWidth: 1.5, borderColor: "rgba(17,17,16,0.25)" }]}>
            <Text selectable style={{ fontFamily: fonts.mono, fontSize: 12, color: colors.ink }}>
              {link}
            </Text>
          </View>
          <Button label="Share link" onPress={() => Share.share({ message: `Walk through ${p.title} in 360: ${link}`, url: link })} />
          <View style={{ flexDirection: "row", gap: 10 }}>
            <View style={{ flex: 1 }}>
              <Button
                label={copied ? "Copied" : "Copy"}
                variant="outline"
                onPress={async () => {
                  await Clipboard.setStringAsync(link);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1500);
                }}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Button label="Open" variant="outline" onPress={() => Linking.openURL(link)} />
            </View>
          </View>
          <View style={{ flexDirection: "row", gap: 16, alignItems: "center" }}>
            <View style={[s.shadow, { backgroundColor: "#fff", padding: 6 }]}>
              <QrCode value={link} size={150} />
            </View>
            <View style={{ flex: 1, gap: 8 }}>
              <Label>[ For flyers and signs ]</Label>
              <Text style={s.muted}>Buyers scan this to open the tour. Screenshot it to print.</Text>
            </View>
          </View>
          <TextLink label="Make a new link" color={colors.error} onPress={newLink} />
        </View>
      ) : (
        <Text style={s.muted}>Turn on the client link to get the link and QR code to share.</Text>
      )}
    </ScrollView>
  );
}

function Toggle({ label, hint, value, disabled, onChange }: { label: string; hint: string; value: boolean; disabled?: boolean; onChange: (v: boolean) => void }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 12, opacity: disabled && !value ? 0.55 : 1 }}>
      <View style={{ flex: 1, gap: 4 }}>
        <Text style={{ fontFamily: fonts.caps, fontSize: 22, textTransform: "uppercase", color: colors.ink }}>{label}</Text>
        <Text style={[s.muted, { fontSize: 14, lineHeight: 19 }]}>{hint}</Text>
      </View>
      <Switch accessibilityLabel={label} value={value} disabled={disabled} onValueChange={onChange} trackColor={{ true: colors.indigo, false: colors.line }} thumbColor={colors.paper} ios_backgroundColor={colors.line} />
    </View>
  );
}
