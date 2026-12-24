import { useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { invoke, isTauri } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import {
  ArrowUpRight, BatteryCharging, Bell, CalendarDays, Check, ChevronDown,
  ChevronUp, Circle, CircleCheck, Clock3, Command, Headphones, Home,
  ListTodo, Moon, Music2, Pause, Play, Plus, Radio, Settings2, SkipBack,
  SkipForward, SlidersHorizontal, Sparkles, Sun, Timer, X, Zap
} from "lucide-react";
import "./styles.css";

const nativeApp = isTauri();
const TASKS_KEY = "nolthirnotch.tasks.v1";
const THEME_KEY = "nolthirnotch.theme.v1";

const tracks = [
  { title: "Afterglow", artist: "The Midnight Archive", album: "Night Signals", color: "violet" },
  { title: "Soft Focus", artist: "Aster Fields", album: "Quiet Rooms", color: "blue" },
  { title: "Glass Horizon", artist: "Northbound", album: "Motion Studies", color: "teal" }
];

const seedTasks = [
  { id: 1, title: "Explore the new Notch layout", done: false },
  { id: 2, title: "Connect the first Windows service", done: false },
  { id: 3, title: "Review widget interaction states", done: true }
];

const tabs = [
  { id: "overview", label: "Overview", icon: Home },
  { id: "media", label: "Media", icon: Music2 },
  { id: "tasks", label: "Tasks", icon: ListTodo },
  { id: "focus", label: "Focus", icon: Timer },
  { id: "settings", label: "Settings", icon: SlidersHorizontal }
];

function readTasks() {
  try {
    const stored = window.localStorage.getItem(TASKS_KEY);
    return stored ? JSON.parse(stored) : seedTasks;
  } catch {
    return seedTasks;
  }
}

function formatTime(date) {
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function formatDate(date) {
  return date.toLocaleDateString([], {
    weekday: "long",
    day: "numeric",
    month: "long"
  });
}

function formatCountdown(seconds) {
  const minutes = Math.floor(seconds / 60).toString().padStart(2, "0");
  const remainder = (seconds % 60).toString().padStart(2, "0");
  return minutes + ":" + remainder;
}

function App() {
  const [expanded, setExpanded] = useState(false);
  const expandedRef = useRef(false);
  const [activeTab, setActiveTab] = useState("overview");
  const [now, setNow] = useState(() => new Date());
  const [theme, setTheme] = useState(() => window.localStorage.getItem(THEME_KEY) || "dark");
  const [trackIndex, setTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [tasks, setTasks] = useState(readTasks);
  const [taskDraft, setTaskDraft] = useState("");
  const [focusSeconds, setFocusSeconds] = useState(25 * 60);
  const [focusRunning, setFocusRunning] = useState(false);
  const [toast, setToast] = useState("");

  const currentTrack = tracks[trackIndex];
  const completedTasks = useMemo(() => tasks.filter((task) => task.done).length, [tasks]);
  const greeting = now.getHours() < 12 ? "Good morning" : now.getHours() < 18 ? "Good afternoon" : "Good evening";

  useEffect(() => {
    document.documentElement.dataset.native = nativeApp ? "true" : "false";
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    const interval = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    window.localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    window.localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  useEffect(() => {
    if (!focusRunning) return undefined;
    const interval = window.setInterval(() => {
      setFocusSeconds((remaining) => {
        if (remaining <= 1) {
          setFocusRunning(false);
          setToast("Focus session complete.");
          return 0;
        }
        return remaining - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [focusRunning]);

  useEffect(() => {
    if (!toast) return undefined;
    const timeout = window.setTimeout(() => setToast(""), 2600);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  useEffect(() => {
    if (nativeApp) {
      let unlisten = null;
      let cancelled = false;
      listen("notch-toggle", () => { void toggleExpanded(); })
        .then((stopListening) => {
          if (cancelled) stopListening();
          else unlisten = stopListening;
        })
        .catch((error) => setToast("Global shortcut unavailable: " + String(error)));
      return () => {
        cancelled = true;
        if (unlisten) unlisten();
      };
    }
    function handleShortcut(event) {
      if (event.altKey && event.key.toLowerCase() === "n") {
        event.preventDefault();
        toggleExpanded();
      }
      if (event.key === "Escape" && expandedRef.current) {
        event.preventDefault();
        toggleExpanded(false);
      }
    }
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  async function toggleExpanded(nextValue) {
    const previousValue = expandedRef.current;
    const next = typeof nextValue === "boolean" ? nextValue : !previousValue;
    expandedRef.current = next;
    try {
      if (nativeApp) await invoke("set_notch_mode", { expanded: next });
      setExpanded(next);
      if (!next) setActiveTab("overview");
    } catch (error) {
      expandedRef.current = previousValue;
      setToast("Unable to resize Notch: " + String(error));
    }
  }

  async function openTab(tabId) {
    setActiveTab(tabId);
    if (!expandedRef.current) await toggleExpanded(true);
  }

  function addTask(event) {
    event.preventDefault();
    const title = taskDraft.trim();
    if (!title) return;
    setTasks((current) => [{ id: Date.now(), title, done: false }, ...current]);
    setTaskDraft("");
    setToast("Task added.");
  }

  function toggleTask(taskId) {
    setTasks((current) => current.map((task) => task.id === taskId ? { ...task, done: !task.done } : task));
  }

  function removeTask(taskId) {
    setTasks((current) => current.filter((task) => task.id !== taskId));
  }

  function changeTrack(direction) {
    setTrackIndex((current) => (current + direction + tracks.length) % tracks.length);
    setIsPlaying(true);
  }

  function resetFocus() {
    setFocusRunning(false);
    setFocusSeconds(25 * 60);
  }

  return (
    <main className={"app-frame " + (expanded ? "expanded" : "collapsed")}>
      {!nativeApp && <div className="preview-backdrop" aria-hidden="true" />}
      {!expanded ? (
        <button className="collapsed-notch" onClick={() => toggleExpanded(true)} aria-label="Expand NolthirNotch">
          <span className="brand-mark"><Sparkles size={15} strokeWidth={2.2} /></span>
          <span className="collapsed-divider" />
          <span className="collapsed-time">{formatTime(now)}</span>
          <span className="collapsed-date">{now.toLocaleDateString([], { weekday: "short", day: "numeric" })}</span>
          <span className="live-dot" />
          <ChevronDown className="collapsed-chevron" size={15} />
        </button>
      ) : (
        <section className="notch-panel" aria-label="NolthirNotch panel">
          <header className="panel-header" data-tauri-drag-region>
            <div className="brand-lockup" data-tauri-drag-region>
              <span className="brand-mark"><Sparkles size={16} strokeWidth={2.2} /></span>
              <div className="brand-copy">
                <strong>NolthirNotch</strong>
                <span>Desktop companion</span>
              </div>
              <span className="build-chip">{nativeApp ? "NATIVE SHELL" : "BROWSER PREVIEW"}</span>
            </div>
            <div className="header-actions">
              <span className="header-clock">{formatTime(now)}</span>
              <button className="icon-button" onClick={() => openTab("settings")} aria-label="Settings"><Settings2 size={16} /></button>
              <button className="icon-button close-button" onClick={() => toggleExpanded(false)} aria-label="Collapse Notch"><ChevronUp size={17} /></button>
            </div>
          </header>

          <nav className="tab-strip" aria-label="Notch pages">
            {tabs.map(({ id, label, icon: Icon }) => (
              <button key={id} className={"tab-button " + (activeTab === id ? "active" : "")} onClick={() => setActiveTab(id)}>
                <Icon size={15} strokeWidth={1.9} />
                <span>{label}</span>
              </button>
            ))}
          </nav>

          <div className="panel-content">
            {activeTab === "overview" && (
              <div className="overview-layout page-enter">
                <section className="welcome-card">
                  <div className="eyebrow"><span className="eyebrow-dot" /> YOUR DESKTOP, AT A GLANCE</div>
                  <p className="greeting">{greeting}</p>
                  <div className="large-time">{formatTime(now)}</div>
                  <p className="date-line">{formatDate(now)}</p>
                  <div className="welcome-footer">
                    <span><Clock3 size={13} /> Local device time</span>
                    <span className="status-pulse">Prototype build</span>
                  </div>
                </section>

                <div className="overview-side">
                  <button className="media-card" onClick={() => openTab("media")}>
                    <span className={"album-art " + currentTrack.color}><Music2 size={22} /></span>
                    <span className="media-copy">
                      <span className="card-kicker">MEDIA PREVIEW</span>
                      <strong>{currentTrack.title}</strong>
                      <small>{currentTrack.artist}</small>
                    </span>
                    <ArrowUpRight size={16} className="card-arrow" />
                  </button>

                  <button className="quick-card" onClick={() => openTab("tasks")}>
                    <span className="quick-icon"><ListTodo size={17} /></span>
                    <span className="quick-copy">
                      <strong>{tasks.length - completedTasks} tasks left</strong>
                      <small>{completedTasks} of {tasks.length} completed</small>
                    </span>
                    <span className="quick-progress"><span style={{ width: (tasks.length ? completedTasks / tasks.length * 100 : 0) + "%" }} /></span>
                  </button>

                  <div className="integration-card">
                    <div className="integration-heading">
                      <span className="integration-icon"><Radio size={15} /></span>
                      <strong>System connection</strong>
                      <span className="integration-state">IN PROGRESS</span>
                    </div>
                    <p>Native window is active. Windows sensors, notifications, and media sessions are not connected yet.</p>
                  </div>
                </div>

                <div className="overview-bottom">
                  <button onClick={() => openTab("focus")} className="action-tile">
                    <span className="action-icon violet"><Timer size={16} /></span>
                    <span><strong>Start a focus session</strong><small>25 minute timer</small></span>
                    <ArrowUpRight size={15} />
                  </button>
                  <button onClick={() => openTab("tasks")} className="action-tile">
                    <span className="action-icon blue"><Plus size={16} /></span>
                    <span><strong>Capture a task</strong><small>Keep the next step visible</small></span>
                    <ArrowUpRight size={15} />
                  </button>
                </div>
              </div>
            )}

            {activeTab === "media" && (
              <div className="media-page page-enter">
                <div className="section-heading">
                  <div><span className="eyebrow">LISTENING SPACE</span><h2>Now playing</h2></div>
                  <span className="demo-label">DEMO SOURCE</span>
                </div>
                <div className="player-card">
                  <div className={"player-art " + currentTrack.color}><Music2 size={38} /></div>
                  <div className="player-details">
                    <span className="card-kicker">LOCAL UI PREVIEW</span>
                    <h3>{currentTrack.title}</h3>
                    <p>{currentTrack.artist} <span>·</span> {currentTrack.album}</p>
                    <div className="fake-progress"><span /></div>
                    <div className="track-time"><span>01:18</span><span>03:42</span></div>
                    <div className="player-controls">
                      <button onClick={() => changeTrack(-1)} aria-label="Previous demo track"><SkipBack size={18} /></button>
                      <button className="play-button" onClick={() => setIsPlaying((value) => !value)} aria-label={isPlaying ? "Pause demo" : "Play demo"}>
                        {isPlaying ? <Pause size={19} fill="currentColor" /> : <Play size={19} fill="currentColor" />}
                      </button>
                      <button onClick={() => changeTrack(1)} aria-label="Next demo track"><SkipForward size={18} /></button>
                    </div>
                  </div>
                </div>
                <div className="notice-row"><Bell size={15} /> Playback buttons control preview state only. Windows media-session integration is not connected.</div>
              </div>
            )}

            {activeTab === "tasks" && (
              <div className="tasks-page page-enter">
                <div className="section-heading">
                  <div><span className="eyebrow">PERSONAL WORKFLOW</span><h2>Tasks</h2></div>
                  <span className="task-count">{completedTasks}/{tasks.length} done</span>
                </div>
                <form className="task-form" onSubmit={addTask}>
                  <Plus size={17} />
                  <input value={taskDraft} onChange={(event) => setTaskDraft(event.target.value)} placeholder="Add a task to your list..." aria-label="New task" maxLength={120} />
                  <button type="submit" disabled={!taskDraft.trim()}>Add task</button>
                </form>
                <div className="task-list">
                  {tasks.length === 0 ? (
                    <div className="empty-state"><CircleCheck size={23} /><strong>Nothing on the list</strong><span>Add a task when something needs your attention.</span></div>
                  ) : tasks.map((task) => (
                    <div className={"task-row " + (task.done ? "done" : "")} key={task.id}>
                      <button className="task-check" onClick={() => toggleTask(task.id)} aria-label={task.done ? "Mark as incomplete" : "Complete task"}>
                        {task.done ? <CircleCheck size={19} /> : <Circle size={19} />}
                      </button>
                      <span>{task.title}</span>
                      <button className="task-remove" onClick={() => removeTask(task.id)} aria-label="Remove task"><X size={15} /></button>
                    </div>
                  ))}
                </div>
                <p className="small-footnote">Tasks are saved locally in this app profile.</p>
              </div>
            )}

            {activeTab === "focus" && (
              <div className="focus-page page-enter">
                <div className="section-heading">
                  <div><span className="eyebrow">MAKE SOME ROOM</span><h2>Focus timer</h2></div>
                  <span className="demo-label">LOCAL TIMER</span>
                </div>
                <div className="focus-card">
                  <div className="focus-orbit"><div className="focus-core"><span>FOCUS</span><strong>{formatCountdown(focusSeconds)}</strong><small>{focusRunning ? "Session running" : "Ready when you are"}</small></div></div>
                  <div className="focus-actions">
                    <button className="primary-action" onClick={() => setFocusRunning((running) => !running)}>
                      {focusRunning ? <Pause size={16} /> : <Play size={16} />}
                      {focusRunning ? "Pause session" : "Start focusing"}
                    </button>
                    <button className="secondary-action" onClick={resetFocus}>Reset</button>
                  </div>
                </div>
                <p className="notice-row"><Zap size={15} /> The timer continues while the Notch is expanded. Background execution after app suspension will be hardened later.</p>
              </div>
            )}

            {activeTab === "settings" && (
              <div className="settings-page page-enter">
                <div className="section-heading">
                  <div><span className="eyebrow">MAKE IT YOURS</span><h2>Settings</h2></div>
                  <span className="demo-label">EARLY ACCESS</span>
                </div>
                <div className="settings-list">
                  <div className="setting-row">
                    <span className="setting-icon"><Sun size={17} /></span>
                    <span className="setting-copy"><strong>Appearance</strong><small>Choose the panel color scheme</small></span>
                    <button className="theme-switch" onClick={() => setTheme((value) => value === "dark" ? "light" : "dark")}>
                      {theme === "dark" ? <Moon size={14} /> : <Sun size={14} />}
                      {theme === "dark" ? "Dark" : "Light"}
                    </button>
                  </div>
                  <div className="setting-row">
                    <span className="setting-icon"><Command size={17} /></span>
                    <span className="setting-copy"><strong>Keyboard shortcut</strong><small>Expand or collapse the Notch</small></span>
                    <kbd>Alt + N</kbd>
                  </div>
                  <div className="setting-row">
                    <span className="setting-icon"><BatteryCharging size={17} /></span>
                    <span className="setting-copy"><strong>Windows integration</strong><small>Battery, audio, and device controls</small></span>
                    <span className="coming-soon">PLANNED</span>
                  </div>
                  <div className="setting-row">
                    <span className="setting-icon"><Headphones size={17} /></span>
                    <span className="setting-copy"><strong>Media sessions</strong><small>Control supported Windows players</small></span>
                    <span className="coming-soon">PLANNED</span>
                  </div>
                  <div className="setting-row">
                    <span className="setting-icon"><CalendarDays size={17} /></span>
                    <span className="setting-copy"><strong>Notifications & calendar</strong><small>Connect Windows and calendar sources</small></span>
                    <span className="coming-soon">PLANNED</span>
                  </div>
                </div>
                <div className="settings-footer">
                  <span>NolthirNotch <b>0.1.0</b></span>
                  <span>{nativeApp ? "Native desktop runtime" : "Browser development mode"}</span>
                </div>
              </div>
            )}
          </div>

          <footer className="panel-footer">
            <span><span className="footer-status-dot" /> {nativeApp ? "Native window active" : "Development preview"}</span>
            <span>ALT + N <i>to toggle</i></span>
          </footer>
        </section>
      )}
      {toast && <div className="toast-message"><Check size={14} /> {toast}</div>}
    </main>
  );
}

createRoot(document.getElementById("root")).render(<App />);
