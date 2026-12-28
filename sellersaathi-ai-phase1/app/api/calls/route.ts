import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { z } from "zod";

export const dynamic = "force-dynamic";

const createCallSchema = z.object({
  phone: z.string().trim().min(8).max(20),
  customerId: z.string().optional(),
  orderId: z.string().optional(),
  language: z.enum(["HINDI", "ENGLISH", "HINGLISH"]).default("HINGLISH"),
  provider: z.string().optional(),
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

    const calls = await prisma.aICall.findMany({
      where: {
        sellerId: user.sellerId,
        ...(status ? { status: status as never } : {}),
        ...(search
          ? {
              OR: [
                { phone: { contains: search } },
                { providerCallId: { contains: search } },
                { customer: { name: { contains: search, mode: "insensitive" } } },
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

    return NextResponse.json({ calls });
  } catch (error) {
    console.error("Calls GET error:", error);
    return NextResponse.json(
      { error: "Unable to load call history." },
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

    const parsed = createCallSchema.safeParse(await request.json());

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid call details.", details: parsed.error.flatten() },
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

    const call = await prisma.aICall.create({
      data: {
        sellerId: user.sellerId,
        phone: data.phone,
        customerId: data.customerId,
        orderId: data.orderId,
        language: data.language,
        provider: data.provider,
        status: "QUEUED",
      },
    });

    return NextResponse.json(
      {
        message: "Call request queued. Connect a voice provider to initiate real calls.",
        call,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Calls POST error:", error);
    return NextResponse.json(
      { error: "Unable to create call request." },
      { status: 500 },
    );
  }
}