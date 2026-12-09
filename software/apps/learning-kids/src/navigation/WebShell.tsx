import React, { useState } from 'react';
import { View, Text, Pressable, ScrollView, Image, StyleSheet, TextInput } from 'react-native';
import { colors, radius, spacing } from '../theme/tokens';
import { images } from '../theme/assets';
import { Card, Chip, SectionTitle, Avatar, IconBadge, PrimaryButton } from '../components/UI';

type Role = 'docente' | 'alumno' | 'admin';
type Screen =
  | 'webTeacherHome'
  | 'webGroups'
  | 'webCreateProject'
  | 'webContent'
  | 'webActivities'
  | 'webLouz'
  | 'webAdminHome'
  | 'webUsers'
  | 'webDevices'
  | 'webAdminGroups'
  | 'login';

type Props = {
  screen: Screen;
  setScreen: (s: any) => void;
  role: Role;
  isWide: boolean;
  userName?: string;
  onLogout?: () => void;
};

const teacherMenu: { k: Screen; label: string; icon: string }[] = [
  { k: 'webTeacherHome', label: 'Inicio', icon: '??' },
  { k: 'webGroups', label: 'Mis Grupos', icon: '??' },
  { k: 'webCreateProject', label: 'Proyectos', icon: '??' },
  { k: 'webContent', label: 'Contenido', icon: '??' },
  { k: 'webActivities', label: 'Actividades', icon: '??' },
  { k: 'webLouz', label: 'Louz', icon: '??' },
];
const adminMenu: { k: Screen; label: string; icon: string }[] = [
  { k: 'webAdminHome', label: 'Inicio', icon: '??' },
  { k: 'webUsers', label: 'Usuarios', icon: '??' },
  { k: 'webAdminGroups', label: 'Grupos', icon: '??' },
  { k: 'webDevices', label: 'Dispositivos Louz', icon: '??' },
];

export function WebShell({ screen, setScreen, role, isWide, userName, onLogout }: Props) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menu = role === 'admin' ? adminMenu : teacherMenu;
  const displayName = userName?.trim() || (role === 'admin' ? 'Administrador' : 'Profe');
  const topName = role === 'admin' ? displayName : (displayName.toLowerCase().startsWith('profa') || displayName.toLowerCase().startsWith('profe') ? displayName : `Profa. ${displayName}`);
  const userRole = role === 'admin' ? 'Administrador' : 'Docente';
  const current = menu.find((m) => m.k === screen)?.label || 'Men?';

  return (
    <View style={{ flex: 1, backgroundColor: '#F6FAFF' }}>
      <View style={styles.topbar}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Image source={images.logo} style={{ width: 130, height: 52, resizeMode: 'contain' }} />
          <View>
            <Pressable onPress={() => setMenuOpen((v) => !v)} style={styles.menuTrigger}>
              <Text style={{ fontSize: 16, color: colors.primary, fontWeight: '800' }}>?  {current}</Text>
              <Text style={{ color: colors.textMuted, marginLeft: 6 }}>{menuOpen ? '?' : '?'}</Text>
            </Pressable>
          </View>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Avatar source={images.usuario} size={40} />
          <View>
            <Text style={{ fontWeight: '800', color: colors.text }}>{topName}</Text>
            <Text style={{ color: colors.textMuted, fontSize: 12 }}>{userRole}</Text>
          </View>
        </View>
      </View>

      {menuOpen ? (
        <View style={styles.dropdownWrap}>
          <View style={styles.dropdown}>
            {menu.map((m) => {
              const on = screen === m.k;
              return (
                <Pressable
                  key={m.k}
                  onPress={() => {
                    setScreen(m.k);
                    setMenuOpen(false);
                  }}
                  style={[styles.menuItem, on && styles.menuItemOn]}
                >
                  <Text style={{ width: 24, fontSize: 16 }}>{m.icon}</Text>
                  <Text style={{ color: on ? colors.primary : colors.text, fontWeight: on ? '800' : '600' }}>{m.label}</Text>
                </Pressable>
              );
            })}
            <View style={{ height: 1, backgroundColor: '#EEF2F8', marginVertical: 6 }} />
            <Pressable
              onPress={() => {
                setMenuOpen(false);
                if (onLogout) onLogout();
                else setScreen('login');
              }}
              style={styles.menuItem}
            >
              <Text style={{ width: 24, fontSize: 16 }}>?</Text>
              <Text style={{ color: colors.textMuted, fontWeight: '600' }}>Cerrar sesi?n</Text>
            </Pressable>
          </View>
        </View>
      ) : null}

      <ScrollView contentContainerStyle={styles.pageScroll}>
        <View style={styles.pageInner}>{renderWeb(screen, setScreen, displayName)}</View>
      </ScrollView>
    </View>
  );
}

