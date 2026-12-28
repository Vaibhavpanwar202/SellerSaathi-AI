
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { z } from "zod";

const updateSchema = z.object({
  status: z.enum(["QUEUED", "SENT", "DELIVERED", "READ", "FAILED"]),
  provider: z.string().optional(),
  providerMessageId: z.string().optional(),
  failureReason: z.string().optional(),
});

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const user = await getCurrentUser();

    if (!user?.sellerId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const parsed = updateSchema.safeParse(await request.json());

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid message update.", details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const existing = await prisma.whatsAppMessage.findFirst({
      where: { id, sellerId: user.sellerId },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "WhatsApp message not found." },
        { status: 404 },
      );
    }

    const data = parsed.data;
    const now = new Date();

    const message = await prisma.whatsAppMessage.update({
      where: { id },
      data: {
        status: data.status,
        provider: data.provider,
        providerMessageId: data.providerMessageId,
        failureReason: data.failureReason,
        sentAt:
          ["SENT", "DELIVERED", "READ"].includes(data.status)
            ? existing.sentAt || now
            : existing.sentAt,
        deliveredAt:
          ["DELIVERED", "READ"].includes(data.status)
            ? existing.deliveredAt || now
            : existing.deliveredAt,
        readAt:
          data.status === "READ" ? existing.readAt || now : existing.readAt,
      },
    });

    return NextResponse.json({ message });
  } catch (error) {
    console.error("WhatsApp PATCH error:", error);
    return NextResponse.json(
      { error: "Unable to update WhatsApp message." },
      { status: 500 },
    );
  }
}
