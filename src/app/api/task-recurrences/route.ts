import { NextResponse } from "next/server";
import { errorResponse } from "@/lib/http";
import { requireUser } from "@/lib/auth/current-user";
import { listRecurrences } from "@/features/tasks/recurrence-service";

export async function GET() {
  try {
    const user = await requireUser();
    return NextResponse.json(await listRecurrences(user));
  } catch (error) {
    return errorResponse(error);
  }
}
