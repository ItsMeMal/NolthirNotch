#![cfg_attr(mobile, tauri::mobile_entry_point)]

use serde::{Deserialize, Serialize};
use std::{
    fs,
    path::{Path, PathBuf},
    process::Command,
    sync::Mutex,
};
use tauri::{
    webview::WebviewWindowBuilder, AppHandle, Emitter, Manager, PhysicalPosition, PhysicalSize,
    State, WebviewUrl, WebviewWindow,
};

const NOTCH_COLLAPSED: (f64, f64) = (300.0, 56.0);
const NOTCH_EXPANDED: (f64, f64) = (780.0, 420.0);
const TASKBAR_SIZE: (f64, f64) = (1100.0, 100.0);
const TASKBAR_BOTTOM_GAP: f64 = 58.0;

#[derive(Debug, Clone, Serialize, Deserialize)]
struct PinnedApp {
    name: String,
    path: String,
}

#[derive(Debug, Clone, Serialize)]
struct RunningWindow {
    hwnd: u64,
    title: String,
    process_name: String,
    exe_path: String,
    is_focused: bool,
}

#[derive(Debug, Clone, Serialize)]
struct SystemStatus {
    battery_percent: Option<u8>,
    charging: bool,
}

#[derive(Debug, Clone, Serialize)]
struct TaskbarData {
    pinned_apps: Vec<PinnedApp>,
    running_windows: Vec<RunningWindow>,
    battery_percent: Option<u8>,
    charging: bool,
}

struct DesktopState {
    pinned_apps: Mutex<Vec<PinnedApp>>,
    pins_file: PathBuf,
}

impl DesktopState {
    fn save_pins(&self, apps: &[PinnedApp]) -> Result<(), String> {
        if let Some(parent) = self.pins_file.parent() {
            fs::create_dir_all(parent).map_err(|error| error.to_string())?;
        }
        let contents = serde_json::to_vec_pretty(apps).map_err(|error| error.to_string())?;
        fs::write(&self.pins_file, contents).map_err(|error| error.to_string())
    }
}

fn place_overlay(
    window: &WebviewWindow,
    logical_width: f64,
    logical_height: f64,
    bottom_gap: Option<f64>,
) -> Result<(), String> {
    let monitor = window
        .primary_monitor()
        .map_err(|error| error.to_string())?
        .ok_or_else(|| "Primary monitor is unavailable".to_string())?;
    let scale = window.scale_factor().map_err(|error| error.to_string())?;
    let size = monitor.size();
    let origin = monitor.position();

    let width = (logical_width * scale).round() as u32;
    let height = (logical_height * scale).round() as u32;
    let x = origin.x + ((size.width as i32 - width as i32) / 2);
    let y = match bottom_gap {
        Some(gap) => {
            origin.y + size.height as i32 - height as i32 - (gap * scale).round() as i32
        }
        None => origin.y,
    };

    window
        .set_size(PhysicalSize::new(width, height))
        .map_err(|error| error.to_string())?;
    window
        .set_position(PhysicalPosition::new(x, y))
        .map_err(|error| error.to_string())?;
    Ok(())
}

#[tauri::command]
fn set_notch_mode(app: AppHandle, expanded: bool) -> Result<(), String> {
    let notch = app
        .get_webview_window("notch")
        .ok_or_else(|| "Notch window is unavailable".to_string())?;
    let (width, height) = if expanded { NOTCH_EXPANDED } else { NOTCH_COLLAPSED };
    place_overlay(&notch, width, height, None)
}

#[tauri::command]
fn get_system_status() -> SystemStatus {
    let (battery_percent, charging) = native_battery_status();
    SystemStatus { battery_percent, charging }
}

#[tauri::command]
fn get_taskbar_data(state: State<'_, DesktopState>) -> Result<TaskbarData, String> {
    let pinned_apps = state
        .pinned_apps
        .lock()
        .map_err(|_| "Pinned-app state is unavailable".to_string())?
        .clone();
    let running_windows = native_running_windows();
    let (battery_percent, charging) = native_battery_status();

    Ok(TaskbarData {
        pinned_apps,
        running_windows,
        battery_percent,
        charging,
    })
}

#[tauri::command]
fn pin_app(path: String, state: State<'_, DesktopState>) -> Result<Vec<PinnedApp>, String> {
    let path = validate_executable_path(&path)?;
    let name = Path::new(&path)
        .file_stem()
        .and_then(|value| value.to_str())
        .unwrap_or("Application")
        .to_string();

    let mut apps = state
        .pinned_apps
        .lock()
        .map_err(|_| "Pinned-app state is unavailable".to_string())?;
    if !apps.iter().any(|app| app.path.eq_ignore_ascii_case(&path)) {
        apps.push(PinnedApp { name, path });
        apps.sort_by(|left, right| left.name.to_lowercase().cmp(&right.name.to_lowercase()));
        state.save_pins(&apps)?;
    }
    Ok(apps.clone())
}

