"use client";

import { useCallback, useEffect, useState } from "react";

type Call = {
  id: string;
  phone: string;
  status: string;
  language: string;
  provider?: string | null;
  duration?: number | null;
  recordingUrl?: string | null;
  transcript?: string | null;
  summary?: string | null;
  failureReason?: string | null;
  createdAt: string;
  customer?: { name: string; phone: string } | null;
  order?: { orderNumber: string } | null;
};

const panel: React.CSSProperties = {
  background: "#fff",
  border: "1px solid #e5e7eb",
  borderRadius: 12,
  padding: 18,
};

const field: React.CSSProperties = {
  padding: 11,
  border: "1px solid #d1d5db",
  borderRadius: 8,
  width: "100%",
  minWidth: 0,
};

const button: React.CSSProperties = {
  padding: "11px 16px",
  background: "#111827",
  color: "#fff",
  border: 0,
  borderRadius: 8,
  cursor: "pointer",
  fontWeight: 600,
};

export default function CallsPage() {
  const [calls, setCalls] = useState<Call[]>([]);
  const [phone, setPhone] = useState("");
  const [language, setLanguage] = useState("HINGLISH");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const loadCalls = useCallback(async () => {
    setLoading(true);

    try {
      const query = new URLSearchParams();

      if (search) query.set("search", search);
      if (status) query.set("status", status);

      const response = await fetch(`/api/calls?${query.toString()}`);
      const result = await response.json();

      if (!response.ok) throw new Error(result.error || "Unable to load calls");

      setCalls(result.calls);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Loading failed");
    } finally {
      setLoading(false);
    }
  }, [search, status]);

  useEffect(() => {
    void loadCalls();
  }, [loadCalls]);

  async function createCall(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage("");

    try {
      const response = await fetch("/api/calls", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, language }),
      });

      const result = await response.json();

      if (!response.ok) throw new Error(result.error || "Request failed");

      setPhone("");
      setMessage(result.message);
      await loadCalls();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Request failed");
    } finally {
      setSaving(false);
    }
  }

  const completed = calls.filter((call) => call.status === "COMPLETED").length;
  const failed = calls.filter((call) =>
    ["FAILED", "NO_ANSWER", "BUSY"].includes(call.status),
  ).length;

  return (
    <main
      style={{
        maxWidth: 1250,
        margin: "0 auto",
        padding: "28px 24px",
        color: "#111827",
      }}
    >
      <div style={{ marginBottom: 24 }}>
        <p style={{ color: "#6b7280", fontSize: 12, letterSpacing: 1 }}>
          CUSTOMER COMMUNICATION
        </p>
        <h1 style={{ fontSize: 28, margin: 0 }}>AI Calling</h1>
        <p style={{ color: "#6b7280" }}>
          Manage call requests, language preferences and call history.
        </p>
      </div>

      <section
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))",
          gap: 14,
          marginBottom: 20,
        }}
      >
        <div style={panel}>
          <p>Total calls</p>
          <h2>{calls.length}</h2>
        </div>
        <div style={panel}>
          <p>Completed</p>
          <h2>{completed}</h2>
        </div>
        <div style={panel}>
          <p>Failed / No answer</p>
          <h2>{failed}</h2>
        </div>
        <div style={panel}>
          <p>Queued</p>
          <h2>{calls.filter((call) => call.status === "QUEUED").length}</h2>
        </div>
      </section>

      <section style={{ ...panel, marginBottom: 20 }}>
        <h2 style={{ fontSize: 18, marginTop: 0 }}>Create call request</h2>

        <form
          onSubmit={createCall}
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))",
            gap: 12,
            alignItems: "end",
          }}
        >
          <label>
            <span>Customer phone</span>
            <input
              required
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="+91 9876543210"
              style={field}
            />
          </label>

          <label>
            <span>Call language</span>
            <select
              value={language}
              onChange={(event) => setLanguage(event.target.value)}
              style={field}
            >
              <option value="HINGLISH">Hinglish</option>
              <option value="HINDI">Hindi</option>
              <option value="ENGLISH">English</option>
            </select>
          </label>

          <button disabled={saving} style={button}>
            {saving ? "Creating..." : "Create call request"}
          </button>
        </form>

        <p style={{ color: "#6b7280", fontSize: 12 }}>
          This creates a queued database record. Real calls require a configured
          voice provider.
        </p>

        {message && <p role="status">{message}</p>}
      </section>

      <section style={panel}>
        <div
          style={{
            display: "flex",
            gap: 12,
            justifyContent: "space-between",
            flexWrap: "wrap",
            marginBottom: 18,
          }}
        >
          <h2 style={{ margin: 0, fontSize: 18 }}>Call history</h2>

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <input
              placeholder="Search phone/customer"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              style={{ ...field, width: 220 }}
            />

            <select
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              style={{ ...field, width: 170 }}
            >
              <option value="">All statuses</option>
              {[
                "QUEUED",
                "INITIATED",
                "RINGING",
                "ANSWERED",
                "COMPLETED",
                "FAILED",
                "NO_ANSWER",
                "BUSY",
              ].map((item) => (
                <option key={item} value={item}>
                  {item.replaceAll("_", " ")}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <p>Loading call history...</p>
        ) : calls.length === 0 ? (
          <p style={{ color: "#6b7280" }}>No call records found.</p>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table
              style={{
                width: "100%",
                minWidth: 750,
                borderCollapse: "collapse",
              }}
            >
              <thead>
                <tr style={{ textAlign: "left", background: "#f9fafb" }}>
                  {[
                    "Phone",
                    "Customer",
                    "Order",
                    "Language",
                    "Status",
                    "Duration",
                    "Date",
                    "Recording",
                  ].map((item) => (
                    <th key={item} style={cell}>{item}</th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {calls.map((call) => (
                  <tr key={call.id}>
                    <td style={cell}>{call.phone}</td>
                    <td style={cell}>{call.customer?.name || "—"}</td>
                    <td style={cell}>{call.order?.orderNumber || "—"}</td>
                    <td style={cell}>{call.language}</td>
                    <td style={cell}>
                      <span
                        style={{
                          background: call.status === "COMPLETED" ? "#dcfce7" : "#f3f4f6",
                          padding: "5px 8px",
                          borderRadius: 20,
                          fontSize: 12,
                        }}
                      >
                        {call.status.replaceAll("_", " ")}
                      </span>
                    </td>
                    <td style={cell}>
                      {call.duration != null ? `${call.duration}s` : "—"}
                    </td>
                    <td style={cell}>
                      {new Date(call.createdAt).toLocaleDateString("en-IN")}
                    </td>
                    <td style={cell}>
                      {call.recordingUrl ? (
                        <a
                          href={call.recordingUrl}
                          target="_blank"
                          rel="noreferrer"
                        >
                          Open
                        </a>
                      ) : (
                        "—"
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {calls.some((call) => call.transcript || call.summary || call.failureReason) && (
        <section style={{ ...panel, marginTop: 20 }}>
          <h2 style={{ fontSize: 18 }}>Call notes and transcripts</h2>
          {calls
            .filter((call) => call.transcript || call.summary || call.failureReason)
            .map((call) => (
              <article
                key={call.id}
                style={{ borderTop: "1px solid #e5e7eb", padding: "12px 0" }}
              >
                <strong>{call.phone}</strong>
                {call.summary && <p>Summary: {call.summary}</p>}
                {call.transcript && <p>Transcript: {call.transcript}</p>}
                {call.failureReason && (
                  <p style={{ color: "#dc2626" }}>
                    Failure: {call.failureReason}
                  </p>
                )}
              </article>
            ))}
        </section>
      )}
    </main>
  );
}

const cell: React.CSSProperties = {
  padding: 12,
  borderBottom: "1px solid #e5e7eb",
  fontSize: 13,
  whiteSpace: "nowrap",
};