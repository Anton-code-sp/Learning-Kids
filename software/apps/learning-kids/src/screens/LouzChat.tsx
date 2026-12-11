import React, { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Image, Platform, Pressable, ScrollView, Share, StyleSheet, Text, TextInput, useWindowDimensions, View } from "react-native";
import { RichText } from "../components/RichText";
import { Icon } from "../components/Icon";
import { askLouz, ChatSummary, ChatTurn, deleteChat, getChatTurns, getChats } from "../api/chat";
import { images } from "../theme/assets";
import { colors } from "../theme/tokens";

const IDEAS = ["¿Qué es una fracción?", "Explícame el ciclo del agua", "¿Qué es un mamífero?"];

// Ideas para el docente: adaptar el material del proyecto elegido.
const teacherIdeas = (project: string) => [
  `Adapta la lectura de «${project}» para alumnos que leen con dificultad`,
  `Crea 3 preguntas nuevas sobre «${project}» con su respuesta`,
  `Propón una actividad de 15 minutos para el salón sobre «${project}»`,
  `Resume el material de «${project}» en 5 ideas clave para el pizarrón`,
];

// Texto sin marcas de formato, para copiar o compartir la respuesta.
const plain = (text: string) => text.replace(/\*\*(.+?)\*\*/g, "$1").replace(/^#{1,6}\s+/gm, "").replace(/^\s*[*-]\s+/gm, "• ");

// En la web copia al portapapeles; en el celular abre el menú de compartir.
const copyText = async (text: string) => {
  if (Platform.OS === "web" && typeof navigator !== "undefined" && navigator.clipboard) {
    await navigator.clipboard.writeText(text);
    return true;
  }
  await Share.share({ message: text });
  return false;
};

// Fecha corta para el historial: hora si es de hoy, día y mes si no.
const when = (iso?: string) => {
  if (!iso) return "";
  const d = new Date(iso);
  const today = new Date().toDateString() === d.toDateString();
  return today ? d.toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" }) : d.toLocaleDateString("es-MX", { day: "numeric", month: "short" });
};

type Props = { token: string | null; projectId?: string | null; projectName?: string | null; teacher?: boolean };

export function LouzChat({ token, projectId = null, projectName = null, teacher = false }: Props) {
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const { width } = useWindowDimensions();
  const wide = width >= 760;
  // Historial: conversación abierta, lista guardada y, en celular, si se muestra la lista.
  const [chatId, setChatId] = useState<string | null>(null);
  const [chats, setChats] = useState<ChatSummary[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [loadingChat, setLoadingChat] = useState(false);
  const listProject = teacher ? projectId : null;

  const refreshChats = async () => {
    if (!token || (teacher && !projectId)) { setChats([]); return; }
    try { setChats(await getChats(token, listProject)); } catch { /* el chat sigue funcionando sin la lista */ }
  };
  const newChat = () => { setChatId(null); setTurns([]); setError(null); setShowHistory(false); };
  const startNew = () => { if (!busy) newChat(); };
  const openChat = async (id: string) => {
    if (busy) return;
    setShowHistory(false); setError(null); setLoadingChat(true); setChatId(id); setTurns([]);
    try { setTurns(await getChatTurns(token, id)); }
    catch (e: any) { setError(e?.message || "No se pudo abrir la conversación."); }
    finally { setLoadingChat(false); }
  };
  const removeChat = async (id: string) => {
    if (busy) return;
    try {
      await deleteChat(token, id);
      setChats((list) => list.filter((c) => c._id !== id));
      if (id === chatId) newChat();
    } catch (e: any) { setError(e?.message || "No se pudo borrar la conversación."); }
  };
  // Al cambiar de proyecto empieza una charla nueva y se carga su historial.
  useEffect(() => { newChat(); refreshChats(); }, [projectId, token]);
  const [copied, setCopied] = useState<number | null>(null);
  const copy = async (i: number, content: string) => {
    try { if (await copyText(plain(content))) { setCopied(i); setTimeout(() => setCopied(null), 1800); } } catch { /* sin portapapeles */ }
  };
  const ideas = teacher ? (projectName ? teacherIdeas(projectName) : []) : IDEAS;

  const send = async (value: string) => {
    const message = value.trim();
    if (!message || busy) return;
    const history = turns;
    setTurns([...history, { role: "user", content: message }]);
    setText(""); setError(null); setBusy(true);
    try {
      const res = await askLouz(token, message, { chatId, projectId: teacher ? projectId : null });
      setTurns([...history, { role: "user", content: message }, { role: "assistant", content: res.answer }]);
      if (res.chatId) setChatId(res.chatId);
      refreshChats();
    } catch (e: any) {
      // Se devuelve la pregunta al cuadro para poder reintentar.
      setTurns(history); setText(message);
      setError(e?.message || "Louz no pudo responder. Intenta otra vez.");
    } finally { setBusy(false); }
  };

  const historyList = (
    <View style={{ flex: 1, minHeight: 0 }}>
      <Pressable accessibilityRole="button" onPress={startNew} disabled={busy} style={styles.newBtn}>
        <Icon name="add" size={18} color="#fff" />
        <Text style={{ color: "#fff", fontWeight: "800" }}>Nueva conversación</Text>
      </Pressable>
      <Text style={styles.histHead}>Historial</Text>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ gap: 4, paddingBottom: 12 }}>
        {chats.length === 0 ? <Text style={[styles.note, { textAlign: "left", paddingHorizontal: 6 }]}>{teacher && !projectId ? "Elige un proyecto." : "Aquí aparecerán tus conversaciones."}</Text> : null}
        {chats.map((c) => {
          const on = c._id === chatId;
          return (
            <View key={c._id} style={[styles.histItem, on && styles.histItemOn]}>
              <Pressable accessibilityRole="button" onPress={() => openChat(c._id)} style={{ flex: 1, minWidth: 0 }}>
                <Text numberOfLines={1} style={{ fontWeight: on ? "800" : "700", color: on ? colors.primary : colors.text }}>{c.title || "Conversación"}</Text>
                <Text style={{ color: colors.textMuted, fontSize: 12, marginTop: 2 }}>{when(c.lastUpdate)}</Text>
              </Pressable>
              <Pressable accessibilityRole="button" accessibilityLabel="Borrar conversación" onPress={() => removeChat(c._id)} hitSlop={8} style={{ padding: 4 }}>
                <Icon name="trash-outline" size={16} color="#9AA7BD" />
              </Pressable>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );

  const conversation = (
    <View style={{ flex: 1, minHeight: 0 }}>
      {!wide ? (
        <View style={styles.topBar}>
          <Pressable accessibilityRole="button" onPress={() => setShowHistory((v) => !v)} style={styles.topBtn}>
            <Icon name={showHistory ? "chatbubble-ellipses-outline" : "time-outline"} size={18} color={colors.primary} />
            <Text style={styles.topBtnText}>{showHistory ? "Volver al chat" : `Historial${chats.length ? ` (${chats.length})` : ""}`}</Text>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={startNew} disabled={busy} style={styles.topBtn}>
            <Icon name="add" size={18} color={colors.primary} />
            <Text style={styles.topBtnText}>Nueva</Text>
          </Pressable>
        </View>
      ) : null}
      {!wide && showHistory ? <View style={{ flex: 1, padding: 12 }}>{historyList}</View> : (
      <>
      {loadingChat ? <ActivityIndicator color={colors.primary} style={{ marginTop: 24 }} /> : null}
      <ScrollView ref={scroll} style={{ flex: 1 }} contentContainerStyle={{ padding: wide ? 20 : 12, gap: 14 }} keyboardShouldPersistTaps="handled" onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: true })}>
        {turns.length === 0 && !loadingChat ? (
          <View style={{ alignItems: "center", gap: 10 }}>
            <Image source={images.louzLaptop} style={{ width: 130, height: 130, resizeMode: "contain" }} />
            <Text style={styles.title}>{teacher ? "¡Hola, soy Louz! Te ayudo a preparar tu clase." : "¡Hola, soy Louz! ¿Qué quieres aprender?"}</Text>
            {teacher ? <Text style={styles.note}>{projectName ? `Leí el material de «${projectName}». Pídeme que lo adapte:` : "Elige un proyecto arriba para que lea su material."}</Text> : null}
            {ideas.map((idea) => (
              <Pressable key={idea} onPress={() => send(idea)} style={styles.idea}><Text style={{ color: colors.primary, fontWeight: "700" }}>{idea}</Text></Pressable>
            ))}
            <Text style={styles.note}>{teacher ? "Louz puede equivocarse: revisa lo que proponga antes de usarlo en clase." : "Louz puede equivocarse. No escribas tu dirección, teléfono ni contraseñas."}</Text>
          </View>
        ) : null}
        {turns.map((t, i) => t.role === "user" ? (
          <View key={i} style={[styles.bubble, styles.mine, { maxWidth: wide ? "70%" : "85%" }]}>
            <Text selectable style={{ color: "#fff", fontSize: 16, lineHeight: 23 }}>{t.content}</Text>
          </View>
        ) : (
          <View key={i} style={styles.louzRow}>
            {wide ? <Image source={images.louzSaludando} style={styles.avatar} /> : null}
            <View style={[styles.bubble, styles.louz, { maxWidth: wide ? "82%" : "100%" }]}>
              {!wide ? <View style={styles.louzTag}><Image source={images.louzSaludando} style={{ width: 22, height: 22, resizeMode: "contain" }} /><Text style={styles.louzName}>Louz</Text></View> : null}
              <RichText text={t.content} />
              <Pressable accessibilityRole="button" accessibilityLabel="Copiar respuesta" onPress={() => copy(i, t.content)} style={styles.copy}>
                <Icon name={copied === i ? "checkmark" : Platform.OS === "web" ? "copy-outline" : "share-outline"} size={15} color={copied === i ? colors.green : colors.textMuted} />
                <Text style={{ color: copied === i ? colors.green : colors.textMuted, fontSize: 13, fontWeight: "700" }}>{copied === i ? "Copiado" : Platform.OS === "web" ? "Copiar" : "Compartir"}</Text>
              </Pressable>
            </View>
          </View>
        ))}
        {busy ? (
          <View style={styles.louzRow}>
            {wide ? <Image source={images.louzPensando} style={styles.avatar} /> : null}
            <View style={[styles.bubble, styles.louz, { flexDirection: "row", gap: 8, alignItems: "center" }]}><ActivityIndicator color={colors.primary} /><Text style={{ color: colors.textMuted }}>Louz está pensando…</Text></View>
          </View>
        ) : null}
        {error ? <Text style={{ color: "#D64545", fontWeight: "700", textAlign: "center" }}>{error}</Text> : null}
      </ScrollView>
      <View style={styles.bar}>
        <TextInput value={text} onChangeText={setText} onSubmitEditing={() => send(text)} maxLength={1000} placeholder={teacher ? "Pide a Louz que adapte o cree material" : "Escribe tu pregunta"} placeholderTextColor="#9AA7BD" style={styles.input} />
        <Pressable accessibilityRole="button" accessibilityLabel="Enviar" disabled={busy || loadingChat} onPress={() => send(text)} style={[styles.send, (busy || loadingChat) && { opacity: 0.5 }]}><Text style={{ color: "#fff", fontWeight: "800" }}>Enviar</Text></Pressable>
      </View>
      </>
      )}
    </View>
  );

  return wide ? (
    <View style={{ flex: 1, minHeight: 0, flexDirection: "row" }}>
      <View style={styles.sidebar}>{historyList}</View>
      {conversation}
    </View>
  ) : conversation;
}

const styles = StyleSheet.create({
  sidebar: { width: 250, padding: 12, borderRightWidth: 1, borderRightColor: colors.border, backgroundColor: "#F7FAFF" },
  newBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, backgroundColor: colors.primary, borderRadius: 12, paddingVertical: 11 },
  histHead: { color: colors.textMuted, fontWeight: "800", fontSize: 12, textTransform: "uppercase", letterSpacing: 0.5, marginTop: 16, marginBottom: 6, paddingHorizontal: 6 },
  histItem: { flexDirection: "row", alignItems: "center", gap: 6, paddingVertical: 9, paddingHorizontal: 10, borderRadius: 10 },
  histItemOn: { backgroundColor: "#E6F0FF" },
  topBar: { flexDirection: "row", justifyContent: "space-between", paddingHorizontal: 12, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: colors.border, backgroundColor: "#fff" },
  topBtn: { flexDirection: "row", alignItems: "center", gap: 6, paddingVertical: 6, paddingHorizontal: 10, borderRadius: 10, backgroundColor: "#EEF6FF" },
  topBtnText: { color: colors.primary, fontWeight: "800" },
  title: { fontSize: 18, fontWeight: "800", color: colors.text, textAlign: "center" },
  note: { color: colors.textMuted, fontSize: 12, textAlign: "center" },
  idea: { backgroundColor: "#fff", borderWidth: 1.5, borderColor: colors.border, borderRadius: 999, paddingVertical: 10, paddingHorizontal: 16 },
  bubble: { borderRadius: 18, paddingVertical: 12, paddingHorizontal: 14 },
  mine: { alignSelf: "flex-end", backgroundColor: colors.primary, borderBottomRightRadius: 6 },
  louzRow: { flexDirection: "row", alignItems: "flex-end", gap: 8, alignSelf: "stretch" },
  avatar: { width: 40, height: 40, resizeMode: "contain" },
  louz: { flexShrink: 1, backgroundColor: "#fff", borderWidth: 1, borderColor: colors.border, borderBottomLeftRadius: 6, shadowColor: "#1d2b4f", shadowOpacity: 0.06, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, elevation: 1 },
  louzTag: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 6 },
  louzName: { fontWeight: "800", color: colors.primary, fontSize: 13 },
  copy: { flexDirection: "row", alignItems: "center", gap: 4, alignSelf: "flex-end", marginTop: 10, paddingVertical: 4, paddingHorizontal: 8, borderRadius: 8 },
  bar: { flexDirection: "row", gap: 8, padding: 12, backgroundColor: "#fff", borderTopWidth: 1, borderTopColor: colors.border },
  input: { flex: 1, minWidth: 0, backgroundColor: "#F7FAFF", borderWidth: 1.5, borderColor: colors.border, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, color: colors.text, fontSize: 16 },
  send: { backgroundColor: colors.primary, paddingHorizontal: 16, borderRadius: 14, justifyContent: "center" },
});
