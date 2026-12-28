
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { z } from "zod";

export const dynamic = "force-dynamic";

const messageSchema = z.object({
  phone: z.string().trim().min(8).max(20),
  content: z.string().trim().min(1).max(4096),
  customerId: z.string().optional(),
  orderId: z.string().optional(),
  templateName: z.string().trim().max(100).optional(),
});

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser();

    if (!user?.sellerId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const params = request.nextUrl.searchParams;
    const search = params.get("search")?.trim() || "";
    const status = params.get("status");

    const messages = await prisma.whatsAppMessage.findMany({
      where: {
        sellerId: user.sellerId,
        ...(status ? { status: status as never } : {}),
        ...(search
          ? {
              OR: [
                { phone: { contains: search } },
                { content: { contains: search, mode: "insensitive" } },
                { templateName: { contains: search, mode: "insensitive" } },
                {
                  customer: {
                    name: { contains: search, mode: "insensitive" },
                  },
                },
              ],
            }
          : {}),
      },
      include: {
        customer: { select: { name: true, phone: true } },
        order: { select: { orderNumber: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 200,
    });

    return NextResponse.json({ messages });
  } catch (error) {
    console.error("WhatsApp GET error:", error);
    return NextResponse.json(
      { error: "Unable to load WhatsApp messages." },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();

    if (!user?.sellerId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const parsed = messageSchema.safeParse(await request.json());

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid message details.", details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const data = parsed.data;

    if (data.customerId) {
      const customer = await prisma.customer.findFirst({
        where: { id: data.customerId, sellerId: user.sellerId },
        select: { id: true },
      });

      if (!customer) {
        return NextResponse.json(
          { error: "Customer not found." },
          { status: 404 },
        );
      }
    }

    if (data.orderId) {
      const order = await prisma.order.findFirst({
        where: { id: data.orderId, sellerId: user.sellerId },
        select: { id: true },
      });

      if (!order) {
        return NextResponse.json(
          { error: "Order not found." },
          { status: 404 },
        );
      }
    }

    const message = await prisma.whatsAppMessage.create({
      data: {
        sellerId: user.sellerId,
        phone: data.phone,
        content: data.content,
        customerId: data.customerId,
        orderId: data.orderId,
        templateName: data.templateName || undefined,
        status: "QUEUED",
      },
    });

    return NextResponse.json(
      {
        message: "WhatsApp message queued. Connect a WhatsApp provider to send it.",
        record: message,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("WhatsApp POST error:", error);
    return NextResponse.json(
      { error: "Unable to create WhatsApp message." },
      { status: 500 },
    );
  }
}
