import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

const productSchema = z.object({
  sku: z.string().trim().min(1).max(100),
  name: z.string().trim().min(1).max(200),
  description: z.string().trim().max(2000).optional().default(""),
  price: z.coerce.number().positive(),
  stock: z.coerce.number().int().min(0),
});

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser();

    if (!user?.sellerId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const search = request.nextUrl.searchParams.get("search")?.trim() ?? "";
    const includeInactive =
      request.nextUrl.searchParams.get("includeInactive") === "true";

    const products = await prisma.product.findMany({
      where: {
        sellerId: user.sellerId,
        ...(includeInactive ? {} : { isActive: true }),
        ...(search
          ? {
              OR: [
                { name: { contains: search, mode: "insensitive" } },
                { sku: { contains: search, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      orderBy: { createdAt: "desc" },
      take: 300,
    });

    return NextResponse.json({ products });
  } catch (error) {
    console.error("Products GET error:", error);
    return NextResponse.json(
      { error: "Unable to fetch products" },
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

    const parsed = productSchema.safeParse(await request.json());

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid product details" },
        { status: 400 },
      );
    }

    const data = parsed.data;

    const existing = await prisma.product.findUnique({
      where: {
        sellerId_sku: {
          sellerId: user.sellerId,
          sku: data.sku,
        },
      },
    });

    if (existing) {
      return NextResponse.json(
        { error: "This SKU already exists in your product catalogue." },
        { status: 409 },
      );
    }

    const product = await prisma.product.create({
      data: {
        sellerId: user.sellerId,
        sku: data.sku,
        name: data.name,
        description: data.description || null,
        price: data.price,
        stock: data.stock,
      },
    });

    return NextResponse.json({ product }, { status: 201 });
  } catch (error) {
    console.error("Products POST error:", error);
    return NextResponse.json(
      { error: "Unable to create product" },
      { status: 500 },
    );
  }
}