import { invoke } from "@tauri-apps/api/core";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { listen } from "@tauri-apps/api/event";

const currentWindow = getCurrentWindow();
const surface = currentWindow.label;
document.body.dataset.surface = surface === "taskbar" ? "taskbar" : "notch";
document.documentElement.classList.add("theme-dark");

const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[char]));

const clockText = () => new Intl.DateTimeFormat(undefined, { hour: "2-digit", minute: "2-digit" }).format(new Date());
const dateText = () => new Intl.DateTimeFormat(undefined, { weekday: "short", day: "numeric", month: "short" }).format(new Date());
const longDateText = () => new Intl.DateTimeFormat(undefined, { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date());

function monogram(name) {
  const clean = String(name || "App").replace(/\.exe$/i, "").replace(/[^a-z0-9 ]/gi, " ").trim();
  const words = clean.split(/\s+/).filter(Boolean);
  if (!words.length) return "APP";
  return (words.length > 1 ? words[0][0] + words[1][0] : words[0].slice(0, 2)).toUpperCase();
}

function batteryLabel(status) {
  if (!status || status.battery_percent == null) return "No battery";
  return String(status.battery_percent) + "%";
}

function batteryDetail(status) {
  if (!status || status.battery_percent == null) return "Power status unavailable";
  return status.charging ? "Charging" : "On battery";
}

/* -------------------- Dynamic Notch -------------------- */

let notchExpanded = false;
let notchStatus = { battery_percent: null, charging: false };
let notchWindows = [];

function setNotchVisual() {
  const root = document.getElementById("notch-root");
  const aura = document.getElementById("notch-aura");
  if (!root) return;

  const width = notchExpanded ? 740 : 264;
  const height = notchExpanded ? 390 : 36;
  root.classList.toggle("is-expanded", notchExpanded);
  root.classList.remove("is-hovered");
  root.style.width = width + "px";
  root.style.height = height + "px";
  root.style.top = "10px";
  root.style.left = "50%";
  root.style.right = "auto";
  root.style.transform = "translateX(-50%)";
  root.style.borderRadius = notchExpanded ? "30px" : "999px";
  root.style.borderTopLeftRadius = notchExpanded ? "30px" : "999px";
  root.style.borderTopRightRadius = notchExpanded ? "30px" : "999px";
  if (aura) aura.style.opacity = notchExpanded ? "0.92" : "0.64";

  if (!notchExpanded) {
    root.innerHTML =
      '<div class="w-full h-full px-3.5 flex items-center justify-between gap-2 text-[11px]">' +
        '<div class="flex items-center gap-2 min-w-0">' +
          '<span class="w-3.5 h-3.5 rounded-full shrink-0" style="background:linear-gradient(135deg,#60cdff,#0078d4);box-shadow:0 0 10px rgba(96,205,255,.55)"></span>' +
          '<span class="font-mono font-semibold tabular-nums text-white">' + clockText() + '</span>' +
          '<span class="text-white/50 hidden sm:inline truncate">' + escapeHtml(dateText()) + '</span>' +
        '</div>' +
        '<div class="flex items-center gap-2 shrink-0">' +
          '<span class="text-[10px] font-mono text-emerald-300">' + escapeHtml(batteryLabel(notchStatus)) + '</span>' +
          '<span class="text-white/55 text-[10px]">⌄</span>' +
        '</div>' +
      '</div>';
    root.onclick = () => { void toggleNotch(true); };
  } else {
    const runningCount = notchWindows.length;
    const batterySub = batteryDetail(notchStatus);
    const recentWindows = notchWindows.slice(0, 4);
    const rows = recentWindows.length
      ? recentWindows.map((item) =>
          '<button class="native-window-row w-full" data-focus-hwnd="' + escapeHtml(item.hwnd) + '" title="' + escapeHtml(item.title) + '">' +
            '<span class="native-app-monogram">' + escapeHtml(monogram(item.process_name || item.title)) + '</span>' +
            '<span class="min-w-0 flex-1"><span class="native-window-row-title block">' + escapeHtml(item.title) + '</span>' +
            '<span class="block text-[9px] text-white/40">' + escapeHtml(item.process_name || "Windows app") + '</span></span>' +
          '</button>'
        ).join("")
      : '<div class="native-empty">No visible application windows.</div>';

    root.innerHTML =
      '<div class="w-full h-full flex flex-col p-4 text-white cursor-default notch-body-enter">' +
        '<div class="flex items-center justify-between gap-3 pb-3 border-b border-white/10">' +
          '<div class="min-w-0"><div class="text-[10px] text-white/45 font-bold tracking-[.16em] uppercase">NolthirNotch</div>' +
            '<div class="text-sm font-semibold">System overview</div></div>' +
          '<div class="flex items-center gap-2 shrink-0">' +
            '<span class="text-[11px] font-mono text-white/65">' + clockText() + '</span>' +
            '<button id="notch-collapse" class="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center" title="Collapse Notch">⌃</button>' +
          '</div>' +
        '</div>' +
        '<div class="flex-1 min-h-0 overflow-y-auto fluent-scroll pt-3 pr-1">' +
          '<div class="native-notch-overview">' +
            '<section class="native-status-card"><div class="native-status-label">Local time</div>' +
              '<div class="native-status-value" id="notch-clock">' + clockText() + '</div>' +
              '<div class="native-status-sub">' + escapeHtml(longDateText()) + '</div></section>' +
            '<section class="native-status-card"><div class="native-status-label">Battery</div>' +
              '<div class="native-status-value">' + escapeHtml(batteryLabel(notchStatus)) + '</div>' +
              '<div class="native-status-sub">' + escapeHtml(batterySub) + '</div></section>' +
          '</div>' +
          '<section class="mt-3 p-3 rounded-2xl bg-white/[0.045] border border-white/10">' +
            '<div class="flex items-center justify-between mb-2"><span class="text-[10px] text-white/50 uppercase tracking-wider font-bold">Running Windows</span>' +
              '<span class="text-[10px] font-mono text-white/55">' + runningCount + '</span></div>' +
            rows +
          '</section>' +
        '</div>' +
      '</div>';
    root.onclick = null;
    const collapse = document.getElementById("notch-collapse");
    if (collapse) collapse.addEventListener("click", () => { void toggleNotch(false); });
    root.querySelectorAll("[data-focus-hwnd]").forEach((button) => {
      button.addEventListener("click", async () => {
        try { await invoke("focus_window", { hwnd: Number(button.dataset.focusHwnd) }); }
        catch (error) { console.error("Unable to focus window:", error); }
      });
    });
  }
}

async function toggleNotch(next) {
  notchExpanded = typeof next === "boolean" ? next : !notchExpanded;
  try {
    await invoke("set_notch_mode", { expanded: notchExpanded });
    setNotchVisual();
  } catch (error) {
    console.error("Unable to resize Notch:", error);
    notchExpanded = !notchExpanded;
  }
}

async function refreshNotchData() {
  try {
    const [status, taskbar] = await Promise.all([
      invoke("get_system_status"),
      invoke("get_taskbar_data")
    ]);
    notchStatus = status;
    notchWindows = taskbar.running_windows || [];
    if (notchExpanded) setNotchVisual();
  } catch (error) {
    console.error("Unable to refresh Windows data:", error);
  }
}

function initNotch() {
  setNotchVisual();
  void invoke("set_notch_mode", { expanded: false }).catch(console.error);
  void refreshNotchData();
  window.setInterval(() => {
    const clock = document.getElementById("notch-clock");
    if (clock) clock.textContent = clockText();
    if (!notchExpanded) {
      const root = document.getElementById("notch-root");
      if (root) {
        const time = root.querySelector(".font-mono.font-semibold");
        if (time) time.textContent = clockText();
      }
    }
  }, 1000);
  window.setInterval(refreshNotchData, 4000);
  listen("notch-toggle", () => { void toggleNotch(); }).catch(console.error);
}

/* -------------------- Preview-matched Floating Taskbar -------------------- */

let lastTaskbarState = "";
let taskbarData = { pinned_apps: [], running_windows: [], battery_percent: null, charging: false };

function collectTaskbarItems(data) {
  const pinned = data.pinned_apps || [];
  const running = data.running_windows || [];
  const runningByPath = new Map();
  const runningWithoutPath = [];

  for (const item of running) {
    const key = String(item.exe_path || "").toLowerCase();
    if (!key) {
      runningWithoutPath.push(item);
      continue;
    }
    const current = runningByPath.get(key);
    if (!current || item.is_focused) runningByPath.set(key, item);
  }

  const pinnedKeys = new Set(pinned.map((app) => String(app.path).toLowerCase()));
  const items = pinned.map((app) => {
    const active = runningByPath.get(String(app.path).toLowerCase());
    return {
      name: app.name,
      path: app.path,
      hwnd: active ? active.hwnd : null,
      running: Boolean(active),
      focused: Boolean(active && active.is_focused),
      pinned: true,
      title: active ? active.title : app.name
    };
  });

  for (const [key, item] of runningByPath.entries()) {
    if (pinnedKeys.has(key)) continue;
    items.push({
      name: item.process_name || item.title,
      path: item.exe_path || "",
      hwnd: item.hwnd,
      running: true,
      focused: Boolean(item.is_focused),
      pinned: false,
      title: item.title
    });
  }

  for (const item of runningWithoutPath) {
    items.push({
      name: item.process_name || item.title,
      path: "",
      hwnd: item.hwnd,
      running: true,
      focused: Boolean(item.is_focused),
      pinned: false,
      title: item.title
    });
  }
  return items;
}

function resetDockMagnify() {
  document.querySelectorAll("#dock-root .dock-app-slot .dock-item").forEach((item) => {
    item.style.transform = "";
    if (item.parentElement) item.parentElement.style.zIndex = "";
  });
}

function handleDockMagnify(event) {
  const root = document.getElementById("dock-root");
  if (!root) return;
  const rect = root.getBoundingClientRect();
  root.style.setProperty("--dock-mx", (event.clientX - rect.left) + "px");
  root.style.setProperty("--dock-my", (event.clientY - rect.top) + "px");

  document.querySelectorAll("#dock-root .dock-app-slot .dock-item").forEach((item) => {
    const itemRect = item.getBoundingClientRect();
    const distance = Math.abs(event.clientX - (itemRect.left + itemRect.width / 2));
    const wave = Math.max(0, 1 - distance / 112);
    const eased = wave * wave * (3 - 2 * wave);
    item.style.transform = "translateY(-" + (eased * 7).toFixed(1) + "px) scale(" + (1 + eased * .22).toFixed(3) + ")";
    if (item.parentElement) item.parentElement.style.zIndex = eased > .12 ? "30" : "10";
  });
}

function renderTaskbar(data) {
  const root = document.getElementById("dock-root");
  if (!root) return;
  const items = collectTaskbarItems(data);
  const appsHtml = items.map((item, index) => {
    const safeName = escapeHtml(item.name);
    const safeTitle = escapeHtml(item.title);
    const safePath = escapeHtml(item.path);
    const indicatorStyle = item.focused
      ? "width:16px;height:3px;bottom:-5px;left:50%;transform:translateX(-50%);"
      : "width:7px;height:3px;bottom:-5px;left:50%;transform:translateX(-50%);";
    return '<div class="dock-slot dock-app-slot" data-app-index="' + index + '">' +
      '<button class="dock-item rounded-[12px] flex items-center justify-center' + (item.focused ? " is-active" : "") + '" ' +
        'style="width:42px;height:42px;" aria-label="' + safeName + '" title="' + safeTitle + '" data-app-index="' + index + '">' +
        '<span class="native-app-monogram">' + escapeHtml(monogram(item.name)) + '</span>' +
      '</button>' +
      (item.running ? '<span class="dock-indicator ' + (item.focused ? "is-active" : "is-running") + '" style="' + indicatorStyle + '"></span>' : "") +
      '<div class="dock-tooltip px-2.5 py-1 rounded-xl mica-strong text-[10px] font-semibold shadow-xl">' +
        safeName + (item.pinned ? "" : '<span class="text-sec ml-1">Running</span>') +
      '</div>' +
    '</div>';
  }).join("");

  const pinHint = items.length
    ? "Right-click a running app to pin it."
    : "Open an app, then right-click it here to pin.";
  const battery = data.battery_percent == null ? "—" : String(data.battery_percent) + "%";
  const charging = data.charging ? " · Charging" : "";

  root.className = "fixed z-[500] dock-container dock-island rounded-[20px] flex flex-row flex-nowrap whitespace-nowrap bottom-3 left-1/2 -translate-x-1/2 items-center px-2 py-2 gap-1.5 max-w-[calc(100vw-16px)]";
  root.innerHTML =
    '<div class="dock-glass-bg" aria-hidden="true"></div>' +
    '<div class="dock-slot">' +
      '<button id="dock-add-hint" class="dock-item dock-start-btn rounded-[12px] flex items-center justify-center text-sec shrink-0" style="width:42px;height:42px;" title="' + escapeHtml(pinHint) + '" aria-label="Pin running applications">' +
        '<span class="text-xl leading-none">＋</span>' +
      '</button>' +
      '<div class="dock-tooltip px-2.5 py-1 rounded-xl mica-strong text-[10px] font-semibold shadow-xl">Pin running app</div>' +
    '</div>' +
    '<div class="relative z-10 w-px h-6 mx-1 dock-sep"></div>' +
    appsHtml +
    '<div class="relative z-10 w-px h-6 mx-1 dock-sep"></div>' +
    '<div class="relative z-10 flex items-center gap-1 shrink-0">' +
      '<div class="flex items-center p-0.5 rounded-[14px] dock-tray-capsule">' +
        '<div class="h-9 px-2 rounded-[11px] dock-tray-btn flex items-center gap-1.5 text-sec" title="' + escapeHtml(battery + charging) + '">' +
          '<span class="text-[11px]">▰</span><span class="text-[10px] font-mono">' + escapeHtml(battery) + '</span>' +
        '</div>' +
        '<div class="hidden sm:block w-px h-5 dock-sep mx-0.5"></div>' +
        '<div class="flex flex-col items-end justify-center h-9 px-2 rounded-[11px] dock-tray-btn leading-tight">' +
          '<span id="taskbar-clock" class="text-[11px] font-mono font-bold tabular-nums">' + clockText() + '</span>' +
          '<span id="taskbar-date" class="text-[9px] text-sec">' + escapeHtml(dateText()) + '</span>' +
        '</div>' +
      '</div>' +
    '</div>';

  root.onmousemove = handleDockMagnify;
  root.onmouseleave = resetDockMagnify;

  root.querySelectorAll("[data-app-index]").forEach((button) => {
    button.addEventListener("click", async () => {
      const item = items[Number(button.dataset.appIndex)];
      if (!item) return;
      try {
        if (item.hwnd != null) await invoke("focus_window", { hwnd: Number(item.hwnd) });
        else if (item.path) await invoke("launch_app", { path: item.path });
      } catch (error) {
        console.error("Taskbar app action failed:", error);
      }
    });
    button.addEventListener("contextmenu", async (event) => {
      event.preventDefault();
      const item = items[Number(button.dataset.appIndex)];
      if (!item || !item.path) return;
      try {
        if (item.pinned) await invoke("unpin_app", { path: item.path });
        else await invoke("pin_app", { path: item.path });
        await refreshTaskbar();
      } catch (error) {
        console.error("Taskbar pin action failed:", error);
      }
    });
  });

  const hint = document.getElementById("dock-add-hint");
  if (hint) {
    hint.addEventListener("click", () => {
      hint.title = pinHint;
      hint.classList.add("is-active");
      window.setTimeout(() => hint.classList.remove("is-active"), 500);
    });
  }
}

async function refreshTaskbar(force = false) {
  try {
    const data = await invoke("get_taskbar_data");
    taskbarData = data;
    const signature = JSON.stringify(data);
    if (force || signature !== lastTaskbarState) {
      renderTaskbar(data);
      lastTaskbarState = signature;
    }
  } catch (error) {
    console.error("Unable to read real Windows taskbar data:", error);
  }
}

function initTaskbar() {
  void refreshTaskbar(true);
  window.setInterval(() => {
    const clock = document.getElementById("taskbar-clock");
    const date = document.getElementById("taskbar-date");
    if (clock) clock.textContent = clockText();
    if (date) date.textContent = dateText();
  }, 1000);
  window.setInterval(refreshTaskbar, 2200);
}

if (surface === "taskbar") initTaskbar();
else initNotch();