# Architecture

## 1. Current implementation

NolthirNotch uses a full-screen native desktop shell with the existing Fluent 2 preview as its frontend.

- **Desktop runtime:** Tauri 2.
- **Frontend host:** Vite.
- **UI runtime:** the existing HTML/CSS/JavaScript preview, loaded from `index.html`.
- **Native layer:** Rust.
- **Native shortcut:** Tauri global shortcut plugin, bridged to the frontend with an event.

The original `luminaos_for_windows_fluent_2_desktop_ui_preview.html` remains unchanged as the design reference. `index.html` is its runtime copy with the app title and native Alt+N event bridge.

The Tauri window is borderless, always-on-top, omitted from the taskbar, and sized to the primary monitor. The frontend owns the Notch, Dock, widget board, Quick Settings, launcher, and simulated desktop windows inside that viewport.

The previous React Notch panel in `src/main.jsx` and `src/styles.css` is not the current runtime entry point.

## 2. Architecture goals

- Preserve the established preview layout and interaction model.
- Separate UI state from Windows-specific operations.
- Replace simulated values with native adapters incrementally.
- Keep unsupported capabilities explicit and recoverable.
- Avoid unnecessary administrator privileges.
- Handle display changes, DPI scaling, sleep/resume, and Windows session lifecycle.
- Ensure the overlay does not permanently block desktop interaction.

## 3. Logical layers

### Presentation layer

Currently implemented by the preview frontend:
- Dynamic Notch and its pages.
- Dock and application previews.
- Desktop widget board and widget library.
- Quick Settings.
- Application Launcher.
- Settings, utilities, Stage Manager, and Standby surfaces.

The preview is interactive, but UI simulation is not equivalent to a Windows API integration.

### Application layer

Coordinates use cases and application state:
- Open, expand, and collapse Notch surfaces.
- Navigate pages and configure widgets.
- Launch or focus applications.
- Apply user settings.
- Coordinate notifications, media state, and background refreshes.

Current native app behavior is deliberately small: Rust places the overlay on the primary monitor, keeps it on top, registers Alt+N, and emits the shortcut event to the frontend.

### Windows integration layer

Native adapters are future work. Each adapter must expose capability, current state, operation result, and errors.

| Adapter | Responsibility |
| --- | --- |
| Desktop Windowing | Overlay hit testing, z-order, focus, window activation, display bounds |
| Display Manager | Monitor enumeration, DPI, display changes, per-monitor placement |
| Process & App Launcher | Installed-app discovery, launch, process/window tracking |
| Media Session | Current session metadata and playback commands |
| Notifications | Receive and manage supported Windows notifications |
| Audio | Master and per-app volume, mute, and output selection |
| Network & Bluetooth | Connection state and supported user-controlled actions |
| Device Metrics | CPU, RAM, GPU, storage, and battery telemetry |
| Capture | Screenshot and pixel sampling |
| Startup & Lifecycle | Startup registration, single-instance behavior, session and power events |

A feature must check adapter capability before enabling its control. Windows API support can vary by device, driver, edition, and permissions.

## 4. Runtime model

The current runtime is one full-screen Tauri webview covering the primary monitor. The frontend draws the preview's desktop composition, including the Notch, Dock, widgets, and panels. Alt+N is registered natively and forwarded as a frontend event.

The next native stage must harden:
- Click-through behavior outside interactive surfaces.
- Focus and keyboard routing.
- Display changes and mixed-DPI placement.
- Taskbar interaction and overlay z-order.
- Startup, single-instance behavior, and safe exit.
- Sleep/resume and Windows session lifecycle.

## 5. Persistence

The preview currently stores much of its simulated state in browser storage. This is suitable for prototyping only.

A later persistence layer should store theme, accent, wallpaper, Notch and Dock configuration, widget layout, shortcuts, tasks, notes, and user preferences behind a repository interface.

## 6. Safety and permissions

- Run as a standard user by default.
- Request permissions only when a feature needs them.
- Explain microphone, screen capture, network transfer, and notification permissions.
- Require confirmation for disruptive power actions.
- Restrict AI-generated actions to an explicit allowlist.
- Never execute arbitrary shell text from an AI response.
- Keep private local data on-device unless the user explicitly enables sync.

## 7. Performance requirements

- Keep collapsed Notch rendering inexpensive.
- Prefer event-driven Windows APIs over high-frequency polling.
- Avoid unnecessary layout recalculation during Dock magnification and Notch transitions.
- Respect reduced-motion settings.
- Ensure overlays do not permanently block clicks or keyboard focus.
- Handle high-DPI and mixed-DPI monitor layouts.

## 8. Open decisions

- Click-through strategy and independently managed overlay surfaces.
- Native Dock and multi-monitor strategy.
- Windows media, notification, audio, and device-metrics APIs.
- Persistence technology and migration strategy.
- Installer signing, update, and crash-diagnostic strategy.
- Windows 10 compatibility baseline.
