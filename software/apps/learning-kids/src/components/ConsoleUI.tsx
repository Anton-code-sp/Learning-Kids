import React from "react";
import { Image, ImageSourcePropType, Pressable, StyleSheet, Text, View } from "react-native";
import { colors } from "../theme/tokens";
import { Icon, IconName } from "./Icon";

// Piezas visuales copiadas del estilo de la consola web (Bootstrap).

// "ink" es el color del ícono sobre su fondo suave.
const TONES = {
  blue: { bg: "#EDF5FF", icon: "#DCEBFF", ink: "#2F6FE4" },
  yellow: { bg: "#FFFBEF", icon: "#FFF0B8", ink: "#B98900" },
  green: { bg: "#F1FBF6", icon: "#D9F2E7", ink: "#2E9D6B" },
  lilac: { bg: "#F7F4FF", icon: "#E8E1FB", ink: "#7A5AD8" },
  orange: { bg: "#FFF8F0", icon: "#FBE9D2", ink: "#D9822B" },
  pink: { bg: "#FFF5F8", icon: "#FBE0E8", ink: "#D14D7A" },
} as const;
export type Tone = keyof typeof TONES;

export const todayLabel = () => {
  const text = new Date().toLocaleDateString("es-MX", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  return text.charAt(0).toUpperCase() + text.slice(1);
};

export function PageHead({ title, subtitle, badge }: { title: string; subtitle?: string; badge?: string }) {
  return (
    <View style={styles.pageHead}>
      <View style={{ flexShrink: 1 }}>
        <Text style={styles.pageTitle}>{title}</Text>
        {subtitle ? <Text style={styles.pageSub}>{subtitle}</Text> : null}
      </View>
      {badge ? <View style={[styles.badge, styles.inline]}><Icon name="calendar-outline" size={15} color={colors.primary} /><Text style={styles.badgeText}>{badge}</Text></View> : null}
    </View>
  );
}

export function MetricCard({ label, value, hint, icon, tone }: { label: string; value: string; hint: string; icon: IconName; tone: Tone }) {
  const t = TONES[tone];
  return (
    <Pressable style={({ hovered }: any) => [styles.metric, { backgroundColor: t.bg }, hovered && styles.metricHover]}>
      <View style={{ flexShrink: 1 }}>
        <Text style={styles.metricLabel}>{label}</Text>
        <Text style={styles.metricValue}>{value}</Text>
        <Text style={styles.metricHint}>{hint}</Text>
      </View>
      <View style={[styles.metricIcon, { backgroundColor: t.icon }]}><Icon name={icon} size={26} color={t.ink} /></View>
    </Pressable>
  );
}

export function MetricRow({ children }: { children: React.ReactNode }) {
  return <View style={styles.metricRow}>{children}</View>;
}

type Action = { label: string; icon?: IconName; onPress: () => void; primary?: boolean };

export function LkButton({ label, icon, onPress, primary = true }: Action) {
  const ink = primary ? "#fff" : colors.primary;
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ hovered }: any) => [styles.btn, styles.inline, primary ? styles.btnPrimary : styles.btnOutline, hovered && { transform: [{ translateY: -1 }] }]}>
      {icon ? <Icon name={icon} size={17} color={ink} /> : null}
      <Text style={[styles.btnText, { color: ink }]}>{label}</Text>
    </Pressable>
  );
}

export function HeroBanner({ overline, title, text, actions, image, compact }: { overline: string; title: string; text: string; actions: Action[]; image: ImageSourcePropType; compact?: boolean }) {
  return (
    <View style={[styles.hero, compact && { flexDirection: "column-reverse", alignItems: "center" }]}>
      <View style={{ flex: 1, minWidth: 0, alignItems: compact ? "center" : "flex-start" }}>
        <Text style={styles.overline}>{overline.toUpperCase()}</Text>
        <Text style={[styles.heroTitle, compact && { textAlign: "center" }]}>{title}</Text>
        <Text style={[styles.heroText, compact && { textAlign: "center" }]}>{text}</Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 14, justifyContent: compact ? "center" : "flex-start" }}>
          {actions.map((a) => <LkButton key={a.label} {...a} />)}
        </View>
      </View>
      <Image source={image} style={{ width: compact ? 150 : 210, height: compact ? 150 : 210, resizeMode: "contain" }} />
    </View>
  );
}

