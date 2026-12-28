"use client";

import { useCallback, useEffect, useState } from "react";

type AnalyticsData = {
  summary: {
    totalOrders: number;
    deliveredOrders: number;
    failedOrders: number;
    revenue: number;
    averageOrderValue: number;
    newCustomers: number;
    deliveryRate: number;
  };
  orderStatus: { status: string; count: number }[];
  calling: {
    total: number;
    completed: number;
    failed: number;
    completionRate: number;
    totalDurationSeconds: number;
  };
  whatsapp: {
    total: number;
    delivered: number;
    read: number;
    failed: number;
    deliveryRate: number;
  };
  trend: { date: string; orders: number; revenue: number }[];
  topCustomers: { name: string; orders: number; revenue: number }[];
};

const today = new Date();
const defaultEnd = today.toISOString().slice(0, 10);
const defaultStart = new Date(
  today.getTime() - 29 * 24 * 60 * 60 * 1000,
)
  .toISOString()
  .slice(0, 10);

const card: React.CSSProperties = {
  background: "#fff",
  border: "1px solid #e5e7eb",
  borderRadius: 14,
  padding: 20,
};

const money = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);

const percent = (value: number) => `${value.toFixed(1)}%`;

export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [start, setStart] = useState(defaultStart);
  const [end, setEnd] = useState(defaultEnd);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `/api/analytics?start=${encodeURIComponent(start)}&end=${encodeURIComponent(end)}`,
        { cache: "no-store" },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to load analytics");
      }

      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }, [start, end]);

  useEffect(() => {
    void loadAnalytics();
  }, [loadAnalytics]);

  function downloadReport(type: "orders" | "customers") {
    window.location.href =
      `/api/reports/export?type=${type}` +
      `&start=${encodeURIComponent(start)}` +
      `&end=${encodeURIComponent(end)}`;
  }

  const maxRevenue = Math.max(
    ...(data?.trend.map((item) => item.revenue) ?? [0]),
    1,
  );

  const maxOrders = Math.max(
    ...(data?.trend.map((item) => item.orders) ?? [0]),
    1,
  );

  return (
    <main
      style={{
        maxWidth: 1300,
        margin: "0 auto",
        padding: "28px 24px",
        color: "#111827",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          gap: 20,
          flexWrap: "wrap",
          alignItems: "flex-start",
          marginBottom: 25,
        }}
      >
        <div>
          <p style={{ color: "#6b7280", fontSize: 13, marginBottom: 6 }}>
            BUSINESS INTELLIGENCE
          </p>
          <h1 style={{ margin: 0, fontSize: 28 }}>Analytics & Reports</h1>
          <p style={{ color: "#6b7280", marginTop: 8 }}>
            Track your orders, revenue and customer communication.
          </p>
        </div>

        <div style={{ display: "flex", gap: 9, flexWrap: "wrap" }}>
          <button
            onClick={() => downloadReport("orders")}
            style={buttonStyle}
          >
            Export Orders CSV
          </button>
          <button
            onClick={() => downloadReport("customers")}
            style={{ ...buttonStyle, background: "#374151" }}
          >
            Export Customers CSV
          </button>
        </div>
      </div>

      <section style={{ ...card, marginBottom: 20 }}>
        <h2 style={{ marginTop: 0, fontSize: 17 }}>Report period</h2>

        <div
          style={{
            display: "flex",
            alignItems: "end",
            flexWrap: "wrap",
            gap: 14,
          }}
        >
          <label>
            <span style={labelStyle}>Start date</span>
            <input
              type="date"
              value={start}
              max={end}
              onChange={(event) => setStart(event.target.value)}
              style={inputStyle}
            />
          </label>

          <label>
            <span style={labelStyle}>End date</span>
            <input
              type="date"
              value={end}
              min={start}
              onChange={(event) => setEnd(event.target.value)}
              style={inputStyle}
            />
          </label>

          <button
            style={buttonStyle}
            onClick={() => void loadAnalytics()}
            disabled={loading}
          >
            {loading ? "Loading..." : "Refresh report"}
          </button>
        </div>
      </section>

      {error && <p style={{ color: "#dc2626" }}>{error}</p>}

      {loading && !data ? (
        <p>Loading your business analytics...</p>
      ) : data ? (
        <>
          <section
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))",
              gap: 14,
              marginBottom: 20,
            }}
          >
            <Metric title="Delivered revenue" value={money(data.summary.revenue)} />
            <Metric title="Total orders" value={data.summary.totalOrders} />
            <Metric title="Delivered orders" value={data.summary.deliveredOrders} />
            <Metric title="Failed / RTO" value={data.summary.failedOrders} />
            <Metric title="Average order value" value={money(data.summary.averageOrderValue)} />
            <Metric title="New customers" value={data.summary.newCustomers} />
          </section>

          <section
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))",
              gap: 16,
              marginBottom: 20,
            }}
          >
            <div style={card}>
              <h2 style={sectionTitle}>Delivery performance</h2>
              <h1 style={{ fontSize: 32, marginBottom: 5 }}>
                {percent(data.summary.deliveryRate)}
              </h1>
              <p style={muted}>
                Delivered orders / total orders
              </p>
            </div>

            <div style={card}>
              <h2 style={sectionTitle}>AI Calling performance</h2>
              <h1 style={{ fontSize: 32, marginBottom: 5 }}>
                {percent(data.calling.completionRate)}
              </h1>
              <p style={muted}>
                {data.calling.completed} completed out of {data.calling.total} calls
              </p>
              <p style={muted}>
                Failed: {data.calling.failed} · Duration:{" "}
                {Math.round(data.calling.totalDurationSeconds / 60)} min
              </p>
            </div>

            <div style={card}>
              <h2 style={sectionTitle}>WhatsApp performance</h2>
              <h1 style={{ fontSize: 32, marginBottom: 5 }}>
                {percent(data.whatsapp.deliveryRate)}
              </h1>
              <p style={muted}>
                {data.whatsapp.delivered} delivered/read out of {data.whatsapp.total} messages
              </p>
              <p style={muted}>
                Read: {data.whatsapp.read} · Failed: {data.whatsapp.failed}
              </p>
            </div>
          </section>

          <section style={{ ...card, marginBottom: 20 }}>
            <h2 style={sectionTitle}>Revenue trend</h2>
            {data.trend.length === 0 ? (
              <p style={muted}>No orders found for this period.</p>
            ) : (
              <div
                style={{
                  display: "flex",
                  gap: 12,
                  alignItems: "end",
                  overflowX: "auto",
                  minHeight: 230,
                  padding: "20px 5px 5px",
                }}
              >
                {data.trend.map((item) => (
                  <div
                    key={item.date}
                    title={`${item.date}: ${money(item.revenue)}`}
                    style={{
                      minWidth: 42,
                      flex: 1,
                      textAlign: "center",
                    }}
                  >
                    <div
                      style={{
                        height: 160,
                        display: "flex",
                        alignItems: "end",
                        justifyContent: "center",
                      }}
                    >
                      <div
                        style={{
                          width: "75%",
                          height: `${Math.max(
                            (item.revenue / maxRevenue) * 100,
                            item.revenue > 0 ? 3 : 0,
                          )}%`,
                          background: "#2563eb",
                          borderRadius: "6px 6px 0 0",
                          minHeight: item.revenue > 0 ? 4 : 0,
                        }}
                      />
                    </div>
                    <div style={{ fontSize: 11, color: "#6b7280" }}>
                      {item.date.slice(5)}
                    </div>
                    <div style={{ fontSize: 10, color: "#374151" }}>
                      {money(item.revenue)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))",
              gap: 16,
              marginBottom: 20,
            }}
          >
            <div style={card}>
              <h2 style={sectionTitle}>Order status breakdown</h2>

              {data.orderStatus.length === 0 ? (
                <p style={muted}>No order data available.</p>
              ) : (
                data.orderStatus.map((item) => (
                  <div key={item.status} style={{ marginBottom: 15 }}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        fontSize: 13,
                        marginBottom: 5,
                      }}
                    >
                      <span>{item.status.replaceAll("_", " ")}</span>
                      <strong>{item.count}</strong>
                    </div>
                    <div
                      style={{
                        height: 8,
                        background: "#e5e7eb",
                        borderRadius: 20,
                      }}
                    >
                      <div
                        style={{
                          height: "100%",
                          width: `${
                            (item.count / Math.max(data.summary.totalOrders, 1)) * 100
                          }%`,
                          background: "#2563eb",
                          borderRadius: 20,
                        }}
                      />
                    </div>
                  </div>
                ))
              )}
            </div>

            <div style={card}>
              <h2 style={sectionTitle}>Daily order volume</h2>

              {data.trend.length === 0 ? (
                <p style={muted}>No order data available.</p>
              ) : (
                data.trend.map((item) => (
                  <div key={item.date} style={{ marginBottom: 13 }}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        fontSize: 13,
                        marginBottom: 5,
                      }}
                    >
                      <span>{item.date}</span>
                      <strong>{item.orders} orders</strong>
                    </div>
                    <div
                      style={{
                        height: 8,
                        background: "#e5e7eb",
                        borderRadius: 20,
                      }}
                    >
                      <div
                        style={{
                          height: "100%",
                          width: `${(item.orders / maxOrders) * 100}%`,
                          background: "#059669",
                          borderRadius: 20,
                        }}
                      />
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>

          <section style={card}>
            <h2 style={sectionTitle}>Top customers by delivered revenue</h2>

            {data.topCustomers.length === 0 ? (
              <p style={muted}>No delivered customer orders found.</p>
            ) : (
              <div style={{ overflowX: "auto" }}>
                <table
                  style={{
                    width: "100%",
                    borderCollapse: "collapse",
                    minWidth: 450,
                  }}
                >
                  <thead>
                    <tr style={{ background: "#f9fafb", textAlign: "left" }}>
                      {["Customer", "Delivered orders", "Revenue"].map((item) => (
                        <th key={item} style={tableCell}>{item}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {data.topCustomers.map((customer) => (
                      <tr key={customer.name}>
                        <td style={tableCell}>{customer.name}</td>
                        <td style={tableCell}>{customer.orders}</td>
                        <td style={tableCell}>{money(customer.revenue)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      ) : null}
    </main>
  );
}

function Metric({
  title,
  value,
}: {
  title: string;
  value: string | number;
}) {
  return (
    <div style={card}>
      <p style={{ color: "#6b7280", fontSize: 13, margin: 0 }}>{title}</p>
      <h2 style={{ fontSize: 25, margin: "12px 0 0" }}>{value}</h2>
    </div>
  );
}

const buttonStyle: React.CSSProperties = {
  border: 0,
  borderRadius: 8,
  padding: "11px 15px",
  background: "#111827",
  color: "#fff",
  cursor: "pointer",
  fontWeight: 600,
};

const inputStyle: React.CSSProperties = {
  display: "block",
  marginTop: 6,
  padding: "10px 12px",
  border: "1px solid #d1d5db",
  borderRadius: 8,
};

const labelStyle: React.CSSProperties = {
  fontSize: 13,
  color: "#6b7280",
};

const sectionTitle: React.CSSProperties = {
  fontSize: 17,
  marginTop: 0,
  marginBottom: 18,
};

const muted: React.CSSProperties = {
  color: "#6b7280",
  fontSize: 13,
};

const tableCell: React.CSSProperties = {
  padding: 12,
  borderBottom: "1px solid #e5e7eb",
  fontSize: 14,
};