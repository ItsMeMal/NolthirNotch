# Development Setup

## Target

The current native target is Windows 11. Windows 10 compatibility has not been declared.

## Prerequisites

- Node.js 20.19+ and npm.
- Rust stable with the MSVC toolchain.
- Microsoft C++ Build Tools with **Desktop development with C++** selected.
- Microsoft Edge WebView2 Runtime.

See the [official Tauri Windows prerequisites](https://v2.tauri.app/start/prerequisites/).

## Install

From the repository root:

```powershell
npm install
```

## Run the app

```powershell
npm run tauri:dev
```

The Vite server runs at `127.0.0.1:1420`. Tauri opens a borderless, full-screen overlay on the primary monitor. The app uses the existing preview UI from `index.html`; the original preview file remains untouched.

Use **Alt+F4** to close the development window.

To run the same frontend in a normal browser:

```powershell
npm run dev
```

Browser mode includes the preview interactions but does not provide the native global shortcut or Windows integration.

## Build

Build the frontend:

```powershell
npm run build
```

Build the Windows installer:

```powershell
npm run tauri:build
```

The bundle target is NSIS. Installer builds must be verified on Windows.

## Current native behavior

- The Tauri window covers the primary monitor.
- The window is borderless, always-on-top, and hidden from the taskbar.
- Alt+N is registered by Tauri and forwarded to the preview's Dynamic Notch toggle.
- The original preview supplies the Notch, Dock, widgets, launcher, Quick Settings, and utility UI.

The preview's desktop data, media, device controls, and several utility actions remain simulations. They are not connected to Windows services yet.

## Troubleshooting

- If Cargo is missing, install Rust with rustup and reopen PowerShell.
- If the MSVC linker is missing, install the C++ Build Tools workload and restart the terminal.
- If the window does not render, verify WebView2 Runtime is installed.
- If port 1420 is occupied, stop the other process rather than changing the Tauri port alone.