function Stat({ label, value, tint }: { label: string; value: string; tint: string }) {
  return (
    <Card style={{ flex: 1, minWidth: 170, backgroundColor: tint }}>
      <Text style={{ color: colors.textMuted, fontWeight: '700' }}>{label}</Text>
      <Text style={{ fontSize: 34, fontWeight: '800', color: colors.text, marginTop: 8 }}>{value}</Text>
    </Card>
  );
}

function renderWeb(screen: Screen, setScreen: (s: any) => void, displayName: string) {
  if (screen === 'webTeacherHome')
    return (
      <View>
        <View style={{ alignItems: 'center', marginBottom: 8 }}>
          <Text style={styles.h1}>?Hola, {displayName}! ??</Text>
          <Text style={styles.muted}>Aqu? tienes un resumen de tu actividad</Text>
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14, marginTop: 18, justifyContent: 'center' }}>
          <Stat label="Mis Grupos" value="2" tint="#EAF2FF" />
          <Stat label="Proyectos" value="3" tint="#EAF8EE" />
          <Stat label="Actividades pendientes" value="5" tint="#FBEBDD" />
          <Stat label="Conversaciones con Louz" value="12" tint="#F0EAFB" />
        </View>
        <Card style={{ marginTop: 22, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' }}>
          <View style={{ flex: 1, minWidth: 220, paddingRight: 16 }}>
            <Text style={{ fontSize: 24, fontWeight: '800', color: colors.text }}>?Sigamos construyendo aprendizajes incre?bles!</Text>
            <Text style={{ color: colors.textMuted, marginTop: 8 }}>Publica contenido, revisa entregas y acompa?a a tu grupo con Louz.</Text>
          </View>
          <Image source={images.louzLaptop} style={{ width: 180, height: 180, resizeMode: 'contain' }} />
        </Card>
      </View>
    );
  if (screen === 'webGroups')
    return (
      <View>
        <View style={styles.rowBetween}>
          <SectionTitle title="Mis Grupos" subtitle="Gestiona tus grupos y consulta su actividad" />
          <PrimaryButton label="+ Crear Grupo" onPress={() => {}} tone="blue" />
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14, justifyContent: 'center' }}>
          {[
            { n: '5.? A', s: 24, p: 'Conociendo los ecosistemas' },
            { n: '5.? B', s: 22, p: 'Nuestro planeta' },
          ].map((g) => (
            <Card key={g.n} style={{ width: 340, maxWidth: '100%' }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <IconBadge emoji="??" bg="#EAF2FF" />
                <Chip label="Activo" tone="green" />
              </View>
              <Text style={{ fontSize: 24, fontWeight: '800', color: colors.text, marginTop: 14 }}>{g.n}</Text>
              <Text style={{ color: colors.textMuted, marginTop: 4 }}>{g.s} estudiantes</Text>
              <Text style={{ color: colors.primary, marginTop: 10, fontWeight: '700' }}>Proyecto: {g.p}</Text>
            </Card>
          ))}
        </View>
      </View>
    );
  if (screen === 'webCreateProject')
    return (
      <View style={{ maxWidth: 860, width: '100%', alignSelf: 'center' }}>
        <SectionTitle title="Crear Proyecto" subtitle="Dise?a un proyecto alineado con la NEM" />
        <Card>
          {['Nombre del proyecto *', 'Descripci?n', 'Grado', 'Campo Formativo', 'Eje articulador'].map((label) => (
            <View key={label} style={{ marginBottom: 12 }}>
              <Text style={styles.label}>{label}</Text>
              <TextInput
                placeholder={label.includes('Nombre') ? 'Cuidemos el agua' : ''}
                style={[styles.input, label === 'Descripci?n' && { height: 90 }]}
                multiline={label === 'Descripci?n'}
              />
            </View>
          ))}
          <Text style={styles.label}>Asignar a grupos</Text>
          <View style={{ flexDirection: 'row', gap: 16, marginBottom: 16 }}>
            <Text>? 5.? A</Text>
            <Text>? 5.? B</Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 12, flexWrap: 'wrap' }}>
            <PrimaryButton label="Crear Proyecto" onPress={() => setScreen('webContent')} tone="blue" />
            <Pressable onPress={() => setScreen('webTeacherHome')} style={styles.secondaryBtn}>
              <Text style={styles.secondaryBtnText}>Cancelar</Text>
            </Pressable>
          </View>
        </Card>
      </View>
    );
  if (screen === 'webContent')
    return (
      <View>
        <View style={styles.rowBetween}>
          <SectionTitle title="Contenido del Proyecto" subtitle="Organiza el material para tus estudiantes" />
          <PrimaryButton label="+ Agregar Tema" onPress={() => {}} tone="blue" />
        </View>
        <Card style={{ marginBottom: 14 }}>
          <Text style={{ fontWeight: '800', color: colors.text }}>Proyecto: Conociendo los ecosistemas</Text>
        </Card>
        {[
          { n: '1. Los ecosistemas', st: 'Publicado', tone: 'green' as const },
          { n: '2. Cadenas alimenticias', st: 'Publicado', tone: 'green' as const },
          { n: '3. El cuidado del medio ambiente', st: 'Borrador', tone: 'orange' as const },
        ].map((t) => (
          <Card key={t.n} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 }}>
            <Image source={images.globo} style={{ width: 54, height: 54, resizeMode: 'contain' }} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: '800', color: colors.text }}>{t.n}</Text>
            </View>
            <Chip label={t.st} tone={t.tone} />
            <Text style={{ marginLeft: 10, color: colors.textMuted }}>?  ??</Text>
          </Card>
        ))}
      </View>
    );
  if (screen === 'webActivities')
    return (
      <View>
        <View style={styles.rowBetween}>
          <SectionTitle title="Actividades y Evaluaciones" subtitle="Crea actividades y revisa entregas" />
          <PrimaryButton label="+ Nueva Actividad" onPress={() => {}} tone="blue" />
        </View>
        <Card style={{ marginBottom: 16 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <View>
              <Text style={{ fontWeight: '800', fontSize: 18, color: colors.text }}>Actividad 1: ?Qu? aprendimos?</Text>
              <Text style={{ color: colors.textMuted, marginTop: 4 }}>10 preguntas ? 1 abierta</Text>
            </View>
            <Chip label="Activa" tone="green" />
          </View>
        </Card>
        <Card>
          <Text style={{ fontWeight: '800', fontSize: 18, color: colors.text, marginBottom: 12 }}>Entregas recientes</Text>
          <View style={styles.tableHeader}>
            <Text style={styles.th}>Alumno</Text>
            <Text style={styles.th}>Respuestas</Text>
            <Text style={styles.th}>Estado</Text>
            <Text style={styles.th}>Calificaci?n</Text>
          </View>
          <View style={styles.tableRow}>
            <Text style={styles.td}>Mateo Garc?a</Text>
            <Text style={styles.td}>10/11</Text>
            <View style={{ flex: 1 }}>
              <Chip label="Entregada" tone="green" />
            </View>
            <Text style={[styles.td, { fontWeight: '800', color: colors.green }]}>9.0</Text>
          </View>
        </Card>
      </View>
    );
  if (screen === 'webLouz')
    return (
      <View style={{ maxWidth: 900, width: '100%', alignSelf: 'center' }}>
        <View style={styles.rowBetween}>
          <SectionTitle title="Louz ? Historial del Grupo" subtitle="Consulta las preguntas y respuestas del asistente" />
          <PrimaryButton label="Exportar" onPress={() => {}} tone="blue" />
        </View>
        <Card>
          <View style={{ marginBottom: 16 }}>
            <Text style={{ fontWeight: '800', color: colors.text }}>Ana L?pez</Text>
            <Text style={{ color: colors.textMuted, marginTop: 4 }}>?Qu? es una cadena alimenticia?</Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Image source={images.louzPensando} style={{ width: 44, height: 44, resizeMode: 'contain' }} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: '800', color: colors.primary }}>Louz</Text>
              <Text style={{ color: colors.text, marginTop: 4 }}>
                Una cadena alimenticia muestra c?mo pasa la energ?a entre los seres vivos en un ecosistema.
              </Text>
              <Text style={{ color: colors.primary, marginTop: 6, fontSize: 12, fontWeight: '700' }}>Fuente: Tema 1</Text>
            </View>
          </View>
        </Card>
      </View>
    );
  if (screen === 'webAdminHome')
    return (
      <View>
        <View style={{ alignItems: 'center', marginBottom: 8 }}>
          <Text style={styles.h1}>?Hola, {displayName}! ??</Text>
          <Text style={styles.muted}>Resumen general del sistema</Text>
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14, justifyContent: 'center' }}>
          <Stat label="Usuarios" value="124" tint="#EAF2FF" />
          <Stat label="Grupos" value="12" tint="#EAF8EE" />
          <Stat label="Proyectos" value="28" tint="#FBEBDD" />
          <Stat label="Robots" value="2" tint="#F0EAFB" />
        </View>
        <Card style={{ marginTop: 20, alignItems: 'center' }}>
          <Image source={images.logo} style={{ width: 260, height: 120, resizeMode: 'contain' }} />
          <Text style={{ color: colors.textMuted, marginTop: 8 }}>Learning Kids ? administraci?n del sistema</Text>
        </Card>
      </View>
    );
  if (screen === 'webUsers')
    return (
      <View>
        <View style={styles.rowBetween}>
          <SectionTitle title="Gesti?n de Usuarios" subtitle="Administra cuentas y roles" />
          <PrimaryButton label="Nuevo Usuario" onPress={() => {}} tone="blue" />
        </View>
        <Card>
          <View style={styles.tableHeader}>
            <Text style={styles.th}>Nombre</Text>
            <Text style={styles.th}>Rol</Text>
            <Text style={styles.th}>Estado</Text>
            <Text style={styles.th}>Acciones</Text>
          </View>
          {[
            { n: 'Ana Torres', r: 'Docente' },
            { n: 'Sof?a Mart?nez', r: 'Alumno' },
            { n: 'Mateo Garc?a', r: 'Alumno' },
          ].map((u) => (
            <View key={u.n} style={styles.tableRow}>
              <Text style={styles.td}>{u.n}</Text>
              <Text style={styles.td}>{u.r}</Text>
              <View style={{ flex: 1 }}>
                <Chip label="Activo" tone="green" />
              </View>
              <Text style={styles.td}>?  ??</Text>
            </View>
          ))}
        </Card>
      </View>
    );
  if (screen === 'webDevices')
    return (
      <View>
        <SectionTitle title="Dispositivos Louz" subtitle="Gestiona los robots del sistema" />
        <Card>
          <View style={styles.tableHeader}>
            <Text style={styles.th}>Nombre</Text>
            <Text style={styles.th}>Grupo</Text>
            <Text style={styles.th}>Estado</Text>
            <Text style={styles.th}>?ltima actividad</Text>
          </View>
          {[
            { n: 'LOUZ-001', g: '5.? A', st: 'En l?nea', tone: 'green' as const, t: 'Hoy 10:20' },
            { n: 'LOUZ-002', g: '5.? B', st: 'Desconectado', tone: 'gray' as const, t: 'Ayer 14:05' },
          ].map((d) => (
            <View key={d.n} style={styles.tableRow}>
              <Text style={styles.td}>{d.n}</Text>
              <Text style={styles.td}>{d.g}</Text>
              <View style={{ flex: 1 }}>
                <Chip label={d.st} tone={d.tone} />
              </View>
              <Text style={styles.td}>{d.t}</Text>
            </View>
          ))}
        </Card>
      </View>
    );
  if (screen === 'webAdminGroups')
    return (
      <View>
        <View style={styles.rowBetween}>
          <SectionTitle title="Gesti?n de Grupos" subtitle="Administra grupos escolares" />
          <PrimaryButton label="+ Crear Grupo" onPress={() => {}} tone="blue" />
        </View>
        <Card>
          <View style={styles.tableHeader}>
            <Text style={styles.th}>Grupo</Text>
            <Text style={styles.th}>Docente</Text>
            <Text style={styles.th}>Estudiantes</Text>
            <Text style={styles.th}>Estado</Text>
          </View>
          {[
            { g: '5.? A', d: 'Ana Torres', n: 24 },
            { g: '5.? B', d: 'Carlos P?rez', n: 22 },
          ].map((r) => (
            <View key={r.g} style={styles.tableRow}>
              <Text style={styles.td}>{r.g}</Text>
              <Text style={styles.td}>{r.d}</Text>
              <Text style={styles.td}>{String(r.n)}</Text>
              <View style={{ flex: 1 }}>
                <Chip label="Activo" tone="green" />
              </View>
            </View>
          ))}
        </Card>
      </View>
    );
  return null;
}

