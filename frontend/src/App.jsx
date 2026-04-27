import { useEffect, useState } from "react";
import { Navigate, Route, Routes, useNavigate } from "react-router-dom";
import { api } from "./api";

const storageKey = "reach-it-session";

function getStoredSession() {
  const raw = localStorage.getItem(storageKey);
  return raw ? JSON.parse(raw) : null;
}

function saveSession(session) {
  if (session) {
    localStorage.setItem(storageKey, JSON.stringify(session));
  } else {
    localStorage.removeItem(storageKey);
  }
}

function Layout({ children, session, onLogout }) {
  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">Reach It</p>
          <h1>Constancia diaria sin complicarte.</h1>
        </div>
        <div className="topbar-actions">
          {session ? (
            <>
              {session.user.role === "user" ? <NavButton to="/profile">Mi perfil</NavButton> : null}
              {session.user.role === "user" ? <NavButton to="/dashboard">Mis habitos</NavButton> : null}
              {session.user.role === "admin" ? <NavButton to="/admin">Admin</NavButton> : null}
              <span className="welcome">{session.user.name}</span>
              <button className="ghost-button" onClick={onLogout}>Salir</button>
            </>
          ) : null}
        </div>
      </header>
      {children}
    </div>
  );
}

function NavButton({ to, children }) {
  const navigate = useNavigate();

  return (
    <button className="ghost-button" onClick={() => navigate(to)} type="button">
      {children}
    </button>
  );
}

function LandingPage() {
  const navigate = useNavigate();

  return (
    <section className="hero">
      <div className="hero-copy">
        <h2>Construye habitos, marca tu progreso y protege la racha.</h2>
        <p>
          Reach It ayuda a estudiantes y jovenes a registrar sus actividades diarias,
          mantenerse enfocados y visualizar avances de forma simple.
        </p>
        <div className="hero-actions">
          <button onClick={() => navigate("/login")}>Iniciar sesion</button>
          <button className="ghost-button" onClick={() => navigate("/register")}>
            Crear cuenta
          </button>
        </div>
      </div>
      <div className="hero-card">
        <div className="stat-card">
          <span>Habitos activos</span>
          <strong>3</strong>
        </div>
        <div className="stat-card highlight">
          <span>Racha actual</span>
          <strong>12 dias</strong>
        </div>
        <div className="stat-card">
          <span>Objetivo</span>
          <strong>No romper la racha</strong>
        </div>
      </div>
    </section>
  );
}

function AuthPage({ mode, onAuth }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      if (mode === "register") {
        await api.register(form);
      }

      const session = await api.login({ email: form.email, password: form.password });
      onAuth(session);
      navigate(session.user.role === "admin" ? "/admin" : "/dashboard");
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="panel auth-panel">
      <div>
        <p className="eyebrow">{mode === "register" ? "Registro" : "Acceso"}</p>
        <h2>{mode === "register" ? "Crea tu cuenta" : "Bienvenido de nuevo"}</h2>
        <p>Gestiona habitos, registra tus avances y mantente enfocado.</p>
      </div>

      <form className="form-grid" onSubmit={handleSubmit}>
        {mode === "register" ? (
          <label>
            Nombre
            <input
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
              placeholder="Tu nombre"
            />
          </label>
        ) : null}

        <label>
          Email
          <input
            type="email"
            value={form.email}
            onChange={(event) => setForm({ ...form, email: event.target.value })}
            placeholder="correo@ejemplo.com"
          />
        </label>

        <label>
          Contrasena
          <input
            type="password"
            value={form.password}
            onChange={(event) => setForm({ ...form, password: event.target.value })}
            placeholder="Minimo 6 caracteres"
          />
        </label>

        {error ? <p className="error-text">{error}</p> : null}

        <button disabled={loading} type="submit">
          {loading ? "Procesando..." : mode === "register" ? "Registrarme" : "Entrar"}
        </button>
      </form>
    </section>
  );
}

