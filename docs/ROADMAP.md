# Implementation Roadmap

This roadmap separates the existing visual prototype from the native product. A phase is complete only when its acceptance criteria are demonstrated in the running desktop application.

## Phase 0 — Product baseline and documentation

**Status: Complete**

- [x] Inspect the existing repository and UI preview.
- [x] Record the current feature inventory.
- [x] Document product scope and prototype limitations.
- [x] Define the integration boundaries.
- [x] Select the initial native stack after checking current Tauri and Vite guidance.

## Phase 1 — Native desktop proof of concept

**Status: Initial implementation committed; Windows build verification pending**

- [x] Create the Tauri 2 + React + Vite + Rust project foundation.
- [x] Create a transparent, borderless, always-on-top native Notch window.
- [x] Add a Rust command to resize and position the Notch.
- [x] Center the Notch horizontally near the top of the primary monitor.
- [x] Add a browser-only development fallback.
- [ ] Verify the native window on a Windows 11 machine.
- [ ] Validate focus behavior, click routing, and taskbar interaction.
- [ ] Validate multi-monitor placement, DPI scaling, sleep/resume, and display changes.
- [ ] Add a tray entry and safe app-exit behavior.

**Exit criteria:** a Windows build displays a stable Notch overlay, can expand/collapse without stealing focus unexpectedly, and remains usable across common display layouts.

## Phase 2 — Dynamic Notch foundation

**Status: Started**

- [x] Implement collapsed and expanded Notch states.
- [x] Implement page navigation for Overview, Media demo, Tasks, Focus Timer, and Settings.
- [x] Implement local task and theme persistence.
- [x] Add Alt+N and Escape keyboard shortcuts.
- [ ] Implement configurable page visibility/order.
- [ ] Implement theme, accent, dimensions, style, and position settings.
- [ ] Move local persistence behind a repository interface.
- [ ] Add automated frontend and Rust tests.

**Exit criteria:** Notch interactions work in the native app, settings survive restart, and animations remain smooth at common display scales.

## Phase 3 — Essential Windows integrations

- [ ] Media session metadata and playback controls.
- [ ] Native notification access and privacy handling.
- [ ] Battery and basic system metrics.
- [ ] Supported audio controls.
- [ ] Screenshot capture.
- [ ] Application launch and focus.

**Exit criteria:** each shipped control is connected to a real Windows capability, exposes unsupported/error states, and passes manual tests on supported Windows versions.

## Phase 4 — Dock, Launcher, and Widgets

- [ ] Implement Dock positioning, pinning, running-app indicators, magnification, and auto-hide.
- [ ] Implement application search and installed-app launch.
- [ ] Implement widget board, library, layout editing, and persistence.
- [ ] Add clock, notes, tasks, calendar, music, battery, and system-monitor widgets.
- [ ] Add multi-monitor display rules.

**Exit criteria:** Dock, Launcher, and widgets restore their configuration and behave correctly across display changes and app restarts.

## Phase 5 — Utility modules and advanced services

- [ ] Local Wi-Fi file transfer with pairing and authentication.
- [ ] Color Picker and Voice Recorder.
- [ ] Weather and currency services.
- [ ] Prayer-time configuration and calculation source.
- [ ] Finance Tracker with local storage.
- [ ] AI commands with a strict allowlist and confirmation rules.
- [ ] Standby mode and additional personalization.

**Exit criteria:** each module has a documented data source, permission model, offline/error state, and tests.

## Phase 6 — Release hardening

- [ ] Installer and clean uninstall.
- [ ] Startup registration and update strategy.
- [ ] Code signing and release versioning.
- [ ] Crash handling and diagnostic export.
- [ ] Performance and memory profiling.
- [ ] Accessibility and keyboard-only review.
- [ ] Windows 10 compatibility decision, if still in scope.
- [ ] Final regression across monitor layouts, DPI settings, and sleep/resume.

**Exit criteria:** repeatable installation, upgrade, launch, use, and uninstall on the declared supported Windows versions.

## First usable release recommendation

Keep the first usable release focused:
1. Native overlay foundation.
2. Dynamic Notch with overview, media, notifications, tasks, and timer.
3. Basic Dock and application launcher.
4. Real media and notification integration.
5. Theme, position, keyboard shortcuts, and persistent settings.

Defer AI, finance tracking, Wi-Fi transfer, and larger utility modules until the core desktop behavior is stable.
