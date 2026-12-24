#![cfg_attr(mobile, tauri::mobile_entry_point)]

use tauri::{Emitter, LogicalPosition, LogicalSize, Manager, WebviewWindow};

const COLLAPSED_WIDTH: f64 = 300.0;
const COLLAPSED_HEIGHT: f64 = 72.0;
const EXPANDED_WIDTH: f64 = 796.0;
const EXPANDED_HEIGHT: f64 = 480.0;
const TOP_GAP: f64 = 8.0;

fn place_notch(window: &WebviewWindow, expanded: bool) -> Result<(), String> {
    let (width, height) = if expanded {
        (EXPANDED_WIDTH, EXPANDED_HEIGHT)
    } else {
        (COLLAPSED_WIDTH, COLLAPSED_HEIGHT)
    };

    window
        .set_size(LogicalSize::new(width, height))
        .map_err(|error| format!("Unable to resize the Notch window: {error}"))?;

    let monitor = window
        .primary_monitor()
        .map_err(|error| format!("Unable to read the primary monitor: {error}"))?;

    if let Some(monitor) = monitor {
        let scale = monitor.scale_factor();
        let origin = monitor.position().to_logical::<f64>(scale);
        let bounds = monitor.size().to_logical::<f64>(scale);
        let x = origin.x + ((bounds.width - width) / 2.0).max(0.0);
        let y = origin.y + TOP_GAP;

        window
            .set_position(LogicalPosition::new(x, y))
            .map_err(|error| format!("Unable to position the Notch window: {error}"))?;
    } else {
        window
            .center()
            .map_err(|error| format!("Unable to center the Notch window: {error}"))?;
    }

    Ok(())
}

#[tauri::command]
fn set_notch_mode(window: WebviewWindow, expanded: bool) -> Result<(), String> {
    place_notch(&window, expanded)
}

pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![set_notch_mode])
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
                .ok_or_else(|| std::io::Error::other("Main Notch window was not created"))?;

            place_notch(&window, false).map_err(std::io::Error::other)?;
            window.show()?;
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running NolthirNotch");
}
