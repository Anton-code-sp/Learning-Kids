import type { components } from "../src/schema";

export type User = components["schemas"]["User"];
export type Group = components["schemas"]["Group"];
export type Project = components["schemas"]["Project"];

export const DEMO_PASSWORD = "Demo1234!";

const CREATED_AT = "2026-01-15T08:00:00.000Z";
const UPDATED_AT = "2026-01-15T08:00:00.000Z";

export const users: User[] = [
  {
    _id: "u-ana-docente",
    name: "Ana Docente",
    username: "ana.docente",
    role: "TEACHER",
    email: "ana.docente@learning-kids.local",
    active: true,
    createdAt: CREATED_AT,
    updatedAt: UPDATED_AT
  },
  {
    _id: "u-beto-docente",
    name: "Beto Docente",
    username: "beto.docente",
    role: "TEACHER",
    email: "beto.docente@learning-kids.local",
    active: true,
    createdAt: CREATED_AT,
    updatedAt: UPDATED_AT
  },
  {
    _id: "u-alumno-6a",
    name: "Alumno de 6.º A",
    username: "alumno.6a",
    role: "STUDENT",
    email: "alumno.6a@learning-kids.local",
    active: true,
    createdAt: CREATED_AT,
    updatedAt: UPDATED_AT
  },
  {
    _id: "u-alumno-6b",
    name: "Alumno de 6.º B",
    username: "alumno.6b",
    role: "STUDENT",
    email: "alumno.6b@learning-kids.local",
    active: true,
    createdAt: CREATED_AT,
    updatedAt: UPDATED_AT
  }
];

export const groups: Group[] = [
  {
    _id: "g-6a",
    name: "6.º A",
    grade: "6",
    schoolYear: "2026",
    joinCode: "6A-2026",
    teacherId: "u-ana-docente",
    active: true,
    createdAt: CREATED_AT,
    updatedAt: UPDATED_AT
  },
  {
    _id: "g-6b",
    name: "6.º B",
    grade: "6",
    schoolYear: "2026",
    joinCode: "6B-2026",
    teacherId: "u-ana-docente",
    active: true,
    createdAt: CREATED_AT,
    updatedAt: UPDATED_AT
  },
  {
    _id: "g-6c",
    name: "6.º C",
    grade: "6",
    schoolYear: "2026",
    joinCode: "6C-2026",
    teacherId: "u-beto-docente",
    active: true,
    createdAt: CREATED_AT,
    updatedAt: UPDATED_AT
  }
];

export const projects: Project[] = [
  {
    _id: "proj-fotosintesis",
    name: "Fotosíntesis",
    description: "Proyecto sobre la fotosíntesis para 6.º A",
    grade: "6",
    educationalFieldId: "ef-ciencias",
    teacherId: "u-ana-docente",
    status: "PUBLISHED",
    createdAt: CREATED_AT,
    updatedAt: UPDATED_AT
  },
  {
    _id: "proj-ciclo-agua",
    name: "El ciclo del agua",
    description: "Proyecto sobre el ciclo del agua para 6.º B",
    grade: "6",
    educationalFieldId: "ef-ciencias",
    teacherId: "u-ana-docente",
    status: "PUBLISHED",
    createdAt: CREATED_AT,
    updatedAt: UPDATED_AT
  }
];

/** Asignación de proyectos a grupos (projectId -> groupId). */
export const assignments: Array<{ projectId: string; groupId: string }> = [
  { projectId: "proj-fotosintesis", groupId: "g-6a" },
  { projectId: "proj-ciclo-agua", groupId: "g-6b" }
];

/** Membresías de alumnos en grupos (groupId -> userId). */
export const memberships: Array<{ groupId: string; userId: string }> = [
  { groupId: "g-6a", userId: "u-alumno-6a" },
  { groupId: "g-6b", userId: "u-alumno-6b" }
];
