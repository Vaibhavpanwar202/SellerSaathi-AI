"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";

type Product = {
  id: string;
  sku: string;
  name: string;
  description: string | null;
  price: string | number;
  stock: number;
  isActive: boolean;
  createdAt: string;
};

const emptyForm = {
  sku: "",
  name: "",
  description: "",
  price: "",
  stock: "0",
};

const panel: React.CSSProperties = {
  background: "#fff",
  border: "1px solid #e5e7eb",
  borderRadius: 14,
  padding: 20,
};

const field: React.CSSProperties = {
  width: "100%",
  padding: "11px 12px",
  border: "1px solid #d1d5db",
  borderRadius: 8,
  fontSize: 14,
  marginTop: 6,
  boxSizing: "border-box",
};

const button: React.CSSProperties = {
  padding: "10px 16px",
  borderRadius: 8,
  border: 0,
  background: "#111827",
  color: "#fff",
  cursor: "pointer",
  fontWeight: 600,
};

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `/api/products?search=${encodeURIComponent(search)}`,
        { cache: "no-store" },
      );
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to load products");
      }

      setProducts(data.products ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadProducts();
    }, 250);

    return () => clearTimeout(timer);
  }, [loadProducts]);

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
  }

  function editProduct(product: Product) {
    setEditingId(product.id);
    setForm({
      sku: product.sku,
      name: product.name,
      description: product.description ?? "",
      price: String(product.price),
      stock: String(product.stock),
    });
    setMessage("");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function saveProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch(
        editingId ? `/api/products/${editingId}` : "/api/products",
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...form,
            price: Number(form.price),
            stock: Number(form.stock),
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to save product");
      }

      setMessage(editingId ? "Product updated." : "Product added.");
      resetForm();
      await loadProducts();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSaving(false);
    }
  }

  async function deactivateProduct(product: Product) {
    if (!window.confirm(`Deactivate "${product.name}"?`)) return;

    setError("");
    setMessage("");

    try {
      const response = await fetch(`/api/products/${product.id}`, {
        method: "DELETE",
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to deactivate product");
      }

      setMessage(`${product.name} has been deactivated.`);
      await loadProducts();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    }
  }

  const lowStock = products.filter((product) => product.stock <= 5).length;
  const totalUnits = products.reduce((sum, product) => sum + product.stock, 0);

  return (
    <div style={{ padding: "28px 24px", maxWidth: 1250, margin: "0 auto" }}>
      <div style={{ marginBottom: 24 }}>
        <p style={{ color: "#6b7280", margin: "0 0 6px", fontSize: 13 }}>
          CATALOGUE MANAGEMENT
        </p>
        <h1 style={{ margin: 0, fontSize: 28, color: "#111827" }}>
          Products
        </h1>
        <p style={{ color: "#6b7280", marginTop: 8 }}>
          Manage your product catalogue, pricing and stock.
        </p>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))",
          gap: 14,
          marginBottom: 22,
        }}
      >
        <div style={panel}>
          <p style={{ color: "#6b7280", margin: 0 }}>Active products</p>
          <h2 style={{ marginBottom: 0 }}>{products.length}</h2>
        </div>
        <div style={panel}>
          <p style={{ color: "#6b7280", margin: 0 }}>Total stock units</p>
          <h2 style={{ marginBottom: 0 }}>{totalUnits}</h2>
        </div>
        <div style={panel}>
          <p style={{ color: "#6b7280", margin: 0 }}>Low stock (5 or less)</p>
          <h2 style={{ marginBottom: 0, color: lowStock ? "#dc2626" : "#111827" }}>
            {lowStock}
          </h2>
        </div>
      </div>

      <form onSubmit={saveProduct} style={{ ...panel, marginBottom: 22 }}>
        <h2 style={{ marginTop: 0, fontSize: 18 }}>
          {editingId ? "Edit product" : "Add new product"}
        </h2>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))",
            gap: 14,
          }}
        >
          <label>
            SKU *
            <input
              style={field}
              required
              value={form.sku}
              onChange={(e) => setForm({ ...form, sku: e.target.value })}
              placeholder="e.g. SS-1001"
            />
          </label>

          <label>
            Product name *
            <input
              style={field}
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Product name"
            />
          </label>

          <label>
            Price (₹) *
            <input
              style={field}
              type="number"
              min="0.01"
              step="0.01"
              required
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              placeholder="999"
            />
          </label>

          <label>
            Stock quantity *
            <input
              style={field}
              type="number"
              min="0"
              step="1"
              required
              value={form.stock}
              onChange={(e) => setForm({ ...form, stock: e.target.value })}
            />
          </label>
        </div>

        <label style={{ display: "block", marginTop: 14 }}>
          Description
          <textarea
            style={{ ...field, minHeight: 75, resize: "vertical" }}
            value={form.description}
            onChange={(e) =>
              setForm({ ...form, description: e.target.value })
            }
            placeholder="Optional product description"
          />
        </label>

        <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
          <button style={button} type="submit" disabled={saving}>
            {saving ? "Saving..." : editingId ? "Update product" : "Add product"}
          </button>
          {editingId && (
            <button
              style={{ ...button, background: "#6b7280" }}
              type="button"
              onClick={resetForm}
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      {error && <p style={{ color: "#dc2626" }}>{error}</p>}
      {message && <p style={{ color: "#15803d" }}>{message}</p>}

      <div style={panel}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            gap: 12,
            flexWrap: "wrap",
            alignItems: "center",
            marginBottom: 16,
          }}
        >
          <h2 style={{ margin: 0, fontSize: 18 }}>Product catalogue</h2>
          <input
            style={{ ...field, maxWidth: 300, marginTop: 0 }}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name or SKU..."
          />
        </div>

        {loading ? (
          <p>Loading products...</p>
        ) : products.length === 0 ? (
          <p style={{ color: "#6b7280" }}>
            No active products found. Add your first product above.
          </p>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                textAlign: "left",
                minWidth: 650,
              }}
            >
              <thead>
                <tr style={{ background: "#f9fafb" }}>
                  {["Product", "SKU", "Price", "Stock", "Status", "Actions"].map(
                    (heading) => (
                      <th
                        key={heading}
                        style={{
                          padding: 12,
                          borderBottom: "1px solid #e5e7eb",
                          fontSize: 13,
                        }}
                      >
                        {heading}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product.id}>
                    <td style={{ padding: 12, borderBottom: "1px solid #eee" }}>
                      <strong>{product.name}</strong>
                      {product.description && (
                        <div style={{ color: "#6b7280", fontSize: 12 }}>
                          {product.description}
                        </div>
                      )}
                    </td>
                    <td style={{ padding: 12, borderBottom: "1px solid #eee" }}>
                      {product.sku}
                    </td>
                    <td style={{ padding: 12, borderBottom: "1px solid #eee" }}>
                      ₹{Number(product.price).toLocaleString("en-IN")}
                    </td>
                    <td
                      style={{
                        padding: 12,
                        borderBottom: "1px solid #eee",
                        color: product.stock <= 5 ? "#dc2626" : "#111827",
                      }}
                    >
                      {product.stock}
                    </td>
                    <td style={{ padding: 12, borderBottom: "1px solid #eee" }}>
                      Active
                    </td>
                    <td style={{ padding: 12, borderBottom: "1px solid #eee" }}>
                      <div style={{ display: "flex", gap: 8 }}>
                        <button
                          style={{ ...button, padding: "7px 10px" }}
                          onClick={() => editProduct(product)}
                        >
                          Edit
                        </button>
                        <button
                          style={{
                            ...button,
                            padding: "7px 10px",
                            background: "#b91c1c",
                          }}
                          onClick={() => deactivateProduct(product)}
                        >
                          Deactivate
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}