function HabitForm({ habit, onSave, onCancel, resetSignal }) {
  const [title, setTitle] = useState(habit?.title || "");
  const [description, setDescription] = useState(habit?.description || "");

  useEffect(() => {
    setTitle(habit?.title || "");
    setDescription(habit?.description || "");
  }, [habit, resetSignal]);

  function handleSubmit(event) {
    event.preventDefault();
    onSave({
      title,
      description,
      active: habit?.active ?? true,
    });
  }

  return (
    <form className="panel form-grid" onSubmit={handleSubmit}>
      <div className="section-heading">
        <div>
          <p className="eyebrow">{habit ? "Editar" : "Nuevo"}</p>
          <h3>{habit ? "Actualiza tu habito" : "Crea un habito"}</h3>
        </div>
      </div>

      <label>
        Titulo
        <input value={title} onChange={(event) => setTitle(event.target.value)} />
      </label>

      <label>
        Descripcion
        <textarea
          rows="3"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="Opcional"
        />
      </label>

      <div className="inline-actions">
        <button type="submit">{habit ? "Guardar cambios" : "Crear habito"}</button>
        {habit ? (
          <button className="ghost-button" onClick={onCancel} type="button">
            Cancelar
          </button>
        ) : null}
      </div>
    </form>
  );
}

function UserDashboard({ session }) {
  const [habits, setHabits] = useState([]);
  const [editingHabit, setEditingHabit] = useState(null);
  const [error, setError] = useState("");
  const [formResetKey, setFormResetKey] = useState(0);

  function normalizeHabitTitle(title) {
    return title.trim().replace(/\s+/g, " ").toLowerCase();
  }

  async function loadHabits() {
    try {
      const result = await api.getHabits(session.token);
      setHabits(result);
    } catch (loadError) {
      setError(loadError.message);
    }
  }

  useEffect(() => {
    loadHabits();
  }, []);

  async function handleSaveHabit(payload) {
    setError("");
    const normalizedTitle = normalizeHabitTitle(payload.title);
    const duplicateHabit = habits.find((habit) => {
      if (editingHabit && habit.id === editingHabit.id) {
        return false;
      }

      return normalizeHabitTitle(habit.title) === normalizedTitle;
    });

    if (duplicateHabit) {
      setError("Ya tienes un habito con ese titulo");
      return;
    }

    try {
      if (editingHabit) {
        await api.updateHabit(session.token, editingHabit.id, payload);
      } else {
        await api.createHabit(session.token, payload);
        setFormResetKey((current) => current + 1);
      }
      setEditingHabit(null);
      await loadHabits();
    } catch (saveError) {
      setError(saveError.message);
    }
  }

  async function handleDeleteHabit(id) {
    try {
      await api.deleteHabit(session.token, id);
      await loadHabits();
    } catch (deleteError) {
      setError(deleteError.message);
    }
  }

  async function handleCheckIn(habit) {
    try {
      await api.toggleHabit(session.token, habit.id, !habit.completedToday);
      await loadHabits();
    } catch (toggleError) {
      setError(toggleError.message);
    }
  }

  return (
    <section className="dashboard-grid">
      <HabitForm
        habit={editingHabit}
        onCancel={() => setEditingHabit(null)}
        onSave={handleSaveHabit}
        resetSignal={formResetKey}
      />

      <div className="panel">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Tus habitos</p>
            <h2>Seguimiento diario</h2>
          </div>
        </div>

        {error ? <p className="error-text">{error}</p> : null}

        <div className="habit-list">
          {habits.length === 0 ? (
            <div className="empty-state">
              <h3>Empieza con tu primer habito</h3>
              <p>Crea una actividad, marcalo cada dia y deja que Reach It siga tu racha.</p>
            </div>
          ) : (
            habits.map((habit) => (
              <article className="habit-card" key={habit.id}>
                <div className="habit-card-header">
                  <div>
                    <h3>{habit.title}</h3>
                    <p>{habit.description || "Sin descripcion"}</p>
                  </div>
                  <span className={habit.completedToday ? "badge success" : "badge"}>
                    {habit.completedToday ? "Hecho hoy" : "Pendiente"}
                  </span>
                </div>

                <div className="habit-metrics">
                  <div>
                    <span>Racha actual</span>
                    <strong>{habit.currentStreak} dias</strong>
                  </div>
                  <div>
                    <span>Mejor racha</span>
                    <strong>{habit.bestStreak} dias</strong>
                  </div>
                </div>

                <div className="inline-actions">
                  <button onClick={() => handleCheckIn(habit)}>
                    {habit.completedToday ? "Desmarcar hoy" : "Marcar hoy"}
                  </button>
                  <button className="ghost-button" onClick={() => setEditingHabit(habit)}>
                    Editar
                  </button>
                  <button className="ghost-button danger" onClick={() => handleDeleteHabit(habit.id)}>
                    Eliminar
                  </button>
                </div>
              </article>
            ))
          )}
        </div>
      </div>
    </section>
  );
}

