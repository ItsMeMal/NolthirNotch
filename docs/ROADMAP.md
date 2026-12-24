# Implementation Roadmap

A visual control is complete only when its behavior is verified in the running Windows app and, where relevant, connected to a real Windows capability.

## Phase 0 — Product baseline

**Status: Complete**

- [x] Audit the repository and existing preview.
- [x] Record product scope and UI reference.
- [x] Document the target architecture and integration boundaries.

## Phase 1 — Preview-matched native shell

**Status: Implemented in code; Windows verification pending**

- [x] Use the existing Fluent 2 preview as the app frontend.
- [x] Preserve the original preview file unchanged.
- [x] Host the UI in Tauri 2.
- [x] Size and position the native window to the primary monitor.
- [x] Register Alt+N natively and forward the event to the Notch.
- [ ] Verify native rendering and interactions on Windows 11.
- [ ] Validate click routing, taskbar behavior, and safe app exit.
- [ ] Validate multi-monitor placement, DPI scaling, sleep/resume, and display changes.

**Exit criteria:** the native app renders the same layout as the preview, with stable Notch, Dock, widget, launcher, and Quick Settings behavior.

## Phase 2 — Native overlay behavior

- [ ] Click-through outside interactive surfaces.
- [ ] Reliable keyboard and focus routing.
- [ ] Tray entry, startup option, and safe exit.
- [ ] Persist Notch, Dock, widget, and theme preferences.
- [ ] Multi-monitor and mixed-DPI support.

## Phase 3 — Essential Windows integrations

- [ ] Media session metadata and playback.
- [ ] Native notification access and privacy controls.
- [ ] Battery and system metrics.
- [ ] Supported audio controls.
- [ ] Application discovery, launch, focus, and running-app indicators.

**Exit criteria:** each shipped control reports real Windows state, unsupported capabilities, and operation errors correctly.

## Phase 4 — Dock, Launcher, and Widgets hardening

- [ ] Connect Dock entries to installed/running Windows applications.
- [ ] Implement persistent pinning, positioning, and auto-hide.
- [ ] Implement application search against installed apps.
- [ ] Persist widget layout and visibility.
- [ ] Add real system data sources for clock, battery, and system-monitor widgets.
- [ ] Add multi-monitor display rules.

## Phase 5 — Utility integrations

- [ ] Local Wi-Fi file transfer with pairing and authentication.
- [ ] Color Picker and Voice Recorder native permission handling.
- [ ] Weather and currency data providers.
- [ ] Prayer-time configuration and calculation source.
- [ ] Local persistence for finance and personal data.
- [ ] AI commands restricted to a strict allowlist and confirmation rules.
- [ ] Real Windows power actions only with explicit confirmation.

## Phase 6 — Release hardening

- [ ] Installer and clean uninstall.
- [ ] Startup registration and update strategy.
- [ ] Code signing and release versioning.
- [ ] Crash handling and diagnostic export.
- [ ] Performance and memory profiling.
- [ ] Accessibility and keyboard-only review.
- [ ] Windows 10 compatibility decision, if needed.
- [ ] Regression across monitor layouts, DPI settings, and sleep/resume.