const styles = StyleSheet.create({
  topbar: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E8EEF8',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 10,
    zIndex: 20,
  },
  menuTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EEF4FF',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#D9E7FF',
  },
  dropdownWrap: {
    position: 'absolute',
    top: 76,
    left: 16,
    zIndex: 30,
  },
  dropdown: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 10,
    minWidth: 240,
    borderWidth: 1,
    borderColor: '#E4ECF7',
    shadowColor: '#16324F',
    shadowOpacity: 0.12,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  menuItem: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12, paddingHorizontal: 10, borderRadius: 12, marginBottom: 2 },
  menuItemOn: { backgroundColor: '#EAF2FF' },
  pageScroll: { padding: 24, paddingBottom: 40 },
  pageInner: { maxWidth: 1100, width: '100%', alignSelf: 'center' },
  h1: { fontSize: 30, fontWeight: '800', color: colors.text, textAlign: 'center' },
  muted: { color: colors.textMuted, marginTop: 6, textAlign: 'center' },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 14, flexWrap: 'wrap' },
  label: { color: colors.text, fontWeight: '700', marginBottom: 6 },
  input: { backgroundColor: '#F7FAFF', borderWidth: 1, borderColor: colors.border, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, marginBottom: 12 },
  secondaryBtn: { paddingVertical: 14, paddingHorizontal: 24, borderRadius: radius.pill, backgroundColor: '#EEF3FA' },
  secondaryBtnText: { fontWeight: '800', color: colors.text },
  tableHeader: { flexDirection: 'row', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.border },
  tableRow: { flexDirection: 'row', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#F0F4FA', alignItems: 'center' },
  th: { flex: 1, fontWeight: '800', color: colors.textMuted, fontSize: 12 },
  td: { flex: 1, color: colors.text },
});
