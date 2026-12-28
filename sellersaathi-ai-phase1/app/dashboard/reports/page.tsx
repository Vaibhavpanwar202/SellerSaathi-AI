"use client";

import { useState } from "react";

type ReportType = "orders" | "customers" | "products";

const reports: {
  type: ReportType;
  title: string;
  description: string;
  fields: string;
}[] = [
  {
    type: "orders",
    title: "Orders Report",
    description: "Download your order history and customer order details.",
    fields: "Order number, customer, status, payment, shipping and amount",
  },
  {
    type: "customers",
    title: "Customers Report",
    description: "Export your customer directory and order summary.",
    fields: "Name, phone, email, address, total orders and total spent",
  },
  {
    type: "products",
    title: "Products Report",
    description: "Download your product catalogue and current inventory.",
    fields: "SKU, product name, price, stock and active status",
  },
];

export default function ReportsPage() {
  const [downloading, setDownloading] = useState<ReportType | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function downloadReport(type: ReportType) {
    setDownloading(type);
    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `/api/reports/export?type=${encodeURIComponent(type)}`,
        { cache: "no-store" },
      );

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Unable to download report");
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `sellersaathi-${type}.csv`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);

      setMessage(`${type} report downloaded successfully.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Download failed");
    } finally {
      setDownloading(null);
    }
  }

  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: "28px 24px" }}>
      <div style={{ marginBottom: 24 }}>
        <p style={{ color: "#6b7280", fontSize: 13, marginBottom: 6 }}>
          BUSINESS DATA
        </p>
        <h1 style={{ margin: 0, fontSize: 28 }}>Reports & Exports</h1>
        <p style={{ color: "#6b7280" }}>
          Download your seller data in CSV format for accounting and analysis.
        </p>
      </div>

      {error && (
        <p style={{ color: "#b91c1c", marginBottom: 16 }}>{error}</p>
      )}
      {message && (
        <p style={{ color: "#15803d", marginBottom: 16 }}>{message}</p>
      )}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))",
          gap: 18,
        }}
      >
        {reports.map((report) => (
          <div
            key={report.type}
            style={{
              background: "#fff",
              border: "1px solid #e5e7eb",
              borderRadius: 14,
              padding: 22,
            }}
          >
            <div style={{ fontSize: 13, color: "#6b7280" }}>
              CSV EXPORT
            </div>
            <h2 style={{ fontSize: 20, margin: "12px 0 8px" }}>
              {report.title}
            </h2>
            <p style={{ color: "#6b7280", fontSize: 14, minHeight: 42 }}>
              {report.description}
            </p>
            <div
              style={{
                background: "#f9fafb",
                borderRadius: 8,
                padding: 12,
                fontSize: 12,
                color: "#4b5563",
                margin: "18px 0",
              }}
            >
              Includes: {report.fields}
            </div>
            <button
              onClick={() => downloadReport(report.type)}
              disabled={downloading !== null}
              style={{
                background: "#111827",
                color: "#fff",
                border: 0,
                borderRadius: 8,
                padding: "11px 16px",
                cursor: downloading ? "wait" : "pointer",
                opacity: downloading !== null ? 0.6 : 1,
                fontWeight: 600,
                width: "100%",
              }}
            >
              {downloading === report.type
                ? "Preparing download..."
                : "Download CSV"}
            </button>
          </div>
        ))}
      </div>

      <div
        style={{
          marginTop: 22,
          padding: 18,
          background: "#f9fafb",
          border: "1px solid #e5e7eb",
          borderRadius: 12,
        }}
      >
        <strong>Data privacy</strong>
        <p style={{ color: "#6b7280", fontSize: 13, marginBottom: 0 }}>
          Reports are generated from your authenticated seller account. Each
          export is limited to your own business records.
        </p>
      </div>
    </div>
  );
}