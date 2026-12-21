"use client";

import { Copy, Download } from "lucide-react";
import { toast } from "sonner";
import { STORE_GLN, STORE_NAME, hasGln } from "@/lib/hayaa/report";
import { BRANCHES, EXCLUDED_LICENSES, type Branch } from "@/lib/hayaa/branches";

/** The branches lookup file, served from public/ so users can download it. */
const BRANCHES_FILE = "/branches.xlsx";
const BRANCHES_FILE_NAME = "الفروع اماكن ورخص وكود مكاني بالعناوين.xlsx";

/** Left out of every sheet. */
const EXCLUDED = BRANCHES.filter((b) => EXCLUDED_LICENSES.has(b.license));
/** Left out of the GAPTIN sheet only: no real الكود المكاني. */
const NO_GLN = BRANCHES.filter(
  (b) => !EXCLUDED_LICENSES.has(b.license) && !hasGln(b),
);

function branchLabel(b: Branch): string {
  return b.license ? `${b.name} (${b.license})` : b.name;
}

/**
 * Top bar of the hayaa pages: the store's الكود المكانى (click to copy) and a
 * download link for the branches file.
 */
export function StoreGln() {
  const code = String(STORE_GLN);
  async function copy() {
    await navigator.clipboard.writeText(code);
    toast.success("تم نسخ الكود المكانى للمخزن");
  }
  return (
    <div className="space-y-2 rounded-xl border border-border bg-muted/40 p-3 text-sm">
      <div className="flex flex-wrap items-center gap-3">
        <span className="font-medium">الكود المكانى للمخزن</span>
        <span className="text-muted-foreground">{STORE_NAME}</span>
        <button
          type="button"
          onClick={copy}
          title="نسخ"
          className="inline-flex items-center gap-2 rounded-md border border-border bg-background px-3 py-1 font-mono text-base font-semibold tabular-nums hover:bg-muted"
        >
          <bdi>{code}</bdi>
          <Copy className="size-4 text-muted-foreground" />
        </button>
        <a
          href={BRANCHES_FILE}
          download={BRANCHES_FILE_NAME}
          className="ms-auto inline-flex items-center gap-2 rounded-md border border-border bg-background px-3 py-1 font-medium hover:bg-muted"
        >
          <Download className="size-4" />
          تحميل ملف الفروع (اماكن ورخص وكود مكاني)
        </a>
      </div>
      <div className="space-y-1 border-t border-border pt-2 text-xs">
        <p>
          <span className="font-semibold text-destructive">
            فروع لا تظهر في أي شيت:{" "}
          </span>
          {EXCLUDED.map(branchLabel).join(" · ")}
        </p>
        <p>
          <span className="font-semibold text-destructive">
            فروع لا تظهر في شيت PSEUDOEPHEDRINE (بدون كود مكاني):{" "}
          </span>
          {NO_GLN.map(branchLabel).join(" · ")}
        </p>
      </div>
    </div>
  );
}
