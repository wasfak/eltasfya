import HomeClient, { type HomeStats } from "@/components/home/home-client";
import { currentUserIsOwner } from "@/lib/owner";

// Live numbers on the hero (pending توالف etc.) — read fresh each visit.
export const dynamic = "force-dynamic";

// Counts from the توالف DB. Returns null (hero hides them) for anyone but
// the owner or when the DB isn't reachable, so the home page always renders.
async function loadStats(): Promise<HomeStats> {
  try {
    const { connectTawalefDB } = await import("@/lib/tawalef-db");
    const conn = await connectTawalefDB();
    const startOfDay = new Date(
      new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Cairo" }) +
        "T00:00:00+02:00",
    );
    const reports = conn.collection("tawalefs");
    const [pending, today, items] = await Promise.all([
      reports.countDocuments({ status: { $in: ["pending", null] } }),
      reports.countDocuments({ createdAt: { $gte: startOfDay } }),
      conn.collection("items").estimatedDocumentCount(),
    ]);
    return { pending, today, items };
  } catch {
    return null;
  }
}

export default async function Home() {
  const owner = await currentUserIsOwner();
  const stats = owner ? await loadStats() : null;
  return <HomeClient owner={owner} stats={stats} />;
}
