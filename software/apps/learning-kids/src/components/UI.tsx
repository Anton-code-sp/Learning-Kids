import React from 'react';
import { View, Text, StyleSheet, Image, ImageSourcePropType, ViewStyle } from 'react-native';
import { colors, radius, spacing } from '../theme/tokens';

export function Card({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function PrimaryButton({ label, onPress, tone = 'blue', icon }: { label: string; onPress: () => void; tone?: 'blue' | 'yellow'; icon?: string }) {
  const bg = tone === 'yellow' ? colors.yellow : colors.primary;
  const fg = tone === 'yellow' ? colors.text : colors.white;
  return (
    <Text onPress={onPress} style={[styles.btn, { backgroundColor: bg, color: fg }]}>
      {icon ? `${icon}  ` : ''}{label}
    </Text>
  );
}

export function Chip({ label, tone }: { label: string; tone: 'green' | 'orange' | 'gray' }) {
  const map = { green: [colors.greenBg, colors.green], orange: [colors.orangeBg, colors.orange], gray: [colors.grayBg, colors.gray] } as const;
  const [bg, fg] = map[tone];
  return <View style={[styles.chip, { backgroundColor: bg }]}><Text style={[styles.chipText, { color: fg }]}>{label}</Text></View>;
}

export function SectionTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <View style={{ marginBottom: spacing.md }}>
      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

export function Avatar({ source, size = 44 }: { source: ImageSourcePropType; size?: number }) {
  return <Image source={source} style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: '#E6EFFA' }} />;
}

export function IconBadge({ emoji, bg, size = 52 }: { emoji: string; bg: string; size?: number }) {
  return <View style={{ width: size, height: size, borderRadius: 14, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}><Text style={{ fontSize: size * 0.46 }}>{emoji}</Text></View>;
}

export function ProgressBar({ value, color = colors.purple }: { value: number; color?: string }) {
  return <View style={styles.track}><View style={[styles.fill, { width: `${Math.max(0, Math.min(100, value))}%`, backgroundColor: color }]} /></View>;
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.white, borderRadius: 20, padding: spacing.md, borderWidth: 1, borderColor: '#E5EEF9', shadowColor: colors.primary, shadowOpacity: 0.08, shadowRadius: 24, shadowOffset: { width: 0, height: 8 }, elevation: 3 },
  btn: { overflow: 'hidden', borderRadius: radius.pill, paddingVertical: 14, paddingHorizontal: 24, textAlign: 'center', fontSize: 16, fontWeight: '800' },
  chip: { alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 5, borderRadius: radius.pill },
  chipText: { fontSize: 12, fontWeight: '700' },
  title: { fontSize: 28, fontWeight: '800', color: colors.text },
  subtitle: { fontSize: 14, color: colors.textMuted, marginTop: 4 },
  track: { height: 10, backgroundColor: '#E7DDFB', borderRadius: radius.pill, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: radius.pill },
});
