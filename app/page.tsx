import HomeClient from "@/components/home/home-client";

// توالف is switched off for now, so the home page shows the public version
// for everyone (no توالف links or live counts).
export default function Home() {
  return <HomeClient owner={false} stats={null} />;
}
