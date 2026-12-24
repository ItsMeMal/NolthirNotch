# Architecture

## 1. Current state

The repository currently contains a single interactive HTML prototype and a minimal README. There is no native application runtime, backend, build system, test suite, or persistence layer in the repository yet.

The HTML preview is a visual and interaction reference. Its JavaScript state is in-memory and its system values are sample data. It must not be used as evidence that native integrations already exist.

## 2. Architecture goals

- Keep the desktop UI responsive and visually consistent.
- Separate product state and feature logic from Windows-specific operations.
- Make unavailable capabilities explicit and recoverable.
- Avoid unnecessary administrator privileges.
- Keep the app single-instance and prevent duplicate overlays.
- Handle display changes, DPI scaling, sleep/resume, and Windows session lifecycle.
- Allow UI components to be tested without depending on live Windows hardware.

## 3. Proposed logical layers

This is a technology-neutral architecture. A desktop framework and implementation language have **not** been selected yet.

### Presentation layer

Owns the visual surfaces and user interaction:
- Dynamic Notch.
- Dock and window previews.
- Desktop widget board and widget library.
- Quick Settings.
- Application Launcher.
- Settings and utility windows.

The presentation layer should not call Windows APIs directly.

### Application layer

Coordinates use cases and application state:
- Open, expand, collapse, and reposition surfaces.
- Change Notch pages and widget layout.
- Launch or focus applications.
- Apply user settings.
- Execute approved desktop commands.
- Coordinate notifications, media state, and background refreshes.

### Domain layer

Defines stable concepts and behavior:
- Notch pages and visibility.
- Dock entries and running-app indicators.
- Widget definitions and layouts.
- Notification summaries and privacy rules.
- Media session state.
- User preferences and keyboard shortcuts.
- Utility module data.

Domain logic should be testable with mocked adapters.

### Windows integration layer

Provides narrow interfaces around native capabilities. Each adapter must report capability, current state, operation result, and errors.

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

### Persistence layer

Stores user preferences and local utility data:
- Theme, accent, wallpaper, and appearance.
- Notch and Dock configuration.
- Widget layout and visibility.
- Keyboard shortcuts.
- Tasks, notes, hydration entries, and finance records.
- Startup preferences.

The storage technology is still an open decision. Keep persistence behind a repository interface so the UI and domain logic are not coupled to a specific database.

## 4. Runtime model

The intended runtime is a background desktop application with a small set of independently managed surfaces. The application should:
- Start one primary process and prevent duplicate instances.
- Create and destroy overlay surfaces deliberately.
- Restore user preferences on startup.
- Respond to display, DPI, sleep/resume, and session changes.
- Keep periodic telemetry and refresh work bounded.
- Shut down timers, listeners, and native handles cleanly.

## 5. Safety, privacy, and permissions

- Run as a standard user by default.
- Request access only when a feature needs it.
- Explain microphone, screen capture, network transfer, and notification permissions.
- Require explicit confirmation for shutdown, restart, or other disruptive actions.
- Restrict AI-generated actions to an allowlist of supported commands.
- Never execute arbitrary shell text received from an AI response.
- Keep private notes and finance records local unless the user explicitly enables a sync feature.
- Do not collect or transmit usage data by default.

## 6. Performance and interaction requirements

- Keep collapsed Notch and idle Dock rendering inexpensive.
- Avoid high-frequency polling when event-driven APIs are available.
- Use bounded refresh intervals for hardware metrics.
- Avoid unnecessary layout recalculation during Dock magnification and Notch transitions.
- Respect reduced-motion settings.
- Ensure overlays do not permanently block clicks or keyboard focus.
- Handle high-DPI and mixed-DPI multi-monitor layouts.

## 7. Decisions still open

The following choices must be made after a small technical spike:
- Desktop framework and implementation language.
- UI framework and component strategy.
- Windows version support baseline.
- Persistence technology and migration strategy.
- Media, notification, and device-metrics API approach.
- Installer, signing, update, and crash-diagnostic strategy.

Do not lock the project to a stack based only on the HTML prototype. Validate window transparency, z-order, input routing, multi-monitor behavior, media integration, and packaging before selecting the final stack.
