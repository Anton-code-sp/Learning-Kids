import React, { useRef, useState } from "react";
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { askLouz, ChatTurn } from "../api/chat";
import { images } from "../theme/assets";
import { colors } from "../theme/tokens";

const IDEAS = ["¿Qué es una fracción?", "Explícame el ciclo del agua", "¿Qué es un mamífero?"];

export function LouzChat({ token }: { token: string | null }) {
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);

  const send = async (value: string) => {
    const message = value.trim();
    if (!message || busy) return;
    const history = turns;
    setTurns([...history, { role: "user", content: message }]);
    setText(""); setError(null); setBusy(true);
    try {
      const answer = await askLouz(token, message, history.slice(-8));
      setTurns([...history, { role: "user", content: message }, { role: "assistant", content: answer }]);
    } catch (e: any) {
      // Se devuelve la pregunta al cuadro para poder reintentar.
      setTurns(history); setText(message);
      setError(e?.message || "Louz no pudo responder. Intenta otra vez.");
    } finally { setBusy(false); }
  };

  return (
    <View style={{ flex: 1, minHeight: 0 }}>
      <ScrollView ref={scroll} style={{ flex: 1 }} contentContainerStyle={{ padding: 16, gap: 10 }} keyboardShouldPersistTaps="handled" onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: true })}>
        {turns.length === 0 ? (
          <View style={{ alignItems: "center", gap: 10 }}>
            <Image source={images.louzLaptop} style={{ width: 130, height: 130, resizeMode: "contain" }} />
            <Text style={styles.title}>¡Hola, soy Louz! ¿Qué quieres aprender?</Text>
            {IDEAS.map((idea) => (
              <Pressable key={idea} onPress={() => send(idea)} style={styles.idea}><Text style={{ color: colors.primary, fontWeight: "700" }}>{idea}</Text></Pressable>
            ))}
            <Text style={styles.note}>Louz puede equivocarse. No escribas tu dirección, teléfono ni contraseñas.</Text>
          </View>
        ) : null}
        {turns.map((t, i) => (
          <View key={i} style={[styles.bubble, t.role === "user" ? styles.mine : styles.louz]}>
            <Text selectable style={{ color: t.role === "user" ? "#fff" : colors.text, fontSize: 16, lineHeight: 23 }}>{t.content}</Text>
          </View>
        ))}
        {busy ? <View style={[styles.bubble, styles.louz, { flexDirection: "row", gap: 8 }]}><ActivityIndicator color={colors.primary} /><Text style={{ color: colors.textMuted }}>Louz está pensando…</Text></View> : null}
        {error ? <Text style={{ color: "#D64545", fontWeight: "700", textAlign: "center" }}>{error}</Text> : null}
      </ScrollView>
      <View style={styles.bar}>
        <TextInput value={text} onChangeText={setText} onSubmitEditing={() => send(text)} maxLength={1000} placeholder="Escribe tu pregunta" placeholderTextColor="#9AA7BD" style={styles.input} />
        <Pressable accessibilityRole="button" accessibilityLabel="Enviar" disabled={busy} onPress={() => send(text)} style={[styles.send, busy && { opacity: 0.5 }]}><Text style={{ color: "#fff", fontWeight: "800" }}>Enviar</Text></Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 18, fontWeight: "800", color: colors.text, textAlign: "center" },
  note: { color: colors.textMuted, fontSize: 12, textAlign: "center" },
  idea: { backgroundColor: "#fff", borderWidth: 1.5, borderColor: colors.border, borderRadius: 999, paddingVertical: 10, paddingHorizontal: 16 },
  bubble: { maxWidth: "86%", borderRadius: 18, padding: 12 },
  mine: { alignSelf: "flex-end", backgroundColor: colors.primary },
  louz: { alignSelf: "flex-start", backgroundColor: "#fff", borderWidth: 1, borderColor: colors.border },
  bar: { flexDirection: "row", gap: 8, padding: 12, backgroundColor: "#fff", borderTopWidth: 1, borderTopColor: colors.border },
  input: { flex: 1, minWidth: 0, backgroundColor: "#F7FAFF", borderWidth: 1.5, borderColor: colors.border, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, color: colors.text, fontSize: 16 },
  send: { backgroundColor: colors.primary, paddingHorizontal: 16, borderRadius: 14, justifyContent: "center" },
});
