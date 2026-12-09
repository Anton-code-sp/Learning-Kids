import React, { useState } from "react";
import { Image, Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { colors } from "../theme/tokens";
import { images } from "../theme/assets";

export type NavItem = { key: string; label: string; icon: string };

type MenuProps = {
  open: boolean;
  onClose: () => void;
  name: string;
  role: string;
  items: NavItem[];
  active: string;
  onSelect: (key: string) => void;
  onLogout: () => void;
};

// Menú desplegable que aparece bajo la barra superior; se cierra al tocar fuera.
export function DropdownMenu({ open, onClose, name, role, items, active, onSelect, onLogout }: MenuProps) {
  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Cerrar menú">
        <Pressable style={styles.menu} onPress={() => {}}>
          <View style={styles.menuHead}>
            <Text style={styles.menuName} numberOfLines={1}>{name}</Text>
            <Text style={styles.menuRole}>{role}</Text>
          </View>
          {items.map((it) => {
            const on = it.key === active;
            return (
              <Pressable key={it.key} accessibilityRole="button" onPress={() => { onClose(); onSelect(it.key); }} style={[styles.menuItem, on && styles.menuItemOn]}>
                <Text style={styles.menuIcon}>{it.icon}</Text>
                <Text style={[styles.menuText, on && { color: colors.primary, fontWeight: "800" }]}>{it.label}</Text>
              </Pressable>
            );
          })}
          <View style={styles.divider} />
          <Pressable accessibilityRole="button" onPress={() => { onClose(); onLogout(); }} style={styles.menuItem}>
            <Text style={styles.menuIcon}>🚪</Text>
            <Text style={[styles.menuText, { color: "#D64545" }]}>Cerrar sesión</Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

function MenuButton({ onPress, label }: { onPress: () => void; label: string }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={styles.iconBtn} hitSlop={8}>
      <Text style={{ fontSize: 22, color: colors.text, fontWeight: "800" }}>☰</Text>
    </Pressable>
  );
}

export function TopBar({ title, onBack, onMenu }: { title: string; onBack?: () => void; onMenu: () => void }) {
  return (
    <View style={styles.topBar}>
      {onBack ? (
        <Pressable accessibilityRole="button" accessibilityLabel="Regresar" onPress={onBack} style={styles.iconBtn} hitSlop={8}>
          <Text style={{ fontSize: 26, color: colors.primary, fontWeight: "800", marginTop: -3 }}>‹</Text>
        </Pressable>
      ) : (
        <Image source={images.logo} style={{ width: 44, height: 44, resizeMode: "contain" }} />
      )}
      <Text style={styles.topTitle} numberOfLines={1}>{title}</Text>
      <MenuButton onPress={onMenu} label="Abrir menú" />
    </View>
  );
}

export function BottomTabs({ items, active, onSelect }: { items: NavItem[]; active: string; onSelect: (key: string) => void }) {
  return (
    <View style={styles.tabs}>
      {items.map((it) => {
        const on = it.key === active;
        return (
          <Pressable key={it.key} accessibilityRole="tab" accessibilityState={{ selected: on }} onPress={() => onSelect(it.key)} style={styles.tab}>
            <View style={[styles.tabIcon, on && { backgroundColor: "#EAF2FF" }]}>
              <Text style={{ fontSize: 20, opacity: on ? 1 : 0.55 }}>{it.icon}</Text>
            </View>
            <Text style={[styles.tabText, on && { color: colors.primary, fontWeight: "800" }]}>{it.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export const STUDENT_TABS: NavItem[] = [
  { key: "home", label: "Inicio", icon: "🏠" },
  { key: "projects", label: "Proyectos", icon: "📚" },
  { key: "chat", label: "Louz", icon: "🤖" },
  { key: "progress", label: "Progreso", icon: "📊" },
];
const STUDENT_MENU: NavItem[] = [...STUDENT_TABS, { key: "config", label: "Mi cuenta", icon: "⚙️" }];

type StudentLayoutProps = {
  title: string;
  active: string;
  onBack?: () => void;
  onNav: (key: string) => void;
  onLogout: () => void;
  userName: string;
  scroll?: boolean;
  children: React.ReactNode;
};

// Estructura común del alumno: barra superior, contenido y pestañas inferiores.
export function StudentLayout({ title, active, onBack, onNav, onLogout, userName, scroll = true, children }: StudentLayoutProps) {
  const [open, setOpen] = useState(false);
  return (
    <View style={styles.page}>
      <TopBar title={title} onBack={onBack} onMenu={() => setOpen(true)} />
      {scroll ? (
        <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.inner}>{children}</View>
        </ScrollView>
      ) : (
        <View style={[{ flex: 1, minHeight: 0 }, styles.inner]}>{children}</View>
      )}
      <BottomTabs items={STUDENT_TABS} active={active} onSelect={onNav} />
      <DropdownMenu open={open} onClose={() => setOpen(false)} name={userName} role="Alumno" items={STUDENT_MENU} active={active} onSelect={onNav} onLogout={onLogout} />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#F4F9FF" },
  content: { padding: 16, paddingBottom: 28 },
  inner: { width: "100%", maxWidth: 680, alignSelf: "center" },
  topBar: { height: 60, flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 12, backgroundColor: "#fff", borderBottomWidth: 1, borderBottomColor: colors.border },
  topTitle: { flex: 1, fontSize: 19, fontWeight: "800", color: colors.text },
  iconBtn: { width: 44, height: 44, borderRadius: 14, alignItems: "center", justifyContent: "center", backgroundColor: "#F1F6FD" },
  tabs: { flexDirection: "row", backgroundColor: "#fff", borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 6, paddingBottom: 8 },
  tab: { flex: 1, alignItems: "center", minHeight: 52 },
  tabIcon: { paddingHorizontal: 16, paddingVertical: 3, borderRadius: 999 },
  tabText: { fontSize: 12, marginTop: 2, color: colors.gray, fontWeight: "600" },
  backdrop: { flex: 1, backgroundColor: "rgba(20,35,70,0.25)" },
  menu: { position: "absolute", top: 64, right: 10, width: 270, maxWidth: "94%", backgroundColor: "#fff", borderRadius: 18, padding: 8, shadowColor: "#16324F", shadowOpacity: 0.18, shadowRadius: 18, shadowOffset: { width: 0, height: 8 }, elevation: 8 },
  menuHead: { paddingHorizontal: 12, paddingTop: 8, paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: "#EEF2F8", marginBottom: 6 },
  menuName: { fontWeight: "800", fontSize: 16, color: colors.text },
  menuRole: { color: colors.textMuted, fontSize: 12, marginTop: 2 },
  menuItem: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 12, paddingHorizontal: 12, borderRadius: 12, minHeight: 46 },
  menuItemOn: { backgroundColor: "#EAF2FF" },
  menuIcon: { width: 24, fontSize: 18, textAlign: "center" },
  menuText: { fontSize: 15, color: colors.text, fontWeight: "600" },
  divider: { height: 1, backgroundColor: "#EEF2F8", marginVertical: 6 },
});
