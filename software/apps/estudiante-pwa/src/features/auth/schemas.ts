import { z } from "zod";

export const loginSchema = z.object({
  username: z.string().min(1, "Escribe tu usuario"),
  password: z.string().min(1, "Escribe tu contraseña"),
});

export type LoginInput = z.infer<typeof loginSchema>;

export const registerSchema = z.object({
  name: z.string().min(2, "Escribe tu nombre"),
  username: z.string().min(3, "Usa al menos 3 letras"),
  password: z.string().min(8, "Usa al menos 8 caracteres"),
});

export type RegisterInput = z.infer<typeof registerSchema>;
