# Development Setup

## Current target

The first native target is Windows 11. Windows 10 compatibility is not declared yet and will be validated separately.

## Prerequisites

Install the following on a Windows development machine:

- Node.js 20.19+ (or a supported newer LTS release) and npm.
- Rust stable with the MSVC toolchain.
- Microsoft C++ Build Tools with **Desktop development with C++** selected.
- Microsoft Edge WebView2 Runtime.

See the [official Tauri Windows prerequisites](https://v2.tauri.app/start/prerequisites/).

## Install dependencies

From the repository root:

```powershell
npm install
```

## Run in development mode

```powershell
npm run tauri:dev
```

The Vite development server uses 127.0.0.1:1420. Tauri starts the native Notch window and connects it to that local frontend.

To inspect the UI in a normal browser without launching Tauri:

```powershell
npm run dev
```

Browser mode is a visual development fallback. It does not provide native window behavior.

## Build

Build the frontend:

```powershell
npm run build
```

Build the Windows installer:

```powershell
npm run tauri:build
```

The current Tauri bundle target is NSIS. Installer builds should be performed and verified on Windows.

## Current native behavior

- A transparent, borderless, always-on-top Notch window.
- Initial placement centered horizontally near the top of the primary monitor.
- Native resize and reposition when the Notch expands or collapses.
- Alt+N toggles the Notch; Escape collapses it while expanded.

The Media page currently changes local demo state; it is not connected to Windows media sessions. Tasks and theme preference are stored in the webview local storage. Hardware status, notifications, Bluetooth, Wi-Fi, and audio are not connected yet.

## Troubleshooting

- If the Rust target is missing, run `rustup default stable-x86_64-pc-windows-msvc`.
- If the build cannot find the Windows linker, install the C++ Build Tools workload and restart the terminal.
- If the window does not render, verify that WebView2 Runtime is installed.
- If the dev server reports that port 1420 is occupied, stop the other process rather than changing the Tauri port without updating the Tauri configuration.
