import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export const runtime = "nodejs";

type CsvRow = Record<string, string>;

function parseCsvLine(line: string): string[] {
  const values: string[] = [];
  let value = "";
  let quoted = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];

    if (char === '"') {
      if (quoted && line[i + 1] === '"') {
        value += '"';
        i++;
      } else {
        quoted = !quoted;
      }
    } else if (char === "," && !quoted) {
      values.push(value.trim());
      value = "";
    } else {
      value += char;
    }
  }

  values.push(value.trim());
  return values;
}

function parseCsv(content: string): CsvRow[] {
  const lines = content
    .replace(/^\uFEFF/, "")
    .split(/\r?\n/)
    .filter((line) => line.trim().length > 0);

  if (lines.length < 2) return [];

  const headers = parseCsvLine(lines[0]).map((header) =>
    header.trim().replace(/^"|"$/g, ""),
  );

  return lines.slice(1).map((line) => {
    const values = parseCsvLine(line);
    const row: CsvRow = {};

    headers.forEach((header, index) => {
      row[header] = values[index] ?? "";
    });

    return row;
  });
}

function normalizePhone(phone: string) {
  return phone.replace(/\s+/g, "").trim();
}

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();

    if (!user?.sellerId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Please upload a CSV file." },
        { status: 400 },
      );
    }

    if (!file.name.toLowerCase().endsWith(".csv")) {
      return NextResponse.json(
        { error: "Only .csv files are supported." },
        { status: 400 },
      );
    }

    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { error: "CSV file must be smaller than 5 MB." },
        { status: 400 },
      );
    }

    const content = await file.text();
    const rows = parseCsv(content);

    if (rows.length === 0) {
      return NextResponse.json(
        { error: "CSV has no order rows." },
        { status: 400 },
      );
    }

    if (rows.length > 500) {
      return NextResponse.json(
        { error: "Maximum 500 orders can be imported in one upload." },
        { status: 400 },
      );
    }

    const requiredHeaders = [
      "orderNumber",
      "customerName",
      "phone",
      "totalAmount",
    ];

    const headers = Object.keys(rows[0] ?? {});
    const missingHeaders = requiredHeaders.filter(
      (header) => !headers.includes(header),
    );

    if (missingHeaders.length > 0) {
      return NextResponse.json(
        {
          error: `Missing required CSV columns: ${missingHeaders.join(", ")}`,
        },
        { status: 400 },
      );
    }

    const report: {
      row: number;
      orderNumber: string;
      status: "imported" | "skipped" | "failed";
      reason: string;
    }[] = [];

    for (let index = 0; index < rows.length; index++) {
      const row = rows[index];
      const rowNumber = index + 2;
      const orderNumber = row.orderNumber?.trim() ?? "";
      const customerName = row.customerName?.trim() ?? "";
      const phone = normalizePhone(row.phone ?? "");
      const email = row.email?.trim().toLowerCase() ?? "";
      const amount = Number(row.totalAmount);

      if (!orderNumber || !customerName || !phone || !row.totalAmount) {
        report.push({
          row: rowNumber,
          orderNumber,
          status: "failed",
          reason: "Order number, customer name, phone and amount are required.",
        });
        continue;
      }

      if (!Number.isFinite(amount) || amount <= 0) {
        report.push({
          row: rowNumber,
          orderNumber,
          status: "failed",
          reason: "Total amount must be a valid positive number.",
        });
        continue;
      }

      if (!/^[+0-9()-]{7,20}$/.test(phone)) {
        report.push({
          row: rowNumber,
          orderNumber,
          status: "failed",
          reason: "Phone number format is invalid.",
        });
        continue;
      }

      if (email && !isValidEmail(email)) {
        report.push({
          row: rowNumber,
          orderNumber,
          status: "failed",
          reason: "Email address is invalid.",
        });
        continue;
      }

      const paymentMethod = (row.paymentMethod || "COD")
        .trim()
        .toUpperCase();

      const shippingMethod = (row.shippingMethod || "SELF_SHIP")
        .trim()
        .toUpperCase();

      if (!["COD", "PREPAID", "PARTIAL"].includes(paymentMethod)) {
        report.push({
          row: rowNumber,
          orderNumber,
          status: "failed",
          reason: "paymentMethod must be COD, PREPAID or PARTIAL.",
        });
        continue;
      }

      if (!["SELF_SHIP", "EASY_SHIP", "OTHER"].includes(shippingMethod)) {
        report.push({
          row: rowNumber,
          orderNumber,
          status: "failed",
          reason: "shippingMethod must be SELF_SHIP, EASY_SHIP or OTHER.",
        });
        continue;
      }

      try {
        const existing = await prisma.order.findUnique({
          where: {
            sellerId_orderNumber: {
              sellerId: user.sellerId,
              orderNumber,
            },
          },
          select: { id: true },
        });

        if (existing) {
          report.push({
            row: rowNumber,
            orderNumber,
            status: "skipped",
            reason: "Duplicate order number already exists.",
          });
          continue;
        }

        await prisma.$transaction(async (tx) => {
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
                name: customerName,
                phone,
                email: email || null,
                address: row.address?.trim() || null,
                city: row.city?.trim() || null,
                state: row.state?.trim() || null,
                pincode: row.pincode?.trim() || null,
              },
            });
          }

          const order = await tx.order.create({
            data: {
              sellerId: user.sellerId!,
              customerId: customer.id,
              orderNumber,
              status: "NEW",
              paymentMethod: paymentMethod as
                | "COD"
                | "PREPAID"
                | "PARTIAL",
              paymentStatus:
                paymentMethod === "PREPAID" ? "PAID" : "PENDING",
              shippingMethod: shippingMethod as
                | "SELF_SHIP"
                | "EASY_SHIP"
                | "OTHER",
              subtotal: amount,
              totalAmount: amount,
              shippingAddress: row.address?.trim() || null,
              city: row.city?.trim() || null,
              state: row.state?.trim() || null,
              pincode: row.pincode?.trim() || null,
              notes: row.notes?.trim() || null,
            },
          });

          await tx.customer.update({
            where: { id: customer.id },
            data: { totalOrders: { increment: 1 } },
          });

          await tx.orderHistory.create({
            data: {
              orderId: order.id,
              newStatus: "NEW",
              note: "Order imported through CSV.",
            },
          });
        });

        report.push({
          row: rowNumber,
          orderNumber,
          status: "imported",
          reason: "Order imported successfully.",
        });
      } catch (error) {
        console.error(`CSV import row ${rowNumber} failed:`, error);

        report.push({
          row: rowNumber,
          orderNumber,
          status: "failed",
          reason: "Could not save this order. Check for duplicate data or invalid values.",
        });
      }
    }

    return NextResponse.json({
      message: "CSV import processing completed.",
      summary: {
        total: rows.length,
        imported: report.filter((item) => item.status === "imported").length,
        skipped: report.filter((item) => item.status === "skipped").length,
        failed: report.filter((item) => item.status === "failed").length,
      },
      report,
    });
  } catch (error) {
    console.error("CSV import error:", error);
    return NextResponse.json(
      { error: "Unable to process CSV import." },
      { status: 500 },
    );
  }
}