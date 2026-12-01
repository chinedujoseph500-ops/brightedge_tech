
"use client";

import { useEffect, useMemo, useState } from "react";

// --------------------------------------------------
// INLINE SVG ICONS
// No external icon package required.
// --------------------------------------------------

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
    x: <path d="m6 6 12 12M18 6 6 18" />,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 17h.01M12 17h.01" /></>,
    flag: <><path d="M5 21V4" /><path d="M5 4c6-4 8 4 14 0v11c-6 4-8-4-14 0" /></>,
    edit: <><path d="m16 4 4 4L9 19l-5 1 1-5L16 4Z" /><path d="m14 6 4 4" /></>,
    filter: <><path d="M4 6h16M7 12h10M10 18h4" /></>,
    sort: <><path d="M8 5v14M4 9l4-4 4 4M16 19V5M12 15l4 4 4-4" /></>,
    alert: <><path d="M12 3 2.8 20h18.4L12 3Z" /><path d="M12 9v5M12 17h.01" /></>,
    refresh: <><path d="M20 7v5h-5" /><path d="M4 17v-5h5" /><path d="M5.6 9a7 7 0 0 1 11.6-2L20 12M4 12l2.8 5a7 7 0 0 0 11.6-2" /></>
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
const Calendar = (props) => <Icon name="calendar" {...props} />;
const Flag = (props) => <Icon name="flag" {...props} />;
const Edit = (props) => <Icon name="edit" {...props} />;
const Filter = (props) => <Icon name="filter" {...props} />;
const Sort = (props) => <Icon name="sort" {...props} />;
const Alert = (props) => <Icon name="alert" {...props} />;
const Refresh = (props) => <Icon name="refresh" {...props} />;


// --------------------------------------------------
// CONSTANTS AND HELPER FUNCTIONS
// --------------------------------------------------

const STORAGE_KEY = "bright-edge-tasks-v1";

const PRIORITIES = ["high", "medium", "low"];

const priorityWeight = {
  high: 3,
  medium: 2,
  low: 1
};

function formatDate(dateString) {
  if (!dateString) return "";

  // Date-only values are formatted using local date parts
  // to avoid timezone-related date shifts.
  const [year, month, day] = dateString.split("-").map(Number);

  if (!year || !month || !day) return "";

  const date = new Date(year, month - 1, day);

  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric"
  }).format(date);
}

function getLocalDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}


// --------------------------------------------------
// MAIN TASK BOARD COMPONENT
// --------------------------------------------------

