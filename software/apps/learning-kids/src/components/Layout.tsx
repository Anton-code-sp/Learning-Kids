import React, { useState } from "react";
import { Image, Modal, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { colors } from "../theme/tokens";
import { images } from "../theme/assets";

// En pantallas de computadora se usa el diseño de escritorio.
export const WIDE = 900;
export const useIsWide = () => useWindowDimensions().width >= WIDE;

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
  maxWidth?: number;
  children: React.ReactNode;
};

// Se recuerda entre pantallas si el menú lateral está contraído.
let sidebarCollapsed = false;

type SidebarProps = { items: NavItem[]; role: string; active: string; onNav: (key: string) => void; onLogout: () => void; userName: string; collapsed: boolean };

function Sidebar({ items, role, active, onNav, onLogout, userName, collapsed }: SidebarProps) {
  const initials = userName.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("") || "LK";
  const itemStyle = ({ hovered }: any, on: boolean) => [styles.sideItem, collapsed && styles.sideItemSmall, hovered && !on && { backgroundColor: "#F3F7FD" }, on && (collapsed ? styles.sideItemOnSmall : styles.sideItemOn)];
  return (
    <View style={[styles.sidebar, collapsed && { width: 84, paddingHorizontal: 10 }]}>
      <View style={[styles.brand, collapsed && { justifyContent: "center", paddingHorizontal: 0 }]}>
        <Image source={images.logo} style={{ width: 46, height: 46, resizeMode: "contain" }} />
        {collapsed ? null : (
          <View>
            <Text style={styles.brandName}>Learning Kids</Text>
            <Text style={styles.brandSub}>{role === "Alumno" ? "Mi espacio" : role === "Docente" ? "Consola docente" : "Administración"}</Text>
          </View>
        )}
      </View>
      {collapsed ? null : <Text style={styles.sideLabel}>MENÚ</Text>}
      {items.map((it) => {
        const on = it.key === active;
        return (
          <Pressable key={it.key} accessibilityRole="button" accessibilityLabel={it.label} onPress={() => onNav(it.key)} style={(state) => itemStyle(state, on)}>
            <Text style={[styles.menuIcon, collapsed && { fontSize: 22 }]}>{it.icon}</Text>
            {collapsed ? null : <Text style={[styles.sideText, on && { color: colors.primary }]}>{it.label}</Text>}
          </Pressable>
        );
      })}
      <View style={{ flex: 1 }} />
      <View style={[styles.sideUser, collapsed && { justifyContent: "center", paddingHorizontal: 0 }]}>
        <View style={styles.initials}><Text style={{ color: colors.primary, fontWeight: "800" }}>{initials}</Text></View>
        {collapsed ? null : (
          <View style={{ flex: 1 }}>
            <Text style={{ fontWeight: "800", color: colors.text }} numberOfLines={1}>{userName}</Text>
            <Text style={{ fontSize: 12, color: colors.textMuted }}>{role}</Text>
          </View>
        )}
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel="Cerrar sesión" onPress={onLogout} style={(state) => itemStyle(state, false)}>
        <Text style={styles.menuIcon}>🚪</Text>
        {collapsed ? null : <Text style={[styles.sideText, { color: "#8A5A5A" }]}>Cerrar sesión</Text>}
      </Pressable>
    </View>
  );
}

type DesktopShellProps = {
  items: NavItem[];
  role: string;
  active: string;
  onNav: (key: string) => void;
  onLogout: () => void;
  userName: string;
  title: string;
  onBack?: () => void;
  scroll?: boolean;
  maxWidth?: number;
  children: React.ReactNode;
};

const today = () => {
  const text = new Date().toLocaleDateString("es-MX", { weekday: "long", day: "numeric", month: "long" });
  return text.charAt(0).toUpperCase() + text.slice(1);
};

