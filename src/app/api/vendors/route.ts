import { NextResponse, type NextRequest } from "next/server";
import { assertSameOrigin, errorResponse, readJson } from "@/lib/http";
import { requireUser } from "@/lib/auth/current-user";
import { listVendorsSchema, vendorSchema } from "@/features/vendors/schema";
import { createVendor, listVendors } from "@/features/vendors/service";

export async function GET(request: NextRequest) {
  try {
    await requireUser();
    const params = listVendorsSchema.parse(Object.fromEntries(request.nextUrl.searchParams));
    return NextResponse.json(await listVendors(params));
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const user = await requireUser();
    const input = vendorSchema.parse(await readJson(request));
    return NextResponse.json(await createVendor(input, user.id), { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
