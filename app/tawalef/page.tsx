import { notFound } from "next/navigation";
import { currentUserIsOwner } from "@/lib/owner";
import { GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { r2, R2_BUCKET } from "@/lib/r2";
import { connectTawalefDB } from "@/lib/tawalef-db";
import {
  Tawalef,
  TAWALEF_STATUSES,
  type TawalefRow,
} from "@/lib/tawalef/model";
import TawalefTable from "./tawalef-table";

// Always read fresh — new reports arrive from the branch site at any time.
export const dynamic = "force-dynamic";

const MAX_ROWS = 2000;

type Doc = {
  _id: unknown;
  branchName?: string;
  code?: string;
  itemName?: string;
  buyPrice?: number;
  sellPrice?: number;
  responsible?: string;
  unit?: string;
  qty?: number;
  note?: string;
  photos?: string[];
  status?: string;
  decisionNote?: string;
  decidedBy?: string;
  decidedAt?: Date | null;
  createdAt?: Date;
};

// Owner-only for now: anyone else (or signed out) gets a 404.
export default async function Page() {
  if (!(await currentUserIsOwner())) notFound();

  await connectTawalefDB();
  const docs = await Tawalef.find()
    .sort({ createdAt: -1 })
    .limit(MAX_ROWS)
    .lean<Doc[]>();

  // Photos are private in R2; sign short-lived view links for this page load.
  const rows: TawalefRow[] = await Promise.all(
    docs.map(async (d) => ({
      id: String(d._id),
      branchName: d.branchName ?? "",
      code: d.code ?? "",
      itemName: d.itemName ?? "",
      buyPrice: d.buyPrice ?? 0,
      sellPrice: d.sellPrice ?? 0,
      responsible: d.responsible ?? "",
      unit: d.unit ?? "",
      qty: d.qty ?? 0,
      note: d.note ?? "",
      createdAt: (d.createdAt ?? new Date(0)).toISOString(),
      status: (TAWALEF_STATUSES as readonly string[]).includes(d.status ?? "")
        ? (d.status as TawalefRow["status"])
        : "pending",
      decisionNote: d.decisionNote ?? "",
      decidedBy: d.decidedBy ?? "",
      decidedAt: d.decidedAt ? d.decidedAt.toISOString() : null,
      photos: await Promise.all(
        (d.photos ?? []).map((key) =>
          getSignedUrl(r2, new GetObjectCommand({ Bucket: R2_BUCKET, Key: key }), {
            expiresIn: 3600, // 1 hr
          }),
        ),
      ),
    })),
  );

  return (
    <div dir="rtl" className="mx-auto w-full max-w-7xl p-4 sm:p-6">
      <TawalefTable
        rows={rows}
        capped={docs.length === MAX_ROWS}
        now={Date.now()}
      />
    </div>
  );
}
