import type { InquiryStatus, InquiryType, Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";
import { can } from "@/lib/permissions";
import { INQUIRY_STATUS_LABEL, INQUIRY_TYPE_LABEL } from "@/lib/constants";
import { formatJalali } from "@/lib/format";

function safeCsvCell(value: unknown): string {
  const raw = value === null || value === undefined ? "" : String(value);
  const formulaNeutralized = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${formulaNeutralized.replace(/"/g, '""')}"`;
}

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user || !can(user.role, "inquiries.view")) {
    return new Response("forbidden", { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const statusParam = searchParams.get("status") ?? "";
  const typeParam = searchParams.get("type") ?? "";
  const term = (searchParams.get("q") ?? "").trim().slice(0, 80);

  const where: Prisma.InquiryWhereInput = {
    ...(statusParam && statusParam in INQUIRY_STATUS_LABEL ? { status: statusParam as InquiryStatus } : {}),
    ...(typeParam && typeParam in INQUIRY_TYPE_LABEL ? { type: typeParam as InquiryType } : {}),
    ...(term
      ? {
          OR: [
            { name: { contains: term, mode: "insensitive" } },
            { phone: { contains: term } },
            { trackingCode: { contains: term, mode: "insensitive" } },
            { productNameText: { contains: term, mode: "insensitive" } },
            { company: { contains: term, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const rows = await prisma.inquiry.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: 1000,
    select: {
      trackingCode: true,
      type: true,
      status: true,
      name: true,
      phone: true,
      company: true,
      city: true,
      productNameText: true,
      specsText: true,
      quantity: true,
      unit: true,
      createdAt: true,
    },
  });

  const headers = [
    "کد پیگیری",
    "نوع درخواست",
    "وضعیت",
    "نام",
    "تلفن",
    "شرکت",
    "شهر",
    "محصول",
    "مشخصات",
    "مقدار",
    "واحد",
    "تاریخ ثبت",
  ];

  const lines = [
    headers.map(safeCsvCell).join(","),
    ...rows.map((row) =>
      [
        row.trackingCode,
        INQUIRY_TYPE_LABEL[row.type],
        INQUIRY_STATUS_LABEL[row.status],
        row.name,
        row.phone,
        row.company ?? "",
        row.city ?? "",
        row.productNameText ?? "",
        row.specsText ?? "",
        row.quantity ?? "",
        row.unit ?? "",
        formatJalali(row.createdAt, true),
      ]
        .map(safeCsvCell)
        .join(","),
    ),
  ];

  const csvBody = `\uFEFF${lines.join("\r\n")}`;
  const dateTag = new Date().toISOString().slice(0, 10);

  return new Response(csvBody, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="ahanagrin-inquiries-${dateTag}.csv"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
