import { api, ApiList, ApiOne } from "./client";
import type { User } from "./auth";

export type Project = {
  _id: string;
  name: string;
  description?: string;
  grade?: string;
  educationalFieldId?: { _id: string; name?: string } | string;
  teacherId?: { _id: string; name?: string } | string;
};

export type Topic = { _id: string; name: string; description?: string; projectId?: string | { _id: string } };
export type Test = { _id: string; name: string; description?: string; projectId: string | { _id: string }; topicId?: string | { _id: string }; teacherId?: string | { _id: string } };
export type Question = { _id: string; testId: string; question: string; type: "MULTIPLE_CHOICE" | "TRUE_FALSE" | "OPEN"; options?: string[]; correctAnswer?: string; points: number };
export type Result = { _id: string; studentId: any; testId: any; grade: number; attempt: number; answers?: any[]; date?: string };
export type Student = { _id: string; userId: string | User; grade: string; group?: string };

const list = async <T,>(path: string, token?: string | null) => (await api<ApiList<T>>(path, { token })).data || [];
const one = async <T,>(path: string, token?: string | null) => (await api<ApiOne<T>>(path, { token })).data;

export const getProjects = (token?: string | null) => list<Project>("/projects", token);
export const getProject = (id: string, token?: string | null) => one<Project>(`/projects/${id}`, token);
export const createProject = (token: string | null, body: Partial<Project>) => api<ApiOne<Project>>("/projects", { method: "POST", token, body: JSON.stringify(body) });
export const updateProject = (token: string | null, id: string, body: Partial<Project>) => api<ApiOne<Project>>(`/projects/${id}`, { method: "PUT", token, body: JSON.stringify(body) });

export const getTopics = (token?: string | null) => list<Topic>("/topics", token);
export const createTopic = (token: string | null, body: Partial<Topic>) => api<ApiOne<Topic>>("/topics", { method: "POST", token, body: JSON.stringify(body) });
export const updateTopic = (token: string | null, id: string, body: Partial<Topic>) => api<ApiOne<Topic>>(`/topics/${id}`, { method: "PUT", token, body: JSON.stringify(body) });
export const deleteTopic = (token: string | null, id: string) => api(`/topics/${id}`, { method: "DELETE", token });

export const getTests = (token?: string | null) => list<Test>("/tests", token);
export const getTest = (id: string, token?: string | null) => one<Test>(`/tests/${id}`, token);
export const createTest = (token: string | null, body: Partial<Test>) => api<ApiOne<Test>>("/tests", { method: "POST", token, body: JSON.stringify(body) });
export const updateTest = (token: string | null, id: string, body: Partial<Test>) => api<ApiOne<Test>>(`/tests/${id}`, { method: "PUT", token, body: JSON.stringify(body) });

export const getQuestions = (token?: string | null) => list<Question>("/questions", token);
export const createQuestion = (token: string | null, body: any) => api<ApiOne<Question>>("/questions", { method: "POST", token, body: JSON.stringify(body) });
export const updateQuestion = (token: string | null, id: string, body: any) => api<ApiOne<Question>>(`/questions/${id}`, { method: "PUT", token, body: JSON.stringify(body) });
export const deleteQuestion = (token: string | null, id: string) => api(`/questions/${id}`, { method: "DELETE", token });

export const getResults = (token?: string | null) => list<Result>("/results", token);
export const createResult = (token: string | null, body: any) => api<ApiOne<Result>>("/results", { method: "POST", token, body: JSON.stringify(body) });

// El docente guarda la revisión de una entrega (respuestas marcadas y nueva calificación).
export const reviewResult = (token: string | null, id: string, body: { answers: { questionId: string; answer: string; correct: boolean }[]; grade: number }) =>
  api<ApiOne<Result>>(`/results/${id}`, { method: "PUT", token, body: JSON.stringify(body) });

export const getMyResults =(token?: string | null) => list<Result>("/results/mine", token);
export const submitTest = (token: string | null, testId: string, answers: { questionId: string; answer: string }[]) =>
  api<ApiOne<Result> & { pendingReview: boolean; autoGraded: boolean }>("/results/submit", { method: "POST", token, body: JSON.stringify({ testId, answers }) });

export const getUsers = (token?: string | null) => list<User>("/users", token);
export const getStudents = (token?: string | null) => list<Student>("/students", token);
export const createStudent = (token: string | null, body: any) => api<ApiOne<Student>>("/students", { method: "POST", token, body: JSON.stringify(body) });

// Material que sube el docente; la descripción guarda el texto que lee Louz.
export type Resource = { _id: string; title: string; description?: string; type: string; url: string; projectId: string | { _id: string }; topicId?: string | { _id: string; name?: string } };
export const getResources = (token?: string | null) => list<Resource>("/educational-resources", token);
