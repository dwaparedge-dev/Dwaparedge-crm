import { NextResponse, type NextRequest } from "next/server";
import { errorResponse } from "@/lib/http";
import { requireUser } from "@/lib/auth/current-user";
import { todayIST } from "@/lib/dates";
import { listPurchaseInvoicesSchema } from "@/features/purchase-invoices/schema";
import { exportPurchaseInvoicesCsv } from "@/features/purchase-invoices/service";

export async function GET(request: NextRequest) {
  try {
    await requireUser();
    const params = listPurchaseInvoicesSchema.parse(Object.fromEntries(request.nextUrl.searchParams));
    const csv = await exportPurchaseInvoicesCsv(params);
    const fileName = `purchase-invoices-${params.from ?? "all"}-to-${params.to ?? todayIST()}.csv`;
    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${fileName}"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    return errorResponse(error);
  }
}
