"use client";

import { ChangeEvent, useState } from "react";
import Link from "next/link";

type ImportReport = {
  row: number;
  orderNumber: string;
  status: "imported" | "skipped" | "failed";
  reason: string;
};

type ImportResult = {
  total: number;
  imported: number;
  skipped: number;
  failed: number;
};

const sampleCsv = `orderNumber,customerName,phone,totalAmount,paymentMethod,shippingMethod,email,address,city,state,pincode,notes
SS-1001,Rahul Sharma,9876543210,1499,COD,SELF_SHIP,rahul@example.com,House 12 Main Road,Noida,Uttar Pradesh,201301,Demo order
SS-1002,Priya Verma,9876543211,2499,PREPAID,EASY_SHIP,priya@example.com,Block A Sector 62,Noida,Uttar Pradesh,201309,Prepaid order`;

export default function OrderImportPage() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<ImportResult | null>(null);
  const [report, setReport] = useState<ImportReport[]>([]);

  function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0] ?? null;
    setFile(selected);
    setError("");
    setResult(null);
    setReport([]);
  }

  async function importOrders() {
    if (!file) {
      setError("Please select a CSV file first.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);
    setReport([]);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/orders/import", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Import failed");
      }

      setResult(data.summary);
      setReport(data.report ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Import failed");
    } finally {
      setLoading(false);
    }
  }

  function downloadSample() {
    const blob = new Blob([sampleCsv], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "sellersaathi-orders-template.csv";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  function downloadReport() {
    const header = ["row", "orderNumber", "status", "reason"];
    const escape = (value: string | number) =>
      `"${String(value).replace(/"/g, '""')}"`;

    const csv = [
      header.join(","),
      ...report.map((item) =>
        [item.row, item.orderNumber, item.status, item.reason]
          .map(escape)
          .join(","),
      ),
    ].join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "sellersaathi-import-report.csv";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  const card: React.CSSProperties = {
    background: "#fff",
    border: "1px solid #e5e7eb",
    borderRadius: 14,
    padding: 20,
  };

  const button: React.CSSProperties = {
    border: 0,
    borderRadius: 8,
    background: "#111827",
    color: "#fff",
    padding: "11px 16px",
    fontWeight: 600,
    cursor: "pointer",
  };

  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: "28px 24px" }}>
      <Link
        href="/dashboard/orders"
        style={{ color: "#4b5563", textDecoration: "none", fontSize: 14 }}
      >
        ← Back to Orders
      </Link>

      <div style={{ margin: "20px 0 24px" }}>
        <p style={{ color: "#6b7280", fontSize: 13, marginBottom: 6 }}>
          ORDER MANAGEMENT
        </p>
        <h1 style={{ margin: 0, fontSize: 28, color: "#111827" }}>
          Bulk Order Import
        </h1>
        <p style={{ color: "#6b7280" }}>
          Upload a CSV file to import multiple customer orders.
        </p>
      </div>

      <div style={{ ...card, marginBottom: 20 }}>
        <h2 style={{ fontSize: 18, marginTop: 0 }}>1. Download CSV template</h2>
        <p style={{ color: "#6b7280", fontSize: 14 }}>
          Use the sample template to prepare your order data with the required
          column names.
        </p>
        <button style={button} onClick={downloadSample}>
          Download sample CSV
        </button>
      </div>

      <div style={{ ...card, marginBottom: 20 }}>
        <h2 style={{ fontSize: 18, marginTop: 0 }}>2. Upload your CSV</h2>
        <p style={{ color: "#6b7280", fontSize: 14 }}>
          CSV only · Maximum file size 5 MB · Maximum 500 orders per upload.
        </p>

        <input
          type="file"
          accept=".csv,text/csv"
          onChange={handleFile}
          style={{ display: "block", margin: "18px 0" }}
        />

        {file && (
          <p style={{ fontSize: 14, color: "#374151" }}>
            Selected file: <strong>{file.name}</strong> (
            {(file.size / 1024).toFixed(1)} KB)
          </p>
        )}

        <button
          style={{ ...button, opacity: loading || !file ? 0.6 : 1 }}
          onClick={importOrders}
          disabled={loading || !file}
        >
          {loading ? "Importing orders..." : "Start import"}
        </button>

        {error && (
          <p style={{ color: "#dc2626", marginTop: 14 }}>{error}</p>
        )}
      </div>

      {result && (
        <>
          <div style={card}>
            <h2 style={{ marginTop: 0, fontSize: 18 }}>3. Import summary</h2>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit,minmax(130px,1fr))",
                gap: 12,
              }}
            >
              {[
                ["Total rows", result.total, "#111827"],
                ["Imported", result.imported, "#15803d"],
                ["Skipped", result.skipped, "#b45309"],
                ["Failed", result.failed, "#b91c1c"],
              ].map(([label, value, color]) => (
                <div
                  key={String(label)}
                  style={{
                    background: "#f9fafb",
                    padding: 16,
                    borderRadius: 10,
                  }}
                >
                  <div style={{ fontSize: 13, color: "#6b7280" }}>{label}</div>
                  <strong style={{ fontSize: 25, color: String(color) }}>
                    {value}
                  </strong>
                </div>
              ))}
            </div>

            {report.length > 0 && (
              <button
                style={{ ...button, marginTop: 18 }}
                onClick={downloadReport}
              >
                Download import report
              </button>
            )}
          </div>

          <div style={{ ...card, marginTop: 20 }}>
            <h2 style={{ fontSize: 18, marginTop: 0 }}>Row-wise report</h2>
            <div style={{ overflowX: "auto" }}>
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  minWidth: 600,
                  textAlign: "left",
                }}
              >
                <thead>
                  <tr style={{ background: "#f9fafb" }}>
                    {["Row", "Order number", "Status", "Details"].map((item) => (
                      <th
                        key={item}
                        style={{
                          padding: 11,
                          borderBottom: "1px solid #e5e7eb",
                          fontSize: 13,
                        }}
                      >
                        {item}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {report.map((item) => (
                    <tr key={`${item.row}-${item.orderNumber}`}>
                      <td style={{ padding: 11, borderBottom: "1px solid #eee" }}>
                        {item.row}
                      </td>
                      <td style={{ padding: 11, borderBottom: "1px solid #eee" }}>
                        {item.orderNumber || "—"}
                      </td>
                      <td style={{ padding: 11, borderBottom: "1px solid #eee" }}>
                        <strong
                          style={{
                            color:
                              item.status === "imported"
                                ? "#15803d"
                                : item.status === "skipped"
                                  ? "#b45309"
                                  : "#b91c1c",
                          }}
                        >
                          {item.status.toUpperCase()}
                        </strong>
                      </td>
                      <td style={{ padding: 11, borderBottom: "1px solid #eee" }}>
                        {item.reason}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}