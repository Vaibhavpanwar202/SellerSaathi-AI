
"use client";

import { useEffect, useState } from "react";

type Profile = {
  businessName: string;
  phone: string;
  email: string;
  website: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  currency: string;
};

const empty: Profile = {
  businessName: "", phone: "", email: "", website: "",
  address: "", city: "", state: "", pincode: "", currency: "INR",
};

export default function SettingsPage() {
  const [profile, setProfile] = useState<Profile>(empty);
  const [language, setLanguage] = useState("en");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const response = await fetch("/api/settings");
        const result = await response.json();
        if (!response.ok) throw new Error(result.error);
        setProfile(result.profile);
        setLanguage(typeof result.preferences?.language === "string" ? result.preferences.language : "en");
      } catch (error) {
        setNotice(error instanceof Error ? error.message : "Unable to load settings.");
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, []);

  function change(key: keyof Profile, value: string) {
    setProfile((old) => ({ ...old, [key]: value }));
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setNotice("");

    try {
      const response = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...profile, language }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Save failed.");
      setNotice(result.message);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Unable to save settings.");
    } finally {
      setSaving(false);
    }
  }

  const field: React.CSSProperties = {
    width: "100%", padding: 11, border: "1px solid #d1d5db",
    borderRadius: 8, marginTop: 6,
  };

  if (loading) return <main style={{ padding: 30 }}>Loading settings...</main>;

  return (
    <main style={{ maxWidth: 850, margin: "0 auto", padding: 28, color: "#111827" }}>
      <h1 style={{ fontSize: 28 }}>Settings</h1>
      <p style={{ color: "#6b7280" }}>Manage your business profile and dashboard preferences.</p>

      <form onSubmit={save} style={{ padding: 22, border: "1px solid #e5e7eb", borderRadius: 12, display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 14 }}>
        {([
          ["businessName", "Business name"],
          ["phone", "Phone"],
          ["email", "Email"],
          ["website", "Website"],
          ["address", "Address"],
          ["city", "City"],
          ["state", "State"],
          ["pincode", "PIN code"],
        ] as [keyof Profile, string][]).map(([key, label]) => (
          <label key={key}>{label}
            <input value={profile[key]} onChange={(e) => change(key, e.target.value)} style={field} />
          </label>
        ))}

        <label>Currency
          <select value={profile.currency} onChange={(e) => change("currency", e.target.value)} style={field}>
            <option value="INR">INR – Indian Rupee</option>
            <option value="USD">USD – US Dollar</option>
          </select>
        </label>

        <label>Dashboard language
          <select value={language} onChange={(e) => setLanguage(e.target.value)} style={field}>
            <option value="en">English</option>
            <option value="hi">Hindi</option>
          </select>
        </label>

        <div style={{ gridColumn: "1 / -1" }}>
          <button disabled={saving} style={{ padding: "11px 18px", background: "#111827", color: "white", border: 0, borderRadius: 8 }}>
            {saving ? "Saving..." : "Save settings"}
          </button>
          {notice && <p role="status">{notice}</p>}
        </div>
      </form>
    </main>
  );
}
