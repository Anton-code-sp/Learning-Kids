import React, { useEffect, useMemo, useState } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ScrollView, View, Text, TextInput, Image, Pressable, StyleSheet, useWindowDimensions, ActivityIndicator, Platform } from "react-native";
import { colors, radius, spacing } from "./theme/tokens";
import { images } from "./theme/assets";
import { Card, PrimaryButton, Chip, Avatar, IconBadge, ProgressBar } from "./components/UI";

import { AuthFrame, DesktopShell, StudentLayout, DropdownMenu, NavItem, WIDE } from "./components/Layout";
import { CardLk, HeroBanner, LkButton, MetricCard, MetricRow, PageHead, SuccessChip, SummaryRow, todayLabel } from "./components/ConsoleUI";
import { Icon } from "./components/Icon";
import { LouzChat } from "./screens/LouzChat";
import { notify, readAvatar, readSession, saveAvatar, saveSession } from "./session";
import type { AvatarKind } from "./session";
import SplashScreen from "./screens/SplashScreen";
import * as authApi from "./api/auth";
import type { User } from "./api/auth";
import { API_URL } from "./config";
import { api } from "./api/client";
import * as cat from "./api/catalog";

type Role = "docente" | "alumno" | "admin";
type Screen =
  | "splash" | "login" | "register" | "role"
  | "home" | "projects" | "projectDetail" | "activity" | "chat" | "result" | "progress" | "config"
  | "webTeacherHome" | "webGroups" | "webCreateProject" | "webContent" | "webActivities" | "webLouz"
  | "webSubmissions"
  | "webAdminHome" | "webUsers" | "webDevices" | "webAdminGroups";

// Alto de la barra superior del panel docente/admin en el celular.
const COMPACT_BAR = 64;
// La app del celular es para alumnos y docentes; el administrador trabaja desde la web.
const ADMIN_ALLOWED = Platform.OS === "web";
const ADMIN_WEB_ONLY = "La cuenta de administrador solo se usa en la versión web.";
const mobileScreens: Screen[] = ["splash","login","register","role","home","projects","projectDetail","activity","chat","result","progress","config"];
const asId = (v: any) => (v && typeof v === "object" ? v._id : v);

function Shell({ children, bg = colors.bgTop, centered = false }: { children: React.ReactNode; bg?: string; centered?: boolean }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: bg }}>
      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingTop: spacing.lg + insets.top, paddingBottom: 40 + insets.bottom, flexGrow: 1, justifyContent: centered ? "center" : "flex-start" }} keyboardShouldPersistTaps="handled">
        {children}
      </ScrollView>
    </View>
  );
}
function Back({ onPress, label }: { onPress: () => void; label?: string }) {
  return <Pressable onPress={onPress} style={{ marginBottom: spacing.sm }}><Text style={{ fontSize: 18, color: colors.text, fontWeight: "700" }}>{"< "}{label || ""}</Text></Pressable>;
}
function Field({ label, value, onChangeText, placeholder, secureTextEntry, autoCapitalize = "none", keyboardType }: { label: string; value: string; onChangeText: (t: string) => void; placeholder?: string; secureTextEntry?: boolean; autoCapitalize?: "none" | "sentences" | "words" | "characters"; keyboardType?: "default" | "email-address"; }) {
  return (
    <View style={{ marginBottom: 12 }}>
      <Text style={styles.label}>{label}</Text>
      <TextInput value={value} onChangeText={onChangeText} placeholder={placeholder} secureTextEntry={secureTextEntry} autoCapitalize={autoCapitalize} keyboardType={keyboardType} style={styles.input} placeholderTextColor="#9AA7BD" />
    </View>
  );
}
// Primer nombre sin títulos como "Profa." o "Mtro.".
const firstName = (name: string | undefined, fallback: string) => (name || "").split(" ").filter((w) => w && !w.endsWith(".")).at(0) || fallback;
function mapRole(role: User["role"]): Role { if (role === "TEACHER") return "docente"; if (role === "ADMIN") return "admin"; return "alumno"; }
const pick = <T,>(arr: T[], i: number): T => arr[i % arr.length];

const WebShellLocal = ({ title, roleLabel, userName, active, onNav, onLogout, children }: { title: string; roleLabel: string; userName: string; active: Screen; onNav: (s: Screen) => void; onLogout: () => void; children: React.ReactNode }) => {
  const { width } = useWindowDimensions();
  const compact = width < WIDE;
  const [open, setOpen] = useState(false);
  const insets = useSafeAreaInsets();
  const menu: NavItem[] = roleLabel === "Administrador"
    ? [{ key: "webAdminHome", label: "Inicio", icon: "grid-outline" }, { key: "webUsers", label: "Usuarios", icon: "person-outline" }, { key: "webAdminGroups", label: "Grupos", icon: "people-outline" }, { key: "webDevices", label: "Dispositivos", icon: "hardware-chip-outline" }]
    : [{ key: "webTeacherHome", label: "Inicio", icon: "grid-outline" }, { key: "webGroups", label: "Mis grupos", icon: "people-outline" }, { key: "webCreateProject", label: "Crear proyecto", icon: "add-circle-outline" }, { key: "webContent", label: "Contenido", icon: "library-outline" }, { key: "webActivities", label: "Actividades", icon: "clipboard-outline" }, { key: "webSubmissions", label: "Entregas", icon: "document-text-outline" }, { key: "webLouz", label: "Louz IA", icon: "sparkles-outline" }];
  if (!compact) {
    return (
      <DesktopShell items={menu} role={roleLabel} active={active} onNav={(k) => onNav(k as Screen)} onLogout={onLogout} userName={userName} title={title} maxWidth={1100}>
        {children}
      </DesktopShell>
    );
  }
  const current = menu.find((m) => m.key === active);
  return (
    <View style={{ flex: 1, backgroundColor: "#F6FAFF" }}>
      {compact ? (
        <View style={[styles.compactBar, { height: COMPACT_BAR + insets.top, paddingTop: insets.top }]}>
          <Image source={images.logo} style={{ width: 44, height: 44, resizeMode: "contain" }} />
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 17, fontWeight: "800", color: colors.text }} numberOfLines={1}>{current ? current.label : title}</Text>
            <Text style={{ fontSize: 12, color: colors.textMuted }} numberOfLines={1}>{roleLabel} · {userName}</Text>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel="Abrir menú" onPress={() => setOpen(true)} style={styles.menuBtn}>
            <Icon name="menu" size={22} color={colors.text} />
          </Pressable>
        </View>
      ) : null}
      <ScrollView contentContainerStyle={{ padding: compact ? 16 : 24, paddingBottom: 40 + insets.bottom }} keyboardShouldPersistTaps="handled">
        <View style={{ maxWidth: 1100, width: "100%", alignSelf: "center" }}>
          {title === "Inicio" ? null : <><Text style={[styles.h1, compact && { fontSize: 24 }]}>{title}</Text><View style={{ height: 14 }} /></>}
          {children}
        </View>
      </ScrollView>
      <DropdownMenu open={open} onClose={() => setOpen(false)} name={userName} role={roleLabel} items={menu} active={active} onSelect={(k) => onNav(k as Screen)} onLogout={onLogout} barHeight={COMPACT_BAR} />
    </View>
  );
};


