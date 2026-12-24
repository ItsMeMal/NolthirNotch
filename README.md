# NolthirNotch

NolthirNotch is a Windows desktop companion centered on a configurable Dynamic Notch, floating Dock, desktop Widgets, Quick Settings, and an application launcher.

## UI implementation

The existing Fluent 2 desktop preview is the visual and interaction baseline. Its UI is now loaded by the native app instead of being replaced by a separate simplified React panel.

- [Open the original UI preview](./luminaos_for_windows_fluent_2_desktop_ui_preview.html).
- `index.html` is the runtime copy used by Vite and Tauri.
- The original preview file is preserved unchanged.
- The native Tauri window covers the primary monitor so the Notch, Dock, widgets, launcher, and quick panels can share one viewport.

The current preview still simulates desktop data and several operating-system actions. A visual control must not be treated as a real Windows integration until its native adapter is implemented.

## Current implementation

- Full-screen, borderless, always-on-top Tauri window on the primary monitor.
- Original preview UI used as the application entry point.
- Dynamic Notch pages and morphing states.
- Dock, application launcher, Quick Settings, widget board, and utility windows from the preview.
- Fluent 2 / Mica materials, light and dark themes, and existing preview animations.
- Native Alt+N shortcut bridged to the preview's Notch toggle.

**Not connected to Windows yet:** real media sessions, notifications, Wi-Fi/Bluetooth controls, audio mixer, hardware telemetry, process/window management, and actual power actions. Those preview controls remain simulated.

## Run on Windows

### Requirements

- Node.js 20.19 or newer.
- Rust stable with the MSVC toolchain.
- Microsoft C++ Build Tools (Desktop development with C++).
- Microsoft Edge WebView2 Runtime.

### Install and launch

```powershell
npm install
npm run tauri:dev
```

The native app opens as a full-screen desktop overlay. Use **Alt+F4** to close the development window.

Run the UI in a normal browser:

```powershell
npm run dev
```

Build a Windows installer:

```powershell
npm run tauri:build
```

See [Development Setup](./docs/DEVELOPMENT.md) for details.

## Documentation

- [Product specification](./docs/PRODUCT_SPEC.md)
- [Feature catalogue](./docs/FEATURES.md)
- [Architecture](./docs/ARCHITECTURE.md)
- [Development setup](./docs/DEVELOPMENT.md)
- [Roadmap](./docs/ROADMAP.md)
