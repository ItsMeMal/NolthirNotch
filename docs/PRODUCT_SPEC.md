# Product Specification

## 1. Product summary

**NolthirNotch** is a Windows desktop companion that adds an interactive Dynamic Notch, a floating Dock, desktop Widgets, Quick Settings, and utility surfaces on top of the existing Windows desktop.

The product should make frequently used information and actions available without forcing the user to open a full application window. It is an overlay and desktop companion—not a replacement operating system, shell, or control panel.

## 2. Product goals

1. Provide a compact, expandable Notch for glanceable information and quick actions.
2. Make application launching and switching feel immediate through the Dock and launcher.
3. Put useful widgets directly on the desktop in a configurable layout.
4. Expose common system controls through a focused Quick Settings panel.
5. Keep the visual language cohesive across overlays, widgets, utility windows, and settings.
6. Connect UI controls to real Windows capabilities through explicit native integration modules.
7. Keep the app responsive, low-overhead, and predictable while running in the background.

## 3. Target environment

- Primary target: Windows desktop.
- Windows 11 is the first visual and behavior reference.
- Windows 10 compatibility must be validated before it is declared supported.
- Multi-monitor use is part of the product scope.
- The UI prototype currently provides Indonesian and English labels. Both languages should remain supported in the application.
- DPI scaling, different screen sizes, taskbar placement, and display changes must be considered during native implementation.

The supported Windows versions and minimum hardware requirements are release decisions; they are not established by the HTML prototype.

## 4. Main experience surfaces

### Dynamic Notch

A compact top-of-screen surface that expands into a wider panel. It contains pages for overview, music, notifications, calendar, tasks, timer, hydration, prayer times, and AI commands. Users should be able to configure which pages appear and their order.

### Floating Dock

A persistent or auto-hiding application dock. It supports pinned apps, running-app indicators, hover magnification, app previews, configurable position, icon size, search, and a system-tray area.

### Desktop Widgets

A desktop board for glanceable information. Users can show or hide widgets, resize supported widgets, reorder them, and open a widget library.

### Quick Settings

A compact panel for common system actions and device controls. Every control that claims to change Windows behavior must be wired to a real Windows adapter before release.

### Application Launcher

A searchable launcher for installed applications, recent apps, recent files, and grouped shortcuts. It should launch existing applications rather than recreate full versions of those applications.

### Utility modules

Small, focused tools such as screenshot capture, color picking, voice recording, local file transfer, currency conversion, finance tracking, wallpaper selection, and AI commands. Each module must have a clearly defined data source and permission boundary.

### Settings

A dedicated configuration area for Notch pages and dimensions, shortcuts, widgets, Dock, theme, language, notification privacy, startup behavior, and multi-monitor layout.

## 5. Experience principles

- **Desktop-first:** overlays must feel attached to the desktop, not like a website floating above it.
- **Fast by default:** collapsed surfaces stay compact; expanded surfaces reveal detail on demand.
- **Consistent motion:** use restrained spring and fluid transitions; respect the Windows reduced-motion preference where possible.
- **Configurable:** position, size, visibility, themes, and shortcuts should be user-controlled.
- **Non-invasive:** do not steal focus unexpectedly or block ordinary desktop interaction.
- **Honest system state:** show unavailable, loading, or permission-denied states instead of fabricated live values.
- **Local-first:** preferences and private utility data should remain local unless a feature explicitly requires a network service.
- **Accessible:** support keyboard navigation, readable contrast, scalable text, and clear focus states.

## 6. Scope boundaries

NolthirNotch is not intended to replace the Windows taskbar, Start menu, File Explorer, browser, terminal, IDE, or notification center. It may provide shortcuts, previews, and complementary controls for those existing Windows features.

The HTML preview contains simulated application windows and sample data. These demonstrations must not be treated as commitments to build replacement versions of Windows applications.

## 7. Prototype limitations

The current preview is a single HTML document. Its controls mostly update in-memory JavaScript state and display demo values. It does not yet provide:

- Native Windows window management or reliable always-on-top behavior.
- Real media-session control or synchronized lyrics from a media provider.
- Real Windows notification access or notification actions.
- Live CPU, RAM, GPU, storage, battery, Wi-Fi, Bluetooth, or brightness readings and controls.
- Real system tray, startup registration, multi-monitor window placement, or power actions.
- Durable preferences, database storage, installer, update mechanism, or crash reporting.
- A connected AI provider, weather provider, prayer-time provider, or currency-rate service.

These capabilities require implementation and validation in the native application.
