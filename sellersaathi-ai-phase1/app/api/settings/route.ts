
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { z } from "zod";

export const dynamic = "force-dynamic";

const schema = z.object({
  businessName: z.string().trim().min(2).max(120).optional(),
  phone: z.string().trim().max(20).optional(),
  email: z.string().trim().email().optional().or(z.literal("")),
  website: z.string().trim().max(200).optional(),
  address: z.string().trim().max(300).optional(),
  city: z.string().trim().max(100).optional(),
  state: z.string().trim().max(100).optional(),
  pincode: z.string().trim().max(15).optional(),
  language: z.enum(["en", "hi"]).optional(),
  currency: z.enum(["INR", "USD"]).optional(),
});

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user?.sellerId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const [seller, settings] = await Promise.all([
      prisma.seller.findUnique({ where: { id: user.sellerId } }),
      prisma.sellerSettings.findMany({ where: { sellerId: user.sellerId } }),
    ]);

    if (!seller) {
      return NextResponse.json({ error: "Seller profile not found." }, { status: 404 });
    }

    const preferences = Object.fromEntries(
      settings.map((item) => [item.key, item.value]),
    );

    return NextResponse.json({
      profile: {
        businessName: seller.businessName,
        phone: seller.phone || "",
        email: seller.email || user.email,
        website: seller.website || "",
        address: seller.address || "",
        city: seller.city || "",
        state: seller.state || "",
        pincode: seller.pincode || "",
        currency: seller.currency,
      },
      preferences,
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Unable to load settings." }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user?.sellerId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid settings." }, { status: 400 });
    }

    const data = parsed.data;
    const { language, ...profile } = data;

    await prisma.$transaction(async (tx) => {
      if (Object.keys(profile).length) {
        await tx.seller.update({
          where: { id: user.sellerId },
          data: profile,
        });
      }

      if (language) {
        await tx.sellerSettings.upsert({
          where: {
            sellerId_key: {
              sellerId: user.sellerId!,
              key: "language",
            },
          },
          create: {
            sellerId: user.sellerId!,
            key: "language",
            value: language,
          },
          update: { value: language },
        });
      }
    });

    return NextResponse.json({ message: "Settings saved successfully." });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Unable to save settings." }, { status: 500 });
  }
}
