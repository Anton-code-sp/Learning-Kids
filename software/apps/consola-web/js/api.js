const API_BASE = (
  localStorage.getItem("lk_api_base") ||
  (location.pathname.startsWith("/consola") ? location.origin : "http://localhost:3000")
).replace(/\/$/, "");

const SESSION_KEY = "lk_console_session";

function getSession() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY)) || null;
  } catch (error) {
    return null;
  }
}

function setSession(session) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

function clearSession() {
  localStorage.removeItem(SESSION_KEY);
}

async function request(path, options = {}) {
  const { method = "GET", body, auth = true } = options;
  const headers = {};
  const session = getSession();

  if (auth && session && session.token) {
    headers.Authorization = "Bearer " + session.token;
  }

  let payload;
  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(API_BASE + path, { method, headers, body: payload });
  } catch (error) {
    throw new Error("No se pudo conectar con la API en " + API_BASE + ".");
  }

  const raw = await response.text();
  let data = null;
  if (raw) {
    try {
      data = JSON.parse(raw);
    } catch (error) {
      data = { message: raw };
    }
  }

  if (!response.ok) {
    if (response.status === 401 && auth) {
      clearSession();
      window.dispatchEvent(new Event("lk:unauthorized"));
    }

    const failure = new Error((data && data.message) || "Error " + response.status);
    failure.status = response.status;
    failure.data = data;
    throw failure;
  }

  return data;
}

const api = {
  getSession,
  setSession,
  clearSession,
  login(username, password) {
    return request("/api/auth/login", {
      method: "POST",
      body: { username, password },
      auth: false
    });
  },
  register(payload) {
    return request("/api/auth/register", {
      method: "POST",
      body: payload,
      auth: false
    });
  },
  me() {
    return request("/api/auth/me");
  },
  list(endpoint) {
    return request(endpoint);
  },
  create(endpoint, body) {
    return request(endpoint, { method: "POST", body });
  },
  update(endpoint, id, body) {
    return request(endpoint + "/" + id, { method: "PUT", body });
  },
  remove(endpoint, id) {
    return request(endpoint + "/" + id, { method: "DELETE" });
  },
  askAI(message) {
    return request("/api/chat-messages/ask", {
      method: "POST",
      body: { message }
    });
  }
};
