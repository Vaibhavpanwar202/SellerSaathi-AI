
import Link from "next/link";

const navItems = [
  { label: "Overview", href: "/dashboard", icon: "⌂" },
  { label: "Orders", href: "/dashboard/orders", icon: "▤" },
  { label: "Customers", href: "/dashboard/customers", icon: "♙" },
  { label: "AI Calling", href: "/dashboard/calls", icon: "☎" },
  { label: "WhatsApp", href: "/dashboard/whatsapp", icon: "◉" },
  { label: "Analytics", href: "/dashboard/analytics", icon: "▥" },
  { label: "Integrations", href: "/dashboard/integrations", icon: "⌘" },
  { label: "Settings", href: "/dashboard/settings", icon: "⚙" },
];

export default function Sidebar({
  businessName,
  userName,
}: {
  businessName: string;
  userName: string;
}) {
  return (
    <aside
      style={{
        width: "250px",
        flexShrink: 0,
        minHeight: "100vh",
        background: "#111827",
        color: "#fff",
        padding: "24px 16px",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <Link
        href="/dashboard"
        style={{
          color: "#fff",
          textDecoration: "none",
          fontSize: "21px",
          fontWeight: 800,
          padding: "0 10px",
        }}
      >
        SellerSaathi<span style={{ color: "#38bdf8" }}> AI</span>
      </Link>

      <div
        style={{
          margin: "28px 4px 22px",
          padding: "13px",
          borderRadius: "12px",
          background: "#1f2937",
        }}
      >
        <div style={{ fontSize: "11px", color: "#9ca3af" }}>
          YOUR BUSINESS
        </div>
        <div
          style={{
            fontWeight: 700,
            fontSize: "14px",
            marginTop: "6px",
            overflowWrap: "anywhere",
          }}
        >
          {businessName}
        </div>
      </div>

      <div
        style={{
          fontSize: "11px",
          color: "#6b7280",
          fontWeight: 700,
          padding: "0 10px",
          marginBottom: "10px",
          letterSpacing: "1px",
        }}
      >
        WORKSPACE
      </div>

      <nav style={{ display: "grid", gap: "5px" }}>
        {navItems.map((item, index) => (
          <Link
            key={item.href}
            href={item.href}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              padding: "11px 12px",
              borderRadius: "9px",
              textDecoration: "none",
              color: index === 0 ? "#fff" : "#cbd5e1",
              background: index === 0 ? "#2563eb" : "transparent",
              fontSize: "14px",
              fontWeight: index === 0 ? 700 : 500,
            }}
          >
            <span style={{ width: "20px", fontSize: "18px" }}>
              {item.icon}
            </span>
            {item.label}
          </Link>
        ))}
      </nav>

      <div style={{ marginTop: "auto", padding: "16px 8px 0" }}>
        <div
          style={{
            borderTop: "1px solid #374151",
            paddingTop: "16px",
            fontSize: "13px",
            color: "#d1d5db",
          }}
        >
          Signed in as
          <div style={{ color: "#fff", fontWeight: 700, marginTop: "5px" }}>
            {userName}
          </div>
        </div>

        <form action="/api/auth/logout" method="POST">
          <button
            type="submit"
            style={{
              width: "100%",
              marginTop: "16px",
              padding: "11px",
              borderRadius: "9px",
              border: "1px solid #4b5563",
              background: "transparent",
              color: "#fff",
              cursor: "pointer",
              textAlign: "left",
            }}
          >
            ↪ Sign out
          </button>
        </form>
      </div>
    </aside>
  );
}