export function CardLk({ title, subtitle, right, children, style }: { title?: string; subtitle?: string; right?: React.ReactNode; children: React.ReactNode; style?: any }) {
  return (
    <View style={[styles.card, style]}>
      {title ? (
        <View style={styles.cardHead}>
          <View style={{ flexShrink: 1 }}>
            <Text style={styles.cardTitle}>{title}</Text>
            {subtitle ? <Text style={styles.cardSub}>{subtitle}</Text> : null}
          </View>
          {right}
        </View>
      ) : null}
      {children}
    </View>
  );
}

export function SuccessChip({ label }: { label: string }) {
  return <View style={[styles.chip, styles.inline, { gap: 4 }]}><Icon name="checkmark-circle" size={14} color="#2E9D6B" /><Text style={styles.chipText}>{label}</Text></View>;
}

export function SummaryRow({ icon, label, value }: { icon: IconName; label: string; value: string }) {
  return (
    <View style={styles.summaryRow}>
      <View style={[styles.inline, { gap: 10 }]}><Icon name={icon} size={18} color="#6F86AD" /><Text style={styles.summaryLabel}>{label}</Text></View>
      <Text style={styles.summaryValue} numberOfLines={1}>{value}</Text>
    </View>
  );
}

const shadow = { shadowColor: "#2F6FE4", shadowOpacity: 0.08, shadowRadius: 24, shadowOffset: { width: 0, height: 8 } };

const styles = StyleSheet.create({
  inline: { flexDirection: "row", alignItems: "center", gap: 7 },
  pageHead: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-start", gap: 12, marginBottom: 20 },
  pageTitle: { fontSize: 30, fontWeight: "800", color: "#223A66" },
  pageSub: { marginTop: 4, color: colors.textMuted, fontWeight: "600" },
  badge: { backgroundColor: "#fff", borderWidth: 1, borderColor: "#DCE9FA", borderRadius: 999, paddingVertical: 9, paddingHorizontal: 15 },
  badgeText: { color: colors.primary, fontWeight: "800", fontSize: 13 },
  metricRow: { flexDirection: "row", flexWrap: "wrap", gap: 16, marginBottom: 20 },
  metric: { flexGrow: 1, flexBasis: 210, minHeight: 120, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12, padding: 20, borderRadius: 20, borderWidth: 1, borderColor: "#E6EEFA", ...shadow },
  metricHover: { transform: [{ translateY: -3 }], shadowOpacity: 0.14 },
  metricLabel: { fontSize: 13, fontWeight: "800", color: "#5E7193", marginBottom: 6 },
  metricValue: { fontSize: 32, fontWeight: "800", color: colors.text },
  metricHint: { fontSize: 12, color: colors.textMuted, marginTop: 6, fontWeight: "600" },
  metricIcon: { width: 56, height: 56, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  hero: { flexDirection: "row", alignItems: "center", gap: 20, padding: 24, borderRadius: 24, borderWidth: 1, borderColor: "#DEEAFB", backgroundColor: "#F2F8FF", overflow: "hidden", ...shadow },
  overline: { fontSize: 12, fontWeight: "800", color: colors.primary, letterSpacing: 1, marginBottom: 6 },
  heroTitle: { fontSize: 25, fontWeight: "800", color: "#234C9E", marginBottom: 6 },
  heroText: { color: colors.textMuted, fontWeight: "600", lineHeight: 26 },
  btn: { borderRadius: 999, paddingVertical: 10, paddingHorizontal: 18, borderWidth: 1.5 },
  btnPrimary: { backgroundColor: colors.primary, borderColor: colors.primary, shadowColor: colors.primary, shadowOpacity: 0.22, shadowRadius: 16, shadowOffset: { width: 0, height: 6 } },
  btnOutline: { backgroundColor: "#fff", borderColor: "#B9D0F7" },
  btnText: { fontWeight: "700", fontSize: 14 },
  card: { backgroundColor: "#fff", borderWidth: 1, borderColor: "#E5EEF9", borderRadius: 20, padding: 20, ...shadow },
  cardHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 10, marginBottom: 14 },
  cardTitle: { fontSize: 17, fontWeight: "800", color: colors.text },
  cardSub: { fontSize: 13, color: colors.textMuted, fontWeight: "600", marginTop: 2 },
  chip: { backgroundColor: "#E3F6EC", borderRadius: 999, paddingVertical: 5, paddingHorizontal: 11 },
  chipText: { color: "#2E9D6B", fontWeight: "800", fontSize: 12 },
  summaryRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 12, paddingVertical: 9 },
  summaryLabel: { color: "#4F6488", fontWeight: "700", fontSize: 14 },
  summaryValue: { color: colors.text, fontWeight: "800", fontSize: 14, flexShrink: 1 },
});
