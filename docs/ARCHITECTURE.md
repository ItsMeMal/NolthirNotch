# Architecture

## 1. Current implementation

NolthirNotch uses a native Windows desktop shell with a web-based presentation layer:

- **Desktop runtime:** Tauri 2.13.1.
- **Frontend:** React 19.3, Vite 8.4, and Lucide icons.
- **Native layer:** Rust.
- **Local prototype persistence:** WebView local storage for task and theme preferences.

The first native window is transparent, borderless, always-on-top, and hidden until startup placement is complete. Rust positions it horizontally centered near the top of the primary monitor. A registered Tauri command resizes and repositions it between collapsed and expanded dimensions.

The implementation is a starting point, not the final multi-window architecture. The Dock, widget board, Quick Settings, and native integrations are not implemented yet.

## 2. Architecture goals

- Keep the desktop UI responsive and visually consistent.
- Separate product state and feature logic from Windows-specific operations.
- Make unavailable capabilities explicit and recoverable.
- Avoid unnecessary administrator privileges.
- Keep the app single-instance and prevent duplicate overlays.
- Handle display changes, DPI scaling, sleep/resume, and Windows session lifecycle.
- Allow UI components to be tested without depending on live Windows hardware.

## 3. Logical layers

### Presentation layer

Owns the visual surfaces and user interaction:
- Dynamic Notch.
- Dock and window previews.
- Desktop widget board and widget library.
- Quick Settings.
- Application Launcher.
- Settings and utility windows.

The current React implementation covers the Notch shell, Overview, Media demo, Tasks, Focus Timer, and Settings.

The presentation layer must not call Windows APIs directly. Native actions should go through application commands.

### Application layer

Coordinates use cases and application state:
- Open, expand, collapse, and reposition surfaces.
- Change Notch pages and widget layout.
- Launch or focus applications.
- Apply user settings.
- Execute approved desktop commands.
- Coordinate notifications, media state, and background refreshes.

The current Rust command surface contains set_notch_mode, which is responsible for native Notch window dimensions and placement.

### Domain layer

Defines stable concepts and behavior:
- Notch pages and visibility.
- Dock entries and running-app indicators.
- Widget definitions and layouts.
- Notification summaries and privacy rules.
- Media session state.
- User preferences and keyboard shortcuts.

Domain logic should remain testable with mocked adapters as the project grows.

### Windows integration layer

Future native adapters should provide narrow interfaces. Each adapter must report capability, current state, operation result, and errors.

| Adapter | Responsibility |
| --- | --- |
| Desktop Windowing | Transparent overlays, z-order, focus behavior, window activation, display bounds |
| Display Manager | Monitor enumeration, DPI, display changes, per-monitor placement |
| Process & App Launcher | Installed-app discovery, launch, process/window tracking |
| Media Session | Current session metadata and playback commands |
| Notifications | Receive and manage supported Windows notifications |
| Audio | Master and per-app volume, mute, and output selection where supported |
| Network & Bluetooth | Connection state and supported user-controlled actions |
| Display Controls | Brightness and Night Light capability where supported |
| Device Metrics | CPU, RAM, GPU, storage, and battery telemetry |
| Capture | Screenshot and pixel sampling |
| Startup & Lifecycle | Startup registration, single-instance behavior, session and power events |

A feature must check adapter capability before enabling its control. Windows API support can vary by device, driver, edition, and permission level.

## 4. Runtime model

The initial runtime is one small transparent Tauri window. It is resized between collapsed and expanded layouts through a Rust command. The first layout is positioned on the primary monitor.

The intended next stage is a background desktop application with independently managed surfaces. The application should:
- Start one primary process and prevent duplicate instances.
- Create and destroy overlay surfaces deliberately.
- Restore user preferences on startup.
- Respond to display, DPI, sleep/resume, and session changes.
- Keep periodic telemetry and refresh work bounded.
- Shut down timers, listeners, and native handles cleanly.

## 5. Persistence layer

The first implementation stores tasks and theme preference in local webview storage. This is temporary and appropriate only for small frontend preferences.

A later persistence layer should store:
- Theme, accent, wallpaper, and appearance.
- Notch and Dock configuration.
- Widget layout and visibility.
- Keyboard shortcuts.
- Tasks, notes, hydration entries, and finance records.
- Startup preferences.

Keep persistence behind a repository interface so UI and domain logic are not coupled to a specific database.

## 6. Safety, privacy, and permissions

- Run as a standard user by default.
- Request access only when a feature needs it.
- Explain microphone, screen capture, network transfer, and notification permissions.
- Require explicit confirmation for shutdown, restart, or other disruptive actions.
- Restrict AI-generated actions to an allowlist of supported commands.
- Never execute arbitrary shell text received from an AI response.
- Keep private notes and finance records local unless the user explicitly enables a sync feature.
- Do not collect or transmit usage data by default.

## 7. Performance and interaction requirements

- Keep collapsed Notch rendering inexpensive.
- Avoid high-frequency polling when event-driven APIs are available.
- Use bounded refresh intervals for hardware metrics.
- Avoid unnecessary layout recalculation during Dock magnification and Notch transitions.
- Respect reduced-motion settings.
- Ensure overlays do not permanently block clicks or keyboard focus.
- Handle high-DPI and mixed-DPI multi-monitor layouts.

## 8. Decisions still open

- Native Dock and secondary-window strategy.
- Windows media, notification, audio, and device-metrics API approach.
- Persistence technology and migration strategy.
- Installer signing, update, and crash-diagnostic strategy.
- Windows 10 compatibility baseline.

The current Tauri + React + Vite + Rust foundation is established. Future implementation should preserve this boundary unless a tested technical reason requires a change.
