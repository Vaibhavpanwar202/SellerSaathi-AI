
"use client";

import { useCallback, useEffect, useState } from "react";

type Order = {
  id: string;
  orderNumber: string;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  shippingMethod: string;
  totalAmount: string | number;
  createdAt: string;
  customer: { name: string; phone: string; email?: string | null };
};

const statuses = [
  "ALL", "NEW", "CONFIRMED", "PROCESSING", "SHIPPED",
  "OUT_FOR_DELIVERY", "DELIVERED", "FAILED", "CANCELLED", "RTO",
];

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "11px 12px",
  border: "1px solid #dbe2ea",
  borderRadius: "8px",
  fontSize: "14px",
  background: "#fff",
  color: "#172033",
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    customerName: "",
    phone: "",
    email: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    orderNumber: "",
    totalAmount: "",
    paymentMethod: "COD",
    shippingMethod: "SELF_SHIP",
    notes: "",
  });

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({ search, status });
      const response = await fetch(`/api/orders?${params}`, {
        credentials: "include",
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Unable to load orders.");
      setOrders(data.orders || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, [search, status]);

  useEffect(() => {
    const timer = setTimeout(() => void loadOrders(), 250);
    return () => clearTimeout(timer);
  }, [loadOrders]);

  function updateField(name: string, value: string) {
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function createOrder(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(form),
      });
      const data = await response.json();

      if (!response.ok) throw new Error(data.message || "Could not create order.");

      setMessage("Order created successfully.");
      setShowForm(false);
      setForm({
        customerName: "", phone: "", email: "", address: "",
        city: "", state: "", pincode: "", orderNumber: "",
        totalAmount: "", paymentMethod: "COD",
        shippingMethod: "SELF_SHIP", notes: "",
      });
      await loadOrders();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  async function changeStatus(orderId: string, nextStatus: string) {
    setError("");
    setMessage("");
    try {
      const response = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Status update failed.");
      setMessage("Order status updated.");
      await loadOrders();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    }
  }

  const currency = (amount: string | number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(Number(amount));

  const field = (
    label: string,
    name: keyof typeof form,
    type = "text",
    required = false,
  ) => (
    <label style={{ display: "grid", gap: "6px", fontSize: "13px", color: "#475569" }}>
      {label}
      <input
        type={type}
        required={required}
        min={type === "number" ? "1" : undefined}
        value={form[name]}
        onChange={(e) => updateField(name, e.target.value)}
        style={inputStyle}
      />
    </label>
  );

  return (
    <div style={{ maxWidth: "1400px", margin: "0 auto" }}>
      <header style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "15px", alignItems: "center", marginBottom: "25px" }}>
        <div>
          <h1 style={{ fontSize: "28px", fontWeight: 800, margin: 0 }}>Orders</h1>
          <p style={{ color: "#64748b", fontSize: "14px" }}>Manage and track your customer orders.</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} style={{ background: "#2563eb", color: "#fff", border: 0, padding: "12px 18px", borderRadius: "9px", fontWeight: 700, cursor: "pointer" }}>
          {showForm ? "Close Form" : "+ Add New Order"}
        </button>
      </header>

      {error && <p role="alert" style={{ background: "#fef2f2", color: "#b91c1c", padding: "12px", borderRadius: "8px" }}>{error}</p>}
      {message && <p role="status" style={{ background: "#f0fdf4", color: "#15803d", padding: "12px", borderRadius: "8px" }}>{message}</p>}

      {showForm && (
        <form onSubmit={createOrder} style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: "14px", padding: "22px", marginBottom: "22px" }}>
          <h2 style={{ fontSize: "18px", marginTop: 0 }}>Create Order</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(210px,1fr))", gap: "14px" }}>
            {field("Order Number *", "orderNumber", "text", true)}
            {field("Customer Name *", "customerName", "text", true)}
            {field("Phone Number *", "phone", "tel", true)}
            {field("Email", "email", "email")}
            {field("Total Amount (₹) *", "totalAmount", "number", true)}
            {field("Address", "address")}
            {field("City", "city")}
            {field("State", "state")}
            {field("Pincode", "pincode")}
            <label style={{ display: "grid", gap: "6px", fontSize: "13px", color: "#475569" }}>
              Payment Method
              <select value={form.paymentMethod} onChange={(e) => updateField("paymentMethod", e.target.value)} style={inputStyle}>
                <option value="COD">Cash on Delivery</option>
                <option value="PREPAID">Prepaid</option>
                <option value="PARTIAL">Partial</option>
              </select>
            </label>
            <label style={{ display: "grid", gap: "6px", fontSize: "13px", color: "#475569" }}>
              Shipping Method
              <select value={form.shippingMethod} onChange={(e) => updateField("shippingMethod", e.target.value)} style={inputStyle}>
                <option value="SELF_SHIP">Self Ship</option>
                <option value="EASY_SHIP">Easy Ship</option>
                <option value="OTHER">Other</option>
              </select>
            </label>
          </div>
          <label style={{ display: "grid", gap: "6px", marginTop: "14px", fontSize: "13px", color: "#475569" }}>
            Notes
            <textarea value={form.notes} onChange={(e) => updateField("notes", e.target.value)} rows={3} style={inputStyle} />
          </label>
          <button disabled={saving} type="submit" style={{ marginTop: "18px", background: "#2563eb", color: "#fff", border: 0, padding: "12px 22px", borderRadius: "8px", fontWeight: 700, cursor: "pointer" }}>
            {saving ? "Creating..." : "Create Order"}
          </button>
        </form>
      )}

      <section style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: "14px", padding: "18px" }}>
        <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", marginBottom: "18px" }}>
          <input placeholder="Search order, customer or phone..." value={search} onChange={(e) => setSearch(e.target.value)} style={{ ...inputStyle, flex: "1 1 250px" }} />
          <select value={status} onChange={(e) => setStatus(e.target.value)} style={{ ...inputStyle, width: "220px" }}>
            {statuses.map((item) => <option key={item} value={item}>{item.replaceAll("_", " ")}</option>)}
          </select>
        </div>

        <div style={{ color: "#64748b", fontSize: "13px", marginBottom: "12px" }}>
          {loading ? "Loading orders..." : `${orders.length} order(s) found`}
        </div>

        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", minWidth: "850px", borderCollapse: "collapse", fontSize: "13px", textAlign: "left" }}>
            <thead><tr style={{ background: "#f8fafc", color: "#64748b" }}>
              {["Order Number", "Customer", "Phone", "Date", "Amount", "Payment", "Status", "Update"].map((x) => <th key={x} style={{ padding: "12px 10px" }}>{x}</th>)}
            </tr></thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id} style={{ borderTop: "1px solid #eef2f7" }}>
                  <td style={{ padding: "13px 10px", fontWeight: 700 }}>{order.orderNumber}</td>
                  <td style={{ padding: "13px 10px" }}>{order.customer.name}</td>
                  <td style={{ padding: "13px 10px" }}>{order.customer.phone}</td>
                  <td style={{ padding: "13px 10px", whiteSpace: "nowrap" }}>{new Date(order.createdAt).toLocaleDateString("en-IN")}</td>
                  <td style={{ padding: "13px 10px" }}>{currency(order.totalAmount)}</td>
                  <td style={{ padding: "13px 10px" }}>{order.paymentMethod}</td>
                  <td style={{ padding: "13px 10px" }}>{order.status.replaceAll("_", " ")}</td>
                  <td style={{ padding: "13px 10px" }}>
                    <select aria-label={`Update status for ${order.orderNumber}`} value={order.status} onChange={(e) => void changeStatus(order.id, e.target.value)} style={{ ...inputStyle, minWidth: "150px", padding: "7px" }}>
                      {statuses.filter((s) => s !== "ALL").map((s) => <option key={s} value={s}>{s.replaceAll("_", " ")}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
              {!loading && orders.length === 0 && <tr><td colSpan={8} style={{ padding: "35px", textAlign: "center", color: "#94a3b8" }}>No orders found. Add your first order to get started.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
