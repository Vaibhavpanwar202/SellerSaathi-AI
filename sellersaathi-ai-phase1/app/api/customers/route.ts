
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser();

    if (!user?.sellerId) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const search = request.nextUrl.searchParams.get("search")?.trim() || "";

    const customers = await prisma.customer.findMany({
      where: {
        sellerId: user.sellerId,
        ...(search
          ? {
              OR: [
                { name: { contains: search, mode: "insensitive" } },
                { phone: { contains: search } },
                { email: { contains: search, mode: "insensitive" } },
                { city: { contains: search, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      orderBy: { createdAt: "desc" },
      take: 300,
      select: {
        id: true,
        name: true,
        phone: true,
        email: true,
        city: true,
        state: true,
        totalOrders: true,
        totalSpent: true,
        createdAt: true,
      },
    });

    return NextResponse.json({ success: true, customers });
  } catch (error) {
    console.error("Customers GET error:", error);
    return NextResponse.json({ message: "Unable to load customers." }, { status: 500 });
  }
}
