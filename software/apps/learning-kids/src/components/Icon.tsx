import React from "react";
import Ionicons from "@expo/vector-icons/Ionicons";

// Íconos de línea para menús y paneles (en lugar de emojis).
export type IconName = React.ComponentProps<typeof Ionicons>["name"];

// En la web, index.html fuerza la fuente Nunito en todo el texto; el atributo
// data-lk-icon permite que el ícono conserve su propia fuente (ver public/index.html).
const webMark = { dataSet: { lkIcon: "1" } } as any;

export function Icon({ name, size = 20, color = "#5E7193" }: { name: IconName; size?: number; color?: string }) {
  return <Ionicons name={name} size={size} color={color} {...webMark} />;
}
