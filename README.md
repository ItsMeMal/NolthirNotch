# NolthirNotch

NolthirNotch is a native Windows customization utility. It adds two independent, transparent desktop overlays: a Dynamic Notch and a floating taskbar styled from the supplied Fluent 2 preview.

## What runs

- **Dynamic Notch:** its own small native window. Collapsed and expanded sizes are changed by the Rust backend; Alt+N toggles it globally.
- **Floating Taskbar:** its own native window, positioned above the Windows taskbar. It lists real visible application windows, focuses them on click, and launches pinned executable paths.
- **Pinned applications:** saved in the app configuration directory. Right-click a running application to pin it; right-click a pinned one to remove it.
- **System data:** the clock, date, battery percentage, and charging state come from the device/Windows APIs.

## Explicitly not part of the runtime

The app does not draw a replacement desktop, wallpaper, desktop widgets, fake Start menu, launcher grid, sample windows, demo media, sample notifications, sample weather, or simulated system telemetry. The original preview HTML stays in the repository as a visual reference; it is not loaded as the application.

## Development

Requirements: Node.js 20.19+, Rust stable/MSVC, Microsoft C++ Build Tools, and WebView2 Runtime.

```powershell
npm install
npm run tauri:dev
```

Build the Windows installer:

```powershell
npm run tauri:build
```

## Controls

- **Alt+N:** expand/collapse the Dynamic Notch.
- **Taskbar left-click:** focus an existing application window or launch a pinned executable.
- **Taskbar right-click:** pin a running executable or unpin an existing one.
- **Taskbar Start button:** opens the real Windows Start menu.

The Windows taskbar is left intact. The custom floating taskbar is displayed as a separate overlay above it; this version does not hide or replace Explorer's taskbar.
