
"use client";

import { useCallback, useEffect, useState } from "react";

type Message = {
  id: string;
  phone: string;
  content: string;
  status: string;
  templateName?: string | null;
  provider?: string | null;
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

const cell: React.CSSProperties = {
  padding: 12,
  borderBottom: "1px solid #e5e7eb",
  fontSize: 13,
  textAlign: "left",
};

export default function WhatsAppPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [phone, setPhone] = useState("");
  const [content, setContent] = useState("");
  const [templateName, setTemplateName] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");

  const loadMessages = useCallback(async () => {
    setLoading(true);

    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (status) params.set("status", status);

      const response = await fetch(`/api/whatsapp?${params.toString()}`);
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to load messages.");
      }

      setMessages(result.messages);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Loading failed.");
    } finally {
      setLoading(false);
    }
  }, [search, status]);

  useEffect(() => {
    void loadMessages();
  }, [loadMessages]);

  async function createMessage(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setNotice("");

    try {
      const response = await fetch("/api/whatsapp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone,
          content,
          templateName: templateName.trim() || undefined,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to create message.");
      }

      setPhone("");
      setContent("");
      setTemplateName("");
      setNotice(result.message);
      await loadMessages();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Request failed.");
    } finally {
      setSaving(false);
    }
  }

  const count = (value: string) =>
    messages.filter((message) => message.status === value).length;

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
        <h1 style={{ fontSize: 28, margin: 0 }}>WhatsApp Automation</h1>
        <p style={{ color: "#6b7280" }}>
          Create message requests and monitor delivery status.
        </p>
      </div>

      <section
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))",
          gap: 14,
          marginBottom: 20,
        }}
      >
        {[
          ["Total messages", messages.length],
          ["Queued", count("QUEUED")],
          ["Sent", count("SENT")],
          ["Delivered", count("DELIVERED")],
          ["Read", count("READ")],
          ["Failed", count("FAILED")],
        ].map(([label, value]) => (
          <div key={label} style={panel}>
            <p style={{ color: "#6b7280", margin: 0 }}>{label}</p>
            <h2 style={{ marginBottom: 0 }}>{value}</h2>
          </div>
        ))}
      </section>

      <section style={{ ...panel, marginBottom: 20 }}>
        <h2 style={{ fontSize: 18, marginTop: 0 }}>Create message request</h2>

        <form
          onSubmit={createMessage}
          style={{ display: "grid", gap: 14 }}
        >
          <label>
            Customer phone
            <input
              required
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="+91 9876543210"
              style={field}
            />
          </label>

          <label>
            Template name (optional)
            <input
              value={templateName}
              onChange={(event) => setTemplateName(event.target.value)}
              placeholder="order_confirmation"
              style={field}
            />
          </label>

          <label>
            Message content
            <textarea
              required
              maxLength={4096}
              rows={4}
              value={content}
              onChange={(event) => setContent(event.target.value)}
              placeholder="Hello! Your order has been confirmed..."
              style={{ ...field, resize: "vertical" }}
            />
          </label>

          <div style={{ color: "#6b7280", fontSize: 12 }}>
            {content.length}/4096 characters
          </div>

          <button disabled={saving} style={button}>
            {saving ? "Creating..." : "Create WhatsApp request"}
          </button>
        </form>

        <p style={{ color: "#6b7280", fontSize: 12 }}>
          This creates a QUEUED database record. It does not send a real
          WhatsApp message until a WhatsApp provider is configured.
        </p>

        {notice && <p role="status">{notice}</p>}
      </section>

      <section style={panel}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 12,
            flexWrap: "wrap",
            marginBottom: 16,
          }}
        >
          <h2 style={{ margin: 0, fontSize: 18 }}>Message history</h2>

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <input
              placeholder="Search phone or customer"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              style={{ ...field, width: 220 }}
            />

            <select
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              style={{ ...field, width: 160 }}
            >
              <option value="">All statuses</option>
              {["QUEUED", "SENT", "DELIVERED", "READ", "FAILED"].map(
                (item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ),
              )}
            </select>
          </div>
        </div>

        {loading ? (
          <p>Loading messages...</p>
        ) : messages.length === 0 ? (
          <p style={{ color: "#6b7280" }}>No messages found.</p>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table
              style={{
                width: "100%",
                minWidth: 800,
                borderCollapse: "collapse",
              }}
            >
              <thead>
                <tr style={{ background: "#f9fafb" }}>
                  {[
                    "Phone",
                    "Customer",
                    "Order",
                    "Message",
                    "Template",
                    "Status",
                    "Date",
                  ].map((heading) => (
                    <th key={heading} style={cell}>
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {messages.map((message) => (
                  <tr key={message.id}>
                    <td style={cell}>{message.phone}</td>
                    <td style={cell}>{message.customer?.name || "—"}</td>
                    <td style={cell}>{message.order?.orderNumber || "—"}</td>
                    <td
                      style={{
                        ...cell,
                        maxWidth: 240,
                        whiteSpace: "normal",
                      }}
                    >
                      {message.content}
                    </td>
                    <td style={cell}>{message.templateName || "—"}</td>
                    <td style={cell}>
                      <span
                        style={{
                          background:
                            message.status === "DELIVERED" ||
                            message.status === "READ"
                              ? "#dcfce7"
                              : message.status === "FAILED"
                                ? "#fee2e2"
                                : "#f3f4f6",
                          padding: "5px 8px",
                          borderRadius: 20,
                          fontSize: 12,
                        }}
                      >
                        {message.status}
                      </span>
                    </td>
                    <td style={cell}>
                      {new Date(message.createdAt).toLocaleDateString("en-IN")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
