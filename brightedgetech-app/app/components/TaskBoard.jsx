"use client";

import { useEffect, useMemo, useState } from "react";

// Lightweight inline SVG icons: no external icon package required.
function Icon({ name, size = 18 }) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
    focusable: "false"
  };

  const drawings = {
    activity: <path d="M3 12h4l3-8 4 16 3-8h4" />,
    arrow: <><path d="M7 17 17 7M8 7h9v9" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    checks: <><path d="m3 12 4 4L17 6" /><path d="m10 12 4 4 7-8" /></>,
    clipboard: <><rect x="5" y="4" width="14" height="17" rx="2" /><path d="M9 4.5V3h6v1.5M8 10h8M8 14h8M8 18h5" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    plus: <path d="M12 5v14M5 12h14" />,
    search: <><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.5 4.5" /></>,
    sparkles: <><path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" /><path d="m19 14 .9 2.1L22 17l-2.1.9L19 20l-.9-2.1L16 17l2.1-.9L19 14Z" /></>,
    trash: <><path d="M4 7h16M10 11v6M14 11v6M6 7l1 14h10l1-14M9 7V4h6v3" /></>,
    x: <path d="m6 6 12 12M18 6 6 18" />
  };

  return <svg {...common}>{drawings[name]}</svg>;
}

const Activity = (props) => <Icon name="activity" {...props} />;
const ArrowUpRight = (props) => <Icon name="arrow" {...props} />;
const Check = (props) => <Icon name="check" {...props} />;
const CheckCheck = (props) => <Icon name="checks" {...props} />;
const ClipboardList = (props) => <Icon name="clipboard" {...props} />;
const Clock3 = (props) => <Icon name="clock" {...props} />;
const Plus = (props) => <Icon name="plus" {...props} />;
const Search = (props) => <Icon name="search" {...props} />;
const Sparkles = (props) => <Icon name="sparkles" {...props} />;
const Trash2 = (props) => <Icon name="trash" {...props} />;
const X = (props) => <Icon name="x" {...props} />;

const STORAGE_KEY = "bright-edge-tasks-v1";

