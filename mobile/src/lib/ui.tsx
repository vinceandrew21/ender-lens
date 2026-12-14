import type { ReactNode, Ref } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View, type StyleProp, type TextInputInstance, type TextInputProps, type TextStyle, type ViewStyle } from "react-native";
import { colors, fonts } from "./theme";

/** Heavy condensed uppercase headline, like the website's `caps` headings. Wrap words in <Caps.Accent> for indigo. */
export function Caps({ size = 44, color = colors.ink, style, children, lines }: { size?: number; color?: string; style?: StyleProp<TextStyle>; children: ReactNode; lines?: number }) {
  return (
    <Text numberOfLines={lines} style={[{ fontFamily: fonts.caps, fontSize: size, lineHeight: size * 0.95, color, textTransform: "uppercase", letterSpacing: -size * 0.01 }, style]}>
      {children}
    </Text>
  );
}
Caps.Accent = function Accent({ children }: { children: ReactNode }) {
  return <Text style={{ color: colors.indigo }}>{children}</Text>;
};

/** Small mono uppercase label, e.g. "[ Rooms · 3 ]" or "▸ 01A". */
export function Label({ children, color = colors.ink, style }: { children: ReactNode; color?: string; style?: StyleProp<TextStyle> }) {
  return <Text style={[s.label, { color }, style]}>{children}</Text>;
}

/** The "EnDEr [lens]" wordmark from the site header. */
export function Wordmark() {
  return (
    <View accessible accessibilityLabel="Ender Lens" style={{ flexDirection: "row", alignItems: "baseline", gap: 6 }}>
      <Text style={{ fontFamily: fonts.serifItalic, fontSize: 30, lineHeight: 32, color: colors.ink }}>EnDEr</Text>
      <Text style={{ fontFamily: fonts.mono, fontSize: 12, letterSpacing: 3, color: colors.ink, opacity: 0.7 }}>[lens]</Text>
    </View>
  );
}

/** Printed-ticket sticker with a dashed inner rule (website `.ticket`), used for LIVE / DRAFT / START. */
export function Ticket({ children, bg = colors.peri, color = colors.ink, tilt = -3, style }: { children: ReactNode; bg?: string; color?: string; tilt?: number; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[{ alignSelf: "flex-start", backgroundColor: bg, padding: 3, transform: [{ rotate: `${tilt}deg` }] }, s.shadow, style]}>
      <View style={{ borderWidth: 1, borderStyle: "dashed", borderColor: color, paddingHorizontal: 10, paddingVertical: 5 }}>
        <Text style={{ fontFamily: fonts.caps, fontSize: 16, lineHeight: 17, color, textTransform: "uppercase" }}>{children}</Text>
      </View>
    </View>
  );
}

type ButtonVariant = "primary" | "outline" | "danger";

/** Square caps button like the website's "Book a call" (primary) and "Our services" (outline). */
export function Button({ label, onPress, busy, disabled, variant = "primary" }: { label: string; onPress: () => void; busy?: boolean; disabled?: boolean; variant?: ButtonVariant }) {
  const off = disabled || busy;
  const fg = variant === "danger" ? colors.error : colors.ink;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: off, busy }}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [
        s.button,
        variant === "primary" ? { backgroundColor: pressed ? colors.lilac : colors.peri } : { borderWidth: 2, borderColor: variant === "danger" ? colors.error : "rgba(17,17,16,0.6)", backgroundColor: pressed ? colors.paper : "transparent" },
        off && { opacity: 0.45 },
      ]}
    >
      {busy ? <ActivityIndicator color={fg} /> : <Text style={[s.buttonText, { color: fg }]}>{label}</Text>}
    </Pressable>
  );
}

/** Small mono text link, for secondary actions like "Sign out". */
export function TextLink({ label, onPress, color = colors.ink }: { label: string; onPress: () => void; color?: string }) {
  return (
    <Pressable accessibilityRole="button" hitSlop={12} onPress={onPress} style={({ pressed }) => pressed && { opacity: 0.5 }}>
      <Text style={[s.label, { color, textDecorationLine: "underline" }]}>{label}</Text>
    </Pressable>
  );
}

export function Field({ label, ref, ...props }: TextInputProps & { label: string; ref?: Ref<TextInputInstance> }) {
  return (
    <View style={{ gap: 8 }}>
      <Label>{label}</Label>
      <TextInput ref={ref} accessibilityLabel={label} placeholderTextColor={colors.muted} style={[s.input, props.multiline && { minHeight: 110, textAlignVertical: "top" }]} {...props} />
    </View>
  );
}

export function ProgressBar({ fraction }: { fraction: number }) {
  const pct = Math.round(fraction * 100);
  return (
    <View accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: pct }} style={{ gap: 6 }}>
      <View style={{ height: 8, backgroundColor: colors.lilac, overflow: "hidden" }}>
        <View style={{ height: 8, width: `${pct}%`, backgroundColor: colors.indigo }} />
      </View>
      <Label color={colors.muted}>{pct < 100 ? `Uploading · ${pct}%` : "Processing…"}</Label>
    </View>
  );
}

export const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  label: { fontFamily: fonts.mono, fontSize: 11, lineHeight: 16, letterSpacing: 1.6, textTransform: "uppercase", color: colors.ink },
  muted: { fontFamily: fonts.sans, fontSize: 15, lineHeight: 21, color: colors.muted },
  body: { fontFamily: fonts.sans, fontSize: 17, lineHeight: 24, color: "rgba(17,17,16,0.8)" },
  error: { fontFamily: fonts.sans, fontSize: 15, lineHeight: 21, color: colors.error },
  card: { backgroundColor: colors.paper },
  shadow: { shadowColor: "#000", shadowOpacity: 0.16, shadowRadius: 14, shadowOffset: { width: 0, height: 8 }, elevation: 6 },
  rule: { borderTopWidth: 1, borderStyle: "dashed", borderColor: "rgba(17,17,16,0.3)" },
  input: {
    fontFamily: fonts.sans,
    fontSize: 16,
    color: colors.ink,
    backgroundColor: colors.paper,
    borderColor: "rgba(17,17,16,0.25)",
    borderWidth: 1.5,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  button: { minHeight: 56, paddingHorizontal: 20, alignItems: "center", justifyContent: "center" },
  buttonText: { fontFamily: fonts.caps, fontSize: 22, lineHeight: 24, textTransform: "uppercase", letterSpacing: -0.2 },
});
