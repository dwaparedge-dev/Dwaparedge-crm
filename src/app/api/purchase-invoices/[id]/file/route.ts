import { NextResponse, type NextRequest } from "next/server";
import { errorResponse } from "@/lib/http";
import { requireUser } from "@/lib/auth/current-user";
import { AppError } from "@/lib/auth/errors";
import { uuid } from "@/lib/validation";
import { downloadStorageObject } from "@/lib/supabase-storage";
import { getPurchaseInvoice } from "@/features/purchase-invoices/service";

type Ctx = RouteContext<"/api/purchase-invoices/[id]/file">;

export async function GET(request: NextRequest, ctx: Ctx) {
  try {
    await requireUser();
    const id = uuid.parse((await ctx.params).id);
    const row = await getPurchaseInvoice(id);
    if (!row.storage_key) {
      throw new AppError("No file attached to this purchase invoice", 404, "NOT_FOUND");
    }
    const { bytes, contentType } = await downloadStorageObject(row.storage_key);
    const mime = row.mime_type ?? contentType ?? "application/octet-stream";
    const fileName = row.file_name ?? "purchase-invoice";
    const inline = request.nextUrl.searchParams.get("download") !== "1" && /^(application\/pdf|image\/)/.test(mime);
    const ascii = fileName.replace(/[^A-Za-z0-9._-]+/g, "_");

    return new NextResponse(new Uint8Array(bytes), {
      headers: {
        "Content-Type": mime,
        "Content-Disposition": `${inline ? "inline" : "attachment"}; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(fileName)}`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    return errorResponse(error);
  }
}