function ProfilePage({ session }) {
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadProfile() {
      try {
        setProfile(await api.getProfileSummary(session.token));
      } catch (loadError) {
        setError(loadError.message);
      }
    }

    loadProfile();
  }, [session.token]);

  if (error) {
    return (
      <section className="panel">
        <p className="error-text">{error}</p>
      </section>
    );
  }

  if (!profile) {
    return (
      <section className="panel">
        <p>Cargando perfil...</p>
      </section>
    );
  }

  const { user, stats, topHabit, habits } = profile;

  return (
    <section className="profile-layout">
      <div className="profile-hero panel">
        <div className="profile-hero-copy">
          <p className="eyebrow">Perfil</p>
          <h2>{user.name}</h2>
          <p>{user.email}</p>
          <div className="profile-tags">
            <span className="badge">{user.role}</span>
            <span className="badge">Miembro desde {new Date(user.createdAt).toLocaleDateString()}</span>
          </div>
        </div>
        <div className="profile-flame-card">
          <span className="flame-icon">Racha</span>
          <strong>{stats.totalCurrentStreak}</strong>
          <p>Suma de rachas activas en tus habitos</p>
        </div>
      </div>

      <div className="profile-stats-grid">
        <article className="panel mini-stat">
          <span>Habitos creados</span>
          <strong>{stats.totalHabits}</strong>
        </article>
        <article className="panel mini-stat">
          <span>Habitos activos</span>
          <strong>{stats.activeHabits}</strong>
        </article>
        <article className="panel mini-stat">
          <span>Completados hoy</span>
          <strong>{stats.completedTodayCount}</strong>
        </article>
        <article className="panel mini-stat">
          <span>Mejor acumulado</span>
          <strong>{stats.totalBestStreak}</strong>
        </article>
      </div>

      <div className="profile-content-grid">
        <section className="panel spotlight-panel">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Tu mejor racha</p>
              <h3>{topHabit ? topHabit.title : "Aun no hay rachas registradas"}</h3>
            </div>
          </div>

          {topHabit ? (
            <>
              <p className="spotlight-copy">
                {topHabit.description || "Este habito es el que mejor constancia ha tenido hasta ahora."}
              </p>
              <div className="spotlight-stats">
                <div>
                  <span>Mejor racha</span>
                  <strong>{topHabit.bestStreak} dias</strong>
                </div>
                <div>
                  <span>Racha actual</span>
                  <strong>{topHabit.currentStreak} dias</strong>
                </div>
              </div>
            </>
          ) : (
            <div className="empty-state">
              <h3>Crea tu primer habito</h3>
              <p>Cuando empieces a marcar dias completados, aqui veras tu progreso destacado.</p>
            </div>
          )}
        </section>

        <section className="panel">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Resumen de rachas</p>
              <h3>Todos tus habitos</h3>
            </div>
          </div>

          <div className="habit-list">
            {habits.length === 0 ? (
              <div className="empty-state">
                <h3>Sin habitos todavia</h3>
                <p>Vuelve al dashboard para crear actividades y empezar a construir tus rachas.</p>
              </div>
            ) : (
              habits.map((habit) => (
                <article className="habit-card profile-habit-row" key={habit.id}>
                  <div>
                    <h3>{habit.title}</h3>
                    <p>{habit.description || "Sin descripcion"}</p>
                  </div>
                  <div className="profile-habit-metrics">
                    <div>
                      <span>Actual</span>
                      <strong>{habit.currentStreak}</strong>
                    </div>
                    <div>
                      <span>Mejor</span>
                      <strong>{habit.bestStreak}</strong>
                    </div>
                  </div>
                </article>
              ))
            )}
          </div>
        </section>
      </div>
    </section>
  );
}