#[tauri::command]
fn unpin_app(path: String, state: State<'_, DesktopState>) -> Result<Vec<PinnedApp>, String> {
    let mut apps = state
        .pinned_apps
        .lock()
        .map_err(|_| "Pinned-app state is unavailable".to_string())?;
    apps.retain(|app| !app.path.eq_ignore_ascii_case(path.trim()));
    state.save_pins(&apps)?;
    Ok(apps.clone())
}

#[tauri::command]
fn launch_app(path: String) -> Result<(), String> {
    let path = validate_executable_path(&path)?;
    Command::new(&path)
        .spawn()
        .map(|_| ())
        .map_err(|error| format!("Unable to launch {path}: {error}"))
}

fn validate_executable_path(path: &str) -> Result<String, String> {
    let cleaned = path.trim().trim_matches('"');
    if cleaned.is_empty() {
        return Err("Application path is empty".to_string());
    }
    let executable = PathBuf::from(cleaned);
    if !executable.is_file() {
        return Err(format!("Executable does not exist: {cleaned}"));
    }
    if !executable
        .extension()
        .and_then(|value| value.to_str())
        .is_some_and(|extension| extension.eq_ignore_ascii_case("exe"))
    {
        return Err("Only real Windows .exe applications can be pinned or launched".to_string());
    }
    executable
        .canonicalize()
        .map(|value| value.to_string_lossy().into_owned())
        .map_err(|error| error.to_string())
}

#[tauri::command]
fn focus_window(hwnd: u64) -> Result<(), String> {
    native_focus_window(hwnd)
}

#[tauri::command]
fn open_start_menu() -> Result<(), String> {
    native_open_start_menu()
}

#[cfg(windows)]
fn native_battery_status() -> (Option<u8>, bool) {
    use windows_sys::Win32::System::SystemInformation::{
        GetSystemPowerStatus, SYSTEM_POWER_STATUS,
    };

    let mut status: SYSTEM_POWER_STATUS = unsafe { std::mem::zeroed() };
    let success = unsafe { GetSystemPowerStatus(&mut status) };
    if success == 0 || status.BatteryLifePercent == u8::MAX || status.BatteryFlag == 128 {
        return (None, false);
    }
    (Some(status.BatteryLifePercent), status.BatteryFlag & 8 != 0)
}

#[cfg(not(windows))]
fn native_battery_status() -> (Option<u8>, bool) {
    (None, false)
}

#[cfg(windows)]
fn native_running_windows() -> Vec<RunningWindow> {
    use windows_sys::Win32::{
        Foundation::{CloseHandle, BOOL, HWND, LPARAM},
        System::Threading::{
            GetCurrentProcessId, OpenProcess, QueryFullProcessImageNameW,
            PROCESS_NAME_WIN32, PROCESS_QUERY_LIMITED_INFORMATION,
        },
        UI::WindowsAndMessaging::{
            EnumWindows, GetForegroundWindow, GetWindowTextLengthW, GetWindowTextW,
            GetWindowThreadProcessId, IsWindowVisible,
        },
    };

    unsafe fn process_path(pid: u32) -> String {
        let process = OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, 0, pid);
        if process.is_null() {
            return String::new();
        }

        let mut buffer = vec![0u16; 32_768];
        let mut length = buffer.len() as u32;
        let ok = QueryFullProcessImageNameW(
            process,
            PROCESS_NAME_WIN32,
            buffer.as_mut_ptr(),
            &mut length,
        );
        let _ = CloseHandle(process);

        if ok == 0 {
            String::new()
        } else {
            String::from_utf16_lossy(&buffer[..length as usize])
        }
    }

    unsafe extern "system" fn collect(hwnd: HWND, parameter: LPARAM) -> BOOL {
        let windows = &mut *(parameter as *mut Vec<RunningWindow>);
        if IsWindowVisible(hwnd) == 0 {
            return 1;
        }

        let title_length = GetWindowTextLengthW(hwnd);
        if title_length <= 0 {
            return 1;
        }

        let mut title_buffer = vec![0u16; (title_length + 1) as usize];
        let title_written = GetWindowTextW(hwnd, title_buffer.as_mut_ptr(), title_buffer.len() as i32);
        if title_written <= 0 {
            return 1;
        }
        let title = String::from_utf16_lossy(&title_buffer[..title_written as usize]);
        if title.trim().is_empty() {
            return 1;
        }

        let mut pid = 0u32;
        GetWindowThreadProcessId(hwnd, &mut pid);
        if pid == 0 || pid == GetCurrentProcessId() {
            return 1;
        }

        let exe_path = process_path(pid);
        let process_name = Path::new(&exe_path)
            .file_name()
            .and_then(|value| value.to_str())
            .unwrap_or("")
            .to_string();

        windows.push(RunningWindow {
            hwnd: hwnd as usize as u64,
            title,
            process_name,
            exe_path,
            is_focused: hwnd == GetForegroundWindow(),
        });
        1
    }

    let mut windows = Vec::<RunningWindow>::new();
    unsafe {
        EnumWindows(Some(collect), &mut windows as *mut Vec<RunningWindow> as LPARAM);
    }
    windows.sort_by(|left, right| {
        right
            .is_focused
            .cmp(&left.is_focused)
            .then_with(|| left.process_name.to_lowercase().cmp(&right.process_name.to_lowercase()))
    });
    windows
}

