# Architecture

## Runtime

NolthirNotch uses Tauri 2 with two independently positioned native WebView windows. There is no full-screen window and no desktop simulator.

| Native window | Responsibility | Native bounds |
| --- | --- | --- |
| `notch` | Dynamic Notch from the preview design | 300×56 collapsed; 780×420 expanded |
| `taskbar` | Floating taskbar/dock from the preview design | 1100×100, above the Windows taskbar |

Both windows are transparent, undecorated, always on top, excluded from the Windows taskbar, and non-focusable. Their dimensions and screen positions are managed by Rust, not by a CSS simulation of a desktop.

## Windows integration

Rust exposes these commands to the two surfaces:

- `get_system_status`: reads actual battery and charging state using `GetSystemPowerStatus`.
- `get_taskbar_data`: enumerates visible top-level Windows application windows using `EnumWindows`, obtains titles and executable paths, and reads saved pinned applications.
- `focus_window`: restores and focuses the selected native HWND.
- `open_start_menu`: invokes the real Windows Start key.
- `launch_app`: starts a validated executable path.
- `pin_app` / `unpin_app`: persist real executable paths to `pinned-apps.json` in the app configuration directory.
- `set_notch_mode`: resizes and recenters the Notch native window.

The taskbar's running indicators and app labels come from actual Windows windows and process paths. It does not use a hard-coded application catalogue.

## UI source

The visual styling is taken from the original Fluent 2 preview, specifically the Notch shell/aura and Dock glass, magnification, tooltip, indicator, and tray styling. The preview itself is preserved but is not loaded at runtime. The runtime contains only the Notch and taskbar surfaces.

## Scope boundaries

The custom bar is currently a floating overlay above the original Windows taskbar. It does not hide Explorer's taskbar. Media controls, notification center integration, app icon extraction, multi-monitor placement, and taskbar replacement are not implemented yet; no sample data is displayed for those capabilities.
