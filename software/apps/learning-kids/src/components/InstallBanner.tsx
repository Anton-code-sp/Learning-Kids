import React, { useEffect, useState } from "react";
import { Image, Modal, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import QRCode from "qrcode";
import { colors } from "../theme/tokens";
import { Icon } from "./Icon";
import { useIsWide } from "./Layout";

const isLocal = (host: string) => /^(localhost|127\.|0\.0\.0\.0|\[::1\])/.test(host);

export function InstallBanner() {
  const [, refresh] = useState(0);
  const [help, setHelp] = useState(false);
  const [qr, setQr] = useState<string | null>(null);
  const wide = useIsWide();

  useEffect(() => {
    if (Platform.OS !== "web") return;
    const update = () => refresh((n) => n + 1);
    window.addEventListener("lk-install", update);
    return () => window.removeEventListener("lk-install", update);
  }, []);

  if (Platform.OS !== "web") return null;
  const w = window as any;
  if (w.__lkInstalled || w.navigator.standalone || window.matchMedia("(display-mode: standalone)").matches) return null;

  const iOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  const appUrl = `${window.location.origin}/`;

  // En el celular se instala aquí mismo.
  const installHere = async () => {
    const prompt = w.__lkInstall;
    if (!prompt) { setHelp(true); return; }
    w.__lkInstall = null;
    await prompt.prompt();
  };
  // En computadora se muestra el QR para abrir la app en el celular.
  const showQr = async () => {
    try { setQr(await QRCode.toDataURL(appUrl, { width: 480, margin: 2, errorCorrectionLevel: "M", color: { dark: "#1F2A44", light: "#FFFFFF" } })); }
    catch { setHelp(true); }
  };

  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <View style={styles.iconBox}><Icon name="phone-portrait-outline" size={24} color={colors.primary} /></View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={styles.title}>Instala Learning Kids</Text>
          <Text style={styles.text}>{wide ? "Escanea el código con tu celular y tenla como app." : "Ábrela desde tu pantalla de inicio, como cualquier app."}</Text>
        </View>
        <Pressable accessibilityRole="button" onPress={wide ? showQr : installHere} style={({ hovered }: any) => [styles.btn, hovered && { opacity: 0.9 }]}>
          <Icon name={wide ? "qr-code-outline" : "download-outline"} size={17} color="#fff" />
          <Text style={styles.btnText}>Instalar</Text>
        </Pressable>
      </View>
      {help ? (
        <View style={styles.help}>
          <Icon name="information-circle-outline" size={18} color={colors.primary} />
          <Text style={styles.helpText}>
            {iOS
              ? "En iPhone: abre esta página en Safari, toca Compartir y elige “Agregar a inicio”."
              : "Abre el menú ⋮ del navegador y elige “Instalar app” o “Agregar a pantalla principal”."}
          </Text>
        </View>
      ) : null}

      <Modal visible={!!qr} transparent animationType="fade" onRequestClose={() => setQr(null)}>
        <Pressable style={styles.backdrop} onPress={() => setQr(null)} accessibilityLabel="Cerrar">
          <Pressable style={styles.sheet} onPress={() => {}}>
            <Pressable accessibilityRole="button" accessibilityLabel="Cerrar" onPress={() => setQr(null)} style={styles.close}>
              <Icon name="close" size={22} color={colors.textMuted} />
            </Pressable>
            <Text style={styles.sheetTitle}>Instala Learning Kids en tu celular</Text>
            <Text style={styles.sheetText}>Escanea este código con la cámara de tu celular.</Text>
            {qr ? <Image source={{ uri: qr }} style={styles.qr} accessibilityLabel={`Código QR de ${appUrl}`} /> : null}
            <Text selectable style={styles.url}>{appUrl}</Text>
            {isLocal(window.location.hostname) ? (
              <View style={styles.warn}>
                <Icon name="warning-outline" size={18} color="#B26A00" />
                <Text style={styles.warnText}>Esta dirección es de tu computadora (localhost) y el celular no podrá abrirla. Usa la dirección pública de la demo (iniciar-demo.cmd).</Text>
              </View>
            ) : null}
            <View style={styles.steps}>
              {[
                "Abre el enlace que aparece al escanear.",
                iOS ? "En Safari toca Compartir → “Agregar a inicio”." : "Toca “Instalar la app” o, en el menú ⋮, “Agregar a pantalla principal”.",
                "Busca a Louz en tu pantalla de inicio.",
              ].map((step, i) => (
                <View key={i} style={styles.step}>
                  <View style={styles.stepNum}><Text style={styles.stepNumText}>{i + 1}</Text></View>
                  <Text style={styles.stepText}>{step}</Text>
                </View>
              ))}
            </View>
            {w.__lkInstall ? (
              <Pressable accessibilityRole="button" onPress={async () => { setQr(null); await installHere(); }} style={styles.secondary}>
                <Icon name="desktop-outline" size={17} color={colors.primary} />
                <Text style={styles.secondaryText}>Instalar en esta computadora</Text>
              </Pressable>
            ) : null}
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { marginTop: 16, backgroundColor: "#fff", borderRadius: 18, borderWidth: 1, borderColor: "#DCE9FA", padding: 14 },
  row: { flexDirection: "row", alignItems: "center", gap: 12 },
  iconBox: { width: 46, height: 46, borderRadius: 14, backgroundColor: "#EAF2FF", alignItems: "center", justifyContent: "center" },
  title: { fontSize: 15, fontWeight: "800", color: colors.text },
  text: { fontSize: 13, fontWeight: "600", color: colors.textMuted, marginTop: 2 },
  btn: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: colors.primary, borderRadius: 999, paddingVertical: 10, paddingHorizontal: 16 },
  btnText: { color: "#fff", fontWeight: "800", fontSize: 14 },
  help: { flexDirection: "row", gap: 8, marginTop: 12, padding: 10, borderRadius: 12, backgroundColor: "#F3F8FF" },
  helpText: { flex: 1, color: colors.text, fontSize: 13, lineHeight: 19 },
  backdrop: { flex: 1, backgroundColor: "rgba(20,35,70,0.45)", alignItems: "center", justifyContent: "center", padding: 20 },
  sheet: { width: "100%", maxWidth: 420, backgroundColor: "#fff", borderRadius: 24, padding: 24, alignItems: "center" },
  close: { position: "absolute", top: 12, right: 12, width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center", backgroundColor: "#F3F7FD" },
  sheetTitle: { fontSize: 20, fontWeight: "900", color: colors.text, textAlign: "center", marginTop: 6, paddingHorizontal: 24 },
  sheetText: { fontSize: 14, fontWeight: "600", color: colors.textMuted, textAlign: "center", marginTop: 6 },
  qr: { width: 240, height: 240, marginTop: 16, borderRadius: 16, borderWidth: 1, borderColor: "#E3ECF9" },
  url: { marginTop: 10, color: colors.primary, fontWeight: "700", fontSize: 13, textAlign: "center" },
  warn: { flexDirection: "row", gap: 8, marginTop: 12, padding: 10, borderRadius: 12, backgroundColor: "#FFF5E0", alignSelf: "stretch" },
  warnText: { flex: 1, color: "#7A4A00", fontSize: 12, lineHeight: 17, fontWeight: "600" },
  steps: { alignSelf: "stretch", gap: 10, marginTop: 16 },
  step: { flexDirection: "row", alignItems: "center", gap: 10 },
  stepNum: { width: 26, height: 26, borderRadius: 13, backgroundColor: "#EAF2FF", alignItems: "center", justifyContent: "center" },
  stepNumText: { color: colors.primary, fontWeight: "900", fontSize: 13 },
  stepText: { flex: 1, color: colors.text, fontSize: 13, fontWeight: "600", lineHeight: 18 },
  secondary: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 18, paddingVertical: 10, paddingHorizontal: 16, borderRadius: 999, borderWidth: 1.5, borderColor: "#B9D0F7" },
  secondaryText: { color: colors.primary, fontWeight: "800", fontSize: 14 },
});
