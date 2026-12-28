import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

function csvCell(value: unknown): string {
  const text = String(value ?? "");
  return `"${text.replace(/"/g, '""')}"`;
}

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser();

    if (!user?.sellerId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const params = request.nextUrl.searchParams;
    const type = params.get("type") || "orders";

    const end = params.get("end")
      ? new Date(params.get("end")!)
      : new Date();

    const start = params.get("start")
      ? new Date(params.get("start")!)
      : new Date(end.getTime() - 29 * 24 * 60 * 60 * 1000);

    if (
      Number.isNaN(start.getTime()) ||
      Number.isNaN(end.getTime()) ||
      start > end
    ) {
      return NextResponse.json(
        { error: "Invalid date range." },
        { status: 400 },
      );
    }

    end.setHours(23, 59, 59, 999);

    const dateFilter = { gte: start, lte: end };
    let headers: string[];
    let rows: unknown[][];

    if (type === "orders") {
      const orders = await prisma.order.findMany({
        where: {
          sellerId: user.sellerId,
          orderDate: dateFilter,
        },
        include: {
          customer: {
            select: { name: true, phone: true, email: true },
          },
        },
        orderBy: { orderDate: "desc" },
        take: 10000,
      });

      headers = [
        "Order Number",
        "Customer",
        "Phone",
        "Email",
        "Status",
        "Payment Method",
        "Payment Status",
        "Shipping Method",
        "Amount",
        "Order Date",
      ];

      rows = orders.map((order) => [
        order.orderNumber,
        order.customer.name,
        order.customer.phone,
        order.customer.email,
        order.status,
        order.paymentMethod,
        order.paymentStatus,
        order.shippingMethod,
        Number(order.totalAmount).toFixed(2),
        order.orderDate.toISOString(),
      ]);
    } else if (type === "customers") {
      const customers = await prisma.customer.findMany({
        where: {
          sellerId: user.sellerId,
          createdAt: dateFilter,
        },
        orderBy: { createdAt: "desc" },
        take: 10000,
      });

      headers = [
        "Name",
        "Phone",
        "Email",
        "City",
        "State",
        "Total Orders",
        "Total Spent",
        "Created At",
      ];

      rows = customers.map((customer) => [
        customer.name,
        customer.phone,
        customer.email,
        customer.city,
        customer.state,
        customer.totalOrders,
        Number(customer.totalSpent).toFixed(2),
        customer.createdAt.toISOString(),
      ]);
    } else {
      return NextResponse.json(
        { error: "Supported report types are orders and customers." },
        { status: 400 },
      );
    }

    const csv = [
      headers.map(csvCell).join(","),
      ...rows.map((row) => row.map(csvCell).join(",")),
    ].join("\r\n");

    return new NextResponse("\uFEFF" + csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="sellersaathi-${type}-report.csv"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("Report export error:", error);
    return NextResponse.json(
      { error: "Unable to export report." },
      { status: 500 },
    );
  }
}