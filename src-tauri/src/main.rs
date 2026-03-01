// Prevents a console window on Windows in release mode
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use tauri::Manager;
use serde::{Serialize, Deserialize};

// 1. Define the Project Asset Structure
#[derive(Serialize, Deserialize, Clone)]
pub struct SovereignAsset {
    id: u32,
    title: String,
    content: String,
}

// --- SOVEREIGN COMMANDS ---

#[tauri::command]
async fn close_splashscreen(window: tauri::Window) {
    if let Some(splashscreen) = window.get_webview_window("splashscreen") {
        let _ = splashscreen.close();
    }
    tokio::time::sleep(std::time::Duration::from_millis(500)).await;
    if let Some(main_window) = window.get_webview_window("main") {
        main_window.show().unwrap();
        main_window.set_focus().unwrap();
    }
}

// 2. THE MISSING LINK: The search_vault command
#[tauri::command]
fn search_vault(query: String) -> Vec<SovereignAsset> {
    // In a full build, this would query your SQLite file.
    // For now, we provide a "Hardcoded Forge" so you can verify the UI.
    let assets = vec![
        SovereignAsset { 
            id: 1, 
            title: "Volt-Nodal Power".to_string(), 
            content: "Project #0001: Scavenged energy nodes for industrial autonomy.".to_string() 
        },
        SovereignAsset { 
            id: 49, 
            title: "Reclamation Lab".to_string(), 
            content: "Project #0049: E-waste gold and silver extraction system.".to_string() 
        },
    ];

    assets.into_iter()
        .filter(|a| a.title.to_lowercase().contains(&query.to_lowercase()))
        .collect()
}

// --- MAIN FORGE ---

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .invoke_handler(tauri::generate_handler![
            close_splashscreen, 
            search_vault // 3. REGISTER THE COMMAND HERE
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}