/* Learning Kids - Consola Web
 * Rediseño visual (Bootstrap 5 + Nunito). Lógica conectada a la API real.
 * No inventa módulos fuera de la API: usuarios, alumnos, tutores, campos,
 * proyectos, temas, recursos, tests, preguntas, resultados, chats, mensajes, IA.
 */
(function () {
  "use strict";

  var ROLE_LABEL = { ADMIN: "Administrador", TEACHER: "Docente", STUDENT: "Alumno" };

  var models = [
    {
      key: "users", label: "Usuarios", singular: "Usuario", endpoint: "/api/users",
      icon: "bi-people-fill", color: "blue", roles: ["ADMIN"],
      group: "people",
      fields: [
        { name: "name", label: "Nombre", type: "text", required: true, placeholder: "Nombre completo" },
        { name: "username", label: "Usuario", type: "text", required: true, placeholder: "nombre.usuario" },
        { name: "password", label: "Contraseña", type: "password", required: true, placeholder: "Mínimo 6 caracteres", onlyCreate: true, editRequired: false },
        { name: "role", label: "Rol", type: "select", required: true, default: "STUDENT", options: [
          { value: "ADMIN", label: "Administrador" }, { value: "TEACHER", label: "Docente" }, { value: "STUDENT", label: "Alumno" }
        ]},
        { name: "active", label: "Cuenta activa", type: "checkbox", default: true }
      ],
      columns: [
        { key: "name", label: "Nombre", main: true },
        { key: "username", label: "Usuario" },
        { key: "role", label: "Rol", badge: true },
        { key: "active", label: "Estado", status: true }
      ]
    },
    {
      key: "students", label: "Alumnos", singular: "Alumno", endpoint: "/api/students",
      icon: "bi-backpack-fill", color: "green", roles: ["ADMIN", "TEACHER"],
      group: "people",
      fields: [
        { name: "userId", label: "Usuario", type: "ref", required: true, ref: { endpoint: "/api/users", label: function (u) { return (u.name || "Usuario") + " (@" + (u.username || "-") + ")"; } }, help: "La cuenta del alumno debe existir como usuario con rol Alumno." },
        { name: "tutorId", label: "Tutor", type: "ref", required: true, ref: { endpoint: "/api/tutors", label: function (t) { return (t.userId && t.userId.name) ? t.userId.name : "Tutor " + shortId(t._id); } } },
        { name: "grade", label: "Grado", type: "number", required: true, min: 1, placeholder: "Ej. 3" },
        { name: "group", label: "Grupo", type: "text", required: true, placeholder: "Ej. A" }
      ],
      columns: [
        { key: "student", label: "Alumno", main: true, get: function (r) { return r.userId && r.userId.name ? r.userId.name : "-"; } },
        { key: "grade", label: "Grado", get: function (r) { return r.grade != null ? (r.grade + "°") : "-"; } },
        { key: "group", label: "Grupo" },
        { key: "tutor", label: "Tutor", get: function (r) { return r.tutorId && r.tutorId.userId ? r.tutorId.userId.name : "-"; } }
      ]
    },
    {
      key: "tutors", label: "Tutores", singular: "Tutor", endpoint: "/api/tutors",
      icon: "bi-person-heart", color: "pink", roles: ["ADMIN", "TEACHER"],
      group: "people",
      fields: [
        { name: "userId", label: "Usuario", type: "ref", required: true, ref: { endpoint: "/api/users", label: function (u) { return (u.name || "Usuario") + " (@" + (u.username || "-") + ")"; } }, help: "La cuenta del tutor debe existir como usuario." },
        { name: "phone", label: "Teléfono", type: "text", required: true, placeholder: "Ej. 5512345678" }
      ],
      columns: [
        { key: "name", label: "Nombre", main: true, get: function (r) { return r.userId && r.userId.name ? r.userId.name : "-"; } },
        { key: "username", label: "Usuario", get: function (r) { return r.userId && r.userId.username ? r.userId.username : "-"; } },
        { key: "phone", label: "Teléfono" }
      ]
    },
    {
      key: "educationalFields", label: "Campos educativos", singular: "Campo educativo", endpoint: "/api/educational-fields",
      icon: "bi-palette-fill", color: "lilac", roles: ["ADMIN", "TEACHER"],
      group: "academic",
      fields: [
        { name: "name", label: "Nombre", type: "text", required: true, placeholder: "Ej. Matemáticas" },
        { name: "description", label: "Descripción", type: "textarea", required: true, placeholder: "Describe el campo educativo" }
      ],
      columns: [
        { key: "name", label: "Nombre", main: true },
        { key: "description", label: "Descripción", get: function (r) { return truncate(r.description, 70); } }
      ]
    },
    {
      key: "projects", label: "Proyectos", singular: "Proyecto", endpoint: "/api/projects",
      icon: "bi-kanban-fill", color: "blue", roles: ["ADMIN", "TEACHER"],
      group: "academic",
      fields: [
        { name: "name", label: "Nombre", type: "text", required: true, placeholder: "Nombre del proyecto" },
        { name: "description", label: "Descripción", type: "textarea", required: true, placeholder: "Describe el proyecto" },
        { name: "grade", label: "Grado", type: "number", required: true, min: 1, placeholder: "Ej. 2" },
        { name: "educationalFieldId", label: "Campo educativo", type: "ref", required: true, ref: { endpoint: "/api/educational-fields", label: function (f) { return f.name || shortId(f._id); } } },
        { name: "teacherId", label: "Docente", type: "ref", required: true, defaultFromSession: true, ref: { endpoint: "/api/users", label: function (u) { return (u.name || "Usuario") + " (@" + (u.username || "-") + ")"; } }, help: "Usuario docente responsable del proyecto." }
      ],
      columns: [
        { key: "name", label: "Proyecto", main: true },
        { key: "grade", label: "Grado", get: function (r) { return r.grade != null ? (r.grade + "°") : "-"; } },
        { key: "field", label: "Campo", get: function (r) { return r.educationalFieldId && r.educationalFieldId.name ? r.educationalFieldId.name : "-"; } },
        { key: "teacher", label: "Docente", get: function (r) { return r.teacherId && r.teacherId.name ? r.teacherId.name : "-"; } }
      ]
    },
    {
      key: "topics", label: "Temas", singular: "Tema", endpoint: "/api/topics",
      icon: "bi-journal-bookmark-fill", color: "orange", roles: ["ADMIN", "TEACHER"],
      group: "academic",
      fields: [
        { name: "name", label: "Nombre", type: "text", required: true, placeholder: "Nombre del tema" },
        { name: "description", label: "Descripción", type: "textarea", required: true, placeholder: "Describe el tema" },
        { name: "projectId", label: "Proyecto", type: "ref", required: true, ref: { endpoint: "/api/projects", label: function (p) { return p.name || shortId(p._id); } } },
        { name: "order", label: "Orden", type: "number", required: true, min: 1, placeholder: "Ej. 1" }
      ],
      columns: [
        { key: "order", label: "#", get: function (r) { return r.order != null ? r.order : "-"; } },
        { key: "name", label: "Tema", main: true },
        { key: "project", label: "Proyecto", get: function (r) { return r.projectId && r.projectId.name ? r.projectId.name : "-"; } }
      ]
    },
    {
      key: "educationalResources", label: "Recursos", singular: "Recurso", endpoint: "/api/educational-resources",
      icon: "bi-folder-fill", color: "yellow", roles: ["ADMIN", "TEACHER"],
      group: "academic",
      fields: [
        { name: "title", label: "Título", type: "text", required: true, placeholder: "Título del recurso" },
        { name: "type", label: "Tipo", type: "select", required: true, default: "PDF", options: [
          { value: "PDF", label: "PDF" }, { value: "DOCX", label: "DOCX" }, { value: "PPTX", label: "PPTX" },
          { value: "IMAGE", label: "Imagen" }, { value: "VIDEO", label: "Video" }, { value: "LINK", label: "Enlace" }
        ]},
        { name: "url", label: "URL", type: "url", required: true, placeholder: "https://..." },
        { name: "projectId", label: "Proyecto (opcional)", type: "ref", required: false, ref: { endpoint: "/api/projects", label: function (p) { return p.name || shortId(p._id); } } },
        { name: "topicId", label: "Tema (opcional)", type: "ref", required: false, ref: { endpoint: "/api/topics", label: function (t) { return t.name || shortId(t._id); } } }
      ],
      columns: [
        { key: "title", label: "Recurso", main: true },
        { key: "type", label: "Tipo", badge: true },
        { key: "project", label: "Proyecto", get: function (r) { return r.projectId && r.projectId.name ? r.projectId.name : "-"; } },
        { key: "url", label: "Enlace", link: true }
      ]
    },
    {
      key: "tests", label: "Tests", singular: "Test", endpoint: "/api/tests",
      icon: "bi-clipboard-check-fill", color: "green", roles: ["ADMIN", "TEACHER"],
      group: "evaluation",
      fields: [
        { name: "title", label: "Título", type: "text", required: true, placeholder: "Título del test" },
        { name: "topicId", label: "Tema", type: "ref", required: true, ref: { endpoint: "/api/topics", label: function (t) { return t.name || shortId(t._id); } } },
        { name: "totalPoints", label: "Puntos totales", type: "number", required: true, min: 0, placeholder: "Ej. 100" }
      ],
      columns: [
        { key: "title", label: "Test", main: true },
        { key: "topic", label: "Tema", get: function (r) { return r.topicId && r.topicId.name ? r.topicId.name : "-"; } },
        { key: "totalPoints", label: "Puntos" }
      ]
    },
    {
      key: "questions", label: "Preguntas", singular: "Pregunta", endpoint: "/api/questions",
      icon: "bi-question-circle-fill", color: "lilac", roles: ["ADMIN", "TEACHER"],
      group: "evaluation",
      fields: [
        { name: "testId", label: "Test", type: "ref", required: true, ref: { endpoint: "/api/tests", label: function (t) { return t.title || shortId(t._id); } } },
        { name: "statement", label: "Enunciado", type: "textarea", required: true, placeholder: "Escribe la pregunta" },
        { name: "questionType", label: "Tipo", type: "select", required: true, default: "MULTIPLE_CHOICE", options: [
          { value: "MULTIPLE_CHOICE", label: "Opción múltiple" }, { value: "TRUE_FALSE", label: "Verdadero / Falso" }, { value: "OPEN", label: "Abierta" }
        ]},
        { name: "options", label: "Opciones", type: "list", required: false, placeholder: "Una opción por línea", help: "Usa una opción por línea (principalmente para opción múltiple)." },
        { name: "correctAnswer", label: "Respuesta correcta", type: "text", required: false, placeholder: "Respuesta esperada" }
      ],
      columns: [
        { key: "statement", label: "Pregunta", main: true, get: function (r) { return truncate(r.statement, 70); } },
        { key: "questionType", label: "Tipo", badge: true },
        { key: "test", label: "Test", get: function (r) { return r.testId && r.testId.title ? r.testId.title : "-"; } }
      ]
    },
    {
      key: "results", label: "Resultados", singular: "Resultado", endpoint: "/api/results",
      icon: "bi-graph-up-arrow", color: "blue", roles: ["ADMIN", "TEACHER"],
      group: "evaluation",
      fields: [
        { name: "testId", label: "Test", type: "ref", required: true, ref: { endpoint: "/api/tests", label: function (t) { return t.title || shortId(t._id); } } },
        { name: "score", label: "Puntaje", type: "number", required: true, min: 0, placeholder: "Ej. 95" },
        { name: "answers", label: "Respuestas (JSON)", type: "json", required: false, placeholder: "[]", help: "Lista JSON opcional, por ejemplo: []" }
      ],
      columns: [
        { key: "test", label: "Test", main: true, get: function (r) { return r.testId && r.testId.title ? r.testId.title : "-"; } },
        { key: "student", label: "Alumno", get: function (r) { return r.studentId && r.studentId.name ? r.studentId.name : "-"; } },
        { key: "score", label: "Puntaje" },
        { key: "date", label: "Fecha", get: function (r) { return formatDate(r.createdAt); } }
      ]
    },
    {
      key: "chats", label: "Chats", singular: "Chat", endpoint: "/api/chats",
      icon: "bi-chat-dots-fill", color: "pink", roles: ["ADMIN", "TEACHER", "STUDENT"],
      group: "communication",
      fields: [
        { name: "title", label: "Título", type: "text", required: true, placeholder: "Nombre del chat" }
      ],
      columns: [
        { key: "title", label: "Chat", main: true },
        { key: "owner", label: "Propietario", get: function (r) { return r.userId && r.userId.name ? r.userId.name : "-"; } },
        { key: "date", label: "Actualizado", get: function (r) { return formatDate(r.updatedAt || r.createdAt); } }
      ]
    },
    {
      key: "chatMessages", label: "Mensajes", singular: "Mensaje", endpoint: "/api/chat-messages",
      icon: "bi-envelope-paper-heart-fill", color: "orange", roles: ["ADMIN", "TEACHER", "STUDENT"],
      group: "communication",
      fields: [
        { name: "chatId", label: "Chat", type: "ref", required: true, ref: { endpoint: "/api/chats", label: function (c) { return c.title || shortId(c._id); } } },
        { name: "sender", label: "Remitente", type: "select", required: true, default: "USER", options: [
          { value: "USER", label: "Usuario" }, { value: "LOUZ", label: "Louz" }, { value: "SYSTEM", label: "Sistema" }
        ]},
        { name: "message", label: "Mensaje", type: "textarea", required: true, placeholder: "Escribe el mensaje" }
      ],
      columns: [
        { key: "message", label: "Mensaje", main: true, get: function (r) { return truncate(r.message, 72); } },
        { key: "sender", label: "Remitente", badge: true },
        { key: "chat", label: "Chat", get: function (r) { return r.chatId && r.chatId.title ? r.chatId.title : shortId(r.chatId); } }
      ]
    }
  ];

  var navGroups = [
    { key: "home", label: "Inicio", icon: "bi-house-door-fill", type: "home" },
    { key: "people", label: "Personas", icon: "bi-people-fill", type: "group", children: ["users", "students", "tutors"] },
    { key: "academic", label: "Académico", icon: "bi-mortarboard-fill", type: "group", children: ["educationalFields", "projects", "topics", "educationalResources"] },
    { key: "evaluation", label: "Evaluaciones", icon: "bi-clipboard2-check-fill", type: "group", children: ["tests", "questions", "results"] },
    { key: "communication", label: "Comunicación", icon: "bi-chat-heart-fill", type: "group", children: ["chats", "chatMessages"] },
    { key: "ai", label: "Consultar IA", icon: "bi-stars", type: "ai" }
  ];

  var state = { session: null, activeKey: "home", modelKey: null, records: [], loading: false, search: "", editing: null, cache: {}, dashboard: null };
  var el = {};

  function qs(id) { return document.getElementById(id); }

  document.addEventListener("DOMContentLoaded", init);

  function init() {
    el.loginView = qs("loginView");
    el.registerView = qs("registerView");
    el.appShell = qs("appShell");
    el.loginForm = qs("loginForm");
    el.loginError = qs("loginError");
    el.loginSubmit = qs("loginSubmit");
    el.registerForm = qs("registerForm");
    el.registerError = qs("registerError");
    el.registerSubmit = qs("registerSubmit");
    el.sidebarNav = qs("sidebarNav");
    el.mobileSidebarNav = qs("mobileSidebarNav");
    el.mainContent = qs("mainContent");
    el.topbarTitle = qs("topbarTitle");
    el.topbarSubtitle = qs("topbarSubtitle");
    el.topbarUserName = qs("topbarUserName");
    el.topbarUserRole = qs("topbarUserRole");
    el.topbarAvatar = qs("topbarAvatar");
    el.sidebarUserName = qs("sidebarUserName");
    el.sidebarUserRole = qs("sidebarUserRole");
    el.sidebarAvatar = qs("sidebarAvatar");
    el.logoutBtn = qs("logoutBtn");
    el.logoutBtnMobile = qs("logoutBtnMobile");
    el.formModalEl = qs("formModal");
    el.formModalLabel = qs("formModalLabel");
    el.formModalHint = qs("formModalHint");
    el.formModalBody = qs("formModalBody");
    el.recordForm = qs("recordForm");
    el.formSubmitBtn = qs("formSubmitBtn");
    el.toastContainer = qs("toastContainer");
    el.formModal = new bootstrap.Modal(el.formModalEl);

    el.loginForm.addEventListener("submit", handleLogin);
    el.registerForm.addEventListener("submit", handleRegister);
    el.recordForm.addEventListener("submit", handleSaveRecord);
    el.logoutBtn.addEventListener("click", logout);
    el.logoutBtnMobile.addEventListener("click", logout);

    qs("showRegisterLink").addEventListener("click", function (e) { e.preventDefault(); showAuth("register"); });
    qs("showLoginLink").addEventListener("click", function (e) { e.preventDefault(); showAuth("login"); });
    qs("forgotPasswordLink").addEventListener("click", function (e) {
      e.preventDefault();
      toast("Si olvidaste tu contraseña, pide ayuda a un administrador para restablecerla.", "info");
    });

    window.addEventListener("lk:unauthorized", function () {
      if (!state.session) return;
      clearSession();
      state.session = null;
      showAuth("login");
      toast("Tu sesión expiró. Vuelve a iniciar sesión.", "warning");
    });

    bootstrapSession();
  }

  function bootstrapSession() {
    var session = api.getSession();
    if (!session || !session.token) { showAuth("login"); return; }
    state.session = session;
    showApp();
    api.me().then(function (res) {
      var user = res && (res.data || res.user || res);
      if (user && user._id) {
        state.session = Object.assign({}, state.session, { user: user });
        api.setSession(state.session);
        syncUserUI();
        renderSidebar();
        navigate(state.activeKey);
      }
    }).catch(function (err) {
      if (err && err.status === 401) return;
      // keep local session if network hiccup
    });
  }
  /* ---------- Auth ---------- */
  function showAuth(which) {
    el.appShell.classList.add("d-none");
    el.loginView.classList.toggle("d-none", which !== "login");
    el.registerView.classList.toggle("d-none", which !== "register");
    hideError(el.loginError);
    hideError(el.registerError);
  }

  function showApp() {
    el.loginView.classList.add("d-none");
    el.registerView.classList.add("d-none");
    el.appShell.classList.remove("d-none");
    syncUserUI();
    renderSidebar();
    navigate("home");
  }

  function clearSession() {
    api.clearSession();
    state.records = [];
    state.cache = {};
    state.dashboard = null;
  }

  function logout() {
    clearSession();
    state.session = null;
    closeMobileSidebar();
    showAuth("login");
  }

  async function handleLogin(event) {
    event.preventDefault();
    hideError(el.loginError);
    var username = qs("username").value.trim();
    var password = qs("password").value;
    if (!username || !password) { showError(el.loginError, "Escribe tu usuario y contraseña."); return; }
    setBusy(el.loginSubmit, true, "Entrando...");
    try {
      var res = await api.login(username, password);
      var payload = (res && res.data) ? res.data : res;
      var session = { token: payload.token, user: payload.user };
      api.setSession(session);
      state.session = session;
      el.loginForm.reset();
      showApp();
      toast("Bienvenido, " + firstName(session.user && session.user.name) + ".", "success");
    } catch (err) {
      showError(el.loginError, friendlyError(err));
    } finally {
      setBusy(el.loginSubmit, false, '<i class="bi bi-box-arrow-in-right me-2" aria-hidden="true"></i>Iniciar sesión');
    }
  }

  async function handleRegister(event) {
    event.preventDefault();
    hideError(el.registerError);
    var name = qs("registerName").value.trim();
    var username = qs("registerUsername").value.trim();
    var email = qs("registerEmail").value.trim();
    var password = qs("registerPassword").value;
    var role = qs("registerRole").value;
    if (!name || !username || !password) { showError(el.registerError, "Completa nombre, usuario y contraseña."); return; }
    if (password.length < 6) { showError(el.registerError, "La contraseña debe tener al menos 6 caracteres."); return; }
    setBusy(el.registerSubmit, true, "Creando cuenta...");
    try {
      var body = { name: name, username: username, password: password, role: role };
      if (email) body.email = email;
      if (role === "TEACHER") body.teacherCode = window.prompt("Código de docente (déjalo vacío si tu escuela no usa uno):") || "";
      var res = await api.register(body);
      var payload = (res && res.data) ? res.data : res;
      var session = { token: payload.token, user: payload.user };
      api.setSession(session);
      state.session = session;
      el.registerForm.reset();
      showApp();
      toast("Cuenta creada con éxito.", "success");
    } catch (err) {
      showError(el.registerError, friendlyError(err));
    } finally {
      setBusy(el.registerSubmit, false, '<i class="bi bi-person-plus me-2" aria-hidden="true"></i>Crear cuenta');
    }
  }

  function syncUserUI() {
    var user = (state.session && state.session.user) || {};
    var name = user.name || "Usuario";
    var role = ROLE_LABEL[user.role] || (user.role || "Usuario");
    var initials = getInitials(name);
    el.topbarUserName.textContent = name;
    el.topbarUserRole.textContent = role;
    el.topbarAvatar.textContent = initials;
    el.sidebarUserName.textContent = name;
    el.sidebarUserRole.textContent = role;
    el.sidebarAvatar.textContent = initials;
  }
  /* ---------- Navigation ---------- */
  function canSee(roles) {
    var role = state.session && state.session.user && state.session.user.role;
    return !roles || roles.indexOf(role) !== -1;
  }

  function visibleGroups() {
    return navGroups.filter(function (g) {
      if (g.type === "home" || g.type === "ai") return true;
      if (g.type === "group") return g.children.some(function (k) { var m = getModel(k); return m && canSee(m.roles); });
      return false;
    });
  }

  function visibleChildren(group) {
    return group.children.map(getModel).filter(function (m) { return m && canSee(m.roles); });
  }

  function getModel(key) {
    for (var i = 0; i < models.length; i++) { if (models[i].key === key) return models[i]; }
    return null;
  }

  function renderSidebar() {
    var groups = visibleGroups();
    el.sidebarNav.innerHTML = groups.map(function (g) { return renderNavGroup(g, "side"); }).join("");
    el.mobileSidebarNav.innerHTML = groups.map(function (g) { return renderNavGroup(g, "mobile"); }).join("");
    bindNav(el.sidebarNav);
    bindNav(el.mobileSidebarNav);
    syncNavActive();
  }

  function renderNavGroup(group, prefix) {
    if (group.type === "home") {
      return '<button type="button" class="nav-link" data-nav="home">' +
        '<i class="bi ' + group.icon + '" aria-hidden="true"></i><span>' + escapeHtml(group.label) + '</span></button>';
    }
    if (group.type === "ai") {
      return '<button type="button" class="nav-link" data-nav="ai">' +
        '<i class="bi ' + group.icon + '" aria-hidden="true"></i><span>' + escapeHtml(group.label) + '</span></button>';
    }
    var children = visibleChildren(group);
    if (!children.length) return "";
    var id = "nav-" + prefix + "-" + group.key;
    var expanded = children.some(function (m) { return state.activeKey === m.key; });
    var items = children.map(function (m) {
      return '<button type="button" class="nav-link" data-nav="model" data-model="' + escapeHtml(m.key) + '">' +
        '<i class="bi ' + m.icon + '" aria-hidden="true"></i><span>' + escapeHtml(m.label) + '</span></button>';
    }).join("");
    return '<button type="button" class="nav-link nav-section-toggle" data-bs-toggle="collapse" data-bs-target="#' + id + '" aria-expanded="' + (expanded ? "true" : "false") + '" aria-controls="' + id + '">' +
      '<i class="bi ' + group.icon + '" aria-hidden="true"></i><span>' + escapeHtml(group.label) + '</span>' +
      '<i class="bi bi-chevron-down chev" aria-hidden="true"></i></button>' +
      '<div class="collapse sidebar-subnav ' + (expanded ? "show" : "") + '" id="' + id + '">' + items + '</div>';
  }

  function bindNav(container) {
    container.querySelectorAll("[data-nav]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var nav = btn.getAttribute("data-nav");
        if (nav === "home") { navigate("home"); closeMobileSidebar(); return; }
        if (nav === "ai") { navigate("ai"); closeMobileSidebar(); return; }
        if (nav === "model") { navigate(btn.getAttribute("data-model")); closeMobileSidebar(); return; }
      });
    });
  }

  function syncNavActive() {
    [el.sidebarNav, el.mobileSidebarNav].forEach(function (container) {
      container.querySelectorAll("[data-nav]").forEach(function (btn) {
        var nav = btn.getAttribute("data-nav");
        var isActive = false;
        if (nav === "home" && state.activeKey === "home") isActive = true;
        if (nav === "ai" && state.activeKey === "ai") isActive = true;
        if (nav === "model" && state.activeKey === btn.getAttribute("data-model")) isActive = true;
        btn.classList.toggle("active", isActive);
      });
      // expand group containing active model
      container.querySelectorAll(".nav-section-toggle").forEach(function (toggle) {
        var target = toggle.getAttribute("data-bs-target");
        if (!target) return;
        var panel = container.querySelector(target);
        if (!panel) return;
        var hasActive = !!panel.querySelector(".nav-link.active");
        if (hasActive) {
          panel.classList.add("show");
          toggle.setAttribute("aria-expanded", "true");
        }
      });
    });
  }

  function closeMobileSidebar() {
    var offcanvasEl = qs("mobileSidebar");
    var inst = bootstrap.Offcanvas.getInstance(offcanvasEl);
    if (inst) inst.hide();
  }

  function navigate(key) {
    state.activeKey = key;
    state.modelKey = null;
    state.search = "";
    state.editing = null;

    var model = getModel(key);
    if (key === "home") {
      el.topbarTitle.textContent = "Inicio";
      el.topbarSubtitle.textContent = "Resumen de la plataforma";
      renderDashboard();
    } else if (key === "ai") {
      el.topbarTitle.textContent = "Consultar IA";
      el.topbarSubtitle.textContent = "Asistente académico de Learning Kids";
      renderAI();
    } else if (model) {
      if (!canSee(model.roles)) { navigate("home"); return; }
      state.modelKey = model.key;
      el.topbarTitle.textContent = model.label;
      el.topbarSubtitle.textContent = "Gestiona " + model.label.toLowerCase() + " desde la API";
      renderModel(model);
    } else {
      navigate("home");
      return;
    }
    syncNavActive();
  }
  /* ---------- Dashboard ---------- */
  async function renderDashboard() {
    var user = (state.session && state.session.user) || {};
    var name = escapeHtml(firstName(user.name));
    el.mainContent.innerHTML =
      '<div class="page-head">' +
        '<div>' +
          '<h1>¡Hola, ' + name + '! <span aria-hidden="true">👋</span></h1>' +
          '<p>Este es el resumen de lo que hay disponible en la plataforma.</p>' +
        '</div>' +
        '<span class="page-badge"><i class="bi bi-calendar3" aria-hidden="true"></i> ' + escapeHtml(todayLabel()) + '</span>' +
      '</div>' +
      '<div id="dashboardMetrics" class="row g-3 g-xl-4 mb-4">' + dashboardSkeleton() + '</div>' +
      '<div class="row g-3 g-xl-4">' +
        '<div class="col-lg-7">' +
          '<div class="hero-banner h-100">' +
            '<div>' +
              '<p class="mb-2" style="font-size:.78rem;font-weight:800;color:var(--lk-primary);text-transform:uppercase;letter-spacing:.06em;">Learning Kids</p>' +
              '<h2>Un espacio listo para aprender</h2>' +
              '<p>Desde aquí puedes gestionar el contenido, las personas y las evaluaciones que ya están conectadas a la API. Usa el menú para entrar a cada sección.</p>' +
              '<div class="d-flex flex-wrap gap-2 mt-3">' +
                quickActionButtons(user.role) +
              '</div>' +
            '</div>' +
            '<img class="hero-illo" src="assets/images/louz_inicio.png" alt="Louz dando la bienvenida">' +
          '</div>' +
        '</div>' +
        '<div class="col-lg-5">' +
          '<div class="card-lk h-100">' +
            '<div class="card-body">' +
              '<div class="d-flex align-items-center justify-content-between mb-3">' +
                '<div>' +
                  '<h3 class="mb-0" style="font-size:1.05rem;font-weight:800;color:var(--lk-text);">Estado de la consola</h3>' +
                  '<p class="mb-0" style="font-size:.8rem;color:var(--lk-muted);font-weight:600;">Datos reales cargados desde la API</p>' +
                '</div>' +
                '<span class="chip chip-success"><i class="bi bi-check-circle-fill" aria-hidden="true"></i> Conectada</span>' +
              '</div>' +
              '<div id="dashboardSummary" class="d-flex flex-column gap-3">' +
                '<div class="loading-state py-3"><div class="spinner-border spinner-border-sm me-2" role="status"></div>Cargando resumen...</div>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';

    bindQuickActions();
    loadDashboardMetrics(user.role);
  }

  function dashboardSkeleton() {
    var items = ["blue", "yellow", "green", "lilac"];
    return items.map(function (c) {
      return '<div class="col-6 col-xl-3"><div class="card-metric metric-' + c + '"><div class="card-body">' +
        '<div><p class="label placeholder-glow"><span class="placeholder col-8"></span></p>' +
        '<p class="value placeholder-glow"><span class="placeholder col-5"></span></p></div>' +
        '<div class="metric-icon"><i class="bi bi-three-dots"></i></div></div></div></div>';
    }).join("");
  }

  function quickActionButtons(role) {
    var actions = [];
    if (role === "ADMIN") {
      actions.push({ key: "users", label: "Ver usuarios", icon: "bi-people-fill", cls: "btn-primary" });
      actions.push({ key: "projects", label: "Ver proyectos", icon: "bi-kanban-fill", cls: "btn-outline-primary" });
    } else if (role === "TEACHER") {
      actions.push({ key: "projects", label: "Proyectos", icon: "bi-kanban-fill", cls: "btn-primary" });
      actions.push({ key: "educationalResources", label: "Recursos", icon: "bi-folder-fill", cls: "btn-outline-primary" });
    } else {
      actions.push({ key: "chats", label: "Mis chats", icon: "bi-chat-dots-fill", cls: "btn-primary" });
      actions.push({ key: "ai", label: "Consultar IA", icon: "bi-stars", cls: "btn-outline-primary" });
    }
    return actions.map(function (a) {
      return '<button type="button" class="btn ' + a.cls + ' btn-sm" data-quick="' + escapeHtml(a.key) + '">' +
        '<i class="bi ' + a.icon + ' me-1" aria-hidden="true"></i>' + escapeHtml(a.label) + '</button>';
    }).join("");
  }

  function bindQuickActions() {
    el.mainContent.querySelectorAll("[data-quick]").forEach(function (btn) {
      btn.addEventListener("click", function () { navigate(btn.getAttribute("data-quick")); });
    });
  }

  async function loadDashboardMetrics(role) {
    var defs = dashboardDefsForRole(role);
    var results = await Promise.all(defs.map(function (d) {
      return api.list(d.endpoint).then(function (res) { return { ok: true, count: extractList(res).length }; })
        .catch(function () { return { ok: false, count: 0 }; });
    }));

    var metricsHost = qs("dashboardMetrics");
    if (!metricsHost) return;
    metricsHost.innerHTML = defs.map(function (d, i) {
      var r = results[i];
      return '<div class="col-6 col-xl-3">' +
        '<div class="card-metric metric-' + d.color + '">' +
          '<div class="card-body">' +
            '<div>' +
              '<p class="label">' + escapeHtml(d.label) + '</p>' +
              '<p class="value">' + (r.ok ? r.count : "—") + '</p>' +
              '<p class="hint">' + escapeHtml(r.ok ? d.hint : "No disponible") + '</p>' +
            '</div>' +
            '<div class="metric-icon"><i class="bi ' + d.icon + '" aria-hidden="true"></i></div>' +
          '</div>' +
        '</div>' +
      '</div>';
    }).join("");

    var summary = qs("dashboardSummary");
    if (!summary) return;
    var okCount = results.filter(function (r) { return r.ok; }).length;
    summary.innerHTML =
      summaryRow("bi-database-check", "Módulos consultados", okCount + " de " + defs.length) +
      summaryRow("bi-person-badge", "Tu rol", ROLE_LABEL[role] || role || "Usuario") +
      summaryRow("bi-link-45deg", "API", "Conectada a " + escapeHtml(API_BASE)) +
      summaryRow("bi-shield-check", "Sesión", "Activa");
  }

  function dashboardDefsForRole(role) {
    if (role === "ADMIN") {
      return [
        { label: "Usuarios", endpoint: "/api/users", icon: "bi-people-fill", color: "blue", hint: "Cuentas registradas" },
        { label: "Alumnos", endpoint: "/api/students", icon: "bi-backpack-fill", color: "green", hint: "Perfiles de alumno" },
        { label: "Proyectos", endpoint: "/api/projects", icon: "bi-kanban-fill", color: "yellow", hint: "Proyectos creados" },
        { label: "Recursos", endpoint: "/api/educational-resources", icon: "bi-folder-fill", color: "lilac", hint: "Materiales disponibles" }
      ];
    }
    if (role === "TEACHER") {
      return [
        { label: "Alumnos", endpoint: "/api/students", icon: "bi-backpack-fill", color: "blue", hint: "En la plataforma" },
        { label: "Proyectos", endpoint: "/api/projects", icon: "bi-kanban-fill", color: "yellow", hint: "Proyectos activos" },
        { label: "Tests", endpoint: "/api/tests", icon: "bi-clipboard-check-fill", color: "green", hint: "Evaluaciones creadas" },
        { label: "Recursos", endpoint: "/api/educational-resources", icon: "bi-folder-fill", color: "lilac", hint: "Materiales cargados" }
      ];
    }
    return [
      { label: "Mis chats", endpoint: "/api/chats", icon: "bi-chat-dots-fill", color: "blue", hint: "Conversaciones" },
      { label: "Mensajes", endpoint: "/api/chat-messages", icon: "bi-envelope-paper-heart-fill", color: "yellow", hint: "Mensajes registrados" },
      { label: "Proyectos", endpoint: "/api/projects", icon: "bi-kanban-fill", color: "green", hint: "Disponibles" },
      { label: "Recursos", endpoint: "/api/educational-resources", icon: "bi-folder-fill", color: "lilac", hint: "Para aprender" }
    ];
  }

  function summaryRow(icon, label, value) {
    return '<div class="d-flex align-items-center justify-content-between gap-3 py-1">' +
      '<div class="d-flex align-items-center gap-2" style="color:#4F6488;font-weight:700;font-size:.88rem;">' +
        '<i class="bi ' + icon + ' text-primary-lk" aria-hidden="true"></i><span>' + escapeHtml(label) + '</span>' +
      '</div>' +
      '<span style="font-weight:800;color:var(--lk-text);font-size:.86rem;text-align:right;">' + value + '</span>' +
    '</div>';
  }
  /* ---------- Model list / CRUD ---------- */
  async function renderModel(model) {
    el.mainContent.innerHTML =
      '<div class="page-head">' +
        '<div>' +
          '<h1>' + escapeHtml(model.label) + '</h1>' +
          '<p>Consulta y administra los registros reales de esta sección.</p>' +
        '</div>' +
        '<button type="button" class="btn btn-lk-yellow" id="btnNewRecord">' +
          '<i class="bi bi-plus-lg me-1" aria-hidden="true"></i>Nuevo ' + escapeHtml(model.singular.toLowerCase()) + '</button>' +
      '</div>' +
      '<div class="card-lk">' +
        '<div class="toolbar">' +
          '<div>' +
            '<p class="toolbar-title">' + escapeHtml(model.label) + '</p>' +
            '<p class="mb-0" style="font-size:.78rem;color:var(--lk-muted);font-weight:600;">' + escapeHtml(model.endpoint) + '</p>' +
          '</div>' +
          '<div class="d-flex align-items-center gap-2 flex-wrap">' +
            '<div class="search-wrap">' +
              '<i class="bi bi-search icon" aria-hidden="true"></i>' +
              '<input type="search" class="form-control" id="tableSearch" placeholder="Buscar..." aria-label="Buscar en la tabla">' +
            '</div>' +
            '<button type="button" class="btn btn-outline-primary" id="btnRefresh" aria-label="Actualizar">' +
              '<i class="bi bi-arrow-clockwise" aria-hidden="true"></i><span class="d-none d-sm-inline ms-1">Actualizar</span>' +
            '</button>' +
          '</div>' +
        '</div>' +
        '<div id="tableHost" class="table-shell">' + loadingMarkup() + '</div>' +
      '</div>';

    qs("btnNewRecord").addEventListener("click", function () { openForm(model, null); });
    qs("btnRefresh").addEventListener("click", function () { loadRecords(model); });
    qs("tableSearch").addEventListener("input", function (e) { state.search = e.target.value || ""; renderTable(model); });

    loadRecords(model);
  }

  async function loadRecords(model) {
    state.loading = true;
    var host = qs("tableHost");
    if (host) host.innerHTML = loadingMarkup();
    try {
      var res = await api.list(model.endpoint);
      state.records = extractList(res);
      state.loading = false;
      renderTable(model);
    } catch (err) {
      state.loading = false;
      if (host) host.innerHTML = errorMarkup(err);
    }
  }

  function renderTable(model) {
    var host = qs("tableHost");
    if (!host) return;
    var rows = filteredRecords(model);
    if (!rows.length) {
      host.innerHTML = emptyMarkup(state.search ? "No se encontraron resultados para tu búsqueda." : "Aún no hay registros en esta sección.");
      return;
    }
    var cols = model.columns;
    var thead = '<tr>' + cols.map(function (c) { return '<th scope="col">' + escapeHtml(c.label) + '</th>'; }).join("") + '<th scope="col" class="text-end">Acciones</th></tr>';
    var tbody = rows.map(function (record) {
      var tds = cols.map(function (c) { return '<td>' + renderCell(c, record) + '</td>'; }).join("");
      var actions = '<td class="text-end">' +
        '<div class="d-inline-flex gap-2">' +
          '<button type="button" class="btn-icon" data-action="edit" data-id="' + escapeHtml(record._id) + '" aria-label="Editar"><i class="bi bi-pencil"></i></button>' +
          '<button type="button" class="btn-icon danger" data-action="delete" data-id="' + escapeHtml(record._id) + '" aria-label="Eliminar"><i class="bi bi-trash3"></i></button>' +
        '</div>' +
      '</td>';
      return '<tr>' + tds + actions + '</tr>';
    }).join("");

    host.innerHTML = '<div class="table-responsive"><table class="table table-lk align-middle">' +
      '<thead>' + thead + '</thead><tbody>' + tbody + '</tbody></table></div>' +
      '<div class="px-3 py-2" style="font-size:.78rem;color:var(--lk-muted);font-weight:700;border-top:1px solid #EBF1F9;">Mostrando ' + rows.length + ' registro' + (rows.length === 1 ? "" : "s") + '</div>';

    host.querySelectorAll("[data-action]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-id");
        var action = btn.getAttribute("data-action");
        var record = state.records.find(function (r) { return String(r._id) === String(id); });
        if (!record) return;
        if (action === "edit") openForm(model, record);
        if (action === "delete") confirmDelete(model, record);
      });
    });
  }

  function filteredRecords(model) {
    var q = (state.search || "").trim().toLowerCase();
    if (!q) return state.records;
    return state.records.filter(function (record) {
      return model.columns.some(function (col) {
        var value = cellValue(col, record);
        return String(value == null ? "" : value).toLowerCase().indexOf(q) !== -1;
      });
    });
  }

  function cellValue(col, record) {
    if (typeof col.get === "function") return col.get(record);
    return record[col.key];
  }

  function renderCell(col, record) {
    var value = cellValue(col, record);
    if (col.status) {
      var active = Boolean(value);
      return '<span class="chip ' + (active ? "chip-success" : "chip-muted") + '">' +
        '<i class="bi ' + (active ? "bi-check-circle-fill" : "bi-dash-circle") + '" aria-hidden="true"></i>' +
        (active ? "Activo" : "Inactivo") + '</span>';
    }
    if (col.badge) {
      return badgeFor(value);
    }
    if (col.link) {
      if (!value) return muted("-");
      var url = String(value);
      return '<a href="' + escapeHtml(url) + '" target="_blank" rel="noopener noreferrer" class="link-soft" style="font-size:.84rem;">' +
        '<i class="bi bi-box-arrow-up-right me-1" aria-hidden="true"></i>Abrir</a>';
    }
    if (col.main) {
      return '<span class="td-title">' + escapeHtml(value == null || value === "" ? "-" : value) + '</span>';
    }
    return escapeHtml(value == null || value === "" ? "-" : value);
  }

  function badgeFor(value) {
    var v = String(value || "");
    var map = {
      ADMIN: ["chip-info", "Administrador"], TEACHER: ["chip-success", "Docente"], STUDENT: ["chip-warning", "Alumno"],
      PDF: ["chip-info", "PDF"], DOCX: ["chip-info", "DOCX"], PPTX: ["chip-warning", "PPTX"], IMAGE: ["chip-success", "Imagen"], VIDEO: ["chip-danger", "Video"], LINK: ["chip-muted", "Enlace"],
      MULTIPLE_CHOICE: ["chip-info", "Opción múltiple"], TRUE_FALSE: ["chip-warning", "V/F"], OPEN: ["chip-success", "Abierta"],
      USER: ["chip-info", "Usuario"], LOUZ: ["chip-success", "Louz"], SYSTEM: ["chip-muted", "Sistema"]
    };
    var meta = map[v] || ["chip-muted", v || "-"];
    return '<span class="chip ' + meta[0] + '">' + escapeHtml(meta[1]) + '</span>';
  }

  function loadingMarkup() {
    return '<div class="loading-state"><div class="spinner-border mb-3" role="status" aria-hidden="true"></div><p class="mb-0">Cargando información...</p></div>';
  }

  function emptyMarkup(message) {
    return '<div class="p-3 p-md-4"><div class="empty-state">' +
      '<img src="assets/images/louz_pensando.png" alt="Louz pensando">' +
      '<h3>No hay nada por aquí</h3>' +
      '<p>' + escapeHtml(message) + '</p>' +
    '</div></div>';
  }

  function errorMarkup(err) {
    return '<div class="p-4"><div class="alert alert-danger mb-0" role="alert">' +
      '<i class="bi bi-exclamation-triangle-fill me-2" aria-hidden="true"></i>' +
      escapeHtml(friendlyError(err)) + '</div></div>';
  }
  /* ---------- Form (create/edit) ---------- */
  function openForm(model, record) {
    state.editing = record || null;
    var isEdit = !!record;
    el.formModalLabel.textContent = (isEdit ? "Editar " : "Nuevo ") + model.singular.toLowerCase();
    el.formModalHint.textContent = isEdit ? "Actualiza la información y guarda los cambios." : "Completa la información y presiona el botón Guardar.";
    el.formSubmitBtn.disabled = false;
    el.formSubmitBtn.innerHTML = '<i class="bi bi-check2-circle me-1" aria-hidden="true"></i>' + (isEdit ? "Guardar cambios" : "Guardar " + model.singular.toLowerCase());

    var fields = model.fields.filter(function (f) { return !(isEdit && f.onlyCreate); });
    el.formModalBody.innerHTML = '<div class="row g-3">' + fields.map(function (f) { return renderField(model, f, record); }).join("") + '</div>';
    el.formModal.show();

    // Load refs
    fields.filter(function (f) { return f.type === "ref"; }).forEach(function (f) { loadRefOptions(model, f, record); });
  }

  function renderField(model, field, record) {
    var id = "field-" + field.name;
    var value = getFieldValue(field, record);
    var required = field.required ? ' required' : '';
    var reqMark = field.required ? ' <span class="text-danger">*</span>' : '';
    var hint = field.help ? '<span class="field-hint">' + escapeHtml(field.help) + '</span>' : '';
    var wrap = function (inner) { return '<div class="col-12">' + inner + hint + '</div>'; };

    if (field.type === "textarea" || field.type === "list" || field.type === "json") {
      var rows = field.type === "textarea" ? 3 : 4;
      var ph = field.placeholder || "";
      var val = field.type === "list" ? toLines(value) : (field.type === "json" ? toJsonText(value) : (value == null ? "" : value));
      return wrap('<label class="form-label" for="' + id + '">' + escapeHtml(field.label) + reqMark + '</label>' +
        '<textarea class="form-control" id="' + id + '" name="' + escapeHtml(field.name) + '" rows="' + rows + '" placeholder="' + escapeHtml(ph) + '"' + required + '>' + escapeHtml(val) + '</textarea>');
    }

    if (field.type === "select") {
      var options = (field.options || []).map(function (o) {
        var sel = String(o.value) === String(value) ? " selected" : "";
        return '<option value="' + escapeHtml(o.value) + '"' + sel + '>' + escapeHtml(o.label) + '</option>';
      }).join("");
      return wrap('<label class="form-label" for="' + id + '">' + escapeHtml(field.label) + reqMark + '</label>' +
        '<select class="form-select" id="' + id + '" name="' + escapeHtml(field.name) + '"' + required + '>' + options + '</select>');
    }

    if (field.type === "checkbox") {
      var checked = value ? " checked" : "";
      return '<div class="col-12"><div class="form-check form-switch mt-1">' +
        '<input class="form-check-input" type="checkbox" role="switch" id="' + id + '" name="' + escapeHtml(field.name) + '"' + checked + '>' +
        '<label class="form-check-label" for="' + id + '">' + escapeHtml(field.label) + '</label>' +
      '</div>' + hint + '</div>';
    }

    if (field.type === "ref") {
      var sessionUser = state.session && state.session.user;
      var isTeacherSelf = field.defaultFromSession && field.name === "teacherId" && sessionUser && sessionUser.role === "TEACHER";
      if (isTeacherSelf) {
        var currentId = normalizeId(value);
        var lockedId = (record && currentId) ? currentId : String(sessionUser._id || "");
        var lockedName = (record && record.teacherId && typeof record.teacherId === "object" && record.teacherId.name)
          ? record.teacherId.name
          : (sessionUser.name || "Usuario");
        var lockedUser = (record && record.teacherId && typeof record.teacherId === "object" && record.teacherId.username)
          ? record.teacherId.username
          : (sessionUser.username || "");
        var lockedLabel = lockedUser ? (lockedName + " (@" + lockedUser + ")") : lockedName;
        return wrap('<label class="form-label" for="' + id + '">' + escapeHtml(field.label) + reqMark + '</label>' +
          '<input type="text" class="form-control" value="' + escapeHtml(lockedLabel) + '" disabled>' +
          '<input type="hidden" id="' + id + '" name="' + escapeHtml(field.name) + '" value="' + escapeHtml(lockedId) + '">');
      }
      return wrap('<label class="form-label" for="' + id + '">' + escapeHtml(field.label) + reqMark + '</label>' +
        '<select class="form-select" id="' + id + '" name="' + escapeHtml(field.name) + '" data-ref="' + escapeHtml(field.ref.endpoint) + '"' + required + '>' +
          '<option value="">' + escapeHtml("Cargando opciones...") + '</option>' +
        '</select>');
    }

    var type = field.type === "number" ? "number" : (field.type === "password" ? "password" : (field.type === "email" ? "email" : (field.type === "url" ? "url" : "text")));
    var attrs = '';
    if (field.min != null) attrs += ' min="' + escapeHtml(String(field.min)) + '"';
    if (field.type === "password" && record) attrs += ' placeholder="(Sin cambios)"';
    else if (field.placeholder) attrs += ' placeholder="' + escapeHtml(field.placeholder) + '"';
    if (field.type === "password") attrs += ' autocomplete="new-password"';
    var valStr = (field.type === "password") ? "" : (value == null ? "" : value);
    return wrap('<label class="form-label" for="' + id + '">' + escapeHtml(field.label) + reqMark + '</label>' +
      '<input type="' + type + '" class="form-control" id="' + id + '" name="' + escapeHtml(field.name) + '" value="' + escapeHtml(String(valStr)) + '"' + required + attrs + '>');
  }

  async function loadRefOptions(model, field, record) {
    var select = el.formModalBody.querySelector('select[name="' + field.name + '"]');
    if (!select) return;
    var endpoint = field.ref.endpoint;
    try {
      var items;
      if (state.cache[endpoint]) { items = state.cache[endpoint]; }
      else {
        var res = await api.list(endpoint);
        items = extractList(res);
        state.cache[endpoint] = items;
      }
      var current = getFieldValue(field, record);
      var currentId = normalizeId(current);
      var opts = '<option value="">' + (field.required ? "Selecciona una opción" : "Sin asignar") + '</option>';
      opts += items.map(function (item) {
        var id = String(item._id || "");
        var sel = id === String(currentId) ? " selected" : "";
        return '<option value="' + escapeHtml(id) + '"' + sel + '>' + escapeHtml(field.ref.label(item)) + '</option>';
      }).join("");
      // keep current if not in list
      if (currentId && !items.some(function (it) { return String(it._id) === String(currentId); })) {
        opts += '<option value="' + escapeHtml(String(currentId)) + '" selected>' + escapeHtml("Valor actual (" + shortId(currentId) + ")") + '</option>';
      }
      select.innerHTML = opts;
    } catch (err) {
      var fallback = getFieldValue(field, record);
      var fallbackId = normalizeId(fallback);
      if (fallbackId) {
        select.innerHTML = '<option value="' + escapeHtml(String(fallbackId)) + '" selected>' + escapeHtml("Usuario actual (" + shortId(fallbackId) + ")") + '</option>';
      } else {
        select.innerHTML = '<option value="">No se pudo cargar</option>';
      }
    }
  }

  function getFieldValue(field, record) {
    if (!record) {
      if (field.defaultFromSession && state.session && state.session.user) return state.session.user._id;
      return field.default != null ? field.default : (field.type === "checkbox" ? false : "");
    }
    var v = record[field.name];
    if (field.type === "ref") return normalizeId(v);
    if (field.type === "checkbox") return Boolean(v);
    return v == null ? "" : v;
  }

  function collectFormData(model, record) {
    var isEdit = !!record;
    var body = {};
    var fields = model.fields.filter(function (f) { return !(isEdit && f.onlyCreate); });
    for (var i = 0; i < fields.length; i++) {
      var field = fields[i];
      var input = el.recordForm.querySelector('[name="' + field.name + '"]');
      if (!input) continue;
      if (field.type === "checkbox") { body[field.name] = input.checked; continue; }
      var raw = input.value;
      if (field.type === "number") {
        if (raw === "" || raw == null) { if (field.required) return { error: "El campo \"" + field.label + "\" es obligatorio." }; continue; }
        body[field.name] = Number(raw); continue;
      }
      if (field.type === "list") { body[field.name] = parseLines(raw); continue; }
      if (field.type === "json") {
        var parsed = parseJsonValue(raw);
        if (parsed.error) return { error: "JSON inválido en \"" + field.label + "\"." };
        body[field.name] = parsed.value; continue;
      }
      if (field.type === "password") {
        if (!raw && isEdit) continue;
        if (!raw && field.required) return { error: "La contraseña es obligatoria." };
        body[field.name] = raw; continue;
      }
      if (field.type === "ref") {
        if (!raw) { if (field.required) { return { error: 'Selecciona "' + field.label + '".' }; } body[field.name] = null; continue; }
        body[field.name] = raw; continue;
      }
      var val = String(raw || "").trim();
      if (!val && field.required) return { error: "El campo \"" + field.label + "\" es obligatorio." };
      body[field.name] = val;
    }
    return { body: body };
  }

  async function handleSaveRecord(event) {
    event.preventDefault();
    var model = getModel(state.modelKey);
    if (!model) return;
    var result = collectFormData(model, state.editing);
    if (result.error) { toast(result.error, "warning"); return; }
    setBusy(el.formSubmitBtn, true, "Guardando...");
    try {
      if (state.editing) {
        await api.update(model.endpoint, state.editing._id, result.body);
        toast("Registro actualizado.", "success");
      } else {
        await api.create(model.endpoint, result.body);
        toast("Registro creado.", "success");
      }
      state.cache = {}; // refs may have changed
      el.formModal.hide();
      await loadRecords(model);
    } catch (err) {
      toast(friendlyError(err), "danger");
    } finally {
      setBusy(el.formSubmitBtn, false, '<i class="bi bi-check2-circle me-1" aria-hidden="true"></i>Guardar');
    }
  }

  async function confirmDelete(model, record) {
    var name = recordLabel(model, record);
    if (!window.confirm("¿Eliminar " + model.singular.toLowerCase() + " \"" + name + "\"? Esta acción no se puede deshacer.")) return;
    try {
      await api.remove(model.endpoint, record._id);
      toast("Registro eliminado.", "success");
      state.cache = {};
      await loadRecords(model);
    } catch (err) {
      toast(friendlyError(err), "danger");
    }
  }

  function recordLabel(model, record) {
    var main = model.columns.find(function (c) { return c.main; }) || model.columns[0];
    var v = main ? cellValue(main, record) : record._id;
    return String(v == null || v === "" ? shortId(record._id) : v);
  }
  /* ---------- AI ---------- */
  function renderAI() {
    el.mainContent.innerHTML =
      '<div class="page-head">' +
        '<div>' +
          '<h1>Consultar IA</h1>' +
          '<p>Haz una pregunta al asistente académico y obtén una respuesta orientativa.</p>' +
        '</div>' +
        '<span class="page-badge"><i class="bi bi-stars" aria-hidden="true"></i> Asistente Louz</span>' +
      '</div>' +
      '<div class="row g-4">' +
        '<div class="col-lg-7">' +
          '<div class="card-lk">' +
            '<div class="card-body">' +
              '<form id="aiForm">' +
                '<label class="form-label" for="aiQuestion">Tu pregunta</label>' +
                '<textarea class="form-control mb-3" id="aiQuestion" rows="4" placeholder="Ejemplo: ¿Qué es la fotosíntesis?" required></textarea>' +
                '<div class="d-flex flex-wrap justify-content-between align-items-center gap-2">' +
                  '<span class="section-note"><i class="bi bi-info-circle me-1" aria-hidden="true"></i>La respuesta es generada por IA y puede contener errores.</span>' +
                  '<button class="btn btn-primary" type="submit" id="aiSubmit"><i class="bi bi-send me-1" aria-hidden="true"></i>Preguntar</button>' +
                '</div>' +
              '</form>' +
              '<div id="aiAnswer" class="mt-4"></div>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="col-lg-5">' +
          '<div class="card-lk h-100" style="background:linear-gradient(180deg,#F6FAFF 0%,#FFFFFF 100%);">' +
            '<div class="card-body d-flex flex-column justify-content-between">' +
              '<div>' +
                '<p style="font-size:.78rem;font-weight:800;color:var(--lk-primary);text-transform:uppercase;letter-spacing:.06em;margin-bottom:.35rem;">Consejo</p>' +
                '<h3 style="font-size:1.2rem;font-weight:800;color:#234C9E;margin-bottom:.6rem;">Pregunta con claridad</h3>' +
                '<p style="color:var(--lk-muted);font-weight:600;line-height:1.75;margin-bottom:1rem;">Puedes pedir definiciones, ejemplos o explicaciones cortas. Entre más específica sea tu pregunta, mejor será la respuesta.</p>' +
                '<div class="d-flex flex-column gap-2">' +
                  suggestionChip("¿Qué es una fracción?") +
                  suggestionChip("Explícame el ciclo del agua") +
                  suggestionChip("Dame un ejemplo de un animal mamífero") +
                '</div>' +
              '</div>' +
              '<img src="assets/images/louz_laptop.png" alt="Louz usando una computadora" style="max-width:220px;margin:1.25rem auto 0;filter:drop-shadow(0 10px 18px rgba(35,76,158,.12));">' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';

    var form = qs("aiForm");
    var input = qs("aiQuestion");
    var submit = qs("aiSubmit");
    var answerBox = qs("aiAnswer");

    el.mainContent.querySelectorAll("[data-suggest]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        input.value = btn.getAttribute("data-suggest") || "";
        input.focus();
      });
    });

    form.addEventListener("submit", async function (event) {
      event.preventDefault();
      var question = input.value.trim();
      if (!question) return;
      submit.disabled = true;
      answerBox.innerHTML =
        '<div class="ai-answer">' +
          '<div class="d-flex align-items-center gap-2" style="color:var(--lk-muted);font-weight:700;">' +
            '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>' +
            '<span>Consultando a la IA...</span>' +
          '</div>' +
        '</div>';
      try {
        var res = await api.askAI(question);
        var answer = (res && (res.data && res.data.answer || res.answer)) || "(Sin respuesta)";
        answerBox.innerHTML =
          '<div class="ai-answer">' +
            '<div class="ai-answer-head">' +
              '<span class="ai-avatar"><i class="bi bi-stars" aria-hidden="true"></i></span>' +
              '<span style="font-weight:800;color:var(--lk-text);">Respuesta</span>' +
            '</div>' +
            '<div class="answer-text">' + escapeHtml(answer) + '</div>' +
          '</div>';
      } catch (err) {
        answerBox.innerHTML = '<div class="alert alert-danger mb-0" role="alert">' + escapeHtml(friendlyError(err)) + '</div>';
      } finally {
        submit.disabled = false;
      }
    });
  }

  function suggestionChip(text) {
    return '<button type="button" class="btn btn-outline-primary btn-sm text-start" data-suggest="' + escapeHtml(text) + '" style="border-radius:14px; font-weight:700;">' +
      '<i class="bi bi-chat-square-text me-2" aria-hidden="true"></i>' + escapeHtml(text) + '</button>';
  }

  /* ---------- Helpers ---------- */
  function extractList(res) {
    if (!res) return [];
    if (Array.isArray(res)) return res;
    if (Array.isArray(res.data)) return res.data;
    if (res.data && Array.isArray(res.data.items)) return res.data.items;
    if (Array.isArray(res.items)) return res.items;
    if (Array.isArray(res.results)) return res.results;
    // sometimes {data:{...}} single
    for (var k in res) { if (Array.isArray(res[k])) return res[k]; }
    if (res.data && typeof res.data === "object") {
      for (var k2 in res.data) { if (Array.isArray(res.data[k2])) return res.data[k2]; }
    }
    return [];
  }

  function normalizeId(value) {
    if (!value) return "";
    if (typeof value === "object") return String(value._id || value.id || "");
    return String(value);
  }

  function shortId(value) {
    if (!value) return "-";
    var s = String(value);
    return s.length > 8 ? s.slice(-6) : s;
  }

  function truncate(value, max) {
    var s = String(value == null ? "" : value);
    return s.length > max ? s.slice(0, max - 1) + "…" : s;
  }

  function formatDate(value) {
    if (!value) return "-";
    var d = new Date(value);
    if (isNaN(d.getTime())) return "-";
    return d.toLocaleDateString("es-MX", { year: "numeric", month: "short", day: "numeric" });
  }

  function todayLabel() {
    return new Date().toLocaleDateString("es-MX", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
  }

  function firstName(name) {
    var s = String(name || "Usuario").trim();
    return s ? s.split(/\s+/)[0] : "Usuario";
  }

  function getInitials(name) {
    var parts = String(name || "LK").trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return "LK";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }

  function toLines(value) {
    if (Array.isArray(value)) return value.join("\n");
    return value == null ? "" : String(value);
  }

  function parseLines(raw) {
    return String(raw || "").split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
  }

  function toJsonText(value) {
    if (value == null || value === "") return "[]";
    if (typeof value === "string") return value;
    try { return JSON.stringify(value, null, 2); } catch (e) { return "[]"; }
  }

  function parseJsonValue(raw) {
    var s = String(raw || "").trim();
    if (!s) return { value: [] };
    try { return { value: JSON.parse(s) }; } catch (e) { return { error: true }; }
  }

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function muted(text) { return '<span style="color:#9AA8BF;">' + escapeHtml(text) + '</span>'; }

  function friendlyError(err) {
    if (!err) return "Ocurrió un error inesperado.";
    var msg = err.message || "Ocurrió un error inesperado.";
    if (msg.indexOf("Failed to fetch") !== -1 || msg.indexOf("NetworkError") !== -1 || msg.indexOf("conectar") !== -1) {
      return "No se pudo conectar con la API. Verifica que el servidor esté encendido y la URL sea correcta.";
    }
    return msg;
  }

  function showError(el, message) {
    if (!el) return;
    el.textContent = message;
    el.classList.remove("d-none");
  }
  function hideError(el) {
    if (!el) return;
    el.textContent = "";
    el.classList.add("d-none");
  }

  function setBusy(button, busy, labelHtml) {
    if (!button) return;
    button.disabled = !!busy;
    if (busy) {
      button.innerHTML = '<span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>' + escapeHtml(String(labelHtml || "Procesando..."));
    } else {
      button.innerHTML = labelHtml;
    }
  }

  function toast(message, type) {
    var t = type || "info";
    var icon = { success: "bi-check-circle-fill", danger: "bi-exclamation-triangle-fill", warning: "bi-exclamation-circle-fill", info: "bi-info-circle-fill" }[t] || "bi-info-circle-fill";
    var wrap = document.createElement("div");
    wrap.className = "toast toast-lk " + t + " align-items-center border-0";
    wrap.setAttribute("role", "alert");
    wrap.setAttribute("aria-live", "assertive");
    wrap.setAttribute("aria-atomic", "true");
    wrap.innerHTML = '<div class="d-flex"><div class="toast-body d-flex align-items-center gap-2">' +
      '<i class="bi ' + icon + '" aria-hidden="true"></i><span>' + escapeHtml(message) + '</span>' +
      '</div><button type="button" class="btn-close me-2 m-auto" data-bs-dismiss="toast" aria-label="Cerrar"></button></div>';
    el.toastContainer.appendChild(wrap);
    var tObj = new bootstrap.Toast(wrap, { delay: 3200 });
    wrap.addEventListener("hidden.bs.toast", function () { wrap.remove(); });
    tObj.show();
  }

})();
