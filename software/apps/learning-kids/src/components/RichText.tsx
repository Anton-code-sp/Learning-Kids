import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { colors } from "../theme/tokens";

// Muestra las respuestas de Louz con formato legible en web y en celular.
// Entiende lo que suele mandar el modelo: títulos (#), negritas (**), cursivas (*),
// listas con viñetas (-, *, •) o numeradas (1. / 1)) y párrafos.

type Block =
  | { kind: "heading"; text: string }
  | { kind: "paragraph"; text: string }
  | { kind: "bullet"; text: string; depth: number }
  | { kind: "number"; text: string; label: string; depth: number }
  | { kind: "rule" };

const parse = (source: string): Block[] => {
  const blocks: Block[] = [];
  let paragraph: string[] = [];
  const flush = () => {
    if (paragraph.length) blocks.push({ kind: "paragraph", text: paragraph.join("\n") });
    paragraph = [];
  };

  for (const raw of source.replace(/\r/g, "").split("\n")) {
    const line = raw.trimEnd();
    const depth = Math.min(2, Math.floor((line.length - line.trimStart().length) / 2));
    const text = line.trim();
    let match: RegExpMatchArray | null;

    if (!text) { flush(); continue; }
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(text)) { flush(); blocks.push({ kind: "rule" }); continue; }
    if ((match = text.match(/^#{1,6}\s+(.*)$/))) { flush(); blocks.push({ kind: "heading", text: match[1] }); continue; }
    // Una línea que solo es negrita y termina en ":" o sin punto funciona como título.
    if ((match = text.match(/^\*\*([^*]+)\*\*:?$/))) { flush(); blocks.push({ kind: "heading", text: match[1].replace(/:$/, "") }); continue; }
    if ((match = text.match(/^[-*•]\s+(.*)$/))) { flush(); blocks.push({ kind: "bullet", text: match[1], depth }); continue; }
    if ((match = text.match(/^(\d{1,2})[.)]\s+(.*)$/))) { flush(); blocks.push({ kind: "number", label: `${match[1]}.`, text: match[2], depth }); continue; }
    paragraph.push(text);
  }
  flush();
  return blocks;
};

// Negritas y cursivas dentro de una línea.
const Inline = ({ text, style }: { text: string; style?: any }) => {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*\s][^*]*\*|_[^_\s][^_]*_)/g).filter(Boolean);
  return (
    <Text selectable style={style}>
      {parts.map((part, i) => {
        if (/^\*\*[^*]+\*\*$/.test(part)) return <Text key={i} style={styles.bold}>{part.slice(2, -2)}</Text>;
        if (/^(\*[^*]+\*|_[^_]+_)$/.test(part)) return <Text key={i} style={styles.italic}>{part.slice(1, -1)}</Text>;
        return part;
      })}
    </Text>
  );
};

export function RichText({ text, color = colors.text }: { text: string; color?: string }) {
  const base = [styles.body, { color }];
  return (
    <View style={styles.wrap}>
      {parse(text).map((block, i) => {
        switch (block.kind) {
          case "heading":
            return <Inline key={i} text={block.text} style={[base, styles.heading, i > 0 && { marginTop: 6 }]} />;
          case "rule":
            return <View key={i} style={styles.rule} />;
          case "bullet":
          case "number":
            return (
              <View key={i} style={[styles.item, { paddingLeft: block.depth * 18 }]}>
                <Text style={[base, styles.marker]}>{block.kind === "bullet" ? (block.depth ? "◦" : "•") : block.label}</Text>
                <Inline text={block.text} style={[base, { flex: 1 }]} />
              </View>
            );
          default:
            return <Inline key={i} text={block.text} style={base} />;
        }
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 8 },
  body: { fontSize: 16, lineHeight: 24 },
  heading: { fontSize: 17, fontWeight: "800", color: colors.primary },
  bold: { fontWeight: "800" },
  italic: { fontStyle: "italic" },
  item: { flexDirection: "row", gap: 8 },
  marker: { minWidth: 18, fontWeight: "800", color: colors.primary },
  rule: { height: 1, backgroundColor: colors.border, marginVertical: 4 },
});
