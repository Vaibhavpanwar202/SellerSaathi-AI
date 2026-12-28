
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

const orderSchema = z.object({
  customerName: z.string().trim().min(2).max(100),
  phone: z.string().trim().min(10).max(20),
  email: z.string().trim().email().optional().or(z.literal("")),
  address: z.string().trim().max(500).optional(),
  city: z.string().trim().max(100).optional(),
  state: z.string().trim().max(100).optional(),
  pincode: z.string().trim().max(12).optional(),
  orderNumber: z.string().trim().min(2).max(80),
  totalAmount: z.coerce.number().positive().max(100000000),
  paymentMethod: z.enum(["COD", "PREPAID", "PARTIAL"]),
  shippingMethod: z.enum(["SELF_SHIP", "EASY_SHIP", "OTHER"]),
  notes: z.string().max(1000).optional(),
});

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user?.sellerId) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const search = request.nextUrl.searchParams.get("search")?.trim() || "";
    const status = request.nextUrl.searchParams.get("status") || "ALL";

    const orders = await prisma.order.findMany({
      where: {
        sellerId: user.sellerId,
        ...(status !== "ALL" ? { status: status as never } : {}),
        ...(search
          ? {
              OR: [
                { orderNumber: { contains: search, mode: "insensitive" } },
                { customer: { name: { contains: search, mode: "insensitive" } } },
                { customer: { phone: { contains: search } } },
              ],
            }
          : {}),
      },
      include: {
        customer: {
          select: { name: true, phone: true, email: true },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 200,
    });

    return NextResponse.json({ success: true, orders });
  } catch (error) {
    console.error("Orders GET error:", error);
    return NextResponse.json({ message: "Unable to load orders." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user?.sellerId) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const parsed = orderSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json(
        { message: "Please check the order details.", errors: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const data = parsed.data;
    const phone = data.phone.replace(/\s+/g, "");

    const existingOrder = await prisma.order.findUnique({
      where: {
        sellerId_orderNumber: {
          sellerId: user.sellerId,
          orderNumber: data.orderNumber,
        },
      },
    });

    if (existingOrder) {
      return NextResponse.json(
        { message: "This order number already exists." },
        { status: 409 },
      );
    }

    const order = await prisma.$transaction(async (tx) => {
      let customer = await tx.customer.findUnique({
        where: {
          sellerId_phone: {
            sellerId: user.sellerId!,
            phone,
          },
        },
      });

      if (!customer) {
        customer = await tx.customer.create({
          data: {
            sellerId: user.sellerId!,
            name: data.customerName,
            phone,
            email: data.email || null,
            address: data.address || null,
            city: data.city || null,
            state: data.state || null,
            pincode: data.pincode || null,
            totalOrders: 0,
          },
        });
      }

      const created = await tx.order.create({
        data: {
          sellerId: user.sellerId!,
          customerId: customer.id,
          orderNumber: data.orderNumber,
          status: "NEW",
          paymentMethod: data.paymentMethod,
          paymentStatus: data.paymentMethod === "PREPAID" ? "PAID" : "PENDING",
          shippingMethod: data.shippingMethod,
          subtotal: data.totalAmount,
          totalAmount: data.totalAmount,
          shippingAddress: data.address || null,
          city: data.city || null,
          state: data.state || null,
          pincode: data.pincode || null,
          notes: data.notes || null,
        },
        include: {
          customer: { select: { name: true, phone: true } },
        },
      });

      await tx.customer.update({
        where: { id: customer.id },
        data: {
          totalOrders: { increment: 1 },
          totalSpent: { increment: data.totalAmount },
        },
      });

      await tx.orderHistory.create({
        data: {
          orderId: created.id,
          newStatus: "NEW",
          note: "Order created",
          changedBy: user.id,
        },
      });

      return created;
    });

    return NextResponse.json(
      { success: true, message: "Order created successfully.", order },
      { status: 201 },
    );
  } catch (error) {
    console.error("Orders POST error:", error);
    return NextResponse.json({ message: "Unable to create order." }, { status: 500 });
  }
}
