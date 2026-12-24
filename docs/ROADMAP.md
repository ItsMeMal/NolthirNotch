# Implementation Roadmap

## Phase 1 — Native overlay runtime

- [x] Two independent native Tauri windows for Notch and floating taskbar.
- [x] No fullscreen desktop shell or launcher runtime.
- [x] Native Notch resize/position command and global Alt+N shortcut.
- [x] Real Windows visible-window enumeration and activation.
- [x] Launch and persist pinned executable paths.
- [x] Real system clock and Windows battery status.
- [ ] Verify both overlays on Windows 11 at multiple DPI scales.
- [ ] Verify Explorer/taskbar interaction, app switching, and shutdown behavior.

## Phase 2 — Windows integration

- [ ] Extract actual application icons from executable/shell resources.
- [ ] Group multiple windows by application and show native window previews.
- [ ] Windows Media Session controls and metadata.
- [ ] Native notification integration.
- [ ] Optional Explorer taskbar auto-hide/replacement with a reliable restore path.
- [ ] Multi-monitor placement and display-change handling.

## Phase 3 — Product hardening

- [ ] Settings for Notch position/size and taskbar layout.
- [ ] Persist visual preferences and pinned applications.
- [ ] Startup behavior and tray-based exit/recovery.
- [ ] Accessibility and reduced-motion settings.
- [ ] Installer, uninstall, update, and diagnostics.
