import { NextResponse } from "next/server";
import { assertSameOrigin, errorResponse, readJson } from "@/lib/http";
import { requireUser } from "@/lib/auth/current-user";
import { uploadUrlRequestSchema } from "@/features/purchase-invoices/schema";
import { requestPurchaseUploadUrl } from "@/features/purchase-invoices/service";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    await requireUser();
    const { fileName } = uploadUrlRequestSchema.parse(await readJson(request));
    return NextResponse.json(await requestPurchaseUploadUrl(fileName));
  } catch (error) {
    return errorResponse(error);
  }
}
