import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { assertSameOrigin, errorResponse } from "@/lib/http";
import { requireUser } from "@/lib/auth/current-user";
import { AppError } from "@/lib/auth/errors";
import { todayIST } from "@/lib/dates";
import { uploadStorageObject } from "@/lib/supabase-storage";
import { PURCHASE_FILE_MAX_BYTES, PURCHASE_MIME_BY_EXT, purchaseFileExtension } from "@/features/purchase-invoices/schema";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request, { multipart: true });
    await requireUser();

    let form: FormData;
    try {
      form = await request.formData();
    } catch {
      throw new AppError("Request body must be a valid form upload", 400, "BAD_REQUEST");
    }

    const file = form.get("file");
    if (!(file instanceof File)) {
      throw new AppError("Choose a file to upload", 422, "VALIDATION_ERROR");
    }

    const ext = purchaseFileExtension(file.name);
    const mimeType = PURCHASE_MIME_BY_EXT[ext];
    if (!mimeType) {
      throw new AppError("Upload a PDF or image (PNG, JPG, WEBP)", 422, "VALIDATION_ERROR");
    }
    if (file.size === 0) {
      throw new AppError("The file is empty", 422, "VALIDATION_ERROR");
    }
    if (file.size > PURCHASE_FILE_MAX_BYTES) {
      throw new AppError("The file is larger than 4 MB", 413, "FILE_TOO_LARGE");
    }

    const [year, month] = todayIST().split("-");
    const storageKey = `${year}/${month}/${randomUUID()}.${ext}`;
    const bytes = Buffer.from(await file.arrayBuffer());
    await uploadStorageObject(storageKey, bytes, mimeType);

    return NextResponse.json({
      storageKey,
      fileName: file.name.slice(-200),
      mimeType,
      sizeBytes: bytes.length,
    });
  } catch (error) {
    return errorResponse(error);
  }
}