export default function TaskBoard() {

  // TASK DATA
  const [tasks, setTasks] = useState([]);
  const [ready, setReady] = useState(false);

  // FORM DATA
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("medium");
  const [dueDate, setDueDate] = useState("");

  // INTERFACE STATE
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  // FILTER STATE
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("");
  const [sortBy, setSortBy] = useState("newest");

  // CURRENT DATE
  const [today, setToday] = useState("");
  const [todayISO, setTodayISO] = useState("");
  const [currentYear, setCurrentYear] = useState("");

  // --------------------------------------------------
  // INITIALIZE CURRENT DATE
  // --------------------------------------------------

  useEffect(() => {
    const now = new Date();

    setToday(
      new Intl.DateTimeFormat("en", {
        weekday: "long",
        month: "long",
        day: "numeric"
      }).format(now)
    );

    setTodayISO(getLocalDateString(now));
    setCurrentYear(String(now.getFullYear()));
  }, []);

  // --------------------------------------------------
  // LOAD TASKS FROM LOCAL STORAGE
  // --------------------------------------------------

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);

      if (saved) {
        const parsedTasks = JSON.parse(saved);

        if (Array.isArray(parsedTasks)) {
          // Add default values for older saved tasks.
          const upgradedTasks = parsedTasks.map((task) => ({
            ...task,
            priority: PRIORITIES.includes(task.priority)
              ? task.priority
              : "medium",
            dueDate: task.dueDate || ""
          }));

          setTasks(upgradedTasks);
        }
      }
    } catch (error) {
      console.error("Unable to load saved tasks:", error);
    } finally {
      setReady(true);
    }
  }, []);

  // --------------------------------------------------
  // SAVE TASKS TO LOCAL STORAGE
  // --------------------------------------------------

  useEffect(() => {
    if (ready) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
      } catch (error) {
        console.error("Unable to save tasks:", error);
      }
    }
  }, [tasks, ready]);

  // --------------------------------------------------
  // TASK STATISTICS
  // --------------------------------------------------

  const completed = tasks.filter(
    (task) => task.completed
  ).length;

  const pending = tasks.length - completed;

  const overdue = tasks.filter(
    (task) =>
      !task.completed &&
      task.dueDate &&
      todayISO &&
      task.dueDate < todayISO
  ).length;

  const highPriority = tasks.filter(
    (task) => !task.completed && task.priority === "high"
  ).length;

  const progress = tasks.length
    ? Math.round((completed / tasks.length) * 100)
    : 0;


  // --------------------------------------------------
  // FILTER AND SORT TASKS
  // --------------------------------------------------

  const visibleTasks = useMemo(() => {

    let result = tasks.filter((task) => {

      // Status filter
      const matchesStatus =
        filter === "all" ||
        (filter === "active" && !task.completed) ||
        (filter === "completed" && task.completed);

      // Search filter
      const query = search.trim().toLowerCase();

      const matchesSearch =
        !query ||
        task.title.toLowerCase().includes(query) ||
        (task.description || "").toLowerCase().includes(query);

      // Priority filter
      const matchesPriority =
        priorityFilter === "all" ||
        task.priority === priorityFilter;

      // Calendar filter
      const matchesDate =
        !dateFilter ||
        task.dueDate === dateFilter;

      return (
        matchesStatus &&
        matchesSearch &&
        matchesPriority &&
        matchesDate
      );
    });

    // Sorting
    result.sort((a, b) => {

      if (sortBy === "newest") {
        return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
      }

      if (sortBy === "oldest") {
        return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
      }

      if (sortBy === "deadline") {
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;

        return a.dueDate.localeCompare(b.dueDate);
      }

      if (sortBy === "priority") {
        return (
          (priorityWeight[b.priority] || 0) -
          (priorityWeight[a.priority] || 0)
        );
      }

      return 0;
    });

    return result;

  }, [tasks, filter, search, priorityFilter, dateFilter, sortBy]);


  // --------------------------------------------------
  // RESET FORM
  // --------------------------------------------------

  function resetForm() {
    setTitle("");
    setDescription("");
    setPriority("medium");
    setDueDate("");
    setEditingId(null);
    setShowForm(false);
  }


  // --------------------------------------------------
  // ADD OR UPDATE TASK
  // --------------------------------------------------

  function addTask(event) {
    event.preventDefault();

    const cleanTitle = title.trim();

    if (!cleanTitle) return;

    if (editingId) {

      // Update existing task
      setTasks((current) =>
        current.map((task) =>
          task.id === editingId
            ? {
                ...task,
                title: cleanTitle,
                description: description.trim(),
                priority,
                dueDate
              }
            : task
        )
      );

    } else {

      // Create a new task
      const task = {
        id:
          typeof crypto !== "undefined" && crypto.randomUUID
            ? crypto.randomUUID()
            : `${Date.now()}-${Math.random()}`,

        title: cleanTitle,
        description: description.trim(),
        priority,
        dueDate,
        completed: false,
        createdAt: new Date().toISOString()
      };

      setTasks((current) => [task, ...current]);
    }

    resetForm();
    setFilter("all");
    setPriorityFilter("all");
    setDateFilter("");
  }


  // --------------------------------------------------
  // EDIT TASK
  // --------------------------------------------------

  function editTask(task) {
    setTitle(task.title);
    setDescription(task.description || "");
    setPriority(task.priority || "medium");
    setDueDate(task.dueDate || "");
    setEditingId(task.id);
    setShowForm(true);

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  }


  // --------------------------------------------------
  // COMPLETE OR REOPEN TASK
  // --------------------------------------------------

  function toggleTask(id) {
    setTasks((current) =>
      current.map((task) =>
        task.id === id
          ? {
              ...task,
              completed: !task.completed
            }
          : task
      )
    );
  }


  // --------------------------------------------------
  // DELETE TASK
  // --------------------------------------------------

  function deleteTask(id) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this task?"
    );

    if (!confirmed) return;

    setTasks((current) =>
      current.filter((task) => task.id !== id)
    );
  }


  // --------------------------------------------------
  // CLEAR COMPLETED TASKS
  // --------------------------------------------------

  function clearCompleted() {
    if (completed === 0) return;

    const confirmed = window.confirm(
      `Delete all ${completed} completed tasks? This cannot be undone.`
    );

    if (!confirmed) return;

    setTasks((current) =>
      current.filter((task) => !task.completed)
    );
  }


  // --------------------------------------------------
  // CLEAR ALL FILTERS
  // --------------------------------------------------

  function clearFilters() {
    setFilter("all");
    setSearch("");
    setPriorityFilter("all");
    setDateFilter("");
    setSortBy("newest");
  }


  // --------------------------------------------------
  // USER INTERFACE
  // --------------------------------------------------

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

        <div className="side-stat">
          <span className="side-dot red" />
          Overdue
          <strong>{overdue}</strong>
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
            BRIGHT EDGE WORKSPACE · V2.0
          </span>

        </div>
      </aside>


      {/* MAIN CONTENT */}
      <section className="main-panel">

        {/* TOP NAVIGATION */}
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
              type="button"
              onClick={() => {
                if (showForm) {
                  resetForm();
                } else {
                  setShowForm(true);
                }
              }}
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


            <div className="summary-card">

              <div className="summary-top">
                <span>Overdue tasks</span>

                <div className="summary-icon orange">
                  <Alert size={18} />
                </div>
              </div>

              <div className="summary-value">
                {overdue.toString().padStart(2, "0")}
              </div>

              <div className="summary-foot">
                Tasks past their deadline
              </div>

            </div>

          </section>


          {/* ADD / EDIT TASK FORM */}
          {showForm && (

            <form className="task-form" onSubmit={addTask}>

              <div className="form-heading">

                <div>
                  <span className="form-kicker">
                    {editingId ? "EDIT TASK" : "NEW TASK"}
                  </span>

                  <h2>
                    {editingId
                      ? "Update your task"
                      : "What needs to get done?"}
                  </h2>
                </div>

                <button
                  className="icon-button close-form"
                  type="button"
                  onClick={resetForm}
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


              {/* PRIORITY INPUT */}
              <label htmlFor="task-priority">
                Priority
              </label>

              <select
                id="task-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
              >
                <option value="high">High priority</option>
                <option value="medium">Medium priority</option>
                <option value="low">Low priority</option>
              </select>


              {/* DUE DATE INPUT */}
              <label htmlFor="task-due-date">
                Due date <span>Optional</span>
              </label>

              <input
                id="task-due-date"
                type="date"
                value={dueDate}
                min={todayISO || undefined}
                onChange={(e) => setDueDate(e.target.value)}
              />


              <div className="form-actions">

                <span>{title.length}/120 characters</span>

                <button
                  className="primary-button"
                  type="submit"
                  disabled={!title.trim()}
                >
                  {editingId ? <Check size={17} /> : <Plus size={17} />}

                  {editingId ? "Save changes" : "Create task"}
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


            {/* FILTER AND SORT CONTROLS */}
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

            </div>


            {/* ADDITIONAL FILTERS */}
            <div className="task-tools" style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "12px",
              marginTop: "18px",
              marginBottom: "18px"
            }}>

              {/* CALENDAR FILTER */}
              <div className="search-box">

                <Calendar size={16} />

                <input
                  type="date"
                  aria-label="Filter by due date"
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  title="Filter tasks by due date"
                />

              </div>


              {/* PRIORITY FILTER */}
              <div className="search-box">

                <Flag size={16} />

                <select
                  aria-label="Filter by priority"
                  value={priorityFilter}
                  onChange={(e) => setPriorityFilter(e.target.value)}
                >
                  <option value="all">All priorities</option>
                  <option value="high">High priority</option>
                  <option value="medium">Medium priority</option>
                  <option value="low">Low priority</option>
                </select>

              </div>


              {/* SORTING */}
              <div className="search-box">

                <Sort size={16} />

                <select
                  aria-label="Sort tasks"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="newest">Newest first</option>
                  <option value="oldest">Oldest first</option>
                  <option value="deadline">Due date</option>
                  <option value="priority">Highest priority</option>
                </select>

              </div>


              {/* CLEAR FILTERS */}
              <button
                className="text-button"
                type="button"
                onClick={clearFilters}
              >
                <Refresh size={15} />
                Reset filters
              </button>

            </div>


            {/* TASK ACTIONS */}
            <div className="filter-row">

              <span className="sort-label">
                <Filter size={14} />
                Showing {visibleTasks.length} of {tasks.length} tasks
              </span>

              {completed > 0 && (

                <button
                  className="text-button"
                  type="button"
                  onClick={clearCompleted}
                >
                  <Trash2 size={15} />
                  Clear completed
                </button>

              )}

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
                    {search || dateFilter || priorityFilter !== "all" || filter !== "all"
                      ? <Search size={24} />
                      : <Sparkles size={24} />}
                  </div>

                  <h3>
                    {search || dateFilter || priorityFilter !== "all"
                      ? "No matching tasks"
                      : filter === "completed"
                      ? "Nothing completed yet"
                      : filter === "active"
                      ? "All caught up!"
                      : "A clear desk. A fresh start."}
                  </h3>

                  <p>
                    {search || dateFilter || priorityFilter !== "all"
                      ? "Try changing or resetting your filters."
                      : filter === "all"
                      ? "Add your first task and turn plans into progress."
                      : "Tasks will appear here when their status changes."}
                  </p>

                  {!search && !dateFilter && priorityFilter === "all" && filter === "all" && (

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

                visibleTasks.map((task) => {

                  const isOverdue =
                    !task.completed &&
                    task.dueDate &&
                    todayISO &&
                    task.dueDate < todayISO;

                  return (

                    <article
                      className={`task-item ${
                        task.completed ? "is-complete" : ""
                      }`}
                      key={task.id}
                    >

                      {/* COMPLETE BUTTON */}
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


                      {/* TASK INFORMATION */}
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


                          {/* PRIORITY LABEL */}
                          <span className={`priority-pill ${task.priority || "medium"}`}>
                            <Flag size={12} />
                            {(task.priority || "medium").toUpperCase()}
                          </span>


                          {/* DUE DATE */}
                          {task.dueDate && (

                            <span className={`due-date ${isOverdue ? "overdue" : ""}`}>

                              <Calendar size={12} />

                              {isOverdue
                                ? `Overdue · ${formatDate(task.dueDate)}`
                                : `Due ${formatDate(task.dueDate)}`}

                            </span>

                          )}


                          {/* CREATED DATE */}
                          <span>
                            Added{" "}
                            {task.createdAt
                              ? new Intl.DateTimeFormat("en", {
                                  month: "short",
                                  day: "numeric"
                                }).format(new Date(task.createdAt))
                              : "Recently"}
                          </span>

                        </div>

                      </div>


                      {/* EDIT AND DELETE BUTTONS */}
                      <div style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px"
                      }}>

                        <button
                          className="delete-button"
                          type="button"
                          onClick={() => editTask(task)}
                          aria-label={`Edit ${task.title}`}
                          title="Edit task"
                        >
                          <Edit size={17} />
                        </button>

                        <button
                          className="delete-button"
                          type="button"
                          onClick={() => deleteTask(task.id)}
                          aria-label={`Delete ${task.title}`}
                          title="Delete task"
                        >
                          <Trash2 size={17} />
                        </button>

                      </div>

                    </article>

                  );

                })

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
