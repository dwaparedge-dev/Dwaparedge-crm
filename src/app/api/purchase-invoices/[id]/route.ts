import { NextResponse } from "next/server";
import { assertSameOrigin, errorResponse, readJson } from "@/lib/http";
import { requireUser } from "@/lib/auth/current-user";
import { uuid } from "@/lib/validation";
import { updatePurchaseInvoiceSchema } from "@/features/purchase-invoices/schema";
import { deletePurchaseInvoice, getPurchaseInvoice, updatePurchaseInvoice } from "@/features/purchase-invoices/service";

type Ctx = RouteContext<"/api/purchase-invoices/[id]">;

export async function GET(_request: Request, ctx: Ctx) {
  try {
    await requireUser();
    const id = uuid.parse((await ctx.params).id);
    return NextResponse.json(await getPurchaseInvoice(id));
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PATCH(request: Request, ctx: Ctx) {
  try {
    assertSameOrigin(request);
    const user = await requireUser();
    const id = uuid.parse((await ctx.params).id);
    const input = updatePurchaseInvoiceSchema.parse(await readJson(request));
    await updatePurchaseInvoice(id, input, user.id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(request: Request, ctx: Ctx) {
  try {
    assertSameOrigin(request);
    const user = await requireUser();
    const id = uuid.parse((await ctx.params).id);
    await deletePurchaseInvoice(id, user.id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
