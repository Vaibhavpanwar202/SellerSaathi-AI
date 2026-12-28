
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

function money(value: number | null | undefined) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value || 0);
}

function date(value: Date) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(value);
}

function prettyStatus(status: string) {
  return status.replaceAll("_", " ");
}

function statusColor(status: string) {
  if (status === "DELIVERED") return "#15803d";
  if (status === "FAILED" || status === "RTO") return "#dc2626";
  if (status === "CANCELLED") return "#64748b";
  if (status === "SHIPPED" || status === "OUT_FOR_DELIVERY") return "#2563eb";
  return "#b45309";
}

export default async function DashboardPage() {
  const user = await getCurrentUser();

  if (!user?.sellerId) {
    redirect("/login");
  }

  const sellerId = user.sellerId;

  const [
    totalOrders,
    deliveredOrders,
    pendingOrders,
    failedOrders,
    customers,
    totalCalls,
    completedCalls,
    totalMessages,
    deliveredMessages,
    revenue,
    recentOrders,
    statusGroups,
  ] = await Promise.all([
    prisma.order.count({ where: { sellerId } }),

    prisma.order.count({
      where: { sellerId, status: "DELIVERED" },
    }),

    prisma.order.count({
      where: {
        sellerId,
        status: {
          in: ["NEW", "CONFIRMED", "PROCESSING", "SHIPPED", "OUT_FOR_DELIVERY"],
        },
      },
    }),

    prisma.order.count({
      where: { sellerId, status: { in: ["FAILED", "RTO"] } },
    }),

    prisma.customer.count({ where: { sellerId } }),

    prisma.aICall.count({ where: { sellerId } }),

    prisma.aICall.count({
      where: { sellerId, status: "COMPLETED" },
    }),

    prisma.whatsAppMessage.count({ where: { sellerId } }),

    prisma.whatsAppMessage.count({
      where: {
        sellerId,
        status: { in: ["DELIVERED", "READ"] },
      },
    }),

    prisma.order.aggregate({
      where: { sellerId, status: "DELIVERED" },
      _sum: { totalAmount: true },
    }),

    prisma.order.findMany({
      where: { sellerId },
      orderBy: { createdAt: "desc" },
      take: 6,
      select: {
        id: true,
        orderNumber: true,
        status: true,
        totalAmount: true,
        createdAt: true,
        customer: {
          select: { name: true, phone: true },
        },
      },
    }),

    prisma.order.groupBy({
      by: ["status"],
      where: { sellerId },
      _count: { _all: true },
    }),
  ]);

  const revenueValue = Number(revenue._sum.totalAmount || 0);
  const deliveryRate =
    totalOrders > 0 ? Math.round((deliveredOrders / totalOrders) * 100) : 0;
  const callSuccessRate =
    totalCalls > 0 ? Math.round((completedCalls / totalCalls) * 100) : 0;
  const whatsappDeliveryRate =
    totalMessages > 0
      ? Math.round((deliveredMessages / totalMessages) * 100)
      : 0;

  const stats = [
    {
      label: "Total Orders",
      value: totalOrders.toLocaleString("en-IN"),
      note: "All recorded orders",
      color: "#2563eb",
      icon: "▤",
    },
    {
      label: "Delivered",
      value: deliveredOrders.toLocaleString("en-IN"),
      note: `${deliveryRate}% delivery rate`,
      color: "#16a34a",
      icon: "✓",
    },
    {
      label: "Pending Orders",
      value: pendingOrders.toLocaleString("en-IN"),
      note: "Awaiting completion",
      color: "#d97706",
      icon: "◷",
    },
    {
      label: "Failed / RTO",
      value: failedOrders.toLocaleString("en-IN"),
      note: "Needs attention",
      color: "#dc2626",
      icon: "!",
    },
  ];

  return (
    <div style={{ maxWidth: "1400px", margin: "0 auto" }}>
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "16px",
          marginBottom: "28px",
        }}
      >
        <div>
          <div style={{ color: "#64748b", fontSize: "13px" }}>
            SELLER WORKSPACE / OVERVIEW
          </div>
          <h1 style={{ fontSize: "29px", margin: "7px 0", fontWeight: 800 }}>
            Dashboard
          </h1>
          <p style={{ color: "#64748b", margin: 0, fontSize: "14px" }}>
            Welcome back, {user.name}. Here is your business overview.
          </p>
        </div>

        <div
          style={{
            background: "#fff",
            padding: "10px 15px",
            border: "1px solid #e2e8f0",
            borderRadius: "10px",
            fontSize: "13px",
            color: "#475569",
          }}
        >
          <span style={{ color: "#16a34a" }}>●</span> Live database overview
        </div>
      </header>

      <section
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
          gap: "16px",
        }}
      >
        {stats.map((stat) => (
          <div
            key={stat.label}
            style={{
              background: "#fff",
              border: "1px solid #e5eaf1",
              borderRadius: "14px",
              padding: "20px",
              boxShadow: "0 3px 12px rgba(15,23,42,0.03)",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <span style={{ color: "#64748b", fontSize: "13px" }}>
                {stat.label}
              </span>
              <span
                style={{
                  background: `${stat.color}15`,
                  color: stat.color,
                  width: "34px",
                  height: "34px",
                  borderRadius: "10px",
                  display: "grid",
                  placeItems: "center",
                  fontWeight: 800,
                }}
              >
                {stat.icon}
              </span>
            </div>
            <div
              style={{
                fontSize: "29px",
                fontWeight: 800,
                margin: "13px 0 5px",
              }}
            >
              {stat.value}
            </div>
            <div style={{ fontSize: "12px", color: "#94a3b8" }}>
              {stat.note}
            </div>
          </div>
        ))}
      </section>

      <section
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
          gap: "16px",
          marginTop: "18px",
        }}
      >
        <div
          style={{
            background: "#111827",
            color: "#fff",
            borderRadius: "14px",
            padding: "22px",
          }}
        >
          <div style={{ color: "#cbd5e1", fontSize: "13px" }}>
            Delivered Order Revenue
          </div>
          <div style={{ fontSize: "30px", fontWeight: 800, marginTop: "10px" }}>
            {money(revenueValue)}
          </div>
          <div style={{ color: "#94a3b8", fontSize: "12px", marginTop: "7px" }}>
            Sum of delivered orders only
          </div>
        </div>

        <div
          style={{
            background: "#fff",
            border: "1px solid #e5eaf1",
            borderRadius: "14px",
            padding: "22px",
          }}
        >
          <div style={{ color: "#64748b", fontSize: "13px" }}>
            Total Customers
          </div>
          <div style={{ fontSize: "30px", fontWeight: 800, marginTop: "10px" }}>
            {customers.toLocaleString("en-IN")}
          </div>
          <div style={{ color: "#94a3b8", fontSize: "12px", marginTop: "7px" }}>
            Customers in your account
          </div>
        </div>

        <div
          style={{
            background: "#fff",
            border: "1px solid #e5eaf1",
            borderRadius: "14px",
            padding: "22px",
          }}
        >
          <div style={{ color: "#64748b", fontSize: "13px" }}>
            AI Calls
          </div>
          <div style={{ fontSize: "30px", fontWeight: 800, marginTop: "10px" }}>
            {totalCalls.toLocaleString("en-IN")}
          </div>
          <div style={{ color: "#64748b", fontSize: "12px", marginTop: "7px" }}>
            {completedCalls} completed · {callSuccessRate}% completion
          </div>
        </div>

        <div
          style={{
            background: "#fff",
            border: "1px solid #e5eaf1",
            borderRadius: "14px",
            padding: "22px",
          }}
        >
          <div style={{ color: "#64748b", fontSize: "13px" }}>
            WhatsApp Messages
          </div>
          <div style={{ fontSize: "30px", fontWeight: 800, marginTop: "10px" }}>
            {totalMessages.toLocaleString("en-IN")}
          </div>
          <div style={{ color: "#64748b", fontSize: "12px", marginTop: "7px" }}>
            {deliveredMessages} delivered/read · {whatsappDeliveryRate}% rate
          </div>
        </div>
      </section>

      <section
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(0, 1.7fr) minmax(250px, 1fr)",
          gap: "18px",
          marginTop: "22px",
        }}
      >
        <div
          style={{
            background: "#fff",
            border: "1px solid #e5eaf1",
            borderRadius: "14px",
            padding: "20px",
            minWidth: 0,
          }}
        >
          <h2 style={{ fontSize: "17px", margin: "0 0 18px" }}>
            Recent Orders
          </h2>

          {recentOrders.length === 0 ? (
            <div
              style={{
                padding: "35px 10px",
                textAlign: "center",
                color: "#94a3b8",
                fontSize: "14px",
              }}
            >
              No orders yet. Your orders will appear here when added.
            </div>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  textAlign: "left",
                  fontSize: "13px",
                  minWidth: "520px",
                }}
              >
                <thead>
                  <tr style={{ color: "#64748b", background: "#f8fafc" }}>
                    {["Order", "Customer", "Date", "Amount", "Status"].map(
                      (heading) => (
                        <th
                          key={heading}
                          style={{
                            padding: "12px 10px",
                            fontWeight: 600,
                          }}
                        >
                          {heading}
                        </th>
                      ),
                    )}
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => (
                    <tr
                      key={order.id}
                      style={{ borderTop: "1px solid #eef2f7" }}
                    >
                      <td style={{ padding: "14px 10px", fontWeight: 700 }}>
                        {order.orderNumber}
                      </td>
                      <td style={{ padding: "14px 10px" }}>
                        <div>{order.customer.name}</div>
                        <div style={{ color: "#94a3b8", fontSize: "11px" }}>
                          {order.customer.phone}
                        </div>
                      </td>
                      <td style={{ padding: "14px 10px", whiteSpace: "nowrap" }}>
                        {date(order.createdAt)}
                      </td>
                      <td style={{ padding: "14px 10px", whiteSpace: "nowrap" }}>
                        {money(Number(order.totalAmount))}
                      </td>
                      <td style={{ padding: "14px 10px" }}>
                        <span
                          style={{
                            color: statusColor(order.status),
                            background: `${statusColor(order.status)}12`,
                            padding: "5px 8px",
                            borderRadius: "20px",
                            fontSize: "11px",
                            fontWeight: 700,
                            whiteSpace: "nowrap",
                          }}
                        >
                          {prettyStatus(order.status)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div
          style={{
            background: "#fff",
            border: "1px solid #e5eaf1",
            borderRadius: "14px",
            padding: "20px",
          }}
        >
          <h2 style={{ fontSize: "17px", margin: "0 0 18px" }}>
            Order Status
          </h2>

          {statusGroups.length === 0 ? (
            <p style={{ color: "#94a3b8", fontSize: "13px" }}>
              Status breakdown will appear when you add orders.
            </p>
          ) : (
            <div style={{ display: "grid", gap: "15px" }}>
              {statusGroups.map((group) => {
                const count = group._count._all;
                const percentage =
                  totalOrders > 0 ? (count / totalOrders) * 100 : 0;

                return (
                  <div key={group.status}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        fontSize: "12px",
                        marginBottom: "7px",
                        gap: "8px",
                      }}
                    >
                      <span style={{ color: "#475569" }}>
                        {prettyStatus(group.status)}
                      </span>
                      <strong>{count}</strong>
                    </div>
                    <div
                      style={{
                        height: "7px",
                        background: "#eef2f7",
                        borderRadius: "10px",
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          height: "100%",
                          width: `${percentage}%`,
                          background: statusColor(group.status),
                          borderRadius: "10px",
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <p
        style={{
          textAlign: "center",
          color: "#94a3b8",
          fontSize: "11px",
          marginTop: "25px",
        }}
      >
        SellerSaathi AI · Dashboard data is scoped to your business account.
      </p>
    </div>
  );
}