export default function TaskBoard() {
  const [tasks, setTasks] = useState([]);
  const [ready, setReady] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);

  // Date and year are populated after the component mounts.
  const [today, setToday] = useState("");
  const [currentYear, setCurrentYear] = useState("");

  // Set today's date and current year in the browser.
  useEffect(() => {
    const now = new Date();

    setToday(
      new Intl.DateTimeFormat("en", {
        weekday: "long",
        month: "long",
        day: "numeric"
      }).format(now)
    );

    setCurrentYear(now.getFullYear());
  }, []);

  // Load saved tasks from localStorage.
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);

      if (saved) {
        setTasks(JSON.parse(saved));
      }
    } catch (error) {
      console.error("Unable to load saved tasks:", error);
    } finally {
      setReady(true);
    }
  }, []);

  // Save tasks whenever they change.
  useEffect(() => {
    if (ready) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    }
  }, [tasks, ready]);

  const completed = tasks.filter((task) => task.completed).length;
  const pending = tasks.length - completed;

  const progress = tasks.length
    ? Math.round((completed / tasks.length) * 100)
    : 0;

  // Search and filter tasks.
  const visibleTasks = useMemo(() => {
    return tasks.filter((task) => {
      const matchesFilter =
        filter === "all" ||
        (filter === "active" && !task.completed) ||
        (filter === "completed" && task.completed);

      const query = search.trim().toLowerCase();

      const matchesSearch =
        !query ||
        task.title.toLowerCase().includes(query) ||
        task.description.toLowerCase().includes(query);

      return matchesFilter && matchesSearch;
    });
  }, [tasks, filter, search]);

  // Create a new task.
  function addTask(event) {
    event.preventDefault();

    const cleanTitle = title.trim();

    if (!cleanTitle) return;

    const task = {
      id:
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random()}`,
      title: cleanTitle,
      description: description.trim(),
      completed: false,
      createdAt: new Date().toISOString()
    };

    setTasks((current) => [task, ...current]);
    setTitle("");
    setDescription("");
    setShowForm(false);
    setFilter("all");
  }

  // Mark a task as complete or incomplete.
  function toggleTask(id) {
    setTasks((current) =>
      current.map((task) =>
        task.id === id
          ? { ...task, completed: !task.completed }
          : task
      )
    );
  }

  // Delete a task.
  function deleteTask(id) {
    setTasks((current) =>
      current.filter((task) => task.id !== id)
    );
  }

  return (
    <main className="app-shell">

      {/* SIDEBAR */}
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">
            <span>BE</span>
          </div>

          <div>
            <div className="brand-name">Bright Edge</div>
            <div className="brand-caption">TECHNOLOGIES</div>
          </div>
        </div>

        <div className="workspace-label">WORKSPACE</div>

        <button className="nav-item active" type="button">
          <ClipboardList size={18} />
          <span>My tasks</span>
          <span className="nav-count">{tasks.length}</span>
        </button>

        <div className="sidebar-divider" />

        <div className="workspace-label">OVERVIEW</div>

        <div className="side-stat">
          <span className="side-dot amber" />
          In progress
          <strong>{pending}</strong>
        </div>

        <div className="side-stat">
          <span className="side-dot green" />
          Completed
          <strong>{completed}</strong>
        </div>

        <div className="sidebar-bottom">
          <div className="sidebar-orb">
            <Sparkles size={17} />
          </div>

          <p className="sidebar-note">
            Small steps.<br />
            <strong>Meaningful progress.</strong>
          </p>

          <span className="version">
            BRIGHT EDGE WORKSPACE · V1.0
          </span>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <section className="main-panel">

        <header className="topbar">
          <div className="breadcrumb">
            Workspace <span>/</span> <strong>My tasks</strong>
          </div>

          <div className="topbar-right">
            <span className="live-indicator">
              <i /> Your workspace is saved locally
            </span>

            <div className="avatar">BE</div>
          </div>
        </header>

        <div className="content">

          {/* WELCOME SECTION */}
          <section className="welcome-row">
            <div>
              <div className="eyebrow">
                <span className="eyebrow-line" />
                YOUR DAILY OVERVIEW
              </div>

              <h1>
                Make today <em>count.</em>
              </h1>

              <p className="date-line">
                {today} <span>·</span> One task at a time.
              </p>
            </div>

            <button
              className="primary-button"
              onClick={() => setShowForm((v) => !v)}
              type="button"
            >
              {showForm ? <X size={17} /> : <Plus size={18} />}
              {showForm ? "Close" : "Add a task"}
            </button>
          </section>

          {/* SUMMARY CARDS */}
          <section className="summary-grid">

            <div className="summary-card total-card">
              <div className="summary-top">
                <span>Total tasks</span>
                <div className="summary-icon purple">
                  <ClipboardList size={18} />
                </div>
              </div>

              <div className="summary-value">
                {tasks.length.toString().padStart(2, "0")}
              </div>

              <div className="summary-foot">
                Across your workspace
              </div>
            </div>

            <div className="summary-card">
              <div className="summary-top">
                <span>In progress</span>
                <div className="summary-icon orange">
                  <Activity size={18} />
                </div>
              </div>

              <div className="summary-value">
                {pending.toString().padStart(2, "0")}
              </div>

              <div className="summary-foot">
                Ready for your attention
              </div>
            </div>

            <div className="summary-card">
              <div className="summary-top">
                <span>Completed</span>
                <div className="summary-icon green">
                  <CheckCheck size={18} />
                </div>
              </div>

              <div className="summary-value">
                {completed.toString().padStart(2, "0")}
              </div>

              <div className="summary-foot">
                Tasks checked off
              </div>
            </div>

            <div className="summary-card progress-card">
              <div className="summary-top">
                <span>Completion rate</span>
                <div className="summary-icon blue">
                  <ArrowUpRight size={18} />
                </div>
              </div>

              <div className="progress-value">
                {progress}<small>%</small>
              </div>

              <div className="progress-track">
                <span style={{ width: `${progress}%` }} />
              </div>

              <div className="summary-foot">
                {tasks.length
                  ? `${completed} of ${tasks.length} tasks completed`
                  : "Your progress starts here"}
              </div>
            </div>

          </section>

          {/* ADD TASK FORM */}
          {showForm && (
            <form className="task-form" onSubmit={addTask}>

              <div className="form-heading">
                <div>
                  <span className="form-kicker">NEW TASK</span>
                  <h2>What needs to get done?</h2>
                </div>

                <button
                  className="icon-button close-form"
                  type="button"
                  onClick={() => setShowForm(false)}
                  aria-label="Close form"
                >
                  <X size={18} />
                </button>
              </div>

              <label htmlFor="task-title">
                Task title <span>Required</span>
              </label>

              <input
                id="task-title"
                autoFocus
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Prepare the weekly team report"
                maxLength={120}
                required
              />

              <label htmlFor="task-description">
                Description <span>Optional</span>
              </label>

              <textarea
                id="task-description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Add a little more context..."
                rows={3}
                maxLength={500}
              />

              <div className="form-actions">
                <span>{title.length}/120 characters</span>

                <button
                  className="primary-button"
                  type="submit"
                  disabled={!title.trim()}
                >
                  <Plus size={17} />
                  Create task
                </button>
              </div>

            </form>
          )}

          {/* TASK SECTION */}
          <section className="task-section">

            <div className="section-heading">
              <div>
                <div className="eyebrow">
                  <span className="eyebrow-line" />
                  THE WORK QUEUE
                </div>

                <h2>
                  Tasks <span className="task-total">{tasks.length}</span>
                </h2>
              </div>

              <div className="task-tools">
                <div className="search-box">
                  <Search size={16} />

                  <input
                    aria-label="Search tasks"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search tasks..."
                  />

                  <kbd>⌘ K</kbd>
                </div>
              </div>
            </div>

            {/* FILTERS */}
            <div className="filter-row">
              <div className="filter-tabs">

                {["all", "active", "completed"].map((item) => (
                  <button
                    key={item}
                    type="button"
                    className={`filter-tab ${
                      filter === item ? "selected" : ""
                    }`}
                    onClick={() => setFilter(item)}
                  >
                    {item === "all"
                      ? "All tasks"
                      : item === "active"
                      ? "In progress"
                      : "Completed"}

                    <span>
                      {item === "all"
                        ? tasks.length
                        : item === "active"
                        ? pending
                        : completed}
                    </span>
                  </button>
                ))}

              </div>

              <span className="sort-label">
                <Clock3 size={14} /> Recently added
              </span>
            </div>

            {/* TASK LIST */}
            <div className="task-list">

              {!ready ? (
                <div className="empty-state">
                  <div className="empty-icon">
                    <ClipboardList size={24} />
                  </div>

                  <h3>Loading your workspace</h3>
                  <p>Your saved tasks will be right here.</p>
                </div>

              ) : visibleTasks.length === 0 ? (
                <div className="empty-state">

                  <div className="empty-icon">
                    {search || filter !== "all"
                      ? <Search size={24} />
                      : <Sparkles size={24} />}
                  </div>

                  <h3>
                    {search
                      ? "No matching tasks"
                      : filter === "completed"
                      ? "Nothing completed yet"
                      : filter === "active"
                      ? "All caught up!"
                      : "A clear desk. A fresh start."}
                  </h3>

                  <p>
                    {search
                      ? "Try another search term."
                      : filter === "all"
                      ? "Add your first task and turn plans into progress."
                      : "Tasks will appear here when their status changes."}
                  </p>

                  {!search && filter === "all" && (
                    <button
                      className="text-button"
                      type="button"
                      onClick={() => setShowForm(true)}
                    >
                      <Plus size={15} />
                      Create your first task
                    </button>
                  )}

                </div>

              ) : (

                visibleTasks.map((task) => (
                  <article
                    className={`task-item ${
                      task.completed ? "is-complete" : ""
                    }`}
                    key={task.id}
                  >

                    <button
                      className={`check-button ${
                        task.completed ? "checked" : ""
                      }`}
                      type="button"
                      onClick={() => toggleTask(task.id)}
                      aria-label={
                        task.completed
                          ? "Mark as in progress"
                          : "Mark as completed"
                      }
                    >
                      {task.completed && <Check size={15} />}
                    </button>

                    <div className="task-copy">
                      <h3>{task.title}</h3>

                      {task.description && (
                        <p>{task.description}</p>
                      )}

                      <div className="task-meta">
                        <span
                          className={`status-pill ${
                            task.completed ? "done" : "pending"
                          }`}
                        >
                          <i />
                          {task.completed ? "Completed" : "In progress"}
                        </span>

                        <span>
                          Added{" "}
                          {new Intl.DateTimeFormat("en", {
                            month: "short",
                            day: "numeric"
                          }).format(new Date(task.createdAt))}
                        </span>
                      </div>
                    </div>

                    <button
                      className="delete-button"
                      type="button"
                      onClick={() => deleteTask(task.id)}
                      aria-label={`Delete ${task.title}`}
                      title="Delete task"
                    >
                      <Trash2 size={17} />
                    </button>

                  </article>
                ))

              )}

            </div>
          </section>

          {/* FOOTER */}
          <footer className="footer">
            <span>
              © {currentYear} Bright Edge Technologies
            </span>

            <span>
              <span className="footer-dot" />
              Built for focus. Designed for progress.
            </span>
          </footer>

        </div>
      </section>
    </main>
  );
}