function AdminDashboard({ session }) {
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [details, setDetails] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadUsers() {
      try {
        setUsers(await api.getAdminUsers(session.token));
      } catch (loadError) {
        setError(loadError.message);
      }
    }

    loadUsers();
  }, []);

  async function openUser(user) {
    setSelectedUser(user);
    setError("");

    try {
      setDetails(await api.getAdminUserHabits(session.token, user.id));
    } catch (detailError) {
      setError(detailError.message);
    }
  }

  return (
    <section className="dashboard-grid admin-grid">
      <div className="panel">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Administracion</p>
            <h2>Usuarios registrados</h2>
          </div>
        </div>

        {error ? <p className="error-text">{error}</p> : null}

        <div className="user-list">
          {users.map((user) => (
            <button
              key={user.id}
              className={`user-row ${selectedUser?.id === user.id ? "selected" : ""}`}
              onClick={() => openUser(user)}
            >
              <div>
                <strong>{user.name}</strong>
                <span>{user.email}</span>
              </div>
              <span className="badge">{user.role}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="panel">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Detalle</p>
            <h2>{selectedUser ? `Habitos de ${selectedUser.name}` : "Selecciona un usuario"}</h2>
          </div>
        </div>

        {details ? (
          <div className="habit-list">
            {details.habits.length === 0 ? (
              <div className="empty-state">
                <h3>Este usuario aun no tiene habitos</h3>
              </div>
            ) : (
              details.habits.map((habit) => (
                <article key={habit.id} className="habit-card">
                  <div className="habit-card-header">
                    <div>
                      <h3>{habit.title}</h3>
                      <p>{habit.description || "Sin descripcion"}</p>
                    </div>
                    <span className="badge">{habit.active ? "Activo" : "Inactivo"}</span>
                  </div>
                  <div className="habit-metrics">
                    <div>
                      <span>Check-ins</span>
                      <strong>{habit.totalEntries}</strong>
                    </div>
                    <div>
                      <span>Creado</span>
                      <strong>{new Date(habit.createdAt).toLocaleDateString()}</strong>
                    </div>
                  </div>
                </article>
              ))
            )}
          </div>
        ) : (
          <div className="empty-state">
            <h3>Selecciona un usuario</h3>
            <p>Podras revisar sus habitos y el progreso basico registrado.</p>
          </div>
        )}
      </div>
    </section>
  );
}

function ProtectedRoute({ session, allowRole, children }) {
  if (!session) {
    return <Navigate to="/login" replace />;
  }

  if (allowRole && session.user.role !== allowRole) {
    return <Navigate to={session.user.role === "admin" ? "/admin" : "/dashboard"} replace />;
  }

  return children;
}

export default function App() {
  const navigate = useNavigate();
  const [session, setSession] = useState(() => getStoredSession());

  function handleAuth(nextSession) {
    saveSession(nextSession);
    setSession(nextSession);
  }

  function handleLogout() {
    saveSession(null);
    setSession(null);
    navigate("/");
  }

  return (
    <Layout onLogout={handleLogout} session={session}>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route
          path="/login"
          element={
            session ? (
              <Navigate to={session.user.role === "admin" ? "/admin" : "/dashboard"} replace />
            ) : (
              <AuthPage mode="login" onAuth={handleAuth} />
            )
          }
        />
        <Route
          path="/register"
          element={
            session ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <AuthPage mode="register" onAuth={handleAuth} />
            )
          }
        />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute allowRole="user" session={session}>
              <UserDashboard session={session} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute allowRole="user" session={session}>
              <ProfilePage session={session} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowRole="admin" session={session}>
              <AdminDashboard session={session} />
            </ProtectedRoute>
          }
        />
      </Routes>
    </Layout>
  );
}