export function AppRoot() {
  const { width, height: winHeight } = useWindowDimensions();
  const isWide = width >= WIDE;
  const [screen, setScreen] = useState<Screen>("splash");
  const [role, setRole] = useState<Role>("alumno");
  const [tab, setTab] = useState<"Temas" | "Material" | "Actividades">("Temas");

  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loginUsername, setLoginUsername] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [regName, setRegName] = useState("");
  const [regUsername, setRegUsername] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regRole, setRegRole] = useState<"STUDENT" | "TEACHER">("STUDENT");
  const [studentKind, setStudentKind] = useState<AvatarKind>("nina");
  const [teacherCode, setTeacherCode] = useState("");
  const [showCode, setShowCode] = useState(false);
  const [avatarKind, setAvatarKind] = useState<AvatarKind>("nina");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [projects, setProjects] = useState<cat.Project[]>([]);
  const [topics, setTopics] = useState<cat.Topic[]>([]);
  const [tests, setTests] = useState<cat.Test[]>([]);
  const [questions, setQuestions] = useState<cat.Question[]>([]);
  const [results, setResults] = useState<cat.Result[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [students, setStudents] = useState<cat.Student[]>([]);
  const [fields, setFields] = useState<any[]>([]);
  const [resources, setResources] = useState<cat.Resource[]>([]);
  const [openResourceId, setOpenResourceId] = useState<string | null>(null);
  const [dataLoading, setDataLoading] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [selectedTestId, setSelectedTestId] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitMsg, setSubmitMsg] = useState<string | null>(null);
  // Revisión de entregas (docente): entrega abierta y respuestas abiertas marcadas.
  const [selectedResultId, setSelectedResultId] = useState<string | null>(null);
  const [review, setReview] = useState<Record<string, boolean>>({});
  const [reviewMsg, setReviewMsg] = useState<string | null>(null);

  // quick create forms (teacher)
  const [newProjectName, setNewProjectName] = useState("");
  const [newProjectGrade, setNewProjectGrade] = useState("6");
  const [newTopicName, setNewTopicName] = useState("");
  const [newTestName, setNewTestName] = useState("");

  const selectedProject = projects.find((p) => p._id === selectedProjectId) || null;
  const projectTopics = useMemo(() => topics.filter((t) => asId(t.projectId) === selectedProjectId), [topics, selectedProjectId]);
  const projectResources = useMemo(() => resources.filter((r) => asId(r.projectId) === selectedProjectId), [resources, selectedProjectId]);
  const projectTests = useMemo(() => tests.filter((t) => asId(t.projectId) === selectedProjectId), [tests, selectedProjectId]);
  const selectedTest = tests.find((t) => t._id === selectedTestId) || null;
  // Resumen de un proyecto para el alumno: temas, actividades con preguntas y cuántas ya entregó.
  const projectStats = (projectId: string) => {
    const activityIds = tests
      .filter((t) => asId(t.projectId) === projectId && questions.some((q) => asId((q as any).testId) === t._id))
      .map((t) => t._id);
    const delivered = new Set(results.map((r) => asId(r.testId)));
    return {
      topics: topics.filter((t) => asId(t.projectId) === projectId).length,
      activities: activityIds.length,
      done: activityIds.filter((id) => delivered.has(id)).length,
    };
  };
  // El alumno solo ve actividades que ya tienen preguntas; sin ellas no hay nada que resolver.
  const studentTests = useMemo(() => projectTests.filter((t) => questions.some((q) => asId((q as any).testId) === t._id)), [projectTests, questions]);
  const testQuestions = useMemo(() => questions.filter((q) => asId((q as any).testId) === selectedTestId), [questions, selectedTestId]);

  const goRole = (r: Role) => { setRole(r); if (r === "alumno") setScreen("home"); else if (r === "docente") setScreen("webTeacherHome"); else setScreen("webAdminHome"); };
  const goAfterAuth = (u: User) => { const r = mapRole(u.role); setRole(r); if (r === "alumno") setScreen("home"); else if (r === "docente") setScreen("webTeacherHome"); else setScreen("webAdminHome"); };

  const loadAll = async (tok: string, u: User) => {
    setDataLoading(true); setDataError(null);
    try {
      const [p, t, ts] = await Promise.all([cat.getProjects(tok), cat.getTopics(tok), cat.getTests(tok)]);
      setProjects(p); setTopics(t); setTests(ts);
      // questions: best effort (may be large)
      try { setQuestions(await cat.getQuestions(tok)); } catch { setQuestions([]); }
      // role-specific
      if (u.role === "ADMIN" || u.role === "TEACHER") {
        if (u.role === "ADMIN") { try { setUsers(await cat.getUsers(tok)); } catch { setUsers([]); } }
        try { setStudents(await cat.getStudents(tok)); } catch { setStudents([]); }
        try { setResults(await cat.getResults(tok)); } catch { setResults([]); }
        try { setResources(await cat.getResources(tok)); } catch { setResources([]); }
        try { const f = await api<any>("/educational-fields", { token: tok }); setFields(f.data || []); } catch { setFields([]); }
      } else {
        try { setResults(await cat.getMyResults(tok)); } catch { setResults([]); }
        try { setResources(await cat.getResources(tok)); } catch { setResources([]); }
        try { const f = await api<any>("/educational-fields", { token: tok }); setFields(f.data || []); } catch { setFields([]); }
      }
      if (!selectedProjectId && p[0]?._id) setSelectedProjectId(p[0]._id);
    } catch (e: any) {
      setDataError(e?.message || "No se pudieron cargar los datos.");
    } finally { setDataLoading(false); }
  };

  useEffect(() => { if (token && user) loadAll(token, user); }, [token, user?._id]);
  useEffect(() => { setAvatarKind(readAvatar(user?._id) || "nina"); }, [user?._id]);
  const chooseAvatar = (kind: AvatarKind) => { setAvatarKind(kind); if (user) saveAvatar(user._id, kind); };
  const avatarImage = avatarKind === "nino" ? images.nino : images.nina;

  // Al abrir la app se recupera la sesión guardada en este dispositivo.
  useEffect(() => {
    const saved = readSession();
    if (!saved?.token || !saved.user) return;
    setUser(saved.user); setToken(saved.token);
    authApi.me(saved.token).catch((e) => { if (e?.status === 401 || e?.status === 404) logout(); });
  }, []);

  const handleLogin = async () => {
    setError(null); setNotice(null);
    if (!loginUsername.trim() || !loginPassword) { setError("Escribe tu usuario y contraseña."); return; }
    setLoading(true);
    try {
      const res = await authApi.login(loginUsername.trim(), loginPassword);
      if (res.data.user.role === "ADMIN" && !ADMIN_ALLOWED) { setError(ADMIN_WEB_ONLY); return; }
      saveSession(res.data); setUser(res.data.user); setToken(res.data.token); goAfterAuth(res.data.user);
    } catch (e: any) { const msg = e?.message || "No se pudo iniciar sesión."; setError(msg); if (msg.toLowerCase().includes("credenciales")) setNotice("Si no tienes cuenta, crea una aquí abajo."); }
    finally { setLoading(false); }
  };
  const handleRegister = async () => {
    setError(null); setNotice(null);
    if (!regName.trim() || !regUsername.trim() || !regPassword) { setError("Nombre, usuario y contraseña son obligatorios."); return; }
    if (regPassword.length < 4) { setError("La contraseña debe tener al menos 4 caracteres."); return; }
    if (regRole === "TEACHER" && !teacherCode.trim()) { setError("Escribe el código de docente que te dio tu escuela."); return; }
    setLoading(true);
    try {
      const res = await authApi.register({ name: regName.trim(), username: regUsername.trim(), password: regPassword, role: regRole, email: regEmail.trim() || undefined, teacherCode: regRole === "TEACHER" ? teacherCode.trim() : undefined });
      if (regRole === "STUDENT") saveAvatar(res.data.user._id, studentKind);
      saveSession(res.data); setUser(res.data.user); setToken(res.data.token); goAfterAuth(res.data.user);
    } catch (e: any) { setError(e?.message || "No se pudo crear la cuenta."); }
    finally { setLoading(false); }
  };
  const logout = () => { saveSession(null); setProjects([]); setTopics([]); setTests([]); setQuestions([]); setResults([]); setUsers([]); setStudents([]); setResources([]); setAnswers({}); setSubmitMsg(null); setSelectedProjectId(null); setSelectedTestId(null); setUser(null); setToken(null); setLoginUsername(""); setLoginPassword(""); setRegName(""); setRegUsername(""); setRegEmail(""); setRegPassword(""); setTeacherCode(""); setShowCode(false); setRegRole("STUDENT"); setError(null); setNotice(null); setScreen("login"); };

  const visibleResults = results;

  const submitTest = async () => {
    if (!token || !selectedTest || loading) return;
    setSubmitMsg(null);
    if (testQuestions.some((q) => !answers[q._id]?.trim())) { setSubmitMsg("Responde todas las preguntas antes de entregar."); return; }
    setLoading(true);
    try {
      const res = await cat.submitTest(token, selectedTest._id, testQuestions.map((q) => ({ questionId: q._id, answer: answers[q._id] })));
      const review = res.pendingReview ? " Tu docente revisará las preguntas abiertas." : "";
      setSubmitMsg((res.autoGraded ? `Entrega guardada. Calificación: ${res.data.grade}/10.` : "Entrega guardada.") + review);
      setResults((prev) => [res.data, ...prev]);
      setScreen("result");
    } catch (e: any) { setSubmitMsg(e?.message || "No se pudo guardar la entrega."); }
    finally { setLoading(false); }
  };

  const teacherCreateProject = async () => {
    if (!token || !user) return;
    if (!newProjectName.trim()) { notify("Falta nombre", "Escribe el nombre del proyecto."); return; }
    const fieldId = asId(fields[0]?._id) || asId(fields[0]?.id) || fields[0]?._id;
    if (!fieldId) { notify("Falta campo formativo", "No hay campos formativos en la API. Crea uno primero (EducationalField)."); return; }
    try {
      await cat.createProject(token, { name: newProjectName.trim(), grade: newProjectGrade || "6", educationalFieldId: fieldId, teacherId: user._id, description: "" } as any);
      setNewProjectName("");
      await loadAll(token, user);
      setScreen("webContent");
    } catch (e: any) { notify("No se pudo crear", e?.message || "Error"); }
  };
  const teacherCreateTopic = async () => {
    if (!token || !user || !selectedProjectId) { notify("Selecciona proyecto", "Primero selecciona un proyecto."); return; }
    if (!newTopicName.trim()) return;
    try { await cat.createTopic(token, { name: newTopicName.trim(), projectId: selectedProjectId }); setNewTopicName(""); await loadAll(token, user); }
    catch (e: any) { notify("No se pudo crear tema", e?.message || "Error"); }
  };
  const teacherCreateTest = async () => {
    if (!token || !user || !selectedProjectId) { notify("Selecciona proyecto", "Primero selecciona un proyecto."); return; }
    const topicId = projectTopics[0]?._id; if (!topicId) { notify("Falta tema", "Crea un tema antes de la actividad."); return; }
    if (!newTestName.trim()) return;
    try { await cat.createTest(token, { name: newTestName.trim(), projectId: selectedProjectId, topicId, teacherId: user._id } as any); setNewTestName(""); await loadAll(token, user); }
    catch (e: any) { notify("No se pudo crear actividad", e?.message || "Error"); }
  };
  // ---- Entregas (docente) ----
  // La API devuelve el perfil de alumno sin su nombre; se cruza con la lista de alumnos.
  const studentName = (r: cat.Result) => {
    const sid = asId(r.studentId);
    const s: any = students.find((x) => x._id === sid);
    const u = s && typeof s.userId === "object" ? s.userId : null;
    return u?.name || u?.username || "Alumno";
  };
  const resultActivity = (r: cat.Result) => (r.testId && typeof r.testId === "object" ? r.testId.name : null) || "Actividad";
  const resultDate = (r: cat.Result) => (r.date ? new Date(r.date).toLocaleDateString("es-MX", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "");
  const openCount = (r: cat.Result) => (r.answers || []).filter((a: any) => a.questionId?.type === "OPEN").length;
  const sortedResults = useMemo(() => [...results].sort((a, b) => new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime()), [results]);
  const selectedResult = results.find((r) => r._id === selectedResultId) || null;

  const openResult = (r: cat.Result) => {
    const marks: Record<string, boolean> = {};
    (r.answers || []).forEach((a: any) => { if (a.questionId?._id) marks[a.questionId._id] = !!a.correct; });
    setReview(marks); setReviewMsg(null); setSelectedResultId(r._id);
  };
  // Calificación con la revisión: puntos correctos entre puntos totales, incluidas las abiertas.
  const reviewedGrade = (r: cat.Result) => {
    let score = 0; let max = 0;
    (r.answers || []).forEach((a: any) => {
      const q = a.questionId; if (!q?._id) return;
      const pts = q.points || 1; max += pts;
      if (review[q._id]) score += pts;
    });
    return max ? Math.round((score / max) * 100) / 10 : 0;
  };
  const saveReview = async () => {
    if (!token || !selectedResult || loading) return;
    setLoading(true); setReviewMsg(null);
    try {
      const answers = (selectedResult.answers || [])
        .filter((a: any) => a.questionId?._id)
        .map((a: any) => ({ questionId: a.questionId._id, answer: a.answer, correct: !!review[a.questionId._id] }));
      const grade = reviewedGrade(selectedResult);
      const res = await cat.reviewResult(token, selectedResult._id, { answers, grade });
      setResults((prev) => prev.map((r) => (r._id === selectedResult._id ? res.data : r)));
      setReviewMsg(`Revisión guardada. Nueva calificación: ${grade}/10.`);
    } catch (e: any) { setReviewMsg(e?.message || "No se pudo guardar la revisión."); }
    finally { setLoading(false); }
  };

  const nav = {
    userName: user?.name || "Alumno",
    onLogout: logout,
    onNav: (key: string) => {
      setScreen(key as Screen);
    },
  };

  const content = () => {
    switch (screen) {
      case "splash":
        return <SplashScreen onDone={() => (user ? goAfterAuth(user) : setScreen("login"))} />;
      case "login":
        return (
          <AuthFrame hero={
            <View style={{ alignItems: isWide ? "flex-start" : "center", marginTop: 10 }}>
              {isWide ? null : <Image source={images.logo} style={{ width: 220, height: 90, resizeMode: "contain" }} />}
              {isWide ? null : <Image source={images.louzLeyendo} style={{ width: 170, height: 170, resizeMode: "contain" }} />}
              <Text style={styles.h1}>¡Hola de nuevo!</Text>
              <Text style={styles.muted}>Inicia sesión para continuar</Text>
            </View>}>
            <Card style={{ marginTop: 20 }}>
              <Field label="Usuario" value={loginUsername} onChangeText={setLoginUsername} placeholder="tu.usuario" />
              <Field label="Contraseña" value={loginPassword} onChangeText={setLoginPassword} placeholder="••••••••" secureTextEntry />
              {error ? <Text style={styles.errorText}>{error}</Text> : null}
              {notice ? <Text style={styles.noticeText}>{notice}</Text> : null}
              {loading ? <View style={{ paddingVertical: 14, alignItems: "center" }}><ActivityIndicator color={colors.primary} /></View> : <PrimaryButton label="Iniciar sesión" onPress={handleLogin} tone="yellow" icon="→" />}
              <Pressable onPress={() => { setError(null); setNotice(null); setScreen("register"); }} style={{ marginTop: 14 }}>
                <Text style={{ textAlign: "center", color: colors.textMuted }}>¿No tienes cuenta? <Text style={{ color: colors.primary, fontWeight: "800" }}>Regístrate aquí</Text></Text>
              </Pressable>
            </Card>
          </AuthFrame>
        );
      case "register":
        return (
          <AuthFrame hero={null}>
            <Back onPress={() => { setError(null); setNotice(null); setScreen("login"); }} label="Iniciar sesión" />
            <View style={{ alignItems: "center", marginBottom: 8 }}>
              {isWide ? null : <Image source={images.logo} style={{ width: 170, height: 70, resizeMode: "contain" }} />}
              <Image source={regRole === "STUDENT" ? (studentKind === "nina" ? images.nina : images.nino) : images.libroAzul} style={{ width: 110, height: 110, resizeMode: "contain", marginTop: 4 }} />
              <Text style={styles.h1}>Crear cuenta</Text>
              <Text style={styles.muted}>Completa tus datos para empezar</Text>
            </View>
            <Card style={{ marginTop: 10 }}>
              <Text style={styles.label}>Soy</Text>
              <View style={{ flexDirection: "row", gap: 8, marginBottom: 14 }}>
                {([{ v: "STUDENT" as const, label: "Alumno", icon: "🎒" }, { v: "TEACHER" as const, label: "Docente", icon: "📘" }]).map((opt) => {
                  const on = regRole === opt.v;
                  return (
                    <Pressable key={opt.v} onPress={() => { setRegRole(opt.v); setError(null); }} style={[styles.rolePick, on && styles.rolePickOn]}>
                      <Text style={{ fontSize: 18 }}>{opt.icon}</Text>
                      <Text style={{ fontWeight: "800", color: on ? colors.primary : colors.text }}>{opt.label}</Text>
                    </Pressable>
                  );
                })}
              </View>
              <Field label="Nombre completo" value={regName} onChangeText={setRegName} placeholder="Ej. Sofía Pérez" autoCapitalize="words" />
              <Field label="Usuario" value={regUsername} onChangeText={setRegUsername} placeholder="Ej. sofia.perez" />
              <Field label="Correo (opcional)" value={regEmail} onChangeText={setRegEmail} placeholder="correo@ejemplo.com" keyboardType="email-address" />
              <Field label="Contraseña" value={regPassword} onChangeText={setRegPassword} placeholder="Mínimo 4 caracteres" secureTextEntry />
              {regRole === "TEACHER" ? (
                <View style={{ marginBottom: 12 }}>
                  <Text style={styles.label}>Código de docente</Text>
                  <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
                    <TextInput value={teacherCode} onChangeText={setTeacherCode} placeholder="Te lo da tu escuela" placeholderTextColor="#9AA7BD" secureTextEntry={!showCode} autoCapitalize="none" style={[styles.input, { flex: 1, marginBottom: 0 }]} />
                    <Pressable accessibilityRole="button" accessibilityLabel={showCode ? "Ocultar código" : "Mostrar código"} onPress={() => setShowCode((v) => !v)} style={styles.showBtn}>
                      <Text style={{ color: colors.primary, fontWeight: "800" }}>{showCode ? "Ocultar" : "Mostrar"}</Text>
                    </Pressable>
                  </View>
                </View>
              ) : null}
              {regRole === "STUDENT" ? (
                <View style={{ marginBottom: 14 }}>
                  <Text style={styles.label}>Soy...</Text>
                  <View style={{ flexDirection: "row", gap: 12 }}>
                    {([{ v: "nina" as const, label: "Niña", img: images.nina }, { v: "nino" as const, label: "Niño", img: images.nino }]).map((opt) => {
                      const on = studentKind === opt.v;
                      return (
                        <Pressable key={opt.v} onPress={() => setStudentKind(opt.v)} style={[styles.kidPick, on && styles.kidPickOn]}>
                          <Image source={opt.img} style={{ width: 72, height: 72, resizeMode: "contain" }} />
                          <Text style={{ fontWeight: "800", marginTop: 6, color: on ? colors.primary : colors.text }}>{opt.label}</Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              ) : null}
              {error ? <Text style={styles.errorText}>{error}</Text> : null}
              {loading ? <View style={{ paddingVertical: 14, alignItems: "center" }}><ActivityIndicator color={colors.primary} /></View> : <PrimaryButton label="Crear mi cuenta" onPress={handleRegister} tone="blue" icon="✓" />}
              <Pressable onPress={() => { setError(null); setNotice(null); setScreen("login"); }} style={{ marginTop: 14 }}>
                <Text style={{ textAlign: "center", color: colors.textMuted }}>¿Ya tienes cuenta? <Text style={{ color: colors.primary, fontWeight: "800" }}>Inicia sesión</Text></Text>
              </Pressable>
            </Card>
          </AuthFrame>
        );
      case "role":
        return (
          <Shell>
            <Back onPress={() => setScreen("login")} />
            <Text style={styles.h1}>¿Quién eres?</Text>
            <Text style={styles.muted}>Selecciona tu rol</Text>
            <View style={{ marginTop: 18, gap: 14 }}>
              {([{ r: "docente" as Role, name: "Docente", desc: "Gestiona proyectos y evalúa", img: images.libroAzul }, { r: "alumno" as Role, name: "Alumno", desc: "Aprende y participa", img: images.mochila }, { r: "admin" as Role, name: "Administrador", desc: "Administra la plataforma", img: images.louzLaptop }]).map((it) => (
                <Pressable key={it.r} onPress={() => goRole(it.r)}>
                  <Card style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
                    <Image source={it.img} style={{ width: 72, height: 72, resizeMode: "contain" }} />
                    <View style={{ flex: 1 }}><Text style={{ fontSize: 20, fontWeight: "800", color: colors.text }}>{it.name}</Text><Text style={{ color: colors.textMuted, marginTop: 4 }}>{it.desc}</Text></View>
                    <Text style={{ fontSize: 26, color: colors.primary }}>{">"}</Text>
                  </Card>
                </Pressable>
              ))}
            </View>
          </Shell>
        );
      case "home":
        return (
          <StudentLayout {...nav} title={isWide ? "Inicio" : "Learning Kids"} active="home">
              <View style={styles.rowBetween}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                  <Avatar source={avatarImage} />
                  <View><Text style={{ color: colors.textMuted }}>¡Hola, {firstName(user?.name, "amigo")}!</Text><Text style={{ fontSize: 20, fontWeight: "800", color: colors.text }}>¿Qué decides hacer hoy?</Text></View>
                </View>
              </View>
              {dataError ? <Text style={[styles.errorText, { marginTop: 10 }]}>{dataError}</Text> : null}
              <Card style={{ marginTop: 18, backgroundColor: "#FFFBEA", flexDirection: "row", alignItems: "center" }}>
                <Image source={images.louzSaludando} style={{ width: 110, height: 110, resizeMode: "contain" }} />
                <View style={{ flex: 1, marginLeft: 8 }}><Text style={{ fontSize: 18, fontWeight: "800", color: colors.text }}>¡Tu amigo Louz te espera!</Text><Text style={{ color: colors.textMuted, marginTop: 4 }}>{dataLoading ? "Cargando tus datos..." : `Tienes ${projects.length} proyecto(s) disponible(s).`}</Text></View>
              </Card>
              <View style={styles.grid2}>
                {[
                  { label: "Mis Proyectos", emoji: "📚", bg: colors.purpleSoft, go: "projects" as Screen },
                  { label: "Mis Actividades", emoji: "📝", bg: "#FFF0D9", go: "projectDetail" as Screen },
                  { label: "Chat con IA", emoji: "🤖", bg: "#E4F7EA", go: "chat" as Screen },
                  { label: "Mi progreso", emoji: "📊", bg: "#FDE8F1", go: "progress" as Screen },
                ].map((it) => (
                  <Pressable key={it.label} onPress={() => { if (it.go === "projectDetail") { setTab("Actividades"); if (!selectedProjectId && projects[0]) setSelectedProjectId(projects[0]._id); } setScreen(it.go); }} style={[styles.gridItem, isWide && { width: "23.5%" }]}>
                    <Card style={styles.gridCard}><IconBadge emoji={it.emoji} bg={it.bg} size={58} /><Text style={styles.gridLabel}>{it.label}</Text></Card>
                  </Pressable>
                ))}
              </View>
          </StudentLayout>
        );
      case "projects":
        return (
          <StudentLayout {...nav} title="Mis proyectos" active="projects" onBack={() => setScreen("home")}>
              <Text style={styles.h1}>Tus proyectos</Text>
              <Text style={styles.muted}>Toca un proyecto para ver sus temas y actividades.</Text>
              {dataLoading ? <ActivityIndicator color={colors.primary} style={{ marginTop: 20 }} /> : null}
              <View style={{ gap: 14, marginTop: 18, flexDirection: isWide ? "row" : "column", flexWrap: "wrap" }}>
                {projects.length === 0 && !dataLoading ? <Card><Text style={{ color: colors.textMuted }}>No hay proyectos disponibles todavía.</Text></Card> : null}
                {projects.map((p, i) => {
                  const st = projectStats(p._id);
                  const hasContent = st.topics + st.activities > 0;
                  const status = st.activities === 0 ? null
                    : st.done === st.activities ? { label: "Completado", tone: "green" as const }
                    : st.done > 0 ? { label: "En curso", tone: "orange" as const }
                    : { label: "Por empezar", tone: "gray" as const };
                  return (
                    <Pressable key={p._id} accessibilityRole="button" accessibilityLabel={p.name} style={isWide ? { width: "48.8%" } : null} onPress={() => { setSelectedProjectId(p._id); setTab("Temas"); setScreen("projectDetail"); }}>
                      <Card style={{ gap: 12 }}>
                        <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
                          <View style={styles.projectArt}>
                            <Image source={pick([images.globo, images.bloques, images.libros, images.matraz], i)} style={{ width: 50, height: 50, resizeMode: "contain" }} />
                          </View>
                          <View style={{ flex: 1, minWidth: 0 }}>
                            <Text style={{ fontSize: 17, fontWeight: "800", color: colors.text, lineHeight: 22 }} numberOfLines={2}>{p.name}</Text>
                            <Text style={{ color: colors.textMuted, marginTop: 2, fontSize: 13 }}>{p.grade ? `${p.grade}° de Primaria` : "Proyecto"}</Text>
                          </View>
                          <Icon name="chevron-forward" size={22} color={colors.primary} />
                        </View>
                        {p.description ? <Text style={{ color: colors.textMuted, fontSize: 14, lineHeight: 20 }} numberOfLines={2}>{p.description}</Text> : null}
                        {hasContent ? (
                          <View style={styles.projectStats}>
                            {st.topics > 0 ? <View style={styles.statPill}><Icon name="book-outline" size={15} color="#5E7193" /><Text style={styles.statText}>{st.topics} {st.topics === 1 ? "tema" : "temas"}</Text></View> : null}
                            {st.activities > 0 ? <View style={styles.statPill}><Icon name="clipboard-outline" size={15} color="#5E7193" /><Text style={styles.statText}>{st.activities} {st.activities === 1 ? "actividad" : "actividades"}</Text></View> : null}
                            <View style={{ flex: 1 }} />
                            {status ? <Chip label={status.label} tone={status.tone} /> : null}
                          </View>
                        ) : null}
                        {st.activities > 0 ? (
                          <View style={{ gap: 6 }}>
                            <ProgressBar value={(st.done / st.activities) * 100} />
                            <Text style={{ color: colors.textMuted, fontSize: 12, fontWeight: "600" }}>{st.done} de {st.activities} {st.activities === 1 ? "actividad entregada" : "actividades entregadas"}</Text>
                          </View>
                        ) : null}
                      </Card>
                    </Pressable>
                  );
                })}
              </View>
          </StudentLayout>
        );
      case "projectDetail": {
        // Al alumno solo se le muestra lo que el docente ya creó: sin temas ni actividades
        // no aparece la pestaña ni un aviso de "no hay".
        const shownTabs = (["Temas", "Material", "Actividades"] as const).filter((t) => (t === "Temas" ? projectTopics.length : t === "Material" ? projectResources.length : studentTests.length) > 0);
        const current = shownTabs.includes(tab) ? tab : shownTabs[0];
        return (
          <StudentLayout {...nav} title="Proyecto" active="projects" maxWidth={900} onBack={() => setScreen("projects")}>
              <Text style={styles.h1}>{selectedProject?.name || "Proyecto"}</Text>
              <Text style={styles.muted}>{selectedProject?.grade ? `${selectedProject.grade}° de Primaria` : "Selecciona un proyecto"}</Text>
              {shownTabs.length > 0 ? (
              <View style={styles.tabs}>
                {shownTabs.map((t) => (
                  <Pressable key={t} onPress={() => setTab(t)} style={[styles.tabBtn, current === t && styles.tabOn]}>
                    <Text style={[styles.tabText, current === t && styles.tabTextOn]}>{t}</Text>
                  </Pressable>
                ))}
              </View>
              ) : null}
              <View style={{ gap: 12, marginTop: 16 }}>
                {current === "Temas" ? (
                  projectTopics.map((t, i) => (
                    <Card key={t._id} style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                      <Text style={{ fontSize: 26 }}>{["🧩","🌎","⚡","📘"][i % 4]}</Text>
                      <View style={{ flex: 1 }}>
                        <Text style={{ fontWeight: "800", color: colors.text }}>{t.name}</Text>
                        <Text style={{ color: colors.textMuted, marginTop: 2, fontSize: 13 }}>{t.description || "Tema del proyecto"}</Text>
                      </View>
                      <Chip label="Disponible" tone="green" />
                    </Card>
                  ))
                ) : current === "Material" ? (
                  projectResources.map((r) => {
                    const open = openResourceId === r._id;
                    const topic = r.topicId && typeof r.topicId === "object" ? r.topicId.name : null;
                    return (
                      <Pressable key={r._id} accessibilityRole="button" onPress={() => setOpenResourceId(open ? null : r._id)}>
                        <Card>
                          <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                            <Image source={images.libroAzul} style={{ width: 48, height: 48, resizeMode: "contain" }} />
                            <View style={{ flex: 1 }}>
                              <Text style={{ fontWeight: "800", color: colors.text }}>{r.title}</Text>
                              <Text style={{ color: colors.textMuted, marginTop: 2, fontSize: 13 }}>{topic ? `Tema: ${topic}` : "Material de tu docente"}</Text>
                            </View>
                            <Icon name={open ? "chevron-up" : "chevron-down"} size={20} color={colors.primary} />
                          </View>
                          {open ? <Text selectable style={{ color: colors.text, marginTop: 12, fontSize: 16, lineHeight: 24 }}>{r.description || ""}</Text> : null}
                        </Card>
                      </Pressable>
                    );
                  })
                ) : current === "Actividades" ? (
                  studentTests.map((t, i) => {
                    const done = visibleResults.some((r) => asId(r.testId) === t._id);
                    return (
                      <Pressable key={t._id} onPress={() => { setSelectedTestId(t._id); setAnswers({}); setSubmitMsg(null); setScreen("activity"); }}>
                        <Card style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                          <Image source={[images.mochila, images.libroAzul, images.globo][i % 3]} style={{ width: 56, height: 56, resizeMode: "contain" }} />
                          <View style={{ flex: 1 }}>
                            <Text style={{ fontWeight: "800", color: colors.text }}>{t.name}</Text>
                            <Text style={{ color: colors.textMuted, marginTop: 2, fontSize: 13 }}>{t.description || "Actividad"}</Text>
                          </View>
                          <Chip label={done ? "Entregada" : "Pendiente"} tone={done ? "green" : "orange"} />
                        </Card>
                      </Pressable>
                    );
                  })
                ) : null}
              </View>
          </StudentLayout>
        );
      }
      case "activity":
        return (
          <StudentLayout {...nav} title="Actividad" active="projects" maxWidth={780} onBack={() => setScreen("projectDetail")}>
              <View style={styles.rowBetween}><Text style={styles.h1}>{selectedTest?.name || "Actividad"}</Text><Chip label={`${testQuestions.length} preguntas`} tone="gray" /></View>
              <Text style={styles.muted}>{selectedTest?.description || "Responde y entrega para guardar tu resultado."}</Text>
              {testQuestions.length === 0 ? <Card style={{ marginTop: 16 }}><Text style={{ color: colors.textMuted }}>Esta actividad aún no tiene preguntas.</Text></Card> : null}
              <View style={{ gap: 16, marginTop: 16 }}>
                {testQuestions.map((q, qi) => (
                  <Card key={q._id}>
                    <Text style={{ fontWeight: "800", color: colors.text, marginBottom: 10 }}>{qi + 1}. {q.question}</Text>
                    {q.type === "OPEN" ? (
                      <TextInput value={answers[q._id] || ""} onChangeText={(v) => setAnswers((a) => ({ ...a, [q._id]: v }))} placeholder="Escribe tu respuesta" style={styles.input} />
                    ) : (q.options?.length ? q.options : (q.type === "TRUE_FALSE" ? ["Verdadero", "Falso"] : [])).map((opt, i) => {
                      const on = answers[q._id] === opt;
                      return (
                        <Pressable key={`${q._id}-${i}`} onPress={() => setAnswers((a) => ({ ...a, [q._id]: opt }))} style={[styles.answer, on && { borderColor: colors.primary, backgroundColor: "#EEF6FF" }]}>
                          <View style={[styles.radio, on && styles.radioOn]} />
                          <Text style={{ color: colors.text, flex: 1 }}>{opt}</Text>
                        </Pressable>
                      );
                    })}
                  </Card>
                ))}
              </View>
              {submitMsg ? <Text style={{ marginTop: 12, color: submitMsg.includes("guardada") ? "#1E8E5A" : "#D64545", fontWeight: "700" }}>{submitMsg}</Text> : null}
              {testQuestions.length > 0 ? <View style={{ marginTop: 18 }}><PrimaryButton label={user?.role === "STUDENT" ? "Entregar actividad" : "Entregar (vista docente)"} onPress={submitTest} tone="yellow" /></View> : null}
          </StudentLayout>
        );
      case "result":
        return (
          <Shell bg="#F4F9FF" centered>
            <Card style={{ alignItems: "center", paddingVertical: 30 }}>
              <Image source={images.louzCelebrando} style={{ width: 150, height: 150, resizeMode: "contain" }} />
              <Text style={[styles.h1, { marginTop: 8, textAlign: "center" }]}>¡Buen trabajo!</Text>
              <Text style={{ color: colors.textMuted, textAlign: "center", marginTop: 8 }}>{submitMsg || "Tu respuesta fue registrada."}</Text>
              <View style={{ marginTop: 18, alignSelf: "stretch" }}><PrimaryButton label="Ver mi progreso" onPress={() => setScreen("progress")} tone="yellow" /></View>
              <View style={{ marginTop: 10, alignSelf: "stretch" }}><PrimaryButton label="Volver al inicio" onPress={() => setScreen("home")} tone="blue" /></View>
            </Card>
          </Shell>
        );
      case "progress":
        return (
          <StudentLayout {...nav} title="Mi progreso" active="progress" maxWidth={900}>
              {user?.role === "STUDENT" && results.length === 0 && !dataLoading ? (
                <Card style={{ marginTop: 16, backgroundColor: "#FFFBEA" }}>
                  <Text style={{ fontWeight: "800", color: colors.text }}>Todavía no entregas actividades.</Text>
                  <Text style={{ color: colors.textMuted, marginTop: 6 }}>Cuando entregues la primera, aquí verás tu calificación.</Text>
                </Card>
              ) : null}
              <View style={{ flexDirection: "row", gap: 12, marginTop: 16 }}>
                <Card style={{ flex: 1, alignItems: "center" }}><Text style={{ fontSize: 26, fontWeight: "900", color: colors.primary }}>{visibleResults.length}</Text><Text style={{ color: colors.textMuted, marginTop: 4 }}>Entregas</Text></Card>
                <Card style={{ flex: 1, alignItems: "center" }}><Text style={{ fontSize: 26, fontWeight: "900", color: colors.green }}>{visibleResults.length ? (visibleResults.reduce((a,r)=>a+(r.grade||0),0)/visibleResults.length).toFixed(1) : "-"}</Text><Text style={{ color: colors.textMuted, marginTop: 4 }}>Promedio</Text></Card>
              </View>
              <Card style={{ marginTop: 16 }}>
                <Text style={{ fontWeight: "800", color: colors.text, marginBottom: 10 }}>Actividad reciente</Text>
                {visibleResults.length === 0 ? (
                  <View style={{ alignItems: "center", paddingVertical: 10 }}>
                    <Image source={images.louzLeyendo} style={{ width: 120, height: 120, resizeMode: "contain" }} />
                    <Text style={{ color: colors.textMuted, marginTop: 6, textAlign: "center" }}>Aún no hay actividades registradas.</Text>
                  </View>
                ) : visibleResults.slice(0,6).map((r, i) => (
                  <View key={r._id || i} style={{ paddingVertical: 10, borderTopWidth: i===0?0:1, borderTopColor: colors.border, flexDirection: "row", justifyContent: "space-between" }}>
                    <Text style={{ color: colors.text, flex: 1, marginRight: 10 }}>{(r.testId && typeof r.testId === "object" && r.testId.name) ? r.testId.name : "Actividad"}</Text>
                    <Text style={{ fontWeight: "800", color: colors.primary }}>{r.grade ?? "-"} / 10</Text>
                  </View>
                ))}
              </Card>
          </StudentLayout>
        );
      case "config":
        return (
          <StudentLayout {...nav} title="Mi cuenta" active="config" maxWidth={760} onBack={() => setScreen("home")}>
              <Card style={{ marginTop: 14 }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                  <Avatar source={user?.role === "STUDENT" ? avatarImage : images.libroAzul} size={64} />
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 18, fontWeight: "800", color: colors.text }}>{user?.name || "Usuario"}</Text>
                    <Text style={{ color: colors.textMuted, marginTop: 2 }}>@{user?.username || "-"}</Text>
                    <Text style={{ color: colors.textMuted, marginTop: 2 }}>Rol: {user?.role === "TEACHER" ? "Docente" : user?.role === "ADMIN" ? "Administrador" : "Alumno"}</Text>
                  </View>
                </View>
              </Card>
              {user?.role === "STUDENT" ? (
                <Card style={{ marginTop: 14 }}>
                  <Text style={{ fontWeight: "800", color: colors.text, marginBottom: 8 }}>Mi personaje</Text>
                  <View style={{ flexDirection: "row", gap: 12 }}>
                    {([{ v: "nina" as const, label: "Niña", img: images.nina }, { v: "nino" as const, label: "Niño", img: images.nino }]).map((opt) => {
                      const on = avatarKind === opt.v;
                      return (
                        <Pressable key={opt.v} onPress={() => chooseAvatar(opt.v)} style={[styles.kidPick, on && styles.kidPickOn]}>
                          <Image source={opt.img} style={{ width: 64, height: 64, resizeMode: "contain" }} />
                          <Text style={{ fontWeight: "800", marginTop: 6, color: on ? colors.primary : colors.text }}>{opt.label}</Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </Card>
              ) : null}
              <Card style={{ marginTop: 14 }}>
                <Text style={{ fontWeight: "800", color: colors.text, marginBottom: 8 }}>Sesión</Text>
                <Text style={{ color: colors.textMuted, marginBottom: 12 }}>Tu sesión queda guardada en este dispositivo. Si es compartido, ciérrala al terminar.</Text>
                <PrimaryButton label="Cerrar sesión" onPress={logout} tone="yellow" />
              </Card>
              <Card style={{ marginTop: 14 }}>
                <Text style={{ fontWeight: "800", color: colors.text, marginBottom: 8 }}>Conexión</Text>
                <Text style={{ color: colors.textMuted }}>API: {API_URL}</Text>
                <Pressable onPress={() => token && user && loadAll(token, user)} style={{ marginTop: 10 }}><Text style={{ color: colors.primary, fontWeight: "800" }}>Recargar datos</Text></Pressable>
              </Card>
          </StudentLayout>
        );
      case "chat":
        return (
          <StudentLayout {...nav} title="Chat con Louz" active="chat" scroll={false} maxWidth={880}>
            <LouzChat token={token} />
          </StudentLayout>
        );
      case "webTeacherHome": {
        const avg = results.length ? (results.reduce((a, r) => a + (r.grade || 0), 0) / results.length).toFixed(1) : "—";
        return (
          <WebShellLocal onLogout={logout} title="Inicio" roleLabel="Docente" userName={user?.name || "Docente"} active={screen} onNav={(t) => setScreen(t)}>
            <PageHead title={`¡Hola, ${firstName(user?.name, "Docente")}!`} subtitle="Este es el resumen de tu grupo y tus proyectos." badge={isWide ? todayLabel() : undefined} />
            {dataError ? <Text style={styles.errorText}>{dataError}</Text> : null}
            <MetricRow>
              <MetricCard label="Alumnos" value={String(students.length)} hint={students.length ? `Grupo ${students.find((s: any) => s.group)?.group || "sin asignar"}` : "Sin alumnos todavía"} icon="school-outline" tone="blue" />
              <MetricCard label="Proyectos" value={String(projects.length)} hint="Proyectos activos" icon="folder-outline" tone="yellow" />
              <MetricCard label="Actividades" value={String(tests.length)} hint="Evaluaciones creadas" icon="clipboard-outline" tone="green" />
              <MetricCard label="Promedio" value={avg} hint={`${results.length} entrega(s)`} icon="star-outline" tone="lilac" />
            </MetricRow>
            <View style={{ flexDirection: isWide ? "row" : "column", gap: 16 }}>
              <View style={{ flex: 7 }}>
                <HeroBanner compact={!isWide} overline="Learning Kids" title="Un espacio listo para aprender" text="Crea proyectos, organiza temas y actividades, y revisa cómo avanzan tus alumnos. Louz te ayuda a preparar tu clase." image={images.louzInicio}
                  actions={[{ label: "Crear proyecto", icon: "add", onPress: () => setScreen("webCreateProject") }, { label: "Hablar con Louz", icon: "sparkles-outline", onPress: () => setScreen("webLouz"), primary: false }]} />
              </View>
              <View style={{ flex: 5 }}>
                <CardLk title="Proyectos recientes" subtitle="Toca uno para ver su contenido" right={<Pressable onPress={() => setScreen("webContent")}><Text style={{ color: colors.primary, fontWeight: "800" }}>Ver todo</Text></Pressable>} style={{ flex: 1 }}>
                  {projects.slice(0, 5).map((p) => (
                    <Pressable key={p._id} onPress={() => { setSelectedProjectId(p._id); setScreen("webContent"); }} style={styles.listRow}>
                      <Icon name="document-text-outline" size={18} color={colors.primary} />
                      <Text style={{ fontWeight: "700", color: colors.text, flex: 1 }} numberOfLines={1}>{p.name}</Text>
                      <Text style={{ color: colors.textMuted, fontWeight: "700" }}>{p.grade ? `${p.grade}°` : "—"}</Text>
                      <SuccessChip label="Publicado" />
                    </Pressable>
                  ))}
                  {projects.length === 0 ? (
                    <View style={{ alignItems: "center", paddingVertical: 10, gap: 10 }}>
                      <Text style={{ color: colors.textMuted, fontWeight: "600" }}>Todavía no tienes proyectos.</Text>
                      <LkButton label="Crear el primero" onPress={() => setScreen("webCreateProject")} />
                    </View>
                  ) : null}
                </CardLk>
              </View>
            </View>
            <CardLk title="Últimas entregas" subtitle="Toca una para revisar las respuestas" right={<Pressable onPress={() => setScreen("webSubmissions")}><Text style={{ color: colors.primary, fontWeight: "800" }}>Ver todas</Text></Pressable>} style={{ marginTop: 16 }}>
              {sortedResults.length === 0 ? <Text style={{ color: colors.textMuted }}>Todavía no hay entregas de los alumnos.</Text> : null}
              {sortedResults.slice(0, 4).map((r) => (
                <Pressable key={r._id} onPress={() => { openResult(r); setScreen("webSubmissions"); }} style={styles.listRow}>
                  <Icon name="person-circle-outline" size={20} color={colors.primary} />
                  <Text style={{ fontWeight: "700", color: colors.text, flex: 1 }} numberOfLines={1}>{studentName(r)} · <Text style={{ color: colors.textMuted, fontWeight: "600" }}>{resultActivity(r)}</Text></Text>
                  {openCount(r) > 0 ? <Chip label="Abiertas" tone="orange" /> : null}
                  <Text style={{ fontWeight: "800", color: colors.primary }}>{r.grade}/10</Text>
                </Pressable>
              ))}
            </CardLk>
          </WebShellLocal>
        );
      }
      case "webGroups":
        return (
          <WebShellLocal onLogout={logout} title="Mis grupos" roleLabel="Docente" userName={user?.name || "Docente"} active={screen} onNav={(t)=>setScreen(t)}>
            <Card style={{ backgroundColor: "#FFFBEA", flexDirection: "row", alignItems: "center", marginBottom: 14 }}>
              <Image source={images.louzSaludando} style={{ width: 90, height: 90, resizeMode: "contain" }} />
              <View style={{ marginLeft: 10, flex: 1 }}><Text style={{ fontWeight: "800", color: colors.text }}>Alumnos registrados</Text><Text style={{ color: colors.textMuted }}>{students.length} alumno(s) en {Array.from(new Set(students.map((s: any) => s.group).filter(Boolean))).join(", ") || "sin grupo asignado"}.</Text></View>
            </Card>
            <Card>
              <View style={styles.tableHead}><Text style={[styles.th,{flex:2}]}>Nombre</Text><Text style={styles.th}>Grado</Text><Text style={styles.th}>Grupo</Text></View>
              {students.map((s:any)=> (
                <View key={s._id} style={styles.tableRow}>
                  <Text style={{ flex: 2, color: colors.text }}>{typeof s.userId === "object" ? (s.userId.name || s.userId.username) : s.userId}</Text>
                  <Text style={{ flex: 1, color: colors.textMuted }}>{s.grade || "-"}</Text>
                  <Text style={{ flex: 1, color: colors.textMuted }}>{s.group || "-"}</Text>
                </View>
              ))}
              {students.length === 0 ? <Text style={{ color: colors.textMuted, padding: 12 }}>No hay alumnos registrados (o faltan permisos para listarlos).</Text> : null}
            </Card>
          </WebShellLocal>
        );
      case "webCreateProject":
        return (
          <WebShellLocal onLogout={logout} title="Crear proyecto" roleLabel="Docente" userName={user?.name || "Docente"} active={screen} onNav={(t)=>setScreen(t)}>
            <Card>
              <Text style={styles.h2}>Nuevo proyecto</Text>
              <Text style={styles.muted}>Al crearlo queda disponible para tus alumnos.</Text>
              <View style={{ marginTop: 14, maxWidth: 520 }}>
                <Field label="Nombre del proyecto" value={newProjectName} onChangeText={setNewProjectName} placeholder="Ej. Cuidemos el agua" autoCapitalize="sentences" />
                <Field label="Grado" value={newProjectGrade} onChangeText={setNewProjectGrade} placeholder="6" />
                <Text style={{ color: colors.textMuted, marginBottom: 10 }}>Campo formativo: {fields[0]?.name || " (no encontrado en API)"} </Text>
                <PrimaryButton label="Crear proyecto" onPress={teacherCreateProject} tone="blue" />
              </View>
            </Card>
          </WebShellLocal>
        );
      case "webContent":
        return (
          <WebShellLocal onLogout={logout} title="Contenido educativo" roleLabel="Docente" userName={user?.name || "Docente"} active={screen} onNav={(t)=>setScreen(t)}>
            <View style={{ flexDirection: isWide ? "row" : "column", gap: 16 }}>
              <Card style={{ flex: 1 }}>
                <Text style={styles.h2}>Proyectos</Text>
                {projects.map((p) => (
                  <Pressable key={p._id} onPress={() => setSelectedProjectId(p._id)} style={[styles.pickRow, selectedProjectId===p._id && styles.pickRowOn]}>
                    <Text style={{ fontWeight: "700", color: colors.text, flex: 1 }}>{p.name}</Text>
                    <Text style={{ color: colors.textMuted }}>{p.grade ? `${p.grade}°` : ""}</Text>
                  </Pressable>
                ))}
                {projects.length === 0 ? <Text style={{ color: colors.textMuted }}>Sin proyectos.</Text> : null}
              </Card>
              <Card style={{ flex: 2 }}>
                <Text style={styles.h2}>{selectedProject?.name || "Selecciona un proyecto"}</Text>
                <Text style={styles.muted}>Temas del proyecto</Text>
                <View style={{ gap: 8, marginTop: 10 }}>
                  {projectTopics.map((t) => <View key={t._id} style={styles.listRow}><Text style={{ color: colors.text, flex: 1 }}>{t.name}</Text><Text style={{ color: colors.textMuted }}>{t.description || ""}</Text></View>)}
                  {selectedProjectId && projectTopics.length === 0 ? <Text style={{ color: colors.textMuted }}>No hay temas.</Text> : null}
                </View>
                <View style={{ marginTop: 18 }}>
                  <View style={styles.inlineRow}>
                    <Text style={[styles.h2, { flex: 1 }]}>Material del proyecto</Text>
                    {selectedProjectId && projectResources.length ? <LkButton label="Adaptar con Louz" icon="sparkles-outline" onPress={() => setScreen("webLouz")} /> : null}
                  </View>
                  <Text style={styles.muted}>Lo que subiste para tus alumnos. Louz lo lee para ayudarte a adaptarlo.</Text>
                  <View style={{ gap: 4, marginTop: 8 }}>
                    {projectResources.map((r) => {
                      const open = openResourceId === r._id;
                      const topic = r.topicId && typeof r.topicId === "object" ? r.topicId.name : null;
                      return (
                        <View key={r._id} style={styles.listRow}>
                          <View style={{ flex: 1 }}>
                            <Pressable accessibilityRole="button" onPress={() => setOpenResourceId(open ? null : r._id)} style={styles.inlineRow}>
                              <Icon name="document-text-outline" size={18} color={colors.primary} />
                              <Text style={{ fontWeight: "700", color: colors.text, flex: 1 }}>{r.title}</Text>
                              {topic ? <Text style={{ color: colors.textMuted, fontSize: 13 }}>{topic}</Text> : null}
                              <Icon name={open ? "chevron-up" : "chevron-down"} size={16} color={colors.textMuted} />
                            </Pressable>
                            {open ? <Text selectable style={{ color: colors.text, marginTop: 8, lineHeight: 21 }}>{r.description || "Sin texto."}</Text> : null}
                          </View>
                        </View>
                      );
                    })}
                    {selectedProjectId && projectResources.length === 0 ? <Text style={{ color: colors.textMuted }}>Todavía no hay material en este proyecto.</Text> : null}
                  </View>
                </View>
                <View style={{ marginTop: 14 }}>
                  <Text style={styles.label}>Nuevo tema</Text>
                  <View style={{ flexDirection: "row", gap: 8 }}>
                    <TextInput value={newTopicName} onChangeText={setNewTopicName} placeholder="Nombre del tema" style={[styles.input, { flex: 1, marginBottom: 0 }]} />
                    <Pressable onPress={teacherCreateTopic} style={styles.smallBtn}><Text style={{ color: "#fff", fontWeight: "800" }}>Agregar</Text></Pressable>
                  </View>
                </View>
              </Card>
            </View>
          </WebShellLocal>
        );
      case "webActivities":
        return (
          <WebShellLocal onLogout={logout} title="Actividades de evaluación" roleLabel="Docente" userName={user?.name || "Docente"} active={screen} onNav={(t)=>setScreen(t)}>
            <Card>
              <Text style={styles.h2}>Actividades {selectedProject ? `- ${selectedProject.name}` : ""}</Text>
              <Text style={styles.muted}>Crea actividades dentro del proyecto seleccionado. Las preguntas se agregan desde la consola (Evaluaciones → Preguntas).</Text>
              <View style={{ flexDirection: "row", gap: 8, marginTop: 12, maxWidth: 620 }}>
                <TextInput value={newTestName} onChangeText={setNewTestName} placeholder="Nombre de la actividad" style={[styles.input, { flex: 1, marginBottom: 0 }]} />
                <Pressable onPress={teacherCreateTest} style={styles.smallBtn}><Text style={{ color: "#fff", fontWeight: "800" }}>Crear</Text></Pressable>
              </View>
              <View style={{ gap: 10, marginTop: 14 }}>
                {projectTests.map((t) => {
                  const qs = questions.filter((q) => asId((q as any).testId) === t._id).length;
                  const sent = results.filter((r) => asId(r.testId) === t._id).length;
                  return (
                    <View key={t._id} style={styles.listRow}>
                      <Text style={{ fontWeight: "700", color: colors.text, flex: 2 }}>{t.name}</Text>
                      <Text style={{ color: colors.textMuted, flex: 1 }}>{qs} preguntas</Text>
                      <Text style={{ color: colors.textMuted, flex: 1 }}>{sent} entregas</Text>
                    </View>
                  );
                })}
                {selectedProjectId && projectTests.length === 0 ? <Text style={{ color: colors.textMuted }}>No hay actividades para este proyecto.</Text> : null}
                {!selectedProjectId ? <Text style={{ color: colors.textMuted }}>Selecciona un proyecto en “Contenido educativo”.</Text> : null}
              </View>
            </Card>
          </WebShellLocal>
        );
      case "webSubmissions": {
        const list = (
          <CardLk title="Entregas recientes" subtitle={`${sortedResults.length} entrega(s), de la más reciente a la más antigua`} style={{ flex: 5 }}>
            {sortedResults.length === 0 ? <Text style={{ color: colors.textMuted, paddingVertical: 8 }}>Todavía no hay entregas de los alumnos.</Text> : null}
            {sortedResults.map((r) => {
              const on = r._id === selectedResultId;
              const opens = openCount(r);
              return (
                <Pressable key={r._id} accessibilityRole="button" onPress={() => openResult(r)} style={({ hovered }: any) => [styles.subRow, hovered && !on && { backgroundColor: "#F6F9FE" }, on && styles.subRowOn]}>
                  <View style={styles.subAvatar}><Text style={{ color: colors.primary, fontWeight: "800" }}>{studentName(r).charAt(0).toUpperCase()}</Text></View>
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Text style={{ fontWeight: "800", color: colors.text }} numberOfLines={1}>{studentName(r)}</Text>
                    <Text style={{ color: colors.textMuted, fontSize: 13 }} numberOfLines={1}>{resultActivity(r)} · intento {r.attempt}</Text>
                    <Text style={{ color: "#8A9BB8", fontSize: 12, marginTop: 2 }}>{resultDate(r)}</Text>
                  </View>
                  <View style={{ alignItems: "flex-end", gap: 4 }}>
                    <Text style={{ fontWeight: "900", color: colors.primary, fontSize: 16 }}>{r.grade}/10</Text>
                    {opens > 0 ? <Chip label={`${opens} abierta${opens === 1 ? "" : "s"}`} tone="orange" /> : null}
                  </View>
                </Pressable>
              );
            })}
          </CardLk>
        );
        const r = selectedResult;
        const detail = r ? (
          <CardLk title={studentName(r)} subtitle={`${resultActivity(r)} · intento ${r.attempt} · ${resultDate(r)}`} right={<View style={styles.gradeBadge}><Text style={styles.gradeBadgeText}>{r.grade}/10</Text></View>} style={{ flex: 7 }}>
            {!isWide ? <Pressable onPress={() => setSelectedResultId(null)} style={[styles.inlineRow, { marginBottom: 12 }]}><Icon name="chevron-back" size={18} color={colors.primary} /><Text style={{ color: colors.primary, fontWeight: "800" }}>Todas las entregas</Text></Pressable> : null}
            <View style={{ gap: 12 }}>
              {(r.answers || []).map((a: any, i: number) => {
                const q = a.questionId;
                if (!q?._id) return <View key={i} style={styles.answerBox}><Text style={{ color: colors.textMuted }}>Pregunta eliminada · Respuesta: {a.answer}</Text></View>;
                const open = q.type === "OPEN";
                const ok = !!review[q._id];
                return (
                  <View key={q._id} style={styles.answerBox}>
                    <View style={styles.inlineRow}>
                      <Text style={{ fontWeight: "800", color: colors.text, flex: 1 }}>{i + 1}. {q.question}</Text>
                      <Text style={{ color: "#8A9BB8", fontSize: 12, fontWeight: "700" }}>{q.points || 1} pt{(q.points || 1) === 1 ? "" : "s"}</Text>
                    </View>
                    <Text style={{ color: colors.textMuted, fontSize: 12, marginTop: 2 }}>{open ? "Pregunta abierta" : q.type === "TRUE_FALSE" ? "Verdadero / Falso" : "Opción múltiple"}</Text>
                    <View style={[styles.inlineRow, { marginTop: 8 }]}>
                      {!open ? <Icon name={ok ? "checkmark-circle" : "close-circle"} size={18} color={ok ? colors.green : "#D64545"} /> : null}
                      <Text style={{ color: colors.text, flex: 1 }}><Text style={{ fontWeight: "700" }}>Respuesta: </Text>{a.answer}</Text>
                    </View>
                    {!open && !ok && q.correctAnswer ? <Text style={{ color: colors.textMuted, fontSize: 13, marginTop: 4 }}>Respuesta correcta: {q.correctAnswer}</Text> : null}
                    {open ? (
                      <View style={[styles.inlineRow, { marginTop: 10 }]}>
                        {([{ v: true, label: "Correcta", icon: "checkmark" as const, tint: colors.green }, { v: false, label: "Incorrecta", icon: "close" as const, tint: "#D64545" }]).map((opt) => {
                          const sel = ok === opt.v;
                          return (
                            <Pressable key={opt.label} accessibilityRole="button" onPress={() => setReview((m) => ({ ...m, [q._id]: opt.v }))} style={[styles.markBtn, sel && { borderColor: opt.tint, backgroundColor: opt.v ? "#E9F8F0" : "#FDECEC" }]}>
                              <Icon name={opt.icon} size={16} color={sel ? opt.tint : "#8A9BB8"} />
                              <Text style={{ fontWeight: "800", color: sel ? opt.tint : colors.textMuted }}>{opt.label}</Text>
                            </Pressable>
                          );
                        })}
                      </View>
                    ) : null}
                  </View>
                );
              })}
            </View>
            {openCount(r) > 0 ? (
              <View style={{ marginTop: 16, gap: 10 }}>
                <Text style={{ color: colors.textMuted }}>Calificación con tu revisión: <Text style={{ fontWeight: "900", color: colors.text }}>{reviewedGrade(r)}/10</Text></Text>
                {reviewMsg ? <Text style={{ color: reviewMsg.startsWith("Revisión guardada") ? "#1E8E5A" : "#D64545", fontWeight: "700" }}>{reviewMsg}</Text> : null}
                <View style={{ flexDirection: "row" }}><LkButton label={loading ? "Guardando…" : "Guardar revisión"} icon="save-outline" onPress={saveReview} /></View>
              </View>
            ) : <Text style={{ color: colors.textMuted, marginTop: 14 }}>Esta entrega solo tiene preguntas cerradas; se calificó automáticamente.</Text>}
          </CardLk>
        ) : (
          <CardLk style={{ flex: 7, alignItems: "center", justifyContent: "center", minHeight: 220 }}>
            <Icon name="document-text-outline" size={40} color="#B9C7DD" />
            <Text style={{ color: colors.textMuted, marginTop: 10, textAlign: "center" }}>Elige una entrega para ver las respuestas del alumno.</Text>
          </CardLk>
        );
        return (
          <WebShellLocal onLogout={logout} title="Entregas de los alumnos" roleLabel="Docente" userName={user?.name || "Docente"} active={screen} onNav={(t) => setScreen(t)}>
            {isWide ? (
              <View style={{ flexDirection: "row", gap: 16, alignItems: "flex-start" }}>{list}{detail}</View>
            ) : (r ? detail : list)}
          </WebShellLocal>
        );
      }
      case "webLouz":
        return (
          <WebShellLocal onLogout={logout} title="Louz IA" roleLabel="Docente" userName={user?.name || "Docente"} active={screen} onNav={(t)=>setScreen(t)}>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 12, alignItems: "center" }}>
              <Text style={{ color: colors.textMuted, fontWeight: "700" }}>Material de:</Text>
              {projects.map((p) => {
                const on = p._id === selectedProjectId;
                return (
                  <Pressable key={p._id} accessibilityRole="button" onPress={() => setSelectedProjectId(p._id)} style={[styles.pickRow, { marginTop: 0, borderWidth: 1.5, borderColor: on ? colors.primary : colors.border }, on && styles.pickRowOn]}>
                    <Text style={{ fontWeight: "700", color: on ? colors.primary : colors.text }}>{p.name}</Text>
                  </Pressable>
                );
              })}
            </View>
            <Card style={{ height: Math.max(460, winHeight - (isWide ? 240 : 200)), padding: 0, overflow: "hidden" }}><LouzChat token={token} teacher projectId={selectedProjectId} projectName={selectedProject?.name} /></Card>
          </WebShellLocal>
        );
      case "webAdminHome":
        return (
          <WebShellLocal onLogout={logout} title="Inicio" roleLabel="Administrador" userName={user?.name || "Admin"} active={screen} onNav={(t)=>setScreen(t)}>
            <PageHead title={`¡Hola, ${firstName(user?.name, "Administrador")}!`} subtitle="Este es el resumen de lo que hay disponible en la plataforma." badge={isWide ? todayLabel() : undefined} />
            <MetricRow>
              <MetricCard label="Usuarios" value={String(users.length)} hint="Cuentas registradas" icon="people-outline" tone="blue" />
              <MetricCard label="Alumnos" value={String(students.length)} hint="Perfiles de alumno" icon="school-outline" tone="green" />
              <MetricCard label="Proyectos" value={String(projects.length)} hint="Proyectos creados" icon="folder-outline" tone="yellow" />
              <MetricCard label="Resultados" value={String(results.length)} hint="Entregas calificadas" icon="bar-chart-outline" tone="lilac" />
            </MetricRow>
            <View style={{ flexDirection: isWide ? "row" : "column", gap: 16 }}>
              <View style={{ flex: 7 }}>
                <HeroBanner compact={!isWide} overline="Learning Kids" title="Un espacio listo para aprender" text="Administra cuentas y grupos de la plataforma. Para editar todos los datos usa la consola completa." image={images.louzInicio}
                  actions={[{ label: "Ver usuarios", icon: "people-outline", onPress: () => setScreen("webUsers") }, { label: "Abrir consola", icon: "open-outline", onPress: () => { if (typeof window !== "undefined") window.open("/consola/", "_blank"); }, primary: false }]} />
              </View>
              <View style={{ flex: 5 }}>
                <CardLk title="Estado de la plataforma" subtitle="Datos reales cargados desde el servidor" right={<SuccessChip label="Conectada" />} style={{ flex: 1 }}>
                  <SummaryRow icon="folder-outline" label="Proyectos" value={String(projects.length)} />
                  <SummaryRow icon="clipboard-outline" label="Actividades" value={String(tests.length)} />
                  <SummaryRow icon="id-card-outline" label="Tu rol" value="Administrador" />
                  <SummaryRow icon="shield-checkmark-outline" label="Sesión" value="Activa" />
                </CardLk>
              </View>
            </View>
          </WebShellLocal>
        );
      case "webUsers":
        return (
          <WebShellLocal onLogout={logout} title="Gestión de usuarios" roleLabel="Administrador" userName={user?.name || "Admin"} active={screen} onNav={(t)=>setScreen(t)}>
            <Card>
              <View style={styles.tableHead}><Text style={[styles.th,{flex:2}]}>Nombre</Text><Text style={[styles.th,{flex:2}]}>Usuario</Text><Text style={styles.th}>Rol</Text></View>
              {users.map((u) => (
                <View key={u._id} style={styles.tableRow}><Text style={{ flex: 2, color: colors.text }}>{u.name}</Text><Text style={{ flex: 2, color: colors.textMuted }}>{u.username}</Text><Text style={{ flex: 1, color: colors.textMuted }}>{u.role}</Text></View>
              ))}
              {users.length === 0 ? <Text style={{ color: colors.textMuted, padding: 12 }}>No se pudieron cargar usuarios (requiere rol ADMIN).</Text> : null}
            </Card>
          </WebShellLocal>
        );
      case "webDevices":
        return (
          <WebShellLocal onLogout={logout} title="Dispositivos" roleLabel="Administrador" userName={user?.name || "Admin"} active={screen} onNav={(t)=>setScreen(t)}>
            <Card style={{ alignItems: "center", paddingVertical: 24 }}>
              <Icon name="hardware-chip-outline" size={44} color="#8A9BB8" />
              <Text style={styles.h2}>Módulo no conectado</Text>
              <Text style={{ color: colors.textMuted, textAlign: "center", marginTop: 8, maxWidth: 520 }}>No hay endpoint de dispositivos en la API actual. Esta pantalla queda como vista informativa.</Text>
            </Card>
          </WebShellLocal>
        );
      case "webAdminGroups":
        return (
          <WebShellLocal onLogout={logout} title="Grupos" roleLabel="Administrador" userName={user?.name || "Admin"} active={screen} onNav={(t)=>setScreen(t)}>
            <Card>
              <Text style={styles.h2}>Alumnos / Grupos</Text>
              <View style={{ marginTop: 10 }}>
                <View style={styles.tableHead}><Text style={[styles.th,{flex:2}]}>Alumno</Text><Text style={styles.th}>Grado</Text><Text style={styles.th}>Grupo</Text></View>
                {students.map((s:any)=> (
                  <View key={s._id} style={styles.tableRow}><Text style={{ flex: 2, color: colors.text }}>{typeof s.userId === "object" ? (s.userId.name || s.userId.username) : s.userId}</Text><Text style={{ flex: 1, color: colors.textMuted }}>{s.grade || "-"}</Text><Text style={{ flex: 1, color: colors.textMuted }}>{s.group || "-"}</Text></View>
                ))}
                {students.length === 0 ? <Text style={{ color: colors.textMuted, padding: 12 }}>No hay datos de alumnos.</Text> : null}
              </View>
            </Card>
          </WebShellLocal>
        );
      default:
        return <Shell><Text>Pantalla: {screen}</Text></Shell>;
    }
  };
  const showMobile = mobileScreens.includes(screen);
  if (showMobile) return content();
  return content();
}

const styles = StyleSheet.create({
  compactBar: { height: 64, flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 12, backgroundColor: "#fff", borderBottomWidth: 1, borderBottomColor: "#E8EEF8" },
  menuBtn: { width: 44, height: 44, borderRadius: 14, alignItems: "center", justifyContent: "center", backgroundColor: "#F1F6FD" },
  h1: { fontSize: 26, fontWeight: "900", color: colors.text },
  h2: { fontSize: 20, fontWeight: "800", color: colors.text },
  muted: { color: colors.textMuted, marginTop: 4 },
  label: { color: colors.text, fontWeight: "700", marginBottom: 6 },
  input: { backgroundColor: "#F7FAFF", borderWidth: 1.5, borderColor: colors.border, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, color: colors.text, marginBottom: 12 },
  errorText: { color: "#D64545", marginBottom: 10, fontWeight: "600" },
  noticeText: { color: colors.primary, marginBottom: 10, fontWeight: "600" },
  apiHint: { marginTop: 12, textAlign: "center", color: "#9AA7BD", fontSize: 11 },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  grid2: { flexDirection: "row", flexWrap: "wrap", gap: 14, marginTop: 18 },
  gridItem: { width: "47%" },
  gridCard: { alignItems: "center", paddingVertical: 22 },
  gridLabel: { marginTop: 10, fontWeight: "800", color: colors.text, textAlign: "center" },
  projectArt: { width: 64, height: 64, borderRadius: 18, backgroundColor: "#EEF5FF", alignItems: "center", justifyContent: "center" },
  projectStats: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 8 },
  statPill: { flexDirection: "row", alignItems: "center", gap: 5, backgroundColor: "#F3F7FD", borderRadius: 999, paddingVertical: 5, paddingHorizontal: 10 },
  statText: { color: "#4F6488", fontSize: 12, fontWeight: "700" },
  tabs: { flexDirection: "row", gap: 10, marginTop: 14 },
  tabBtn: { paddingVertical: 10, paddingHorizontal: 16, borderRadius: 999, backgroundColor: "#EEF4FB" },
  tabOn: { backgroundColor: colors.primary },
  tabText: { color: colors.textMuted, fontWeight: "700" },
  tabTextOn: { color: "#fff" },
  answer: { flexDirection: "row", alignItems: "center", gap: 10, padding: 12, borderRadius: 12, borderWidth: 1.5, borderColor: colors.border, marginBottom: 8 },
  radio: { width: 18, height: 18, borderRadius: 9, borderWidth: 2, borderColor: "#B7C6DA" },
  radioOn: { borderColor: colors.primary, backgroundColor: colors.primary },
  webCards: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  webStat: { flexGrow: 1, flexBasis: 150, flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 16 },
  listRow: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.border },
  inlineRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  subRow: { flexDirection: "row", alignItems: "center", gap: 12, padding: 10, borderRadius: 14, marginBottom: 4 },
  subRowOn: { backgroundColor: "#EAF2FF" },
  subAvatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: "#EAF2FF", alignItems: "center", justifyContent: "center" },
  gradeBadge: { backgroundColor: "#EAF2FF", borderRadius: 14, paddingVertical: 8, paddingHorizontal: 12 },
  gradeBadgeText: { color: colors.primary, fontWeight: "900", fontSize: 18 },
  answerBox: { borderWidth: 1, borderColor: "#E5EEF9", borderRadius: 14, padding: 14, backgroundColor: "#FBFDFF" },
  markBtn: { flexDirection: "row", alignItems: "center", gap: 6, paddingVertical: 8, paddingHorizontal: 14, borderRadius: 999, borderWidth: 1.5, borderColor: "#DCE6F4", backgroundColor: "#fff" },
  tableHead: { flexDirection: "row", paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.border },
  th: { flex: 1, fontWeight: "800", color: colors.textMuted, fontSize: 12 },
  tableRow: { flexDirection: "row", paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: "#EDF2F7", alignItems: "center" },
  pickRow: { paddingVertical: 10, paddingHorizontal: 10, borderRadius: 10, marginTop: 6, flexDirection: "row", gap: 8 },
  pickRowOn: { backgroundColor: "#EEF6FF" },
  smallBtn: { backgroundColor: colors.primary, paddingHorizontal: 14, borderRadius: 12, justifyContent: "center" },
  rolePick: { flex: 1, borderWidth: 1.5, borderColor: colors.border, borderRadius: 14, padding: 12, alignItems: "center", gap: 6, backgroundColor: "#F7FAFF" },
  rolePickOn: { borderColor: colors.primary, backgroundColor: "#EEF6FF" },
  showBtn: { paddingHorizontal: 14, paddingVertical: 12, borderRadius: 14, borderWidth: 1.5, borderColor: colors.border, backgroundColor: "#fff" },
  kidPick: { flex: 1, borderWidth: 1.5, borderColor: colors.border, borderRadius: 14, padding: 12, alignItems: "center", backgroundColor: "#F7FAFF" },
  kidPickOn: { borderColor: colors.primary, backgroundColor: "#EEF6FF" },
});



