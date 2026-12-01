import { NextResponse } from "next/server";
import { assertSameOrigin, errorResponse, readJson } from "@/lib/http";
import { requireUser } from "@/lib/auth/current-user";
import { uuid } from "@/lib/validation";
import { updateRecurrenceSchema } from "@/features/tasks/schema";
import { stopRecurrence, updateRecurrence } from "@/features/tasks/recurrence-service";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    assertSameOrigin(request);
    const user = await requireUser();
    const id = uuid.parse((await params).id);
    const input = updateRecurrenceSchema.parse(await readJson(request));
    await updateRecurrence(id, input, user);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    assertSameOrigin(request);
    const user = await requireUser();
    const id = uuid.parse((await params).id);
    await stopRecurrence(id, user);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
