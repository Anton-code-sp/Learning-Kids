import React, { useState } from "react";
import { Image, Modal, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors } from "../theme/tokens";
import { images } from "../theme/assets";
import { Icon, IconName } from "./Icon";

// En pantallas de computadora se usa el diseño de escritorio.
export const WIDE = 900;
// Alto de la barra superior en el celular (sin contar la barra de estado).
export const TOP_BAR = 60;
export const useIsWide = () => useWindowDimensions().width >= WIDE;

export type NavItem = { key: string; label: string; icon: IconName };

type MenuProps = {
  open: boolean;
  onClose: () => void;
  name: string;
  role: string;
  items: NavItem[];
  active: string;
  onSelect: (key: string) => void;
  onLogout: () => void;
  // Alto de la barra superior bajo la que se abre el menú.
  barHeight?: number;
};

// Menú desplegable que aparece bajo la barra superior; se cierra al tocar fuera.
// En el celular se abre debajo de la barra de estado y de la barra superior.
export function DropdownMenu({ open, onClose, name, role, items, active, onSelect, onLogout, barHeight = TOP_BAR }: MenuProps) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={open} transparent animationType="fade" statusBarTranslucent onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Cerrar menú">
        <Pressable style={[styles.menu, { top: insets.top + barHeight + 6 }]} onPress={() => {}}>
          <View style={styles.menuHead}>
            <Text style={styles.menuName} numberOfLines={1}>{name}</Text>
            <Text style={styles.menuRole}>{role}</Text>
          </View>
          {items.map((it) => {
            const on = it.key === active;
            return (
              <Pressable key={it.key} accessibilityRole="button" onPress={() => { onClose(); onSelect(it.key); }} style={[styles.menuItem, on && styles.menuItemOn]}>
                <Icon name={it.icon} size={20} color={on ? colors.primary : "#5E7193"} />
                <Text style={[styles.menuText, on && { color: colors.primary, fontWeight: "800" }]}>{it.label}</Text>
              </Pressable>
            );
          })}
          <View style={styles.divider} />
          <Pressable accessibilityRole="button" onPress={() => { onClose(); onLogout(); }} style={styles.menuItem}>
            <Icon name="log-out-outline" size={20} color="#D64545" />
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
      <Icon name="menu" size={24} color={colors.text} />
    </Pressable>
  );
}

export function TopBar({ title, onBack, onMenu }: { title: string; onBack?: () => void; onMenu: () => void }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.topBar, { height: TOP_BAR + insets.top, paddingTop: insets.top }]}>
      {onBack ? (
        <Pressable accessibilityRole="button" accessibilityLabel="Regresar" onPress={onBack} style={styles.iconBtn} hitSlop={8}>
          <Icon name="chevron-back" size={24} color={colors.primary} />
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
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.tabs, { paddingBottom: 8 + insets.bottom }]}>
      {items.map((it) => {
        const on = it.key === active;
        return (
          <Pressable key={it.key} accessibilityRole="tab" accessibilityState={{ selected: on }} onPress={() => onSelect(it.key)} style={styles.tab}>
            <View style={[styles.tabIcon, on && { backgroundColor: "#EAF2FF" }]}>
              <Icon name={it.icon} size={22} color={on ? colors.primary : "#8A9BB8"} />
            </View>
            <Text style={[styles.tabText, on && { color: colors.primary, fontWeight: "800" }]}>{it.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export const STUDENT_TABS: NavItem[] = [
  { key: "home", label: "Inicio", icon: "home-outline" },
  { key: "projects", label: "Proyectos", icon: "folder-open-outline" },
  { key: "chat", label: "Louz", icon: "chatbubbles-outline" },
  { key: "progress", label: "Progreso", icon: "stats-chart-outline" },
];
const STUDENT_MENU: NavItem[] = [...STUDENT_TABS, { key: "config", label: "Mi cuenta", icon: "settings-outline" }];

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
            <Icon name={it.icon} size={collapsed ? 22 : 20} color={on ? colors.primary : "#5E7193"} />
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
        <Icon name="log-out-outline" size={20} color="#8A5A5A" />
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
            <Icon name="menu" size={22} color={colors.text} />
          </Pressable>
          {onBack ? (
            <Pressable accessibilityRole="button" accessibilityLabel="Regresar" onPress={onBack} style={styles.iconBtn}>
              <Icon name="chevron-back" size={24} color={colors.primary} />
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
  authPoint: { flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: "rgba(255,255,255,0.85)", paddingVertical: 12, paddingHorizontal: 14, borderRadius: 16, borderWidth: 1, borderColor: "rgba(255,255,255,0.9)" },
  authPointIcon: { width: 40, height: 40, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  authPointTitle: { fontSize: 15, fontWeight: "800", color: colors.text },
  authPointText: { fontSize: 13, fontWeight: "600", color: colors.textMuted, marginTop: 2 },
  cloud: { position: "absolute", width: 130, height: 78, resizeMode: "contain", opacity: 0.9 },
  divider: { height: 1, backgroundColor: "#EEF2F8", marginVertical: 6 },
});

const AUTH_POINTS: { icon: IconName; title: string; text: string; bg: string; ink: string }[] = [
  { icon: "folder-open-outline", title: "Tus proyectos y actividades", text: "Todo lo de tu clase en un solo lugar", bg: "#DCEBFF", ink: "#2F6FE4" },
  { icon: "sparkles-outline", title: "Louz te ayuda a estudiar", text: "Pregúntale lo que no entiendas", bg: "#D9F2E7", ink: "#2E9D6B" },
  { icon: "trending-up-outline", title: "Mira cómo avanzas", text: "Tus calificaciones y entregas", bg: "#FFF0B8", ink: "#B98900" },
];

// Inicio de sesión y registro: en computadora, Louz a la izquierda y el formulario a la derecha.
export function AuthFrame({ hero, children }: { hero: React.ReactNode; children: React.ReactNode }) {
  const wide = useIsWide();
  const insets = useSafeAreaInsets();
  if (!wide) {
    return (
      <ScrollView style={{ flex: 1, backgroundColor: colors.bgTop }} contentContainerStyle={{ padding: 24, paddingTop: 24 + insets.top, paddingBottom: 40 + insets.bottom, flexGrow: 1, justifyContent: "center" }} keyboardShouldPersistTaps="handled">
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
        <View style={{ gap: 10, marginTop: 18, width: "100%", maxWidth: 380 }}>
          {AUTH_POINTS.map((p) => (
            <View key={p.title} style={styles.authPoint}>
              <View style={[styles.authPointIcon, { backgroundColor: p.bg }]}><Icon name={p.icon} size={20} color={p.ink} /></View>
              <View style={{ flex: 1 }}>
                <Text style={styles.authPointTitle}>{p.title}</Text>
                <Text style={styles.authPointText}>{p.text}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 40, flexGrow: 1, justifyContent: "center" }} keyboardShouldPersistTaps="handled">
        <View style={{ width: "100%", maxWidth: 440, alignSelf: "center" }}>{hero}{children}</View>
      </ScrollView>
    </View>
  );
}