#[cfg(not(windows))]
fn native_running_windows() -> Vec<RunningWindow> {
    Vec::new()
}

#[cfg(windows)]
fn native_focus_window(hwnd: u64) -> Result<(), String> {
    use windows_sys::Win32::UI::WindowsAndMessaging::{
        SetForegroundWindow, ShowWindow, SW_RESTORE,
    };

    let handle = hwnd as usize as windows_sys::Win32::Foundation::HWND;
    if handle.is_null() {
        return Err("Invalid Windows window handle".to_string());
    }
    unsafe {
        ShowWindow(handle, SW_RESTORE);
        if SetForegroundWindow(handle) == 0 {
            return Err("Windows refused to bring that application to the foreground".to_string());
        }
    }
    Ok(())
}

#[cfg(not(windows))]
fn native_focus_window(_hwnd: u64) -> Result<(), String> {
    Err("Window focusing is currently supported on Windows only".to_string())
}

#[cfg(windows)]
fn native_open_start_menu() -> Result<(), String> {
    use windows_sys::Win32::UI::Input::KeyboardAndMouse::keybd_event;
    unsafe {
        keybd_event(0x5B, 0, 0, 0);
        keybd_event(0x5B, 0, 0x0002, 0);
    }
    Ok(())
}

#[cfg(not(windows))]
fn native_open_start_menu() -> Result<(), String> {
    Err("The Windows Start menu is only available on Windows".to_string())
}

pub fn run() {
    tauri::Builder::default()
        .plugin(
            tauri_plugin_global_shortcut::Builder::new()
                .with_shortcuts(["alt+n"])
                .expect("Alt+N shortcut configuration is valid")
                .with_handler(|app, _shortcut, event| {
                    if event.state == tauri_plugin_global_shortcut::ShortcutState::Pressed {
                        let _ = app.emit("notch-toggle", ());
                    }
                })
                .build(),
        )
        .invoke_handler(tauri::generate_handler![
            set_notch_mode,
            get_system_status,
            get_taskbar_data,
            pin_app,
            unpin_app,
            launch_app,
            focus_window,
            open_start_menu
        ])
        .setup(|app| {
            let config_dir = app.path().app_config_dir()?;
            fs::create_dir_all(&config_dir)?;
            let pins_file = config_dir.join("pinned-apps.json");
            let pinned_apps = fs::read(&pins_file)
                .ok()
                .and_then(|bytes| serde_json::from_slice::<Vec<PinnedApp>>(&bytes).ok())
                .unwrap_or_default();
            app.manage(DesktopState {
                pinned_apps: Mutex::new(pinned_apps),
                pins_file,
            });

            let notch = WebviewWindowBuilder::new(
                app,
                "notch",
                WebviewUrl::App("index.html".into()),
            )
            .title("NolthirNotch — Dynamic Notch")
            .inner_size(NOTCH_COLLAPSED.0, NOTCH_COLLAPSED.1)
            .position(0.0, 0.0)
            .decorations(false)
            .transparent(true)
            .always_on_top(true)
            .skip_taskbar(true)
            .shadow(false)
            .resizable(false)
            .focused(false)
            .focusable(false)
            .visible(false)
            .build()?;

            place_overlay(&notch, NOTCH_COLLAPSED.0, NOTCH_COLLAPSED.1, None)
                .map_err(std::io::Error::other)?;

            let taskbar = WebviewWindowBuilder::new(
                app,
                "taskbar",
                WebviewUrl::App("index.html".into()),
            )
            .title("NolthirNotch — Floating Taskbar")
            .inner_size(TASKBAR_SIZE.0, TASKBAR_SIZE.1)
            .position(0.0, 0.0)
            .decorations(false)
            .transparent(true)
            .always_on_top(true)
            .skip_taskbar(true)
            .shadow(false)
            .resizable(false)
            .focused(false)
            .focusable(false)
            .visible(false)
            .build()?;

            place_overlay(
                &taskbar,
                TASKBAR_SIZE.0,
                TASKBAR_SIZE.1,
                Some(TASKBAR_BOTTOM_GAP),
            )
            .map_err(std::io::Error::other)?;

            notch.show()?;
            taskbar.show()?;
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running NolthirNotch");
}