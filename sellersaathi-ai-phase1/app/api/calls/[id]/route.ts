import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { z } from "zod";

const updateCallSchema = z.object({
  status: z.enum([
    "QUEUED",
    "INITIATED",
    "RINGING",
    "ANSWERED",
    "COMPLETED",
    "FAILED",
    "NO_ANSWER",
    "BUSY",
  ]),
  providerCallId: z.string().optional(),
  duration: z.number().int().min(0).optional(),
  recordingUrl: z.string().url().optional(),
  transcript: z.string().optional(),
  summary: z.string().optional(),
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
    const parsed = updateCallSchema.safeParse(await request.json());

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid call update.", details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const existing = await prisma.aICall.findFirst({
      where: { id, sellerId: user.sellerId },
    });

    if (!existing) {
      return NextResponse.json({ error: "Call not found." }, { status: 404 });
    }

    const data = parsed.data;
    const now = new Date();

    const call = await prisma.aICall.update({
      where: { id },
      data: {
        status: data.status,
        providerCallId: data.providerCallId,
        duration: data.duration,
        recordingUrl: data.recordingUrl,
        transcript: data.transcript,
        summary: data.summary,
        failureReason: data.failureReason,
        startedAt:
          data.status === "INITIATED" && !existing.startedAt
            ? now
            : existing.startedAt,
        completedAt:
          ["COMPLETED", "FAILED", "NO_ANSWER", "BUSY"].includes(data.status)
            ? now
            : existing.completedAt,
      },
    });

    return NextResponse.json({ call });
  } catch (error) {
    console.error("Call PATCH error:", error);
    return NextResponse.json(
      { error: "Unable to update call." },
      { status: 500 },
    );
  }
}