// Diseño de computadora para alumnos, docentes y administradores.
export function DesktopShell({ items, role, active, onNav, onLogout, userName, title, onBack, scroll = true, maxWidth = 1080, children }: DesktopShellProps) {
  const [collapsed, setCollapsed] = useState(sidebarCollapsed);
  const toggle = () => { sidebarCollapsed = !collapsed; setCollapsed(!collapsed); };
  return (
    <View style={[styles.page, { flexDirection: "row", backgroundColor: "#EEF6FF" }]}>
      <Sidebar items={items} role={role} active={active} onNav={onNav} onLogout={onLogout} userName={userName} collapsed={collapsed} />
      <View style={{ flex: 1, minWidth: 0 }}>
        <View style={styles.deskHeader}>
          <Pressable accessibilityRole="button" accessibilityLabel={collapsed ? "Mostrar menú" : "Ocultar menú"} onPress={toggle} style={styles.iconBtn}>
            <Text style={{ fontSize: 20, color: colors.text, fontWeight: "800" }}>☰</Text>
          </Pressable>
          {onBack ? (
            <Pressable accessibilityRole="button" accessibilityLabel="Regresar" onPress={onBack} style={styles.iconBtn}>
              <Text style={{ fontSize: 26, color: colors.primary, fontWeight: "800", marginTop: -3 }}>‹</Text>
            </Pressable>
          ) : null}
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={styles.deskTitle} numberOfLines={1}>{title}</Text>
            <Text style={{ color: colors.textMuted, fontSize: 13, fontWeight: "600" }} numberOfLines={1}>{role === "Alumno" ? today() : `Learning Kids · ${role === "Docente" ? "Consola docente" : "Administración"}`}</Text>
          </View>
          <View style={styles.topUser}>
            <View style={styles.avatarSm}><Text style={{ color: "#6A5200", fontWeight: "800" }}>{userName.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("") || "LK"}</Text></View>
            <View>
              <Text style={{ fontWeight: "800", color: colors.text, fontSize: 14 }} numberOfLines={1}>{userName}</Text>
              <Text style={{ fontWeight: "700", color: colors.textMuted, fontSize: 12 }}>{role}</Text>
            </View>
          </View>
        </View>
        {scroll ? (
          <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 28, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
            <View style={{ width: "100%", maxWidth, alignSelf: "center" }}>{children}</View>
          </ScrollView>
        ) : (
          <View style={{ flex: 1, minHeight: 0, padding: 24 }}>
            <View style={[styles.deskCard, { maxWidth }]}>{children}</View>
          </View>
        )}
      </View>
    </View>
  );
}

