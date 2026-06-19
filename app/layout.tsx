import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ReviewLoop — AI review with human-in-the-loop (Demo)",
  description:
    "ReviewLoop — a demo of AI-assisted QA: submissions come in, an AI reviews them against rules, auto-fixes the clear cases, and routes the rest to a human review queue with a full audit trail. Mock data, AI simulated.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
