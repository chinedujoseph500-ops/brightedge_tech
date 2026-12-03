"use client";

import { useEffect, useMemo, useState } from "react";

const TASKS_KEY = "bright-edge-tasks-v1";
const SESSION_KEY = "bright-edge-demo-session";

function Icon({ name, size = 18 }) {
  const paths = {
    check: <path d="m5 12 4 4L19 6" />,
    plus: <path d="M12 5v14M5 12h14" />,
    trash: <><path d="M3 6h18M8 6V4h8v2m-9 0 1 14h8l1-14M10 11v5m4-5v5" /></>,
    edit: <><path d="m16 4 4 4L9 19H5v-4L16 4Z" /><path d="m14 6 4 4" /></>,
    restore: <><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5M12 8v4l3 2" /></>,
    logout: <><path d="M10 17l5-5-5-5M15 12H3" /><path d="M12 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7" /></>,
    calendar: <><rect x="3" y="4" width="18" height="17" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    list: <><path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01" /></>,
    arrow: <><path d="M7 17 17 7M7 7h10v10" /></>,
    back: <><path d="m15 18-6-6 6-6" /></>,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="10" cy="7" r="4" /><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></>,
    shield: <><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" /><path d="m9 12 2 2 4-4" /></>,
    eye: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></>,
    eyeOff: <><path d="M3 3l18 18" /><path d="M10.6 5.1A9.7 9.7 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6A16.6 16.6 0 0 0 2 12s3.5 7 10 7a9.7 9.7 0 0 0 4.4-1" /><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" /></>,
    lock: <><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></>,
    menu: <path d="M4 6h16M4 12h16M4 18h16" />,
    close: <path d="M6 6l12 12M18 6 6 18" />,
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name] || paths.list}
    </svg>
  );
}

