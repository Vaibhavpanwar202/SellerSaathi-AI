import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser();

    if (!user?.sellerId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const sellerId = user.sellerId;
    const params = request.nextUrl.searchParams;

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

    // Include the complete end date.
    end.setHours(23, 59, 59, 999);

    const dateFilter = {
      gte: start,
      lte: end,
    };

    const [
      orders,
      orderGroups,
      customerCount,
      calls,
      whatsapp,
    ] = await Promise.all([
      prisma.order.findMany({
        where: {
          sellerId,
          orderDate: dateFilter,
        },
        select: {
          id: true,
          orderNumber: true,
          status: true,
          totalAmount: true,
          paymentMethod: true,
          paymentStatus: true,
          orderDate: true,
          deliveredAt: true,
          customer: {
            select: { name: true },
          },
        },
        orderBy: { orderDate: "asc" },
        take: 10000,
      }),

      prisma.order.groupBy({
        by: ["status"],
        where: {
          sellerId,
          orderDate: dateFilter,
        },
        _count: { _all: true },
      }),

      prisma.customer.count({
        where: {
          sellerId,
          createdAt: dateFilter,
        },
      }),

      prisma.aICall.findMany({
        where: {
          sellerId,
          createdAt: dateFilter,
        },
        select: {
          status: true,
          duration: true,
        },
      }),

      prisma.whatsAppMessage.findMany({
        where: {
          sellerId,
          createdAt: dateFilter,
        },
        select: {
          status: true,
          messageType: true,
        },
      }),
    ]);

    const deliveredOrders = orders.filter(
      (order) => order.status === "DELIVERED",
    );

    const revenue = deliveredOrders.reduce(
      (sum, order) => sum + Number(order.totalAmount),
      0,
    );

    const totalOrders = orders.length;
    const delivered = deliveredOrders.length;
    const failed = orders.filter(
      (order) => order.status === "FAILED" || order.status === "RTO",
    ).length;

    const averageOrderValue =
      delivered > 0 ? revenue / delivered : 0;

    const callCompleted = calls.filter(
      (call) => call.status === "COMPLETED",
    ).length;

    const callFailed = calls.filter(
      (call) =>
        call.status === "FAILED" ||
        call.status === "NO_ANSWER" ||
        call.status === "BUSY",
    ).length;

    const callDuration = calls.reduce(
      (sum, call) => sum + (call.duration ?? 0),
      0,
    );

    const whatsappDelivered = whatsapp.filter(
      (message) =>
        message.status === "DELIVERED" || message.status === "READ",
    ).length;

    const whatsappRead = whatsapp.filter(
      (message) => message.status === "READ",
    ).length;

    const trendMap = new Map<
      string,
      { orders: number; revenue: number }
    >();

    for (const order of orders) {
      const date = new Date(order.orderDate).toISOString().slice(0, 10);
      const existing = trendMap.get(date) ?? {
        orders: 0,
        revenue: 0,
      };

      existing.orders += 1;

      if (order.status === "DELIVERED") {
        existing.revenue += Number(order.totalAmount);
      }

      trendMap.set(date, existing);
    }

    const trend = Array.from(trendMap.entries()).map(([date, value]) => ({
      date,
      orders: value.orders,
      revenue: value.revenue,
    }));

    const topCustomersMap = new Map<
      string,
      { name: string; orders: number; revenue: number }
    >();

    for (const order of orders) {
      if (order.status !== "DELIVERED") continue;

      const name = order.customer.name;
      const current = topCustomersMap.get(name) ?? {
        name,
        orders: 0,
        revenue: 0,
      };

      current.orders += 1;
      current.revenue += Number(order.totalAmount);
      topCustomersMap.set(name, current);
    }

    const topCustomers = Array.from(topCustomersMap.values())
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);

    return NextResponse.json({
      period: {
        start: start.toISOString(),
        end: end.toISOString(),
      },
      summary: {
        totalOrders,
        deliveredOrders: delivered,
        failedOrders: failed,
        revenue,
        averageOrderValue,
        newCustomers: customerCount,
        deliveryRate:
          totalOrders > 0 ? (delivered / totalOrders) * 100 : 0,
      },
      orderStatus: orderGroups.map((item) => ({
        status: item.status,
        count: item._count._all,
      })),
      calling: {
        total: calls.length,
        completed: callCompleted,
        failed: callFailed,
        completionRate:
          calls.length > 0 ? (callCompleted / calls.length) * 100 : 0,
        totalDurationSeconds: callDuration,
      },
      whatsapp: {
        total: whatsapp.length,
        delivered: whatsappDelivered,
        read: whatsappRead,
        failed: whatsapp.filter((item) => item.status === "FAILED").length,
        deliveryRate:
          whatsapp.length > 0
            ? (whatsappDelivered / whatsapp.length) * 100
            : 0,
      },
      trend,
      topCustomers,
    });
  } catch (error) {
    console.error("Analytics API error:", error);
    return NextResponse.json(
      { error: "Unable to generate analytics." },
      { status: 500 },
    );
  }
}