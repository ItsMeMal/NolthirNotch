#![cfg_attr(mobile, tauri::mobile_entry_point)]

use tauri::{Emitter, Manager, PhysicalPosition, PhysicalSize, WebviewWindow};

fn cover_primary_monitor(window: &WebviewWindow) -> Result<(), String> {
    let monitor = window
        .primary_monitor()
        .map_err(|error| format!("Unable to read the primary monitor: {error}"))?;

    if let Some(monitor) = monitor {
        let size = monitor.size();
        let position = monitor.position();

        window
            .set_size(PhysicalSize::new(size.width, size.height))
            .map_err(|error| format!("Unable to size the desktop overlay: {error}"))?;

        window
            .set_position(PhysicalPosition::new(position.x, position.y))
            .map_err(|error| format!("Unable to position the desktop overlay: {error}"))?;
    }

    window
        .set_always_on_top(true)
        .map_err(|error| format!("Unable to keep the desktop overlay on top: {error}"))?;

    window
        .set_skip_taskbar(true)
        .map_err(|error| format!("Unable to hide the desktop overlay from the taskbar: {error}"))?;

    Ok(())
}

pub fn run() {
    tauri::Builder::default()
        .setup(|app| {
            app.handle().plugin(
                tauri_plugin_global_shortcut::Builder::new()
                    .with_shortcuts(["alt+n"])?
                    .with_handler(|app, _shortcut, event| {
                        if event.state == tauri_plugin_global_shortcut::ShortcutState::Pressed {
                            let _ = app.emit("notch-toggle", ());
                        }
                    })
                    .build(),
            )?;

            let window = app
                .get_webview_window("main")
                .ok_or_else(|| std::io::Error::other("Main NolthirNotch window was not created"))?;

            cover_primary_monitor(&window).map_err(std::io::Error::other)?;
            window.show()?;
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running NolthirNotch");
}
