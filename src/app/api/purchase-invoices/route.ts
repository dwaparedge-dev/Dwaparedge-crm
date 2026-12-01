import { NextResponse, type NextRequest } from "next/server";
import { assertSameOrigin, errorResponse, readJson } from "@/lib/http";
import { requireUser } from "@/lib/auth/current-user";
import { listPurchaseInvoicesSchema, purchaseInvoiceSchema } from "@/features/purchase-invoices/schema";
import { createPurchaseInvoice, listPurchaseInvoices } from "@/features/purchase-invoices/service";

export async function GET(request: NextRequest) {
  try {
    await requireUser();
    const params = listPurchaseInvoicesSchema.parse(Object.fromEntries(request.nextUrl.searchParams));
    return NextResponse.json(await listPurchaseInvoices(params));
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const user = await requireUser();
    const input = purchaseInvoiceSchema.parse(await readJson(request));
    return NextResponse.json(await createPurchaseInvoice(input, user.id), { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
