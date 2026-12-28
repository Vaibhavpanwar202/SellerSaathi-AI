
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { z } from "zod";

export const dynamic = "force-dynamic";

const schema = z.object({
  provider: z.string().trim().min(2).max(60),
  name: z.string().trim().min(2).max(100),
  credentials: z.record(z.string(), z.string()).optional(),
  isActive: z.boolean().default(false),
});

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user?.sellerId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const integrations = await prisma.integration.findMany({
      where: { sellerId: user.sellerId },
      orderBy: { updatedAt: "desc" },
    });

    return NextResponse.json({
      integrations: integrations.map((item) => ({
        id: item.id,
        provider: item.provider,
        name: item.name,
        isActive: item.isActive,
        configured: Boolean(item.credentials),
        updatedAt: item.updatedAt,
      })),
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Unable to load integrations." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user?.sellerId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid integration details." }, { status: 400 });
    }

    const data = parsed.data;

    const integration = await prisma.integration.upsert({
      where: {
        sellerId_provider: {
          sellerId: user.sellerId,
          provider: data.provider,
        },
      },
      create: {
        sellerId: user.sellerId,
        provider: data.provider,
        name: data.name,
        credentials: data.credentials ? data.credentials as never : undefined,
        isActive: data.isActive,
      },
      update: {
        name: data.name,
        ...(data.credentials ? { credentials: data.credentials as never } : {}),
        isActive: data.isActive,
      },
    });

    return NextResponse.json({
      message: "Integration settings saved.",
      integration: {
        id: integration.id,
        provider: integration.provider,
        name: integration.name,
        isActive: integration.isActive,
        configured: Boolean(integration.credentials),
      },
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Unable to save integration." }, { status: 500 });
  }
}
