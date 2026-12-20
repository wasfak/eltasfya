import mongoose from "mongoose";

// Separate database for توالف so it never writes into the main app DB
// (lib/db.ts). Its own cached connection, opened from TAWALEF_MONGODB_URI.

const TAWALEF_MONGODB_URI = process.env.TAWALEF_MONGODB_URI;
if (!TAWALEF_MONGODB_URI) throw new Error("Missing TAWALEF_MONGODB_URI");

declare global { var _tawalefConn: mongoose.Connection | undefined; }

export const tawalefConn: mongoose.Connection =
  global._tawalefConn ??
  mongoose.createConnection(TAWALEF_MONGODB_URI, { bufferCommands: false });
global._tawalefConn = tawalefConn;

export async function connectTawalefDB() {
  await tawalefConn.asPromise();
  return tawalefConn;
}
