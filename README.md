# NolthirNotch

NolthirNotch is a planned Windows desktop companion centered on a configurable Dynamic Notch, floating Dock, desktop Widgets, Quick Settings, and a lightweight application launcher.

The current repository is at the **interactive UI prototype stage**. The existing preview is the UX reference for the first implementation; it is not a native Windows application yet.

## UI preview

Open the [LuminaOS / Fluent 2 desktop UI preview](./luminaos_for_windows_fluent_2_desktop_ui_preview.html) in a modern browser.

The preview currently uses browser-side JavaScript state and simulated system data. It demonstrates interaction and visual behavior, but it does not yet control Windows, read live hardware metrics, receive native notifications, or persist settings like a packaged desktop app. The preview also loads fonts and Tailwind CSS from external CDNs, so those resources need an internet connection.

> The HTML preview still uses the temporary title “LuminaOS”. The repository and product name used by these project documents is “NolthirNotch”.

## Product scope

- Dynamic Notch with overview, media, notifications, agenda, tasks, timers, hydration, prayer times, and AI command surfaces.
- Floating Dock, app launcher, window previews, and workspace-oriented controls.
- Desktop widget board with editable layout.
- Quick Settings for common system controls.
- Utility modules and a configurable settings experience.
- Native Windows integration as a required implementation layer, not something the HTML preview already provides.

## Documentation

- [Product specification](./docs/PRODUCT_SPEC.md) — product goals, experience surfaces, and scope boundaries.
- [Feature catalogue](./docs/FEATURES.md) — the preview feature inventory and expected behavior.
- [Architecture](./docs/ARCHITECTURE.md) — proposed application boundaries and Windows integration contracts.
- [Roadmap](./docs/ROADMAP.md) — implementation stages and acceptance criteria.

## Current status

| Area | Status |
| --- | --- |
| Interactive visual prototype | Available |
| Product and feature documentation | In progress |
| Native desktop shell | Not started |
| Windows API integration | Not started |
| Persistent settings and data | Not started |
| Packaging and installer | Not started |

## Development principle

Treat the existing HTML preview as the current UX reference. Preserve its recognizable interaction model and refine it deliberately. Do not replace it with a generic dashboard or claim a simulated control is a working Windows integration.
