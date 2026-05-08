import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Chicago Living Map",
  description: "Where Chicago is being built — permits, rezonings, and plans on a live map.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased text-neutral-900 bg-neutral-50">{children}</body>
    </html>
  );
}
