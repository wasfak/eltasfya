import { NextResponse, type NextRequest } from "next/server";
import { auth, currentUser } from "@clerk/nextjs/server";
import { isValidObjectId } from "mongoose";
import { connectTawalefDB } from "@/lib/tawalef-db";
import { currentUserIsOwner } from "@/lib/owner";
import { Tawalef, TAWALEF_STATUSES, type TawalefStatus } from "@/lib/tawalef/model";

const NOTE_MAX = 300;

// PATCH /api/tawalef/:id — approve / decline a توالف report (or reset it to
// pending). The branch site reads the same document and shows the decision.
export async function PATCH(req: NextRequest, ctx: RouteContext<"/api/tawalef/[id]">) {
  const { userId } = await auth();
  if (!userId)
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  if (!(await currentUserIsOwner()))
    return NextResponse.json({ error: "Not found" }, { status: 404 });

  const { id } = await ctx.params;
  if (!isValidObjectId(id))
    return NextResponse.json({ error: "Bad id" }, { status: 400 });

  const body = (await req.json().catch(() => null)) as {
    status?: string;
    note?: string;
  } | null;
  const status = body?.status as TawalefStatus | undefined;
  if (!status || !TAWALEF_STATUSES.includes(status))
    return NextResponse.json({ error: "Bad status" }, { status: 400 });
  const note = status === "declined" ? (body?.note ?? "").trim().slice(0, NOTE_MAX) : "";

  const user = await currentUser();
  const decidedBy =
    user?.fullName?.trim() ||
    user?.primaryEmailAddress?.emailAddress ||
    userId;

  await connectTawalefDB();
  const update =
    status === "pending"
      ? { status, decisionNote: "", decidedBy: "", decidedAt: null }
      : { status, decisionNote: note, decidedBy, decidedAt: new Date() };
  const doc = await Tawalef.findByIdAndUpdate(id, { $set: update }, { new: true }).lean<{
    status: TawalefStatus;
    decisionNote: string;
    decidedBy: string;
    decidedAt?: Date | null;
  }>();
  if (!doc)
    return NextResponse.json({ error: "Not found" }, { status: 404 });

  return NextResponse.json({
    status: doc.status,
    decisionNote: doc.decisionNote ?? "",
    decidedBy: doc.decidedBy ?? "",
    decidedAt: doc.decidedAt ? doc.decidedAt.toISOString() : null,
  });
}
