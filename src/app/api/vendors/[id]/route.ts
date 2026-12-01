import { NextResponse } from "next/server";
import { assertSameOrigin, errorResponse, readJson } from "@/lib/http";
import { requireUser } from "@/lib/auth/current-user";
import { uuid } from "@/lib/validation";
import { updateVendorSchema } from "@/features/vendors/schema";
import { deleteVendor, updateVendor } from "@/features/vendors/service";

type Ctx = RouteContext<"/api/vendors/[id]">;

export async function PATCH(request: Request, ctx: Ctx) {
  try {
    assertSameOrigin(request);
    const user = await requireUser();
    const id = uuid.parse((await ctx.params).id);
    const input = updateVendorSchema.parse(await readJson(request));
    await updateVendor(id, input, user.id);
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
    await deleteVendor(id, user.id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
