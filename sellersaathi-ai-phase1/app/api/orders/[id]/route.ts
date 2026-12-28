
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

const schema = z.object({
  status: z.enum([
    "NEW",
    "CONFIRMED",
    "PROCESSING",
    "SHIPPED",
    "OUT_FOR_DELIVERY",
    "DELIVERED",
    "FAILED",
    "CANCELLED",
    "RETURNED",
    "RTO",
  ]),
  note: z.string().max(500).optional(),
});

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const user = await getCurrentUser();

    if (!user?.sellerId) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const parsed = schema.safeParse(await request.json());

    if (!parsed.success) {
      return NextResponse.json({ message: "Invalid status." }, { status: 400 });
    }

    const existing = await prisma.order.findFirst({
      where: { id, sellerId: user.sellerId },
      select: { id: true, status: true },
    });

    if (!existing) {
      return NextResponse.json({ message: "Order not found." }, { status: 404 });
    }

    const updated = await prisma.$transaction(async (tx) => {
      const order = await tx.order.update({
        where: { id: existing.id },
        data: {
          status: parsed.data.status,
          ...(parsed.data.status === "DELIVERED"
            ? { deliveredAt: new Date() }
            : {}),
        },
      });

      if (existing.status !== parsed.data.status) {
        await tx.orderHistory.create({
          data: {
            orderId: id,
            previousStatus: existing.status,
            newStatus: parsed.data.status,
            note: parsed.data.note || "Status updated",
            changedBy: user.id,
          },
        });
      }

      return order;
    });

    return NextResponse.json({
      success: true,
      message: "Order status updated.",
      order: updated,
    });
  } catch (error) {
    console.error("Order PATCH error:", error);
    return NextResponse.json({ message: "Unable to update order." }, { status: 500 });
  }
}
