import { notFound } from "next/navigation";
import { currentUserIsOwner } from "@/lib/owner";
import ReviewPage from "./review-client";

// Owner-only: anyone else (or signed out) gets a 404, not a hint the page exists.
export default async function Page() {
  if (!(await currentUserIsOwner())) notFound();
  return <ReviewPage />;
}
