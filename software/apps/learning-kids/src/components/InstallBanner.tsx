import React, { useEffect, useState } from "react";
import { Platform, Text } from "react-native";
import { Card, PrimaryButton } from "./UI";
import { colors } from "../theme/tokens";

export function InstallBanner() {
  const [, refresh] = useState(0);
  const [help, setHelp] = useState(false);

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
  const install = async () => {
    const prompt = w.__lkInstall;
    if (!prompt) { setHelp(true); return; }
    w.__lkInstall = null;
    await prompt.prompt();
  };

  return (
    <Card style={{ marginTop: 16, backgroundColor: "#EEF6FF" }}>
      <PrimaryButton label="Instalar la app" onPress={install} icon="📲" />
      {help ? (
        <Text style={{ color: colors.text, marginTop: 10, textAlign: "center" }}>
          {iOS
            ? "En iPhone: abre esta página en Safari, toca Compartir y elige “Agregar a inicio”."
            : "Abre el menú ⋮ de Chrome y elige “Instalar app” o “Agregar a pantalla principal”."}
        </Text>
      ) : null}
    </Card>
  );
}
