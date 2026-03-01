import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import "./App.css";

interface SovereignAsset {
  id: number;
  title: string;
  content: string;
}

function App() {
  const [searchQuery, setSearchQuery] = useState("");
  const [terminalOutput, setTerminalOutput] = useState("=== SOVEREIGN OS KERNEL v1.0 ONLINE ===\n[*] Initializing Vault Connection...\n");
  const [searchResults, setSearchResults] = useState<SovereignAsset[]>([]);

  useEffect(() => {
    // 1. Immediate UI Handshake
    console.log("App Component Mounted");
    
    // 2. Signal Rust to close splash and show main
    const bootSequence = async () => {
      try {
        await invoke('close_splashscreen');
        setTerminalOutput(prev => prev + "[+] Visual Handshake Successful.\n[*] Ready for Project Inquiries...\n");
      } catch (err) {
        console.error("Boot Error:", err);
      }
    };

    bootSequence();
  }, []);

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    setTerminalOutput(`=== EXECUTING QUERY: '${searchQuery}' ===\n[*] Accessing Local SQLite Vault...\n`);
    
    try {
      // If your backend isn't ready, this might fail, so we wrap it tightly
      const results = await invoke<SovereignAsset[]>("search_vault", { query: searchQuery });
      setSearchResults(results || []);
      setTerminalOutput(prev => prev + `[+] Results Found: ${results?.length || 0}\n`);
    } catch (err) {
      setTerminalOutput(prev => prev + `[!] KERNEL ERROR: ${err}\n`);
    }
  };

  return (
    <div className="container" style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <header style={{ padding: "20px", borderBottom: "1px solid #333" }}>
        <h1 style={{ color: "#00ff00", margin: 0, fontSize: "1.5rem" }}>SOVEREIGN OS | OWO-NEXUS</h1>
      </header>

      <main style={{ flex: 1, padding: "20px" }}>
        <div className="terminal-window" style={{ background: "#000", color: "#00ff00", padding: "15px", borderRadius: "5px", border: "1px solid #222", marginBottom: "20px", fontFamily: "monospace", minHeight: "200px", whiteSpace: "pre-wrap" }}>
          {terminalOutput}
        </div>

        <div className="search-bar" style={{ display: "flex", gap: "10px", marginBottom: "20px" }}>
          <input 
            type="text" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            placeholder="Enter Project ID..."
            style={{ flex: 1, padding: "12px", background: "#111", border: "1px solid #333", color: "#fff" }}
          />
          <button onClick={handleSearch} style={{ padding: "12px 24px", background: "#00ff00", color: "#000", border: "none", cursor: "pointer", fontWeight: "bold" }}>EXECUTE</button>
        </div>

        <div className="results-grid">
          {searchResults && searchResults.map((asset) => (
            <div key={asset.id} className="asset-card" style={{ padding: "15px", border: "1px solid #333", borderRadius: "5px", marginTop: "10px" }}>
              <h3 style={{ color: "#00ff00" }}>{asset.title}</h3>
              <p style={{ color: "#ccc" }}>{asset.content}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

export default App;