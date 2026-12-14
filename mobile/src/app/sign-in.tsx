import { useRef, useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, Text, View, type ScrollViewInstance, type TextInputInstance } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { unreachable } from "@/lib/api";
import { authClient } from "@/lib/auth";
import { colors } from "@/lib/theme";
import { Button, Caps, Field, Label, s, Wordmark } from "@/lib/ui";

export default function SignIn() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const scroll = useRef<ScrollViewInstance>(null);
  const passwordRef = useRef<TextInputInstance>(null);
  // The form sits under the headline; keep it above the keyboard while typing.
  const showForm = () => setTimeout(() => scroll.current?.scrollToEnd({ animated: true }), 250);

  async function submit() {
    setBusy(true);
    setError(null);
    const res = await authClient.signIn.email({ email: email.trim(), password }).catch(() => null);
    setBusy(false);
    // The root layout swaps to the projects screen once the session exists.
    if (!res) setError(unreachable);
    else if (res.error) setError(res.error.message ?? "Wrong email or password.");
  }

  const canSubmit = email.trim() !== "" && password !== "" && !busy;

  return (
    <SafeAreaView style={s.screen}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView ref={scroll} contentContainerStyle={{ flexGrow: 1, padding: 20, gap: 28 }} keyboardShouldPersistTaps="handled">
        <Wordmark />
        <View style={{ flex: 1, justifyContent: "center", gap: 18 }}>
          <Label>[ Studio · Capture app ]</Label>
          <Caps size={64}>
            Capture <Caps.Accent>every</Caps.Accent> room.
          </Caps>
          <Text style={s.body}>Sign in with the studio owner account to shoot rooms and publish 360 tours.</Text>
        </View>
        <View style={{ gap: 14 }}>
          <Field
            label="Email"
            placeholder="owner@…"
            autoCapitalize="none"
            autoCorrect={false}
            spellCheck={false}
            autoComplete="email"
            keyboardType="email-address"
            textContentType="username"
            returnKeyType="next"
            onFocus={showForm}
            onSubmitEditing={() => passwordRef.current?.focus()}
            value={email}
            onChangeText={setEmail}
          />
          <Field
            ref={passwordRef}
            label="Password"
            returnKeyType="go"
            onFocus={showForm}
            secureTextEntry
            autoComplete="current-password"
            textContentType="password"
            value={password}
            onChangeText={setPassword}
            onSubmitEditing={() => canSubmit && submit()}
          />
          {error && <Text style={s.error}>{error}</Text>}
          <Button label="Sign in" onPress={submit} busy={busy} disabled={!canSubmit} />
          <Label color={colors.muted} style={{ textAlign: "center" }}>
            Metro Manila · Bulacan · Rizal
          </Label>
        </View>
      </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
