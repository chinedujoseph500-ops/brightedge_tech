
"use client";

import { useEffect, useMemo, useState } from "react";

const TASKS_KEY = "bright-edge-tasks-v1";
const DELETED_KEY = "bright-edge-deleted-tasks-v1";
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

function formatCreatedDate(value) {
  if (!value) return "Recently added";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Recently added";

  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
  }).format(date);
}

export default function TaskBoard() {
  // Application data
  const [tasks, setTasks] = useState([]);
  const [deletedTasks, setDeletedTasks] = useState([]);
  const [ready, setReady] = useState(false);

  // Login and navigation
  const [roleChoice, setRoleChoice] = useState("");
  const [session, setSession] = useState(null);
  const [loginName, setLoginName] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  // Dashboard
  const [filter, setFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [showForm, setShowForm] = useState(false);
  const [showRestore, setShowRestore] = useState(false);

  // Task form
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("medium");
  const [dueDate, setDueDate] = useState("");
  const [editingId, setEditingId] = useState(null);

  // Date information
  const [today, setToday] = useState("");
  const [todayISO, setTodayISO] = useState("");
  const [currentYear, setCurrentYear] = useState("");

  const isAdmin = session?.role === "admin";

  // Load saved data and demonstration session.
  useEffect(() => {
    try {
      const savedTasks = localStorage.getItem(TASKS_KEY);
      const savedDeleted = localStorage.getItem(DELETED_KEY);
      const savedSession = localStorage.getItem(SESSION_KEY);

      if (savedTasks) {
        const parsed = JSON.parse(savedTasks);
        setTasks(
          Array.isArray(parsed)
            ? parsed.map((task) => ({
                ...task,
                priority: task.priority || "medium",
                dueDate: task.dueDate || "",
              }))
            : []
        );
      }

      if (savedDeleted) {
        const parsed = JSON.parse(savedDeleted);
        setDeletedTasks(Array.isArray(parsed) ? parsed : []);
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
    setCurrentYear(String(now.getFullYear()));
    setReady(true);
  }, []);

  // Save task data.
  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
  }, [tasks, ready]);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(DELETED_KEY, JSON.stringify(deletedTasks));
  }, [deletedTasks, ready]);

  // Save demonstration login session.
  useEffect(() => {
    if (!ready) return;

    if (session) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    } else {
      localStorage.removeItem(SESSION_KEY);
    }
  }, [session, ready]);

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
    setLoginError("");
  }

  function handleLogout() {
    setSession(null);
    setRoleChoice("");
    setShowForm(false);
    setShowRestore(false);
    resetForm();
  }

  function resetForm() {
    setTitle("");
    setDescription("");
    setPriority("medium");
    setDueDate("");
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
        createdAt: new Date().toISOString(),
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
    setShowForm(true);
    setShowRestore(false);

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function toggleTask(id) {
    setTasks((current) =>
      current.map((task) =>
        task.id === id
          ? { ...task, completed: !task.completed }
          : task
      )
    );
  }

  // Completed tasks are deliberately protected from deletion.
  function deleteTask(id) {
    const task = tasks.find((item) => item.id === id);

    if (!task || task.completed) return;

    setDeletedTasks((current) => [
      { ...task, deletedAt: new Date().toISOString() },
      ...current,
    ]);

    setTasks((current) => current.filter((item) => item.id !== id));
  }

  // Only an admin can restore deleted tasks.
  function restoreTask(id) {
    if (!isAdmin) return;

    const task = deletedTasks.find((item) => item.id === id);
    if (!task) return;

    const { deletedAt, ...restoredTask } = task;

    setTasks((current) => [restoredTask, ...current]);
    setDeletedTasks((current) =>
      current.filter((item) => item.id !== id)
    );
  }

  const completedCount = tasks.filter((task) => task.completed).length;
  const pendingCount = tasks.length - completedCount;

  const overdueCount = tasks.filter(
    (task) =>
      !task.completed &&
      task.dueDate &&
      todayISO &&
      task.dueDate < todayISO
  ).length;

  const progress =
    tasks.length === 0
      ? 0
      : Math.round((completedCount / tasks.length) * 100);

  const visibleTasks = useMemo(() => {
    let result = [...tasks];

    if (filter === "pending") {
      result = result.filter((task) => !task.completed);
    }

    if (filter === "completed") {
      result = result.filter((task) => task.completed);
    }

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
        return a.dueDate.localeCompare(b.dueDate);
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
  }, [tasks, filter, priorityFilter, dateFilter, sortBy]);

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
              <small>Manage tasks and restore deleted items</small>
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
              <small>Access and manage your team's tasks</small>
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
            <input
              id="login-password"
              type="password"
              placeholder="Enter your password"
              value={loginPassword}
              onChange={(event) => setLoginPassword(event.target.value)}
              autoComplete="current-password"
            />

            {loginError && (
              <p className="login-error">{loginError}</p>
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
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-mark">BE</div>
          <div>
            <strong>Bright Edge</strong>
            <small>Technologies</small>
          </div>
        </div>

        <div className="sidebar-section-label">WORKSPACE</div>

        <button
          className={`sidebar-link ${!showRestore ? "active" : ""}`}
          onClick={() => {
            setShowRestore(false);
            resetForm();
          }}
        >
          <Icon name="list" />
          Task Dashboard
        </button>

        {isAdmin && (
          <button
            className={`sidebar-link ${showRestore ? "active" : ""}`}
            onClick={() => {
              setShowRestore(true);
              resetForm();
            }}
          >
            <Icon name="restore" />
            Restore Tasks
            {deletedTasks.length > 0 && (
              <span className="sidebar-count">{deletedTasks.length}</span>
            )}
          </button>
        )}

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

          <button className="sidebar-link logout-link" onClick={handleLogout}>
            <Icon name="logout" />
            Log Out
          </button>
        </div>
      </aside>

      <section className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <p className="dashboard-date">{today}</p>
            <h1>{showRestore ? "Restore Tasks" : "Task Dashboard"}</h1>
            <p className="dashboard-subtitle">
              {showRestore
                ? "Recover tasks that were previously deleted."
                : `Welcome back, ${session.username}. Here's your team's progress.`}
            </p>
          </div>

          <div className="header-actions">
            <span className={`role-badge ${isAdmin ? "admin" : "member"}`}>
              {isAdmin ? "ADMIN" : "TEAM MEMBER"}
            </span>
            {!showRestore && (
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

        {showRestore ? (
          <section className="restore-section">
            <div className="section-heading">
              <div>
                <h2>Deleted Tasks</h2>
                <p>Only administrators can restore deleted tasks.</p>
              </div>
              <span className="restore-total">
                {deletedTasks.length} deleted
              </span>
            </div>

            {deletedTasks.length === 0 ? (
              <div className="empty-state">
                <Icon name="restore" size={32} />
                <h3>No deleted tasks</h3>
                <p>Tasks deleted from the dashboard will appear here.</p>
              </div>
            ) : (
              <div className="task-list">
                {deletedTasks.map((task) => (
                  <article className="task-item deleted-task" key={task.id}>
                    <div className="task-copy">
                      <h3>{task.title}</h3>
                      {task.description && <p>{task.description}</p>}
                      <div className="task-meta">
                        <span className={`priority-pill ${task.priority}`}>
                          {task.priority || "medium"} priority
                        </span>
                        <span>
                          Deleted: {formatCreatedDate(task.deletedAt)}
                        </span>
                      </div>
                    </div>

                    <button
                      className="restore-button"
                      onClick={() => restoreTask(task.id)}
                    >
                      <Icon name="restore" size={16} />
                      Restore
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
                <span className="summary-note">Past their due date</span>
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

            {showForm && (
              <section className="task-form-card">
                <div className="section-heading">
                  <div>
                    <h2>{editingId ? "Edit Task" : "Create a New Task"}</h2>
                    <p>
                      {editingId
                        ? "Update the details of this task."
                        : "Add a task to your team's workspace."}
                    </p>
                  </div>
                  <button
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
            )}

            <section className="tasks-section">
              <div className="section-heading">
                <div>
                  <h2>Team Tasks</h2>
                  <p>View and manage your team's tasks.</p>
                </div>
                <span className="task-total">
                  {visibleTasks.length} tasks
                </span>
              </div>

              <div className="filter-row filter-row-expanded">
                <div className="filter-tabs">
                  {["all", "pending", "completed"].map((item) => (
                    <button
                      key={item}
                      className={filter === item ? "active" : ""}
                      onClick={() => setFilter(item)}
                    >
                      {item.charAt(0).toUpperCase() + item.slice(1)}
                    </button>
                  ))}
                </div>

                <div className="filter-controls">
                  <label className="filter-control">
                    <span>Due date</span>
                    <input
                      type="date"
                      value={dateFilter}
                      onChange={(event) => setDateFilter(event.target.value)}
                    />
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
                      <option value="dueDate">Due date</option>
                      <option value="priority">Priority</option>
                    </select>
                  </label>

                  {(dateFilter || priorityFilter !== "all") && (
                    <button
                      className="clear-filters-button"
                      onClick={() => {
                        setDateFilter("");
                        setPriorityFilter("all");
                      }}
                    >
                      Clear filters
                    </button>
                  )}
                </div>
              </div>

              {visibleTasks.length === 0 ? (
                <div className="empty-state">
                  <Icon name="list" size={32} />
                  <h3>No tasks found</h3>
                  <p>
                    Try changing your filters or create a new task.
                  </p>
                </div>
              ) : (
                <div className="task-list">
                  {visibleTasks.map((task) => {
                    const overdue =
                      !task.completed &&
                      task.dueDate &&
                      todayISO &&
                      task.dueDate < todayISO;

                    return (
                      <article
                        className={`task-item ${task.completed ? "completed-task" : ""}`}
                        key={task.id}
                      >
                        <button
                          className={`task-check ${task.completed ? "checked" : ""}`}
                          onClick={() => toggleTask(task.id)}
                          aria-label={
                            task.completed
                              ? "Mark task as pending"
                              : "Mark task as completed"
                          }
                        >
                          {task.completed && <Icon name="check" size={15} />}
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

                            <span>
                              Added {formatCreatedDate(task.createdAt)}
                            </span>

                            {overdue && (
                              <span className="overdue-text">Overdue</span>
                            )}

                            {task.completed && (
                              <span className="completed-label">Completed</span>
                            )}
                          </div>
                        </div>

                        <div className="task-actions">
                          {!task.completed && (
                            <>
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
                                title="Move to deleted tasks"
                              >
                                <Icon name="trash" size={16} />
                              </button>
                            </>
                          )}

                          {task.completed && (
                            <span className="protected-label">
                              <Icon name="shield" size={14} />
                              Protected
                            </span>
                          )}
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
    </main>
  );
}
