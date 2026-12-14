import { useState } from "react";
import { ScrollView, Text, View } from "react-native";
import type { ProjectInput } from "@/lib/api";
import { Button, Field, s } from "@/lib/ui";

const empty: ProjectInput = { title: "", clientName: null, address: null, city: null, propertyType: null, description: null };

/** New and edit project share this form; the screen decides what saving does. */
export function ProjectForm({ initial = empty, submitLabel, onSubmit }: { initial?: ProjectInput; submitLabel: string; onSubmit: (v: ProjectInput) => Promise<void> }) {
  const [v, setV] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const set = (k: keyof ProjectInput) => (text: string) => setV((p) => ({ ...p, [k]: text }));

  async function submit() {
    setBusy(true);
    setError(null);
    try {
      await onSubmit(v);
    } catch (e) {
      setError((e as Error).message);
    }
    setBusy(false);
  }

  return (
    // iOS insets the scroll view by the keyboard so Save stays reachable; Android resizes the window itself.
    <ScrollView
      contentContainerStyle={{ padding: 20, gap: 16, paddingBottom: 40 }}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="interactive"
      automaticallyAdjustKeyboardInsets
    >
      <Field label="Title · required" value={v.title} onChangeText={set("title")} placeholder="Santos Townhouse" maxLength={160} autoFocus={!initial.title} />
      <Field label="Client name" value={v.clientName ?? ""} onChangeText={set("clientName")} placeholder="Only shown on their private link" maxLength={160} />
      <Field label="Address" value={v.address ?? ""} onChangeText={set("address")} placeholder="Private, never shown publicly" maxLength={300} />
      <Field label="City" value={v.city ?? ""} onChangeText={set("city")} placeholder="Malolos, Bulacan" maxLength={120} />
      <Field label="Property type" value={v.propertyType ?? ""} onChangeText={set("propertyType")} placeholder="Condominium, House and lot…" maxLength={80} />
      <Field label="Description" value={v.description ?? ""} onChangeText={set("description")} multiline maxLength={4000} />
      {error && <Text style={[s.error, { marginTop: 8 }]}>{error}</Text>}
      <View style={{ height: 12 }} />
      <Button label={submitLabel} onPress={submit} busy={busy} disabled={!v.title.trim()} />
    </ScrollView>
  );
}