// Estructura común del alumno: barra superior, contenido y pestañas inferiores.
export function StudentLayout({ title, active, onBack, onNav, onLogout, userName, scroll = true, maxWidth = 1080, children }: StudentLayoutProps) {
  const [open, setOpen] = useState(false);
  const wide = useIsWide();
  if (wide) {
    return (
      <DesktopShell items={STUDENT_MENU} role="Alumno" active={active} onNav={onNav} onLogout={onLogout} userName={userName} title={title} onBack={onBack} scroll={scroll} maxWidth={maxWidth}>
        {children}
      </DesktopShell>
    );
  }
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
  iconBtn: { width: 44, height: 44, borderRadius: 14, alignItems: "center", justifyContent: "center", backgroundColor: "#fff", borderWidth: 1.5, borderColor: "#D7E6FA" },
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
  sidebar: { width: 260, backgroundColor: "rgba(255,255,255,0.92)", borderRightWidth: 1, borderRightColor: "#E1EBF8", paddingHorizontal: 12, paddingBottom: 14 },
  brandName: { fontSize: 19, fontWeight: "800", color: colors.primary },
  brandSub: { fontSize: 12, fontWeight: "700", color: colors.textMuted },
  sideText: { fontSize: 15, fontWeight: "700", color: "#516785" },
  topUser: { flexDirection: "row", alignItems: "center", gap: 10 },
  avatarSm: { width: 42, height: 42, borderRadius: 14, backgroundColor: "#FFE27A", borderWidth: 2, borderColor: "#fff", alignItems: "center", justifyContent: "center", shadowColor: "#FFD54A", shadowOpacity: 0.3, shadowRadius: 10, shadowOffset: { width: 0, height: 4 } },
  brand: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 10, paddingTop: 18, paddingBottom: 14, marginHorizontal: -12, borderBottomWidth: 1, borderBottomColor: "#EAF1FB", marginBottom: 6 },
  sideLabel: { fontSize: 11, fontWeight: "800", color: "#8A9AB6", letterSpacing: 1, marginHorizontal: 12, marginTop: 10, marginBottom: 8 },
  sideItem: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 11, paddingHorizontal: 14, borderRadius: 14, marginBottom: 3 },
  sideItemSmall: { justifyContent: "center", paddingHorizontal: 0, gap: 0 },
  sideItemOnSmall: { backgroundColor: "#EAF2FF" },
  dateChip: { backgroundColor: "#F1F6FD", borderRadius: 999, paddingVertical: 8, paddingHorizontal: 14, borderWidth: 1, borderColor: colors.border },
  sideItemOn: { backgroundColor: "#E6EFFD", borderLeftWidth: 3, borderLeftColor: colors.primary, paddingLeft: 11 },
  sideLouz: { width: 120, height: 120, resizeMode: "contain", alignSelf: "center", marginTop: "auto", marginBottom: 10, opacity: 0.95 },
  sideUser: { flexDirection: "row", alignItems: "center", gap: 10, padding: 10, marginTop: 6, borderTopWidth: 1, borderTopColor: "#EAF1FB" },
  initials: { width: 40, height: 40, borderRadius: 20, backgroundColor: "#EAF2FF", alignItems: "center", justifyContent: "center" },
  deskHeader: { height: 72, flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 24, backgroundColor: "rgba(255,255,255,0.8)", borderBottomWidth: 1, borderBottomColor: "#E3ECF9" },
  deskTitle: { fontSize: 18, fontWeight: "800", color: colors.text },
  deskCard: { flex: 1, width: "100%", alignSelf: "center", backgroundColor: "#fff", borderRadius: 22, borderWidth: 1, borderColor: colors.border, overflow: "hidden" },
  authHero: { flex: 1.1, alignItems: "center", justifyContent: "center", padding: 40, backgroundColor: "#CFE6FF", overflow: "hidden" },
  authTitle: { fontSize: 28, fontWeight: "900", color: colors.primary, textAlign: "center" },
  authPoint: { fontSize: 16, fontWeight: "700", color: colors.text, backgroundColor: "rgba(255,255,255,0.75)", paddingVertical: 10, paddingHorizontal: 16, borderRadius: 14 },
  cloud: { position: "absolute", width: 130, height: 78, resizeMode: "contain", opacity: 0.9 },
  divider: { height: 1, backgroundColor: "#EEF2F8", marginVertical: 6 },
});

// Inicio de sesión y registro: en computadora, Louz a la izquierda y el formulario a la derecha.
export function AuthFrame({ hero, children }: { hero: React.ReactNode; children: React.ReactNode }) {
  const wide = useIsWide();
  if (!wide) {
    return (
      <ScrollView style={{ flex: 1, backgroundColor: colors.bgTop }} contentContainerStyle={{ padding: 24, paddingBottom: 40, flexGrow: 1, justifyContent: "center" }} keyboardShouldPersistTaps="handled">
        <View style={{ width: "100%", maxWidth: 480, alignSelf: "center" }}>{hero}{children}</View>
      </ScrollView>
    );
  }
  return (
    <View style={{ flex: 1, flexDirection: "row", backgroundColor: colors.bgTop }}>
      <View style={styles.authHero}>
        <Image source={images.nube} style={[styles.cloud, { top: 50, left: 40 }]} />
        <Image source={images.nube} style={[styles.cloud, { top: 140, right: 50, width: 90, height: 55 }]} />
        <Image source={images.logo} style={{ width: 320, height: 120, resizeMode: "contain" }} />
        <Image source={images.louzLeyendo} style={{ width: 280, height: 280, resizeMode: "contain", marginVertical: 8 }} />
        <Text style={styles.authTitle}>¡Aprende, juega y descubre!</Text>
        <View style={{ gap: 10, marginTop: 18 }}>
          {["📚 Tus proyectos y actividades", "🤖 Louz te ayuda a estudiar", "📊 Mira cómo avanzas"].map((t) => (
            <Text key={t} style={styles.authPoint}>{t}</Text>
          ))}
        </View>
      </View>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 40, flexGrow: 1, justifyContent: "center" }} keyboardShouldPersistTaps="handled">
        <View style={{ width: "100%", maxWidth: 440, alignSelf: "center" }}>{hero}{children}</View>
      </ScrollView>
    </View>
  );
}
