import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { ClerkProvider } from "@clerk/nextjs";
import { auth } from "@clerk/nextjs/server";
import { NotchNav } from "@/components/ui/notch-nav";
import { Toaster } from "@/components/ui/sonner";
import { currentUserIsOwner } from "@/lib/owner";
import "./globals.css";

const navItems: Array<{
  value: string;
  label: string;
  href: string;
  icon:
    | "home"
    | "tasfya"
    | "review"
    | "zaghloul"
    | "hayaa"
    | "winter"
    | "upload"
    | "orders"
    | "tawalef";
  ownerOnly?: boolean;
  signedInOnly?: boolean;
}> = [
  { value: "home", label: "Home", href: "/", icon: "home" },
  { value: "tasfya", label: "التسوية", href: "/tasfya", icon: "tasfya" },
  {
    value: "review",
    label: "المراجعة",
    href: "/review",
    icon: "review",
    ownerOnly: true,
  },
  { value: "zaghloul", label: "Zaghloul", href: "/zaghlol", icon: "zaghloul" },
  { value: "hayaa", label: "الهيئة", href: "/hayaa", icon: "hayaa" },
  { value: "winter", label: "Winter", href: "/winter", icon: "winter" },
  { value: "upload", label: "Upload", href: "/upload", icon: "upload" },
  {
    value: "tawalef",
    label: "توالف",
    href: "/tawalef",
    icon: "tawalef",
    ownerOnly: true,
  },
  // Hidden for now — the /orders page still works by URL.
  // { value: "orders", label: "Order reviews", href: "/orders", icon: "orders" },
];

export const metadata: Metadata = {
  title: "El Tasfyat",
  description: "El Tasfyat",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Owner-only and signed-in-only items are dropped server-side, so they never
  // reach the markup.
  const [owner, { userId }] = await Promise.all([currentUserIsOwner(), auth()]);
  const items = navItems.filter(
    (n) => (owner || !n.ownerOnly) && (userId || !n.signedInOnly),
  );
  return (
    <html
      lang="en"
      className={`${GeistSans.variable} ${GeistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <ClerkProvider>
          <header className="border-b border-border bg-card/90 backdrop-blur">
            <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
              <NotchNav
                items={items}
                defaultValue="home"
                ariaLabel="Primary navigation"
              />
            </div>
          </header>
          <main className="flex-1 overflow-x-auto">
            {children}
            <Toaster position="top-right" />
          </main>
        </ClerkProvider>
      </body>
    </html>
  );
}
