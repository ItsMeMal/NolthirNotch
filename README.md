# NolthirNotch

NolthirNotch is a Windows desktop companion centered on a configurable Dynamic Notch, floating Dock, desktop Widgets, Quick Settings, and a lightweight application launcher.

The repository now contains the first native desktop foundation using **Tauri 2, React, Vite, and Rust**. The original HTML design prototype is preserved as a reference.

## UI reference

[Open the original LuminaOS / Fluent 2 desktop UI preview](./luminaos_for_windows_fluent_2_desktop_ui_preview.html).

The preview is a browser-side interaction model. It remains unchanged and is not the native application.

## Current implementation

- Transparent, borderless, always-on-top native Notch window.
- Collapsed and expanded Notch states.
- Native window resizing and top-center placement on the primary monitor.
- Overview, Media, Tasks, Focus Timer, and Settings pages.
- Local task and appearance persistence.
- Keyboard shortcut: Alt+N to toggle, Escape to collapse.
- Browser development fallback for UI work.

The Media page is demo-only. Windows media sessions, notification access, live hardware data, Dock, and Quick Settings are not connected yet.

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

Run only the frontend in a browser:

```powershell
npm run dev
```

Build a Windows installer:

```powershell
npm run tauri:build
```

See [Development Setup](./docs/DEVELOPMENT.md) for the complete instructions.

## Documentation

- [Product specification](./docs/PRODUCT_SPEC.md)
- [Feature catalogue](./docs/FEATURES.md)
- [Architecture](./docs/ARCHITECTURE.md)
- [Development setup](./docs/DEVELOPMENT.md)
- [Roadmap](./docs/ROADMAP.md)

## Project status

| Area | Status |
| --- | --- |
| HTML design reference | Available |
| Native Tauri shell | Implemented, needs Windows build verification |
| Dynamic Notch window | Initial implementation |
| Tasks and focus timer | Local UI implementation |
| Windows media integration | Not started |
| Windows notifications and device metrics | Not started |
| Dock, widgets, and Quick Settings | Not started |
| Installer verification | Not started |

## Development principle

Preserve the existing visual direction and build native behavior behind explicit integration boundaries. Do not treat simulated UI state as live Windows system state.
