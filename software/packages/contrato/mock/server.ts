import { randomUUID } from "node:crypto";
import { pathToFileURL } from "node:url";
import express from "express";
import cookieParser from "cookie-parser";
import type { components } from "../src/schema";
import {
  DEMO_PASSWORD,
  assignments,
  groups,
  memberships,
  projects,
  users
} from "./fixtures";

type User = components["schemas"]["User"];
type Group = components["schemas"]["Group"];
type Project = components["schemas"]["Project"];

const SESSION_COOKIE = "lk_session";
const SESSION_TTL_MS = 8 * 60 * 60 * 1000;
const PORT = 3001;

/** sessionId -> userId */
const sessions = new Map<string, string>();

/** userId -> password. Los usuarios de la demo usan la contraseña compartida. */
const credentials = new Map<string, string>(
  users.map((user) => [user._id, DEMO_PASSWORD])
);

export const app = express();

app.use(express.json());
app.use(cookieParser());

function sendError(
  res: express.Response,
  status: number,
  message: string,
  code: string
): void {
  res.status(status).json({ message, code });
}

function setSession(res: express.Response, userId: string): void {
  const id = randomUUID();
  sessions.set(id, userId);
  res.cookie(SESSION_COOKIE, id, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_MS
  });
}

function clearSession(res: express.Response): void {
  res.clearCookie(SESSION_COOKIE, { httpOnly: true, sameSite: "lax", path: "/" });
}

function currentUser(req: express.Request): User | undefined {
  const id = req.cookies[SESSION_COOKIE] as string | undefined;
  if (!id) return undefined;
  const userId = sessions.get(id);
  if (!userId) return undefined;
  return users.find((u) => u._id === userId);
}

function groupsFor(user: User): Group[] {
  if (user.role === "TEACHER") {
    return groups.filter((g) => g.teacherId === user._id);
  }
  return groups.filter((g) =>
    memberships.some((m) => m.groupId === g._id && m.userId === user._id)
  );
}

function canReadProject(user: User, project: Project): boolean {
  if (user.role === "TEACHER") {
    return project.teacherId === user._id;
  }
  const assignedGroupIds = assignments
    .filter((a) => a.projectId === project._id)
    .map((a) => a.groupId);
  const isMember = assignedGroupIds.some((groupId) =>
    memberships.some((m) => m.groupId === groupId && m.userId === user._id)
  );
  return isMember && project.status === "PUBLISHED";
}

function paginate<T>(list: T[], pageRaw: unknown, limitRaw: unknown) {
  const page = Number(pageRaw) > 0 ? Number(pageRaw) : 1;
  const limit = Number(limitRaw) > 0 ? Number(limitRaw) : 20;
  const total = list.length;
  const start = (page - 1) * limit;
  return {
    data: list.slice(start, start + limit),
    meta: { page, limit, total }
  };
}

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.post("/api/auth/login", (req, res) => {
  const { username, password } = (req.body ?? {}) as {
    username?: string;
    password?: string;
  };

  if (!username || !password) {
    return sendError(res, 400, "Faltan credenciales", "BAD_REQUEST");
  }

  const user = users.find((u) => u.username === username);
  if (!user || credentials.get(user._id) !== password) {
    return sendError(res, 401, "Credenciales incorrectas", "INVALID_CREDENTIALS");
  }

  setSession(res, user._id);
  res.json({ data: { user } });
});

app.post("/api/auth/register", (req, res) => {
  const { name, username, password, email } = (req.body ?? {}) as {
    name?: string;
    username?: string;
    password?: string;
    email?: string;
  };

  if (!name || !username || !password) {
    return sendError(res, 400, "Faltan datos del alumno", "BAD_REQUEST");
  }

  if (users.some((u) => u.username === username)) {
    return sendError(res, 409, "El nombre de usuario ya existe", "CONFLICT");
  }

  const now = new Date().toISOString();
  const user: User = {
    _id: `u-${username}`,
    name,
    username,
    role: "STUDENT",
    email,
    active: true,
    createdAt: now,
    updatedAt: now
  };

  users.push(user);
  credentials.set(user._id, password);
  setSession(res, user._id);
  res.status(201).json({ data: { user } });
});

app.post("/api/auth/logout", (req, res) => {
  const id = req.cookies[SESSION_COOKIE] as string | undefined;
  if (id) {
    sessions.delete(id);
  }
  clearSession(res);
  res.status(204).end();
});

app.get("/api/auth/me", (req, res) => {
  const user = currentUser(req);
  if (!user) {
    return sendError(res, 401, "Sin sesión", "UNAUTHORIZED");
  }
  res.json({ data: user });
});

app.get("/api/groups", (req, res) => {
  const user = currentUser(req);
  if (!user) {
    return sendError(res, 401, "Sin sesión", "UNAUTHORIZED");
  }
  res.json(paginate(groupsFor(user), req.query.page, req.query.limit));
});

app.post("/api/groups/join", (req, res) => {
  const user = currentUser(req);
  if (!user) {
    return sendError(res, 401, "Sin sesión", "UNAUTHORIZED");
  }

  const { code } = (req.body ?? {}) as { code?: string };
  if (!code) {
    return sendError(res, 400, "Falta el código", "BAD_REQUEST");
  }

  const group = groups.find((g) => g.joinCode === code);
  if (!group) {
    return sendError(res, 404, "Código inválido", "NOT_FOUND");
  }

  const already = memberships.some(
    (m) => m.groupId === group._id && m.userId === user._id
  );
  if (already) {
    return sendError(res, 409, "Ya eres miembro", "CONFLICT");
  }

  memberships.push({ groupId: group._id, userId: user._id });
  res.json({ data: group });
});

app.get("/api/projects", (req, res) => {
  const user = currentUser(req);
  if (!user) {
    return sendError(res, 401, "Sin sesión", "UNAUTHORIZED");
  }
  const list = projects.filter((p) => canReadProject(user, p));
  res.json(paginate(list, req.query.page, req.query.limit));
});

app.get("/api/projects/:id", (req, res) => {
  const user = currentUser(req);
  if (!user) {
    return sendError(res, 401, "Sin sesión", "UNAUTHORIZED");
  }

  const project = projects.find((p) => p._id === req.params.id);
  if (!project || !canReadProject(user, project)) {
    return sendError(res, 404, "Proyecto no encontrado", "NOT_FOUND");
  }

  res.json({ data: project });
});

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  app.listen(PORT, () => {
    console.log(`Mock escuchando en http://localhost:${PORT}`);
  });
}
