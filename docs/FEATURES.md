# Feature Catalogue

This document records the feature inventory visible in the current UI preview and the behavior expected from the product. “Preview” means a UI demonstration exists; it does not mean the feature is connected to Windows or a live service.

## Status vocabulary

- **Preview:** represented in the current HTML prototype.
- **Native work required:** needs a Windows API, native process, or desktop runtime integration.
- **Service decision required:** needs a provider, permissions, or a product decision.
- **Later:** useful extension, not required for the first usable release.

## 1. Dynamic Notch

| Page | Expected behavior | Status |
| --- | --- | --- |
| Overview | Local clock/date, battery summary, next prayer, current media, and quick links to key pages. | Preview; live system values need native/service sources |
| Music | Track details, album artwork, play/pause, previous/next, seek, shuffle/repeat, and lyrics view. | Preview; real media integration required |
| Notifications | Recent notification list, privacy mode, and clear action. | Preview; Windows notification integration required |
| Calendar | Agenda and upcoming event summary. | Preview; calendar data source decision required |
| Tasks | Add, complete, and remove task items. | Preview; persistent local storage required |
| Timer | Pomodoro, stopwatch, and countdown modes. | Preview; background timing and persistence required |
| Hydration | Intake progress, goal, and quick-add amounts. | Preview; persistent local storage required |
| Prayer times | Daily prayer schedule and next-prayer countdown. | Preview; location and calculation/source configuration required |
| AI | Command input and quick commands for desktop actions. | Preview; AI provider and safe command-routing design required |

The Notch must support collapsed and expanded states, keyboard access, configurable page visibility/order, and configurable width, height, style, and horizontal position.

## 2. Desktop Widgets

The preview defines the following widget types:

| Widget | Expected content |
| --- | --- |
| Clock & World Time | Analog/digital clock and selected world clocks |
| Weather | Current conditions, temperature, wind, and UV information |
| Calendar | Month view and upcoming agenda |
| Water Tracker | Intake progress and daily goal |
| Music Player | Current track and playback shortcuts |
| System Monitor | CPU, RAM, GPU, and storage metrics |
| Notes | Editable sticky note with word count |
| Tasks | Checklist and completion progress |
| Device Battery | Battery status for supported connected devices |
| Prayer Times | Daily schedule and next-prayer countdown |
| Photo Gallery | Rotating local images with transition effects |

Widget layout requirements:
- Show/hide individual widgets.
- Reorder widgets.
- Support defined size variants.
- Add widgets through a library.
- Reset to a default layout.
- Preserve layout and widget data after restart.

## 3. Dock and desktop navigation

- Pin and unpin application shortcuts.
- Show indicators for running applications.
- Launch or focus an application.
- Show a preview for supported application windows.
- Configure Dock position: bottom, left, or right.
- Configure icon size, hover magnification, and auto-hide.
- Provide a search entry point and system-tray area.
- Support keyboard navigation and multi-monitor placement.

Native work is required for installed-app discovery, process/window tracking, activation, previews, and reliable positioning.

## 4. Quick Settings

The current preview represents these controls:

- Wi-Fi and Bluetooth toggles and connection labels.
- Master volume, mute, audio output, and per-app volume mixer.
- Brightness slider.
- Power mode selection.
- Night Light, Quiet Mode, and UI sound toggles.
- Screenshot shortcut.
- Lock, sleep, restart, and shutdown actions.

All hardware and power controls must call supported Windows APIs or documented system interfaces. A UI toggle must never imply success when the system rejected the operation or the capability is unavailable. Destructive or session-ending actions must require a clear user action.

## 5. Application Launcher

- Search applications and available commands.
- Group entries by All, Productivity, Utilities, Media, and System.
- Show pinned and recently opened applications.
- Show recent files when permission and indexing behavior are defined.
- Launch existing installed applications.

The preview's application list includes File Explorer, Edge Browser, VS Code, Terminal, Teams Chat, Settings, Wi-Fi Transfer, Screenshot, Color Picker, Voice Recorder, Currency, Finance Tracker, Wallpaper Studio, and AI Commands. Several entries open simulated windows in the prototype.

## 6. Utility modules

| Module | Product behavior | Dependency or note |
| --- | --- | --- |
| File Explorer shortcut | Open or focus Windows File Explorer. | Launch existing Windows app; do not build a replacement file manager in the first scope. |
| Browser shortcut | Open the user's configured browser or a selected installed browser. | Installed-app discovery |
| VS Code shortcut | Open or focus the installed editor. | Installed-app discovery |
| Terminal shortcut | Open Windows Terminal or the configured terminal. | Process launch |
| Teams Chat demo | Prototype communication surface. | Real chat integration is not defined; treat as demo until specified. |
| Wi-Fi Transfer | Transfer selected files over the local network. | Pairing, authentication, transfer protocol, and consent required |
| Screenshot | Capture a selected display or region and provide preview/save actions. | Windows capture APIs and permissions |
| Color Picker | Sample a screen pixel and display HEX/RGB values. | Screen capture/accessibility boundary |
| Voice Recorder | Record, stop, preview, and save audio. | Microphone permission and file storage |
| Currency Converter | Convert between selected currencies. | Live exchange-rate provider required; prototype rates are static samples |
| Finance Tracker | Record income/expense entries and calculate totals. | Local persistence and privacy protections |
| Wallpaper Studio | Preview and apply available wallpapers. | Windows wallpaper API; file access |
| AI Commands | Interpret a small set of approved commands and invoke app actions. | Provider and command allowlist required |

## 7. Settings

The preview has ten settings sections:

1. Notch pages — reorder and show/hide pages.
2. Notch dimensions — collapsed/expanded size, floating/flush style, and left/center/right position.
3. Keyboard shortcuts — view and edit shortcut bindings.
4. Widgets — opacity, blur, edit mode, and widget library.
5. Dock / Taskbar — position, icon size, magnification, and auto-hide.
6. Theme & Appearance — dark/light appearance, wallpapers, and accent colors.
7. Language — Indonesian and English.
8. Notification Privacy — hide notification content and enable Quiet Mode.
9. Startup — launch on boot, restore windows, preload widgets, and optional background services.
10. Multi-Monitor — choose which displays show the Notch and Dock.

Settings must be validated, saved, and restored across app restarts. Unsupported settings should be disabled with an explanation rather than shown as functional.

## 8. Cross-cutting requirements

- Persistent settings and user data.
- Clear loading, empty, offline, unsupported, and permission-denied states.
- Keyboard navigation and configurable shortcuts.
- Multi-monitor and DPI awareness.
- Reduced-motion support.
- Safe command execution with explicit allowlists.
- No administrator privileges by default.
- Efficient background operation and predictable shutdown.
