 import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import "./App.css";

// Dynamic Import with Fallback
import logo from "./assets/logo.png";

interface SovereignAsset {
  id: number;
  title: string;
  content: string;
}

function App() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SovereignAsset[]>([]);
  const [isKernelOnline, setIsKernelOnline] = useState(true);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    handleSearch();
  }, []);

  const handleSearch = async () => {
    setLoading(true);
    try {
      const res: SovereignAsset[] = await invoke("search_vault", { query });
      setResults(res);
      setIsKernelOnline(true);
    } catch (error) {
      console.error("Vault Access Error:", error);
      setIsKernelOnline(false);
    } finally {
      setLoading(false);
    }
  };

  const executeDeployment = (asset: SovereignAsset) => {
    alert(`[!] DEPLOYING ASSET #${asset.id.toString().padStart(4, '0')}\n[+] ${asset.title}\n[*] Sovereign Protocol: 10/10 ACTIVE`);
  };

  return (
    <div className="container">
      <header className="glass-header">
        <div className="logo-section">
          <div className="logo-glow">
            <img src={logo} alt="ON" onError={(e) => (e.currentTarget.src = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=")} />
          </div>
          <div>
            <h2 className="brand-text">SOVEREIGN OS</h2>
            <p className="sub-brand">OWO-NEXUS INDUSTRIAL KERNEL</p>
          </div>
        </div>
        <div className={`status-badge ${isKernelOnline ? "online" : "offline"}`}>
          {isKernelOnline ? "KERNEL ACTIVE" : "KERNEL ERROR"}
        </div>
      </header>

      <main className="main-viewport">
        <div className="search-bar-module">
          <input
            className="forge-input"
            placeholder="Search the 10,000 Projects..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          />
          <button className="forge-btn" onClick={handleSearch} disabled={loading}>
            {loading ? "SEARCHING..." : "FORGE"}
          </button>
        </div>

        <div className="asset-display-grid">
          {results.length > 0 ? (
            results.map((asset) => (
              <div className="sovereign-card" key={asset.id}>
                <div className="card-header">
                  <span className="asset-tag">ID_{asset.id.toString().padStart(4, "0")}</span>
                </div>
                <h3>{asset.title}</h3>
                <div className="card-divider"></div>
                <p>{asset.content}</p>
                <button className="deploy-action" onClick={() => executeDeployment(asset)}>
                  DEPLOY ASSET
                </button>
              </div>
            ))
          ) : (
            <div className="empty-state">No assets located in this quadrant.</div>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;