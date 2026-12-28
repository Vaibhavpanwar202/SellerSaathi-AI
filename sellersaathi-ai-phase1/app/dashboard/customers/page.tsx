
"use client";

import { useCallback, useEffect, useState } from "react";

type Customer = {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  city: string | null;
  state: string | null;
  totalOrders: number;
  totalSpent: string | number;
  createdAt: string;
};

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadCustomers = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `/api/customers?search=${encodeURIComponent(search)}`,
        { credentials: "include" },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load customers.");
      }

      setCustomers(data.customers || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const timer = setTimeout(() => void loadCustomers(), 250);
    return () => clearTimeout(timer);
  }, [loadCustomers]);

  const money = (value: string | number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(Number(value));

  return (
    <div style={{ maxWidth: "1400px", margin: "0 auto" }}>
      <header style={{ marginBottom: "25px" }}>
        <h1 style={{ fontSize: "28px", fontWeight: 800, margin: 0 }}>
          Customers
        </h1>
        <p style={{ color: "#64748b", fontSize: "14px" }}>
          View and manage customers associated with your orders.
        </p>
      </header>

      {error && (
        <p
          role="alert"
          style={{
            background: "#fef2f2",
            color: "#b91c1c",
            padding: "12px",
            borderRadius: "8px",
          }}
        >
          {error}
        </p>
      )}

      <section
        style={{
          background: "#fff",
          border: "1px solid #e2e8f0",
          borderRadius: "14px",
          padding: "20px",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            gap: "12px",
            flexWrap: "wrap",
            marginBottom: "18px",
          }}
        >
          <div>
            <div style={{ fontSize: "23px", fontWeight: 800 }}>
              {loading ? "—" : customers.length}
            </div>
            <div style={{ color: "#64748b", fontSize: "12px" }}>
              Customers shown
            </div>
          </div>

          <input
            type="search"
            placeholder="Search name, phone, email or city..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            style={{
              width: "min(100%, 380px)",
              padding: "11px 13px",
              border: "1px solid #dbe2ea",
              borderRadius: "8px",
              fontSize: "14px",
            }}
          />
        </div>

        {loading ? (
          <p style={{ color: "#64748b" }}>Loading customers...</p>
        ) : customers.length === 0 ? (
          <div
            style={{
              padding: "45px 10px",
              textAlign: "center",
              color: "#94a3b8",
            }}
          >
            <div style={{ fontSize: "28px", marginBottom: "10px" }}>♙</div>
            <strong>No customers found</strong>
            <p style={{ fontSize: "13px" }}>
              Customers will automatically appear here when you create orders.
            </p>
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table
              style={{
                width: "100%",
                minWidth: "720px",
                borderCollapse: "collapse",
                textAlign: "left",
                fontSize: "13px",
              }}
            >
              <thead>
                <tr style={{ background: "#f8fafc", color: "#64748b" }}>
                  {[
                    "Customer",
                    "Phone",
                    "Email",
                    "Location",
                    "Orders",
                    "Total Spent",
                    "Joined",
                  ].map((heading) => (
                    <th
                      key={heading}
                      style={{ padding: "13px 10px", fontWeight: 600 }}
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {customers.map((customer) => (
                  <tr
                    key={customer.id}
                    style={{ borderTop: "1px solid #eef2f7" }}
                  >
                    <td style={{ padding: "14px 10px", fontWeight: 700 }}>
                      {customer.name}
                    </td>
                    <td style={{ padding: "14px 10px" }}>
                      {customer.phone}
                    </td>
                    <td style={{ padding: "14px 10px" }}>
                      {customer.email || "—"}
                    </td>
                    <td style={{ padding: "14px 10px" }}>
                      {[customer.city, customer.state]
                        .filter(Boolean)
                        .join(", ") || "—"}
                    </td>
                    <td style={{ padding: "14px 10px" }}>
                      {customer.totalOrders}
                    </td>
                    <td style={{ padding: "14px 10px", fontWeight: 700 }}>
                      {money(customer.totalSpent)}
                    </td>
                    <td style={{ padding: "14px 10px", whiteSpace: "nowrap" }}>
                      {new Date(customer.createdAt).toLocaleDateString("en-IN")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