function localDateValue(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function localTimeValue(date) {
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${hours}:${minutes}`;
}

function formatDate(value) {
  if (!value) return "No due date";

  const date = new Date(`${value}T00:00:00`);

  if (Number.isNaN(date.getTime())) return "No due date";

  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function formatTime(value) {
  if (!value) return "";

  const date = new Date(`2000-01-01T${value}:00`);

  if (Number.isNaN(date.getTime())) return "";

  return new Intl.DateTimeFormat("en", {
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function formatCreatedDate(value) {
  if (!value) return "Recently added";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Recently added";

  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
  }).format(date);
}

// Groups a due time into a part of the day for the "Time due" filter.
function timeBucket(value) {
  if (!value) return "none";
  const hour = parseInt(value.slice(0, 2), 10);
  if (hour < 12) return "morning";
  if (hour < 17) return "afternoon";
  return "evening";
}

function normalizeTasks(list) {
  if (!Array.isArray(list)) return [];

  return list.map((task) => ({
    ...task,
    priority: task.priority || "medium",
    dueDate: task.dueDate || "",
    dueTime: task.dueTime || "",
  }));
}

export default function TaskBoard() {
  // Application data
  const [tasks, setTasks] = useState([]);
  const [ready, setReady] = useState(false);

  // Login and navigation
  const [roleChoice, setRoleChoice] = useState("");
  const [session, setSession] = useState(null);
  const [loginName, setLoginName] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState("");

  // Dashboard
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("");
  const [timeFilter, setTimeFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [showForm, setShowForm] = useState(false);
  const [showCompleted, setShowCompleted] = useState(false);
  const [notice, setNotice] = useState("");
  const [navOpen, setNavOpen] = useState(false); // small-screen sidebar

  // Task form
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("medium");
  const [dueDate, setDueDate] = useState("");
  const [dueTime, setDueTime] = useState("");
  const [editingId, setEditingId] = useState(null);

  // Date information
  const [today, setToday] = useState("");
  const [todayISO, setTodayISO] = useState("");
  const [nowTime, setNowTime] = useState("");
  const [currentYear, setCurrentYear] = useState("");

  const isAdmin = session?.role === "admin";

  // Sections shown in the top navbar and in the sidebar.
  const navItems = [
    { id: "dashboard", label: "Task Dashboard", icon: "list" },
    ...(isAdmin
      ? [{ id: "restore", label: "Restore Tasks", icon: "restore" }]
      : []),
  ];
  const activeSection = showCompleted ? "restore" : "dashboard";
  const activeItem = navItems.find((item) => item.id === activeSection);

  function goToSection(id) {
    setShowCompleted(id === "restore");
    resetForm();
    setNavOpen(false);
  }

  // Load saved data and demonstration session.
  useEffect(() => {
    try {
      const savedTasks = localStorage.getItem(TASKS_KEY);
      // The session lives in sessionStorage so an admin tab and a team member
      // tab can be open side by side without overwriting each other.
      const savedSession = sessionStorage.getItem(SESSION_KEY);

      if (savedTasks) {
        setTasks(normalizeTasks(JSON.parse(savedTasks)));
      }

      if (savedSession) {
        const parsed = JSON.parse(savedSession);
        if (
          parsed &&
          (parsed.role === "admin" || parsed.role === "member")
        ) {
          setSession(parsed);
        }
      }
    } catch (error) {
      console.error("Could not load saved data:", error);
    }

    const now = new Date();

    setToday(
      new Intl.DateTimeFormat("en", {
        weekday: "long",
        month: "long",
        day: "numeric",
      }).format(now)
    );

    setTodayISO(localDateValue(now));
    setNowTime(localTimeValue(now));
    setCurrentYear(String(now.getFullYear()));
    setReady(true);
  }, []);

  // Keep the clock fresh so overdue tasks update during the day.
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setTodayISO(localDateValue(now));
      setNowTime(localTimeValue(now));
    }, 60000);

    return () => clearInterval(timer);
  }, []);

  // Keep admin and team member tabs in sync (same browser).
  useEffect(() => {
    if (!ready) return;

    function handleStorage(event) {
      try {
        if (event.key === TASKS_KEY && event.newValue) {
          setTasks(normalizeTasks(JSON.parse(event.newValue)));
        }
      } catch (error) {
        console.error("Could not sync tasks:", error);
      }
    }

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, [ready]);

  // Save task data.
  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
  }, [tasks, ready]);

  // Save demonstration login session (per tab).
  useEffect(() => {
    if (!ready) return;

    if (session) {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    } else {
      sessionStorage.removeItem(SESSION_KEY);
    }
  }, [session, ready]);

  // Clear the short "task completed" message after a few seconds.
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 4000);
    return () => clearTimeout(timer);
  }, [notice]);

  // Modal behaviour: lock page scroll and close with Escape.
  useEffect(() => {
    if (!showForm) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKey(event) {
      if (event.key === "Escape") resetForm();
    }

    window.addEventListener("keydown", handleKey);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [showForm]);

  // Small-screen sidebar: Escape closes it, page scroll is locked while it
  // is open, and it resets when the screen grows past the tablet width.
  useEffect(() => {
    if (!navOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKey(event) {
      if (event.key === "Escape") setNavOpen(false);
    }

    window.addEventListener("keydown", handleKey);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [navOpen]);

  useEffect(() => {
    const query = window.matchMedia("(min-width: 861px)");

    function handleChange(event) {
      if (event.matches) setNavOpen(false);
    }

    query.addEventListener("change", handleChange);
    return () => query.removeEventListener("change", handleChange);
  }, []);

  // Login.
  function handleLogin(event) {
    event.preventDefault();
    setLoginError("");

    const username = loginName.trim();

    if (!username || !loginPassword.trim()) {
      setLoginError("Please enter your username and password.");
      return;
    }

    if (roleChoice === "admin") {
      if (
        username.toLowerCase() !== "admin" ||
        loginPassword !== "admin123"
      ) {
        setLoginError("Incorrect admin username or password.");
        return;
      }

      setSession({
        role: "admin",
        username: "Admin",
      });
    } else {
      setSession({
        role: "member",
        username,
      });
    }

    setLoginName("");
    setLoginPassword("");
    setShowPassword(false);
    setLoginError("");
  }

  function handleLogout() {
    setSession(null);
    setRoleChoice("");
    setShowPassword(false);
    setShowCompleted(false);
    setNavOpen(false);
    setNotice("");
    resetForm();
  }

  function resetForm() {
    setTitle("");
    setDescription("");
    setPriority("medium");
    setDueDate("");
    setDueTime("");
    setEditingId(null);
    setShowForm(false);
  }

  // Add or update a task.
  function handleTaskSubmit(event) {
    event.preventDefault();

    const cleanTitle = title.trim();

    if (!cleanTitle) return;

    if (editingId) {
      setTasks((current) =>
        current.map((task) =>
          task.id === editingId
            ? {
                ...task,
                title: cleanTitle,
                description: description.trim(),
                priority,
                dueDate,
                dueTime,
              }
            : task
        )
      );
    } else {
      const newTask = {
        id:
          typeof crypto !== "undefined" &&
          typeof crypto.randomUUID === "function"
            ? crypto.randomUUID()
            : `${Date.now()}-${Math.random()}`,
        title: cleanTitle,
        description: description.trim(),
        completed: false,
        priority,
        dueDate,
        dueTime,
        createdAt: new Date().toISOString(),
        createdBy: session?.username || "",
      };

      setTasks((current) => [newTask, ...current]);
    }

    resetForm();
  }

  function startEditing(task) {
    setEditingId(task.id);
    setTitle(task.title);
    setDescription(task.description || "");
    setPriority(task.priority || "medium");
    setDueDate(task.dueDate || "");
    setDueTime(task.dueTime || "");
    setShowForm(true);
    setShowCompleted(false);
  }

  // Anyone can mark a task complete (it then moves to the admin's
  // Completed Tasks page). Only an admin can uncheck it, which returns
  // the task to pending on both the Admin and Team Member dashboards.
  function toggleTask(id) {
    const task = tasks.find((item) => item.id === id);

    if (!task) return;
    if (task.completed && !isAdmin) return;

    const completing = !task.completed;

    setTasks((current) =>
      current.map((item) => {
        if (item.id !== id) return item;

        if (item.completed) {
          const { completedBy, completedAt, ...rest } = item;
          return { ...rest, completed: false };
        }

        return {
          ...item,
          completed: true,
          completedBy: session?.username || "",
          completedAt: new Date().toISOString(),
        };
      })
    );

    if (completing) {
      setNotice(
        isAdmin
          ? `"${task.title}" moved to Restore Tasks.`
          : `"${task.title}" completed. Only an admin can reopen it.`
      );
    } else {
      setNotice(`"${task.title}" returned to pending.`);
    }
  }

  // Deleting is permanent now, so ask first.
  function deleteTask(id) {
    const task = tasks.find((item) => item.id === id);

    if (!task || task.completed) return;

    if (
      typeof window !== "undefined" &&
      !window.confirm(`Delete "${task.title}"? This cannot be undone.`)
    ) {
      return;
    }

    setTasks((current) => current.filter((item) => item.id !== id));
  }

  function isOverdue(task) {
    if (task.completed || !task.dueDate || !todayISO) return false;
    if (task.dueDate < todayISO) return true;

    return (
      task.dueDate === todayISO &&
      Boolean(task.dueTime) &&
      Boolean(nowTime) &&
      task.dueTime < nowTime
    );
  }

  function clearFilters() {
    setDateFilter("");
    setPriorityFilter("all");
    setTimeFilter("all");
  }

  const completedCount = tasks.filter((task) => task.completed).length;
  const pendingCount = tasks.length - completedCount;
  const overdueCount = tasks.filter(isOverdue).length;

  const progress =
    tasks.length === 0
      ? 0
      : Math.round((completedCount / tasks.length) * 100);

  const hasActiveFilters =
    Boolean(dateFilter) ||
    priorityFilter !== "all" ||
    timeFilter !== "all";

  // Completed tasks, newest completion first (Admin "Completed Tasks" page).
  const completedTasks = useMemo(
    () =>
      tasks
        .filter((task) => task.completed)
        .sort(
          (a, b) =>
            new Date(b.completedAt || 0) - new Date(a.completedAt || 0)
        ),
    [tasks]
  );

  // The main dashboard only lists pending tasks.
  const visibleTasks = useMemo(() => {
    let result = tasks.filter((task) => !task.completed);

    if (priorityFilter !== "all") {
      result = result.filter(
        (task) => task.priority === priorityFilter
      );
    }

    if (dateFilter) {
      result = result.filter(
        (task) => task.dueDate === dateFilter
      );
    }

    if (timeFilter !== "all") {
      result = result.filter(
        (task) => timeBucket(task.dueTime) === timeFilter
      );
    }

    const priorityOrder = {
      high: 1,
      medium: 2,
      low: 3,
    };

    result.sort((a, b) => {
      if (sortBy === "oldest") {
        return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
      }

      if (sortBy === "dueDate") {
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return `${a.dueDate} ${a.dueTime || "23:59"}`.localeCompare(
          `${b.dueDate} ${b.dueTime || "23:59"}`
        );
      }

      if (sortBy === "priority") {
        return (
          (priorityOrder[a.priority] || 2) -
          (priorityOrder[b.priority] || 2)
        );
      }

      return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    });

    return result;
  }, [tasks, priorityFilter, dateFilter, timeFilter, sortBy]);

  if (!ready) {
    return (
      <main className="app-loading">
        <p>Loading Bright Edge Task Manager...</p>
      </main>
    );
  }

  // Landing page: choose account type.
  if (!session && !roleChoice) {
    return (
      <main className="auth-page">
        <div className="auth-brand">
          <div className="brand-mark">BE</div>
          <div>
            <h1>Bright Edge</h1>
            <p>Technologies</p>
          </div>
        </div>

        <section className="auth-card">
          <span className="eyebrow">TASK MANAGEMENT PORTAL</span>
          <h2>Welcome to Bright Edge</h2>
          <p className="auth-description">
            Manage your team's work, track progress, and stay organised.
            Choose how you would like to continue.
          </p>

          <button
            className="role-card"
            onClick={() => setRoleChoice("admin")}
          >
            <span className="role-icon">
              <Icon name="shield" size={24} />
            </span>
            <span className="role-copy">
              <strong>I'm an Admin</strong>
              <small>Manage tasks and reopen completed work</small>
            </span>
            <Icon name="arrow" />
          </button>

          <button
            className="role-card"
            onClick={() => setRoleChoice("member")}
          >
            <span className="role-icon">
              <Icon name="users" size={24} />
            </span>
            <span className="role-copy">
              <strong>I'm a Team Member</strong>
              <small>Access, update and complete your team's tasks</small>
            </span>
            <Icon name="arrow" />
          </button>
        </section>

        <footer className="auth-footer">
          © {currentYear} Bright Edge Technologies
        </footer>
      </main>
    );
  }

  // Login screen.
  if (!session) {
    return (
      <main className="auth-page">
        <div className="auth-brand">
          <div className="brand-mark">BE</div>
          <div>
            <h1>Bright Edge</h1>
            <p>Technologies</p>
          </div>
        </div>

        <section className="auth-card login-card">
          <button
            className="back-button"
            onClick={() => {
              setRoleChoice("");
              setLoginError("");
              setLoginName("");
              setLoginPassword("");
              setShowPassword(false);
            }}
          >
            <Icon name="back" size={16} />
            Back
          </button>

          <span className="eyebrow">
            {roleChoice === "admin" ? "ADMIN ACCESS" : "TEAM MEMBER ACCESS"}
          </span>

          <h2>
            {roleChoice === "admin" ? "Admin Login" : "Team Member Login"}
          </h2>

          <p className="auth-description">
            Enter your details to access the Bright Edge task dashboard.
          </p>

          <form onSubmit={handleLogin} className="auth-form">
            <label htmlFor="login-name">Username</label>
            <input
              id="login-name"
              type="text"
              placeholder="Enter your username"
              value={loginName}
              onChange={(event) => setLoginName(event.target.value)}
              autoComplete="username"
            />

            <label htmlFor="login-password">Password</label>
            <div className="password-field">
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={loginPassword}
                onChange={(event) => setLoginPassword(event.target.value)}
                autoComplete="current-password"
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword((current) => !current)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                title={showPassword ? "Hide password" : "Show password"}
              >
                <Icon name={showPassword ? "eyeOff" : "eye"} size={18} />
              </button>
            </div>

            {loginError && (
              <p className="login-error" role="alert">
                {loginError}
              </p>
            )}

            <button type="submit" className="primary-button login-submit">
              Log In <Icon name="arrow" size={17} />
            </button>
          </form>

          {roleChoice === "admin" && (
            <div className="demo-credentials">
              <strong>Demonstration admin credentials</strong>
              <p>Username: admin</p>
              <p>Password: admin123</p>
            </div>
          )}

          {roleChoice === "member" && (
            <p className="member-hint">
              Demonstration mode: use any username and password.
            </p>
          )}
        </section>

        <footer className="auth-footer">
          © {currentYear} Bright Edge Technologies
        </footer>
      </main>
    );
  }

  // Main dashboard.
  return (
    <main className="dashboard-shell">
      {/* Top navbar (small screens): shows the section being displayed */}
      <div className="mobile-topbar">
        <Icon name={activeItem.icon} size={20} />
        <h2>{activeItem.label}</h2>
        <span className={`role-badge ${isAdmin ? "admin" : "member"}`}>
          {isAdmin ? "ADMIN" : "TEAM MEMBER"}
        </span>
      </div>

      {navOpen && (
        <div
          className="sidebar-backdrop"
          onClick={() => setNavOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        id="app-sidebar"
        className={`sidebar ${navOpen ? "expanded" : ""}`}
      >
        <div className="sidebar-brand">
          <div className="brand-mark">BE</div>
          <div className="sidebar-brand-text">
            <strong>Bright Edge</strong>
            <small>Technologies</small>
          </div>
        </div>

        <button
          type="button"
          className="sidebar-toggle"
          onClick={() => setNavOpen((current) => !current)}
          aria-label={navOpen ? "Collapse navigation" : "Expand navigation"}
          aria-expanded={navOpen}
          aria-controls="app-sidebar"
        >
          <Icon name="menu" size={22} />
        </button>

        <div className="sidebar-section-label">WORKSPACE</div>

        <nav className="sidebar-nav" aria-label="Workspace">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`sidebar-link ${activeSection === item.id ? "active" : ""}`}
              onClick={() => goToSection(item.id)}
              aria-current={activeSection === item.id ? "page" : undefined}
              title={item.label}
            >
              <Icon name={item.icon} />
              <span className="link-label">{item.label}</span>
              {item.id === "restore" && completedCount > 0 && (
                <span className="sidebar-count">{completedCount}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-user">
            <div className="user-avatar">
              {session.username.slice(0, 1).toUpperCase()}
            </div>
            <div className="user-details">
              <strong>{session.username}</strong>
              <small>{isAdmin ? "Administrator" : "Team Member"}</small>
            </div>
          </div>

          <button
            type="button"
            className="sidebar-link logout-link"
            onClick={handleLogout}
            title="Log Out"
          >
            <Icon name="logout" />
            <span className="link-label">Log Out</span>
          </button>
        </div>
      </aside>

      <section className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <p className="dashboard-date">{today}</p>
            <h1>{showCompleted ? "Restore Tasks" : "Task Dashboard"}</h1>
            <p className="dashboard-subtitle">
              {showCompleted
                ? "Uncheck a task to send it back to pending for the whole team."
                : `Welcome back, ${session.username}. Here's your team's progress.`}
            </p>
          </div>

          <div className="header-actions">
            <span className={`role-badge ${isAdmin ? "admin" : "member"}`}>
              {isAdmin ? "ADMIN" : "TEAM MEMBER"}
            </span>
            {!showCompleted && (
              <button
                className="primary-button"
                onClick={() => {
                  resetForm();
                  setShowForm(true);
                }}
              >
                <Icon name="plus" size={17} />
                Add Task
              </button>
            )}
          </div>
        </header>

        {showCompleted ? (
          <section className="restore-section">
            <div className="section-heading">
              <div>
                <h2>Completed Tasks</h2>
                <p>
                  Only administrators can uncheck a task. It will reappear
                  as pending on both the Admin and Team Member dashboards.
                </p>
              </div>
              <span className="restore-total">
                {completedTasks.length} completed
              </span>
            </div>

            {notice && (
              <p className="member-hint" role="status">
                {notice}
              </p>
            )}

            {completedTasks.length === 0 ? (
              <div className="empty-state">
                <Icon name="check" size={32} />
                <h3>No completed tasks</h3>
                <p>Tasks that are ticked as complete will appear here.</p>
              </div>
            ) : (
              <div className="task-list">
                {completedTasks.map((task) => (
                  <article className="task-item" key={task.id}>
                    <button
                      className="task-check checked"
                      onClick={() => toggleTask(task.id)}
                      aria-label="Uncheck to return task to pending"
                      aria-pressed="true"
                      title="Uncheck to return to pending"
                    >
                      <Icon name="check" size={15} />
                    </button>

                    <div className="task-copy">
                      <h3>{task.title}</h3>
                      {task.description && <p>{task.description}</p>}

                      <div className="task-meta">
                        <span className={`priority-pill ${task.priority || "medium"}`}>
                          {task.priority || "medium"} priority
                        </span>

                        <span className="task-due-date">
                          <Icon name="calendar" size={13} />
                          {formatDate(task.dueDate)}
                        </span>

                        {task.dueTime && (
                          <span className="task-due-date">
                            <Icon name="clock" size={13} />
                            {formatTime(task.dueTime)}
                          </span>
                        )}

                        <span className="completed-label">
                          Completed {formatCreatedDate(task.completedAt)}
                          {task.completedBy ? ` by ${task.completedBy}` : ""}
                        </span>
                      </div>
                    </div>

                    <button
                      className="restore-button"
                      onClick={() => toggleTask(task.id)}
                    >
                      <Icon name="restore" size={16} />
                      Return to pending
                    </button>
                  </article>
                ))}
              </div>
            )}
          </section>
        ) : (
          <>
            <section className="summary-grid">
              <article className="summary-card">
                <span className="summary-label">Total Tasks</span>
                <strong>{tasks.length}</strong>
                <span className="summary-note">All assigned tasks</span>
              </article>

              <article className="summary-card">
                <span className="summary-label">Pending</span>
                <strong>{pendingCount}</strong>
                <span className="summary-note">Awaiting completion</span>
              </article>

              <article className="summary-card">
                <span className="summary-label">Completed</span>
                <strong>{completedCount}</strong>
                <span className="summary-note">Successfully completed</span>
              </article>

              <article className="summary-card">
                <span className="summary-label">Overdue</span>
                <strong>{overdueCount}</strong>
                <span className="summary-note">Past their due time</span>
              </article>
            </section>

            <section className="progress-section">
              <div className="progress-heading">
                <div>
                  <h2>Overall Progress</h2>
                  <p>Completion rate across all tasks</p>
                </div>
                <strong>{progress}%</strong>
              </div>
              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </section>

            <section className="tasks-section">
              <div className="section-heading">
                <div>
                  <h2>Team Tasks</h2>
                  <p>
                    {isAdmin
                      ? "Tick a task to complete it. Completed tasks move to the Restore Tasks page."
                      : "Tick a task to complete it. Only an admin can reopen it."}
                  </p>
                </div>
                <span className="task-total">
                  {visibleTasks.length} tasks
                </span>
              </div>

              <div className="filter-row filter-row-expanded">
                <div className="filter-controls">
                  <div className="filter-control">
                    <span>Due date</span>
                    <div className="date-filter-wrap">
                      <input
                        type="date"
                        aria-label="Filter by due date"
                        value={dateFilter}
                        onChange={(event) => setDateFilter(event.target.value)}
                      />
                      <button
                        type="button"
                        className={`today-chip ${dateFilter === todayISO ? "active" : ""}`}
                        onClick={() =>
                          setDateFilter(dateFilter === todayISO ? "" : todayISO)
                        }
                      >
                        Today
                      </button>
                    </div>
                  </div>

                  <label className="filter-control">
                    <span>Time due</span>
                    <select
                      value={timeFilter}
                      onChange={(event) => setTimeFilter(event.target.value)}
                    >
                      <option value="all">Any time</option>
                      <option value="morning">Morning (before 12 PM)</option>
                      <option value="afternoon">Afternoon (12 – 5 PM)</option>
                      <option value="evening">Evening (after 5 PM)</option>
                      <option value="none">No time set</option>
                    </select>
                  </label>

                  <label className="filter-control">
                    <span>Priority</span>
                    <select
                      value={priorityFilter}
                      onChange={(event) =>
                        setPriorityFilter(event.target.value)
                      }
                    >
                      <option value="all">All priorities</option>
                      <option value="high">High</option>
                      <option value="medium">Medium</option>
                      <option value="low">Low</option>
                    </select>
                  </label>

                  <label className="filter-control">
                    <span>Sort by</span>
                    <select
                      value={sortBy}
                      onChange={(event) => setSortBy(event.target.value)}
                    >
                      <option value="newest">Newest first</option>
                      <option value="oldest">Oldest first</option>
                      <option value="dueDate">Due date and time</option>
                      <option value="priority">Priority</option>
                    </select>
                  </label>

                  {hasActiveFilters && (
                    <button
                      type="button"
                      className="clear-filters-button"
                      onClick={clearFilters}
                    >
                      Clear filters
                    </button>
                  )}
                </div>
              </div>

              {notice && (
                <p className="member-hint" role="status">
                  {notice}
                </p>
              )}

              {visibleTasks.length === 0 ? (
                <div className="empty-state">
                  <Icon name="list" size={32} />
                  <h3>No pending tasks found</h3>
                  <p>
                    Try changing your filters or create a new task.
                  </p>
                </div>
              ) : (
                <div className="task-list">
                  {visibleTasks.map((task) => {
                    const overdue = isOverdue(task);

                    return (
                      <article className="task-item" key={task.id}>
                        <button
                          className="task-check"
                          onClick={() => toggleTask(task.id)}
                          aria-label="Mark task as completed"
                          title="Mark task as completed"
                        />

                        <div className="task-copy">
                          <h3>{task.title}</h3>
                          {task.description && <p>{task.description}</p>}

                          <div className="task-meta">
                            <span className={`priority-pill ${task.priority || "medium"}`}>
                              {task.priority || "medium"} priority
                            </span>

                            <span className="task-due-date">
                              <Icon name="calendar" size={13} />
                              {formatDate(task.dueDate)}
                            </span>

                            {task.dueTime && (
                              <span className="task-due-date">
                                <Icon name="clock" size={13} />
                                {formatTime(task.dueTime)}
                              </span>
                            )}

                            <span>
                              Added {formatCreatedDate(task.createdAt)}
                            </span>

                            {overdue && (
                              <span className="overdue-text">Overdue</span>
                            )}
                          </div>
                        </div>

                        <div className="task-actions">
                          <button
                            className="edit-button"
                            onClick={() => startEditing(task)}
                            aria-label="Edit task"
                            title="Edit task"
                          >
                            <Icon name="edit" size={16} />
                          </button>

                          <button
                            className="delete-button"
                            onClick={() => deleteTask(task.id)}
                            aria-label="Delete task"
                            title="Delete task"
                          >
                            <Icon name="trash" size={16} />
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          </>
        )}

        <footer className="dashboard-footer">
          © {currentYear} Bright Edge Technologies. All rights reserved.
        </footer>
      </section>

      {/* Task modal: sits above the page so the layout never shifts. */}
      {showForm && (
        <div
          className="modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) resetForm();
          }}
        >
          <section
            className="modal-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="task-modal-title"
          >
            <div className="section-heading">
              <div>
                <h2 id="task-modal-title">
                  {editingId ? "Edit Task" : "Create a New Task"}
                </h2>
                <p>
                  {editingId
                    ? "Update the details of this task."
                    : "Add a task to your team's workspace."}
                </p>
              </div>
              <button
                type="button"
                className="close-form-button"
                onClick={resetForm}
                aria-label="Close task form"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleTaskSubmit} className="task-form">
              <label htmlFor="task-title">Task title</label>
              <input
                id="task-title"
                type="text"
                placeholder="What needs to be done?"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                autoFocus
                required
              />

              <label htmlFor="task-description">Description</label>
              <textarea
                id="task-description"
                placeholder="Add more details about this task..."
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                rows={3}
              />

              <div className="form-fields-row">
                <div>
                  <label htmlFor="task-priority">Priority</label>
                  <select
                    id="task-priority"
                    value={priority}
                    onChange={(event) => setPriority(event.target.value)}
                  >
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="task-due-date">Due date</label>
                  <input
                    id="task-due-date"
                    type="date"
                    value={dueDate}
                    onChange={(event) => setDueDate(event.target.value)}
                  />
                </div>

                <div>
                  <label htmlFor="task-due-time">Time due</label>
                  <input
                    id="task-due-time"
                    type="time"
                    value={dueTime}
                    onChange={(event) => setDueTime(event.target.value)}
                  />
                </div>
              </div>

              <div className="form-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={resetForm}
                >
                  Cancel
                </button>
                <button type="submit" className="primary-button">
                  <Icon name="check" size={16} />
                  {editingId ? "Save Changes" : "Create Task"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}