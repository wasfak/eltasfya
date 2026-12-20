// Owner allowlist for pages only the app owner should see (currently /review).
// Configure via the OWNER_EMAILS env var (comma/space/semicolon separated); if
// unset it falls back to the owner's gmail so the gate works out of the box.
//
// Server-only module — it pulls the Clerk user on the server. Never import it
// from a client component.

import { currentUser } from "@clerk/nextjs/server";

const OWNER_EMAILS = (process.env.OWNER_EMAILS ?? "wasaserr@gmail.com")
  .split(/[,;\s]+/)
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean);

/**
 * Whether the signed-in Clerk user is the owner. Checks every email on the
 * account (not just the primary). Fails closed when signed out or on error.
 */
export async function currentUserIsOwner(): Promise<boolean> {
  if (OWNER_EMAILS.length === 0) return false;
  try {
    const user = await currentUser();
    if (!user) return false;
    return (user.emailAddresses ?? []).some((e) =>
      OWNER_EMAILS.includes(e.emailAddress.toLowerCase()),
    );
  } catch {
    return false;
  }
}
