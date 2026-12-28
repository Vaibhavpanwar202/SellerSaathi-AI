
"use client";

import { useEffect, useState } from "react";

type Integration = {
  id: string;
  provider: string;
  name: string;
  isActive: boolean;
  configured: boolean;
};

const providers = [
  { id: "amazon", name: "Amazon Seller API", description: "Amazon seller account integration" },
  { id: "whatsapp", name: "WhatsApp Cloud API", description: "Customer messages and notifications" },
  { id: "exotel", name: "Exotel Voice", description: "AI calling provider" },
  { id: "twilio", name: "Twilio", description: "Voice and messaging services" },
  { id: "delhivery", name: "Delhivery", description: "Courier and shipment tracking" },
  { id: "shiprocket", name: "Shiprocket", description: "Shipping and order fulfilment" },
];

export default function IntegrationsPage() {
  const [items, setItems] = useState<Integration[]>([]);
  const [provider, setProvider] = useState("whatsapp");
  const [name, setName] = useState("WhatsApp Cloud API");
  const [credentials, setCredentials] = useState("{}");
  const [isActive, setIsActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState("");

  async function load() {
    const response = await fetch("/api/integrations");
    const result = await response.json();
    if (response.ok) setItems(result.integrations);
    else setNotice(result.error || "Unable to load integrations.");
  }

  useEffect(() => { void load(); }, []);

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setNotice("");

    try {
      const parsed = JSON.parse(credentials);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        throw new Error("Credentials must be a JSON object.");
      }

      const response = await fetch("/api/integrations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider, name, credentials: parsed, isActive }),
      });

      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Save failed.");

      setNotice(result.message);
      await load();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Unable to save.");
    } finally {
      setLoading(false);
    }
  }

  const field: React.CSSProperties = {
    width: "100%", padding: 11, border: "1px solid #d1d5db",
    borderRadius: 8, marginTop: 6,
  };

  return (
    <main style={{ maxWidth: 1100, margin: "0 auto", padding: 28, color: "#111827" }}>
      <h1 style={{ fontSize: 28 }}>Integrations</h1>
      <p style={{ color: "#6b7280" }}>Configure your seller, messaging, voice and courier providers.</p>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 14, margin: "24px 0" }}>
        {providers.map((p) => {
          const connected = items.find((i) => i.provider === p.id);
          return (
            <div key={p.id} style={{ padding: 18, border: "1px solid #e5e7eb", borderRadius: 12 }}>
              <h3>{p.name}</h3>
              <p style={{ color: "#6b7280", fontSize: 13 }}>{p.description}</p>
              <p style={{ fontSize: 13 }}>
                {connected?.configured ? "Credentials saved" : "Not configured"}
                {" · "}
                {connected?.isActive ? "Active" : "Inactive"}
              </p>
              <button onClick={() => {
                setProvider(p.id);
                setName(p.name);
              }} style={{ padding: "8px 12px", cursor: "pointer" }}>
                Configure
              </button>
            </div>
          );
        })}
      </div>

      <form onSubmit={save} style={{ padding: 20, border: "1px solid #e5e7eb", borderRadius: 12 }}>
        <h2>Configure provider</h2>

        <label>Provider
          <select value={provider} onChange={(e) => {
            setProvider(e.target.value);
            setName(providers.find((p) => p.id === e.target.value)?.name || e.target.value);
          }} style={field}>
            {providers.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </label>

        <label style={{ display: "block", marginTop: 12 }}>Display name
          <input value={name} onChange={(e) => setName(e.target.value)} required style={field} />
        </label>

        <label style={{ display: "block", marginTop: 12 }}>Credentials (JSON)
          <textarea rows={6} value={credentials} onChange={(e) => setCredentials(e.target.value)} style={field} placeholder='{"apiKey":"YOUR_KEY"}' />
        </label>

        <label style={{ display: "block", margin: "14px 0" }}>
          <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} /> Enable integration
        </label>

        <button disabled={loading} style={{ padding: "11px 18px", background: "#111827", color: "white", border: 0, borderRadius: 8 }}>
          {loading ? "Saving..." : "Save integration"}
        </button>
        {notice && <p role="status">{notice}</p>}
      </form>

      <p style={{ color: "#b45309", fontSize: 13, marginTop: 16 }}>
        Provider credentials are currently stored in the database. Before production use, implement encryption at rest, restrict access and configure provider webhooks. Saving credentials does not itself activate a live connection.
      </p>
    </main>
  );
}
