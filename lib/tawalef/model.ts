import { Schema } from "mongoose";
import { tawalefConn } from "@/lib/tawalef-db";

// توالف reports, written by the branch site (ta7welat_branches_only) into the
// separate توالف DB. Mirrors that app's model; tasfya only writes the
// decision fields (status / decision*).
const TawalefSchema = new Schema(
  {
    branchId: String,
    branchName: String,
    code: String,
    itemName: String,
    buyPrice: Number,
    sellPrice: Number,
    responsible: String,
    unit: String,
    qty: Number,
    note: String,
    photos: [String], // R2 keys
    status: { type: String, default: "pending" },
    decisionNote: { type: String, default: "" },
    decidedBy: { type: String, default: "" },
    decidedAt: Date,
  },
  { timestamps: true },
);

export const Tawalef =
  tawalefConn.models.Tawalef ?? tawalefConn.model("Tawalef", TawalefSchema);

export const TAWALEF_STATUSES = ["pending", "approved", "declined"] as const;
export type TawalefStatus = (typeof TAWALEF_STATUSES)[number];

export type TawalefRow = {
  status: TawalefStatus;
  decisionNote: string;
  decidedBy: string;
  decidedAt: string | null;
  id: string;
  branchName: string;
  code: string;
  itemName: string;
  buyPrice: number;
  sellPrice: number;
  responsible: string;
  unit: string;
  qty: number;
  note: string;
  photos: string[]; // presigned GET urls
  createdAt: string;
};
