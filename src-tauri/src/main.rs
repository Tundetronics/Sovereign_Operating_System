 #![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use rusqlite::{Connection, Result};
use serde::{Serialize, Deserialize};
use tauri::Manager;

#[derive(Serialize, Deserialize, Clone, Debug)]
pub struct SovereignAsset {
    id: i32,
    title: String,
    content: String,
}

// --- DATABASE INITIALIZATION ---
fn init_database() -> Result<()> {
    let conn = Connection::open("sovereign_vault.db")?;
    conn.execute(
        "CREATE TABLE IF NOT EXISTS vault (
            id INTEGER PRIMARY KEY,
            title TEXT NOT NULL,
            content TEXT NOT NULL
        )",
        [],
    )?;

    // Seed initial data if the table is empty
    let count: i32 = conn.query_row("SELECT COUNT(*) FROM vault", [], |r| r.get(0))?;
    if count == 0 {
        let initial_projects = vec![
            (1, "Volt-Nodal Power", "Project #0001: Scavenged energy nodes for industrial autonomy."),
            (49, "Reclamation Lab", "Project #0049: E-waste gold and silver extraction system."),
            (73, "HHO Cooking Torch", "Project #0073: Clean fire from water splitting."),
            (79, "Prosthetic Lab", "Project #0079: 3D-printed bionic mobility units."),
        ];
        for p in initial_projects {
            conn.execute("INSERT INTO vault (id, title, content) VALUES (?1, ?2, ?3)",
                &[&p.0.to_string(), &p.1.to_string(), &p.2.to_string()])?;
        }
    }
    Ok(())
}

// --- COMMANDS ---

#[tauri::command]
fn search_vault(query: String) -> Vec<SovereignAsset> {
    let conn = Connection::open("sovereign_vault.db").expect("Failed to open Vault");
    let mut stmt = conn.prepare("SELECT id, title, content FROM vault WHERE title LIKE ?1 OR content LIKE ?1")
        .expect("Failed to prepare query");

    let search_term = format!("%{}%", query);
    let asset_iter = stmt.query_map([search_term], |row| {
        Ok(SovereignAsset {
            id: row.get(0)?,
            title: row.get(1)?,
            content: row.get(2)?,
        })
    }).expect("Query execution failed");

    asset_iter.map(|a| a.unwrap()).collect()
}

fn main() {
    init_database().expect("Vault Initialization Failed");

    tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .invoke_handler(tauri::generate_handler![search_vault])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}