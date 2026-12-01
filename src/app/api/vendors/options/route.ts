import { NextResponse } from "next/server";
import { errorResponse } from "@/lib/http";
import { requireUser } from "@/lib/auth/current-user";
import { listVendorOptions } from "@/features/vendors/service";

export async function GET() {
  try {
    await requireUser();
    return NextResponse.json(await listVendorOptions());
  } catch (error) {
    return errorResponse(error);
  }
}
