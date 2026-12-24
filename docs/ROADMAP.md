# Implementation Roadmap

This roadmap separates the current visual prototype from the native product. A phase is complete only when its acceptance criteria are demonstrated in the running desktop application.

## Phase 0 — Product baseline and documentation

**Status: In progress**

- [x] Inspect the existing repository and UI preview.
- [x] Record the current feature inventory.
- [x] Document product scope and prototype limitations.
- [x] Define the proposed integration boundaries.
- [ ] Confirm the first-release feature cut.
- [ ] Decide the product's final visual name and branding; the preview currently says “LuminaOS”.

**Exit criteria:** product scope and implementation boundaries are agreed before native code is introduced.

## Phase 1 — Native desktop proof of concept

- Select a desktop framework and implementation language after testing.
- Create a minimal Windows desktop process and single-instance behavior.
- Create a transparent, borderless overlay window.
- Validate always-on-top behavior, click-through/input regions, focus handling, and taskbar interaction.
- Validate multi-monitor placement, DPI scaling, sleep/resume, and display changes.
- Build a small settings window and persist one sample preference.

**Exit criteria:** a packaged test build can display and reposition a stable overlay without disrupting normal desktop use.

## Phase 2 — Dynamic Notch foundation

- Implement collapsed and expanded Notch states.
- Implement page navigation and configurable visibility/order.
- Implement overview, clock, tasks, and timer with local data.
- Implement theme, accent, dimensions, style, and position settings.
- Add keyboard shortcuts and accessibility behavior.

**Exit criteria:** Notch interactions work in the native app, settings survive restart, and animations remain smooth at common display scales.

## Phase 3 — Essential Windows integrations

Prioritize integrations that make the Notch and Quick Settings genuinely useful:

- Media session metadata and playback controls.
- Native notification access and privacy handling.
- Battery and basic system metrics.
- Supported audio controls.
- Screenshot capture.
- Application launch and focus.

**Exit criteria:** each shipped control is connected to a real Windows capability, exposes unsupported/error states, and passes manual tests on supported Windows versions.

## Phase 4 — Dock, Launcher, and Widgets

- Implement Dock positioning, pinning, running-app indicators, magnification, and auto-hide.
- Implement application search and installed-app launch.
- Implement widget board, library, layout editing, and persistence.
- Add clock, notes, tasks, calendar, music, battery, and system-monitor widgets.
- Add multi-monitor display rules.

**Exit criteria:** Dock, Launcher, and widgets restore their configuration and behave correctly across display changes and app restarts.

## Phase 5 — Utility modules and advanced services

Implement selectively, based on user value and dependency readiness:

- Local Wi-Fi file transfer with pairing and authentication.
- Color Picker and Voice Recorder.
- Weather and currency services.
- Prayer-time configuration and calculation source.
- Finance Tracker with local storage.
- AI commands with a strict allowlist and confirmation rules.
- Standby mode and additional personalization.

**Exit criteria:** each module has a documented data source, permission model, offline/error state, and tests.

## Phase 6 — Release hardening

- Installer and clean uninstall.
- Startup registration and update strategy.
- Code signing and release versioning.
- Crash handling and diagnostic export.
- Performance and memory profiling.
- Accessibility and keyboard-only review.
- Windows 10 compatibility decision, if still in scope.
- Final regression across monitor layouts, DPI settings, and sleep/resume.

**Exit criteria:** repeatable installation, upgrade, launch, use, and uninstall on the declared supported Windows versions.

## First usable release recommendation

Keep the first usable release focused:
1. Native overlay foundation.
2. Dynamic Notch with overview, media, notifications, tasks, and timer.
3. Basic Dock and application launcher.
4. Real media and notification integration.
5. Theme, position, keyboard shortcuts, and persistent settings.

Defer AI, finance tracking, Wi-Fi transfer, and larger utility modules until the core desktop behavior is stable.
